import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  createTRPCRouter,
  protectedProcedure,
  premiumProcedure
} from '@/trpc/init';
import { db } from '@/lib/db';
import { PAGINATION } from '@/config/pagination';
import { NodeType } from '@/generated/prisma/enums';

export const workflowRouter = createTRPCRouter({
  create: premiumProcedure
    .input(
      z.object({
        name: z.string().min(1, 'Name is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      return db.workflow.create({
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
      const workflow = await db.workflow.findUnique({
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return db.workflow.delete({
        where: { id: input.id }
      });
    }),

  updateName: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required'),
        name: z.string().min(1, 'Name is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await db.workflow.findUnique({
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return db.workflow.update({
        where: { id: input.id },
        data: {
          name: input.name
        }
      });
    }),

  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Workflow ID is required')
      })
    )
    .query(async ({ input, ctx }) => {
      const workflow = await db.workflow.findUnique({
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
        search: z.string().optional()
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
        db.workflow.findMany({
          where,
          skip: (page - 1) * size,
          take: size,
          orderBy: {
            createdAt: 'desc'
          }
        }),
        db.workflow.count({ where })
      ]);

      return {
        items,
        total
      };
    })
});
