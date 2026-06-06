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

interface DeleteCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credentialId: string;
  credentialName: string;
}

export function DeleteCredentialDialog({
  open,
  onOpenChange,
  credentialId,
  credentialName
}: DeleteCredentialDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.credential.remove.mutationOptions({
      onSuccess: () => {
        toast.success('Credential deleted successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.credential.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to delete credential');
      }
    })
  );

  const handleDelete = () => {
    if (!credentialId) return;
    deleteMutation.mutate({ id: credentialId });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Credential</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete the credential{' '}
            <span className='text-foreground font-semibold'>
              &ldquo;{credentialName}&rdquo;
            </span>
            ? This action cannot be undone and any node using this credential
            will fail.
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
