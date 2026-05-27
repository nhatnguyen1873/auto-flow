'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { WorkflowForm } from '@/features/workflows/components/workflow-form';

interface UpdateWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflowId: string;
  initialName: string;
}

export function UpdateWorkflowDialog({
  open,
  onOpenChange,
  workflowId,
  initialName
}: UpdateWorkflowDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const renameMutation = useMutation(
    trpc.workflow.updateName.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow renamed successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to rename workflow');
      }
    })
  );

  const handleSubmit = (name: string) => {
    if (!workflowId) return;
    renameMutation.mutate({ id: workflowId, name });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename Workflow</DialogTitle>
          <DialogDescription>
            Enter a new name for your automation workflow.
          </DialogDescription>
        </DialogHeader>
        <WorkflowForm
          key={workflowId || 'empty'}
          initialValue={initialName}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isPending={renameMutation.isPending}
          submitLabel='Save'
          pendingSubmitLabel='Saving...'
          placeholder='e.g., Updated Workflow Name'
          idPrefix='rename'
        />
      </DialogContent>
    </Dialog>
  );
}
