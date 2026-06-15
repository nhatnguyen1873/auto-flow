import type { Metadata } from 'next';
import { createSearchParamsCache } from 'nuqs/server';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { routes } from '@/lib/routes';
import { trpc, HydrateClient, prefetch } from '@/trpc/server';
import { executionSearchParamsParsers } from '@/features/executions/search-params';
import { ExecutionsList } from '@/features/executions/components/executions-list';

export const metadata: Metadata = {
  title: 'Executions'
};

const executionSearchParamsCache = createSearchParamsCache(
  executionSearchParamsParsers
);

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ExecutionsPage({ searchParams }: PageProps) {
  await requireAuthWithRedirect(searchParams, routes.dashboard.executions());

  const params = await executionSearchParamsCache.parse(searchParams);

  prefetch(
    trpc.execution.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined,
      status: (params.status as 'RUNNING' | 'SUCCESS' | 'FAILED') || undefined
    })
  );

  return (
    <HydrateClient>
      <ExecutionsList />
    </HydrateClient>
  );
}
