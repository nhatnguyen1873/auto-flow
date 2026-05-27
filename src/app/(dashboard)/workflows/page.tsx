import type { Metadata } from 'next';
import { createSearchParamsCache } from 'nuqs/server';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { routes } from '@/lib/routes';
import { trpc, HydrateClient, prefetch } from '@/trpc/server';
import { workflowSearchParamsParsers } from '@/features/workflows/search-params';
import { WorkflowsList } from '@/features/workflows/components/workflows-list';

export const metadata: Metadata = {
  title: 'Workflows'
};

const workflowSearchParamsCache = createSearchParamsCache(
  workflowSearchParamsParsers
);

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function WorkflowsPage({ searchParams }: PageProps) {
  await requireAuthWithRedirect(searchParams, routes.dashboard.workflows());

  const params = await workflowSearchParamsCache.parse(searchParams);

  prefetch(
    trpc.workflow.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined
    })
  );

  return (
    <HydrateClient>
      <WorkflowsList />
    </HydrateClient>
  );
}
