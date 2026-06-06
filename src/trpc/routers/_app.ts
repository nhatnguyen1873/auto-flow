import { createTRPCRouter } from '@/trpc/init';
import { workflowRouter } from '@/features/workflows/router';
import { credentialRouter } from '@/features/credentials/router';

export const appRouter = createTRPCRouter({
  workflow: workflowRouter,
  credential: credentialRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
