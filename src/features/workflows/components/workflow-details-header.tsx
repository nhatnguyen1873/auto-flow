'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { UpdateWorkflowDialog } from '@/features/workflows/components/update-workflow-dialog';

interface WorkflowDetailsHeaderProps {
  workflowId: string;
}

export function WorkflowDetailsHeader({
  workflowId
}: WorkflowDetailsHeaderProps) {
  const [updateOpen, setUpdateOpen] = useState(false);
  const trpc = useTRPC();
  const { data: workflow } = useSuspenseQuery(
    trpc.workflow.getOne.queryOptions({ id: workflowId })
  );
  const workflowName = workflow.name;

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={routes.dashboard.workflows()}>Workflows</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{workflowName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <h1 className='font-heading text-3xl font-semibold tracking-tight'>
            {workflowName}
          </h1>
          <Button
            id='edit-workflow-button'
            variant='ghost'
            size='icon-sm'
            onClick={() => setUpdateOpen(true)}
          >
            <Pencil className='h-4 w-4' />
            <span className='sr-only'>Edit workflow name</span>
          </Button>
        </div>
        <p className='text-muted-foreground text-sm'>
          Detailed view and configuration for the workflow.
        </p>
      </div>

      <UpdateWorkflowDialog
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        workflowId={workflowId}
        initialName={workflowName}
      />
    </>
  );
}
