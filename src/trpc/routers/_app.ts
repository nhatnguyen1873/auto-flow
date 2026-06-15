import { createTRPCRouter } from '@/trpc/init';
import { workflowRouter } from '@/features/workflows/router';
import { credentialRouter } from '@/features/credentials/router';
import { executionRouter } from '@/features/executions/router';

export const appRouter = createTRPCRouter({
  workflow: workflowRouter,
  credential: credentialRouter,
  execution: executionRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
