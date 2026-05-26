import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  createTRPCRouter,
  protectedProcedure,
  premiumProcedure
} from '@/trpc/init';
import { db } from '@/lib/db';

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
          userId: ctx.user.id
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
        where: { id: input.id }
      });

      if (!workflow || workflow.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workflow not found'
        });
      }

      return workflow;
    }),

  getMany: protectedProcedure.query(async ({ ctx }) => {
    return db.workflow.findMany({
      where: {
        userId: ctx.user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  })
});
