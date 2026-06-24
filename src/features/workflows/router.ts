import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  createTRPCRouter,
  protectedProcedure,
  premiumProcedure
} from '@/trpc/init';
import { prisma } from '@/lib/prisma';
import { PAGINATION } from '@/config/pagination';
import { NodeType } from '@/generated/prisma/enums';
import { inngest } from '@/inngest/client';
import { getClientSubscriptionToken } from 'inngest/react';
import { executionChannel } from '@/inngest/channels';

import { triggerWorkflow } from '@/features/workflows/trigger';
import toposort from 'toposort';

export const workflowRouter = createTRPCRouter({
  create: premiumProcedure
    .input(
      z.object({
        name: z.string().trim().min(1, 'Name is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      return prisma.workflow.create({
        data: {
          name: input.name,
          userId: ctx.user.id,
          nodes: {
            create: {
              name: 'Initial Node',
              type: NodeType.INITIAL,
              position: { x: 100, y: 100 }
            }
          }
        }
      });
    }),

  remove: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return prisma.workflow.delete({
        where: { id: input.id }
      });
    }),

  updateName: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required'),
        name: z.string().trim().min(1, 'Name is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return prisma.workflow.update({
        where: { id: input.id },
        data: {
          name: input.name
        }
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required'),
        nodes: z.array(
          z.object({
            id: z.string().min(1, 'Node ID is required'),
            type: z.enum(NodeType),
            position: z.object({
              x: z.number(),
              y: z.number()
            }),
            data: z.record(z.string(), z.any()).default({}),
            credentialId: z.string().nullable().optional()
          })
        ),
        edges: z.array(
          z.object({
            id: z.string().optional(),
            source: z.string(),
            target: z.string(),
            sourceHandle: z.string().nullable().optional(),
            targetHandle: z.string().nullable().optional()
          })
        )
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      // Cycle detection using toposort
      const nodeIds = input.nodes.map((n) => n.id);
      const edges: Array<[string, string]> = input.edges.map((e) => [
        e.source,
        e.target
      ]);
      try {
        toposort.array(nodeIds, edges);
      } catch (err) {
        const isCyclic = err instanceof Error && /cycle/i.test(err.message);
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: isCyclic
            ? 'Cyclic dependency detected. Workflows must be Directed Acyclic Graphs (DAGs).'
            : 'Invalid workflow structure. All connected nodes must exist.'
        });
      }

      return prisma.$transaction(async (tx) => {
        // Delete all connections first
        await tx.connection.deleteMany({
          where: { workflowId: input.id }
        });

        // Get node IDs from input
        const incomingNodeIds = input.nodes.map((n) => n.id);

        // Delete any existing nodes that are not in the new nodes list
        await tx.node.deleteMany({
          where: {
            workflowId: input.id,
            id: { notIn: incomingNodeIds }
          }
        });

        // Upsert all nodes
        for (const node of input.nodes) {
          await tx.node.upsert({
            where: { id: node.id },
            create: {
              id: node.id,
              workflowId: input.id,
              name: node.type,
              type: node.type,
              position: node.position,
              data: node.data,
              credentialId: node.credentialId
            },
            update: {
              name: node.type,
              type: node.type,
              position: node.position,
              data: node.data,
              credentialId: node.credentialId
            }
          });
        }

        // Recreate all connections
        if (input.edges.length > 0) {
          await tx.connection.createMany({
            data: input.edges.map((edge) => ({
              workflowId: input.id,
              fromNodeId: edge.source,
              toNodeId: edge.target,
              fromOutput: edge.sourceHandle,
              toInput: edge.targetHandle
            }))
          });
        }

        // Update the workflow's updatedAt timestamp
        await tx.workflow.update({
          where: { id: input.id },
          data: {
            updatedAt: new Date()
          }
        });
      });

      return { success: true };
    }),

  execute: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id },
        include: { nodes: true }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      const hasManualTrigger = workflow.nodes.some(
        (node) => node.type === NodeType.MANUAL_TRIGGER
      );

      if (!hasManualTrigger) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message:
            'Workflow must contain a Manual Trigger node to be executed manually.'
        });
      }

      const execution = await triggerWorkflow({
        workflowId: workflow.id,
        userId: ctx.user.id
      });

      return { executionId: execution.id };
    }),

  getStreamToken: protectedProcedure
    .input(
      z.object({
        executionId: z.string().min(1, 'Execution ID is required')
      })
    )
    .query(async ({ input, ctx }) => {
      const execution = await prisma.execution.findUnique({
        where: { id: input.executionId },
        include: {
          workflow: {
            select: { userId: true }
          }
        }
      });

      if (!execution || execution.workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Execution not found'
        });
      }

      const token = await getClientSubscriptionToken(inngest, {
        channel: executionChannel(input.executionId),
        topics: ['nodeStatus', 'status']
      });
      return token;
    }),

  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required')
      })
    )
    .query(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id },
        include: {
          nodes: true,
          connections: true
        }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return workflow;
    }),

  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(PAGINATION.DEFAULT_PAGE),
        size: z.number().int().positive().default(PAGINATION.DEFAULT_SIZE),
        search: z.string().trim().optional()
      })
    )
    .query(async ({ input, ctx }) => {
      const page = Math.max(1, input.page);
      const size = Math.min(
        Math.max(input.size, PAGINATION.MIN_SIZE),
        PAGINATION.MAX_SIZE
      );
      const search = input.search;

      const where = {
        userId: ctx.user.id,
        ...(search && search.trim() !== ''
          ? {
              name: {
                contains: search.trim(),
                mode: 'insensitive' as const
              }
            }
          : {})
      };

      const [items, total] = await Promise.all([
        prisma.workflow.findMany({
          where,
          skip: (page - 1) * size,
          take: size,
          orderBy: {
            createdAt: 'desc'
          }
        }),
        prisma.workflow.count({ where })
      ]);

      return {
        items,
        total
      };
    })
});
