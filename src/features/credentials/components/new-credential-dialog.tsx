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
import { CredentialForm } from '@/features/credentials/components/credential-form';
import type { CredentialFormValues } from '@/features/credentials/components/credential-form';

interface NewCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewCredentialDialog({
  open,
  onOpenChange
}: NewCredentialDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const createMutation = useMutation(
    trpc.credential.create.mutationOptions({
      onSuccess: () => {
        toast.success('Credential created successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.credential.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to create credential');
      }
    })
  );

  const handleSubmit = (data: CredentialFormValues) => {
    if (!data.value) return;
    createMutation.mutate({
      name: data.name,
      type: data.type,
      value: data.value
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Credential</DialogTitle>
          <DialogDescription>
            Configure a new API credential to use in your automation nodes.
          </DialogDescription>
        </DialogHeader>
        <CredentialForm
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isPending={createMutation.isPending}
          submitLabel='Add'
          pendingSubmitLabel='Adding...'
          idPrefix='create'
        />
      </DialogContent>
    </Dialog>
  );
}
