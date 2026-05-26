import { createTRPCRouter } from '@/trpc/init';
import { workflowRouter } from '@/features/workflows/router';

export const appRouter = createTRPCRouter({
  workflow: workflowRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
