'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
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

interface DeleteExecutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  executionId: string;
  workflowName: string;
  onSuccess?: () => void;
}

export function DeleteExecutionDialog({
  open,
  onOpenChange,
  executionId,
  workflowName,
  onSuccess
}: DeleteExecutionDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    trpc.execution.remove.mutationOptions({
      onSuccess: () => {
        toast.success('Execution run deleted successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.execution.getMany.pathKey()
        });
        onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to delete execution');
      }
    })
  );

  const handleDelete = () => {
    if (!executionId) return;
    deleteMutation.mutate({ id: executionId });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Execution Run</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete the execution run for{' '}
            <span className='text-foreground font-bold'>
              &ldquo;{workflowName}&rdquo;
            </span>{' '}
            (<span className='font-mono text-sm'>{executionId}</span>)? This
            action cannot be undone and will delete all associated execution
            logs from history.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={handleDelete}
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
