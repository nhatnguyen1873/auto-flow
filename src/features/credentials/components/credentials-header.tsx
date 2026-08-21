'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NewCredentialDialog } from '@/features/credentials/components/new-credential-dialog';

export function CredentialsHeader() {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
      <div className='flex flex-col gap-1'>
        <h1 className='font-heading text-foreground text-3xl font-semibold tracking-tight'>
          Credentials
        </h1>
        <p className='text-muted-foreground text-sm'>
          Securely manage your service integration tokens and API keys.
        </p>
      </div>
      <Button onClick={() => setCreateOpen(true)}>
        <Plus className='size-4' />
        Add Credential
      </Button>

      <NewCredentialDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
