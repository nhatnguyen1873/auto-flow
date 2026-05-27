'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DialogFooter } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

interface WorkflowFormProps {
  initialValue?: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
  isPending?: boolean;
  submitLabel: string;
  pendingSubmitLabel: string;
  placeholder?: string;
  idPrefix: string;
}

export function WorkflowForm({
  initialValue = '',
  onSubmit,
  onCancel,
  isPending = false,
  submitLabel,
  pendingSubmitLabel,
  placeholder,
  idPrefix
}: WorkflowFormProps) {
  const [name, setName] = useState(initialValue);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim());
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4 py-2'>
      <div className='space-y-2'>
        <Label htmlFor={`${idPrefix}-name`}>Workflow Name</Label>
        <Input
          id={`${idPrefix}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={placeholder}
          disabled={isPending}
          autoFocus
        />
      </div>
      <DialogFooter>
        <Button
          type='button'
          variant='outline'
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type='submit' disabled={isPending || !name.trim()}>
          {isPending ? (
            <>
              <Loader2 className='size-4 animate-spin' />
              {pendingSubmitLabel}
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
