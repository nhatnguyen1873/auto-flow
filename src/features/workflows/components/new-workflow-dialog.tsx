'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useUpgradeModal } from '@/hooks/use-upgrade-modal';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { WorkflowForm } from '@/features/workflows/components/workflow-form';

interface NewWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewWorkflowDialog({
  open,
  onOpenChange
}: NewWorkflowDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { handleForbiddenError, UpgradeModal } = useUpgradeModal();

  const createMutation = useMutation(
    trpc.workflow.create.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow created successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });
      },
      onError: (err) => {
        if (!handleForbiddenError(err)) {
          toast.error(err.message || 'Failed to create workflow');
        }
      }
    })
  );

  const handleSubmit = (name: string) => {
    createMutation.mutate({ name });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Workflow</DialogTitle>
            <DialogDescription>
              Enter a name for your new automation workflow.
            </DialogDescription>
          </DialogHeader>
          <WorkflowForm
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
            isPending={createMutation.isPending}
            submitLabel='Create'
            pendingSubmitLabel='Creating...'
            placeholder='e.g., Lead sync from Stripe to Notion'
            idPrefix='create'
          />
        </DialogContent>
      </Dialog>
      {UpgradeModal}
    </>
  );
}
