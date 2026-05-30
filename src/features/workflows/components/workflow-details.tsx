'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { UpdateWorkflowDialog } from '@/features/workflows/components/update-workflow-dialog';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from '@/components/ui/card';

interface WorkflowDetailsProps {
  workflowId: string;
}

export function WorkflowDetails({ workflowId }: WorkflowDetailsProps) {
  const trpc = useTRPC();
  const { data: workflow } = useSuspenseQuery(
    trpc.workflow.getOne.queryOptions({ id: workflowId })
  );
  const [updateOpen, setUpdateOpen] = useState(false);

  return (
    <div className='mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 py-6'>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <h1 className='font-heading text-3xl font-semibold tracking-tight'>
            {workflow.name}
          </h1>
          <Button
            id='edit-workflow-button'
            variant='ghost'
            size='icon'
            onClick={() => setUpdateOpen(true)}
            className='h-8 w-8 rounded-full'
          >
            <Pencil className='h-4 w-4' />
            <span className='sr-only'>Edit workflow name</span>
          </Button>
        </div>
        <p className='text-muted-foreground text-sm'>
          Detailed view and configuration for the workflow.
        </p>
      </div>

      <Card className='border-border/40 bg-card/40 rounded-2xl shadow-lg backdrop-blur-[1px]'>
        <CardHeader className='border-border/40 border-b pb-4'>
          <CardTitle className='text-lg font-medium'>
            Workflow Data JSON
          </CardTitle>
          <CardDescription>
            Raw database record for workflow: {workflowId}
          </CardDescription>
        </CardHeader>
        <CardContent className='pt-6'>
          <div className='border-border relative overflow-hidden rounded-xl border bg-slate-950 p-6 font-mono text-xs text-slate-100 dark:bg-slate-900/50'>
            <pre className='overflow-x-auto leading-relaxed break-all whitespace-pre-wrap'>
              {JSON.stringify(workflow, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>

      <UpdateWorkflowDialog
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        workflowId={workflowId}
        initialName={workflow.name}
      />
    </div>
  );
}
