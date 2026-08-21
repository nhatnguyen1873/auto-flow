'use client';

import { WorkflowDetailsHeader } from '@/features/workflows/components/workflow-details-header';
import dynamic from 'next/dynamic';

const Editor = dynamic(
  () =>
    import('@/features/workflows/components/editor').then((mod) => mod.Editor),
  {
    ssr: false,
    loading: () => (
      <div className='border-border/40 bg-muted/10 h-[calc(100vh-12rem)] min-h-125 w-full flex-1 animate-pulse rounded-2xl border' />
    )
  }
);

interface WorkflowDetailsProps {
  workflowId: string;
}

export function WorkflowDetails({ workflowId }: WorkflowDetailsProps) {
  return (
    <div className='flex w-full flex-1 flex-col gap-4'>
      <WorkflowDetailsHeader workflowId={workflowId} />

      <div className='border-border/40 bg-card/40 relative h-[calc(100vh-12rem)] min-h-125 w-full flex-1 overflow-hidden rounded-2xl border shadow-xs'>
        <Editor key={workflowId} workflowId={workflowId} />
      </div>
    </div>
  );
}
