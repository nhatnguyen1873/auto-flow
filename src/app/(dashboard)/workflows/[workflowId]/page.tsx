import type { Metadata } from 'next';
import { Suspense } from 'react';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { trpc, HydrateClient, prefetch } from '@/trpc/server';
import { WorkflowDetails } from '@/features/workflows/components/workflow-details';
import { WorkflowDetailsSkeleton } from '@/features/workflows/components/workflow-details-skeleton';

export const metadata: Metadata = {
  title: 'Workflow Details'
};

interface PageProps {
  params: Promise<{ workflowId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function WorkflowPage({
  params,
  searchParams
}: PageProps) {
  const { workflowId } = await params;

  await requireAuthWithRedirect(searchParams, `/workflows/${workflowId}`);

  prefetch(
    trpc.workflow.getOne.queryOptions({
      id: workflowId
    })
  );

  return (
    <HydrateClient>
      <Suspense fallback={<WorkflowDetailsSkeleton />}>
        <WorkflowDetails workflowId={workflowId} />
      </Suspense>
    </HydrateClient>
  );
}
