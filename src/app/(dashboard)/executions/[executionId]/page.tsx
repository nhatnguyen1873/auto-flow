import type { Metadata } from 'next';
import { Suspense } from 'react';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { trpc, HydrateClient, prefetch } from '@/trpc/server';
import {
  ExecutionDetails,
  ExecutionDetailsSkeleton
} from '@/features/executions/components/execution-details';

export const metadata: Metadata = {
  title: 'Execution Details'
};

interface PageProps {
  params: Promise<{ executionId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ExecutionPage({
  params,
  searchParams
}: PageProps) {
  const { executionId } = await params;

  await requireAuthWithRedirect(searchParams, `/executions/${executionId}`);

  prefetch(
    trpc.execution.getOne.queryOptions({
      id: executionId
    })
  );

  return (
    <HydrateClient>
      <Suspense fallback={<ExecutionDetailsSkeleton />}>
        <ExecutionDetails executionId={executionId} />
      </Suspense>
    </HydrateClient>
  );
}
