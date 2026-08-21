'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NewWorkflowDialog } from '@/features/workflows/components/new-workflow-dialog';

export function WorkflowsHeader() {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
      <div className='flex flex-col gap-1'>
        <h1 className='font-heading text-foreground text-3xl font-semibold tracking-tight'>
          Workflows
        </h1>
        <p className='text-muted-foreground text-sm'>
          Build, manage, and monitor your automation sequences.
        </p>
      </div>
      <Button onClick={() => setCreateOpen(true)}>
        <Plus className='size-4' />
        Create Workflow
      </Button>

      <NewWorkflowDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
