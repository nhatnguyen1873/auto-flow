import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';
import { prisma } from '@/lib/prisma';
import { PAGINATION } from '@/config/pagination';

export const executionRouter = createTRPCRouter({
  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(PAGINATION.DEFAULT_PAGE),
        size: z.number().int().positive().default(PAGINATION.DEFAULT_SIZE),
        search: z.string().trim().optional(),
        status: z.enum(['RUNNING', 'SUCCESS', 'FAILED']).optional()
      })
    )
    .query(async ({ input, ctx }) => {
      const page = Math.max(1, input.page);
      const size = Math.min(
        Math.max(input.size, PAGINATION.MIN_SIZE),
        PAGINATION.MAX_SIZE
      );
      const search = input.search;
      const status = input.status;

      const where = {
        workflow: {
          userId: ctx.user.id,
          ...(search && search.trim() !== ''
            ? {
                name: {
                  contains: search.trim(),
                  mode: 'insensitive' as const
                }
              }
            : {})
        },
        ...(status ? { status } : {})
      };

      const [items, total] = await Promise.all([
        prisma.execution.findMany({
          where,
          skip: (page - 1) * size,
          take: size,
          orderBy: {
            startedAt: 'desc'
          },
          include: {
            workflow: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }),
        prisma.execution.count({ where })
      ]);

      return {
        items,
        total
      };
    }),

  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Execution ID is required')
      })
    )
    .query(async ({ input, ctx }) => {
      const execution = await prisma.execution.findUnique({
        where: { id: input.id },
        include: {
          workflow: {
            select: {
              id: true,
              name: true,
              userId: true,
              nodes: true,
              connections: true
            }
          }
        }
      });

      if (!execution || execution.workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Execution not found'
        });
      }

      return execution;
    }),

  remove: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Execution ID is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const execution = await prisma.execution.findUnique({
        where: { id: input.id },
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

      return prisma.execution.delete({
        where: { id: input.id }
      });
    })
});
