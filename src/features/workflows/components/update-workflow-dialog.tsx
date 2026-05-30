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
import type { Workflow, WorkflowList } from '@/features/workflows/types';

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
      onMutate: async (variables) => {
        // Cancel outgoing queries for getOne and getMany to avoid overwriting our optimistic state
        await queryClient.cancelQueries({
          queryKey: trpc.workflow.getOne.pathKey()
        });
        await queryClient.cancelQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });

        // Snapshot the previous workflow details query data
        const detailsQueryKey = trpc.workflow.getOne.queryOptions({
          id: variables.id
        }).queryKey;
        const previousWorkflow =
          queryClient.getQueryData<Workflow>(detailsQueryKey);

        // Optimistically update the details query cache
        queryClient.setQueryData<Workflow>(detailsQueryKey, (old) => {
          if (!old) return old;
          return {
            ...old,
            name: variables.name,
            updatedAt: new Date().toISOString()
          };
        });

        // Optimistically update the workflows list query cache(s)
        queryClient.setQueriesData<WorkflowList>(
          { queryKey: trpc.workflow.getMany.pathKey() },
          (old) => {
            if (!old || !old.items) return old;
            return {
              ...old,
              items: old.items.map((item) =>
                item.id === variables.id
                  ? {
                      ...item,
                      name: variables.name,
                      updatedAt: new Date().toISOString()
                    }
                  : item
              )
            };
          }
        );

        // Return context containing previous state for rollbacks
        return { previousWorkflow };
      },
      onError: (err, variables, context) => {
        toast.error(err.message || 'Failed to rename workflow');

        // Roll back workflow details cache on failure
        if (context?.previousWorkflow) {
          const detailsQueryKey = trpc.workflow.getOne.queryOptions({
            id: variables.id
          }).queryKey;
          queryClient.setQueryData<Workflow>(
            detailsQueryKey,
            context.previousWorkflow
          );
        }
      },
      onSuccess: () => {
        toast.success('Workflow renamed successfully');
      },
      onSettled: (_data, _error, variables) => {
        // Always refetch queries to synchronize with the server
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getOne.queryOptions({
            id: variables.id
          }).queryKey
        });
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });
      }
    })
  );

  const handleSubmit = (name: string) => {
    if (!workflowId) return;
    renameMutation.mutate({ id: workflowId, name });
    onOpenChange(false);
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
