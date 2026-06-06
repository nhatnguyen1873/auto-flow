'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { CredentialForm } from '@/features/credentials/components/credential-form';
import type { CredentialFormValues } from '@/features/credentials/components/credential-form';

interface UpdateCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credentialId: string;
}

export function UpdateCredentialDialog({
  open,
  onOpenChange,
  credentialId
}: UpdateCredentialDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    trpc.credential.getOne.queryOptions(
      { id: credentialId },
      {
        enabled: !!credentialId && open
      }
    )
  );

  const updateMutation = useMutation(
    trpc.credential.update.mutationOptions({
      onSuccess: () => {
        toast.success('Credential updated successfully');
        onOpenChange(false);
        queryClient.invalidateQueries({
          queryKey: trpc.credential.getMany.pathKey()
        });
        queryClient.invalidateQueries({
          queryKey: trpc.credential.getOne.queryOptions({ id: credentialId })
            .queryKey
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to update credential');
      }
    })
  );

  const handleSubmit = (formData: CredentialFormValues) => {
    if (!credentialId) return;
    updateMutation.mutate({
      id: credentialId,
      name: formData.name,
      type: formData.type,
      value: formData.value
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Credential</DialogTitle>
          <DialogDescription>
            Edit your credential details. Leave the secret field blank to keep
            the existing value.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className='flex h-40 items-center justify-center'>
            <Loader2 className='text-muted-foreground size-8 animate-spin' />
          </div>
        ) : data ? (
          <CredentialForm
            key={credentialId}
            initialValues={{
              name: data.name,
              type: data.type,
              value: '' // Keep empty to indicate secret is masked unless edited
            }}
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
            isPending={updateMutation.isPending}
            submitLabel='Save'
            pendingSubmitLabel='Saving...'
            idPrefix='update'
            isUpdate
          />
        ) : (
          <div className='text-muted-foreground flex h-40 items-center justify-center text-sm'>
            Failed to load credential data.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
