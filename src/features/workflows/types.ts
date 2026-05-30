import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '@/trpc/routers/_app';

type RouterOutputs = inferRouterOutputs<AppRouter>;
export type Workflow = RouterOutputs['workflow']['getOne'];
export type WorkflowList = RouterOutputs['workflow']['getMany'];
