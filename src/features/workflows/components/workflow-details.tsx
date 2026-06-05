'use client';

import { WorkflowDetailsHeader } from '@/features/workflows/components/workflow-details-header';
import dynamic from 'next/dynamic';

const Editor = dynamic(
  () =>
    import('@/features/workflows/components/editor').then((mod) => mod.Editor),
  {
    ssr: false,
    loading: () => (
      <div className='border-border/40 bg-muted/10 min-h-100 w-full flex-1 animate-pulse rounded-xl border' />
    )
  }
);

interface WorkflowDetailsProps {
  workflowId: string;
}

export function WorkflowDetails({ workflowId }: WorkflowDetailsProps) {
  return (
    <div className='mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 py-6'>
      <WorkflowDetailsHeader workflowId={workflowId} />

      <Editor key={workflowId} workflowId={workflowId} />
    </div>
  );
}
