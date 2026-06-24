import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';
import { prisma } from '@/lib/prisma';
import { PAGINATION } from '@/config/pagination';
import { encrypt } from '@/features/credentials/utils/encryption';
import { CredentialType } from '@/generated/prisma/enums';

export const credentialRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().trim().min(1, 'Name is required'),
        type: z.enum([
          CredentialType.OPENAI,
          CredentialType.ANTHROPIC,
          CredentialType.GEMINI
        ]),
        value: z.string().trim().min(1, 'Credential value is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const encryptedValue = encrypt(input.value);

      return prisma.credential.create({
        data: {
          name: input.name,
          type: input.type,
          value: encryptedValue,
          userId: ctx.user.id
        }
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Credential ID is required'),
        name: z.string().trim().min(1, 'Name is required'),
        type: z.enum([
          CredentialType.OPENAI,
          CredentialType.ANTHROPIC,
          CredentialType.GEMINI
        ]),
        value: z.string().trim().optional()
      })
    )
    .mutation(async ({ input, ctx }) => {
      const credential = await prisma.credential.findUnique({
        where: { id: input.id }
      });

      if (!credential || credential.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Credential not found'
        });
      }

      const updateData: Parameters<typeof prisma.credential.update>[0]['data'] =
        {
          name: input.name,
          type: input.type
        };

      if (input.value && input.value.trim() !== '') {
        updateData.value = encrypt(input.value);
      }

      return prisma.credential.update({
        where: { id: input.id },
        data: updateData
      });
    }),

  remove: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Credential ID is required')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const credential = await prisma.credential.findUnique({
        where: { id: input.id }
      });

      if (!credential || credential.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Credential not found'
        });
      }

      const inUseNode = await prisma.node.findFirst({
        where: { credentialId: input.id }
      });

      if (inUseNode) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message:
            'This credential is in use by one or more workflow nodes and cannot be deleted.'
        });
      }

      return prisma.credential.delete({
        where: { id: input.id }
      });
    }),

  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Credential ID is required')
      })
    )
    .query(async ({ input, ctx }) => {
      const credential = await prisma.credential.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          name: true,
          type: true,
          userId: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!credential || credential.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Credential not found'
        });
      }

      return {
        id: credential.id,
        name: credential.name,
        type: credential.type,
        createdAt: credential.createdAt,
        updatedAt: credential.updatedAt
      };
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
        prisma.credential.findMany({
          where,
          skip: (page - 1) * size,
          take: size,
          orderBy: {
            createdAt: 'desc'
          },
          select: {
            id: true,
            name: true,
            type: true,
            createdAt: true,
            updatedAt: true
          }
        }),
        prisma.credential.count({ where })
      ]);

      return {
        items,
        total
      };
    })
});
