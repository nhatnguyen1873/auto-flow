'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';

interface DeleteWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflowId: string;
  workflowName: string;
}

export function DeleteWorkflowDialog({
  open,
  onOpenChange,
  workflowId,
  workflowName
}: DeleteWorkflowDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.workflow.remove.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow deleted successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to delete workflow');
      }
    })
  );

  const handleDeleteSubmit = () => {
    if (!workflowId) return;
    deleteMutation.mutate({ id: workflowId });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Workflow</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{' '}
            <span className='text-foreground font-semibold'>
              &quot;{workflowName}&quot;
            </span>
            ? This action cannot be undone and will permanently delete the
            workflow.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={handleDeleteSubmit}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className='size-4 animate-spin' />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
