'use client';

import { useState } from 'react';
import type { MouseEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { TRPCClientError } from '@trpc/client';

import { authClient } from '@/lib/auth-client';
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

export function useUpgradeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handleUpgrade = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      setIsUpgrading(true);
      await authClient.checkout({
        slug: 'Auto-Flow',
        successUrl: window.location.href,
        returnUrl: window.location.href
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to initiate checkout';
      toast.error(message);
      setIsUpgrading(false);
    }
  };

  const handleForbiddenError = (error: unknown): boolean => {
    if (!error) return false;

    // Check if it's a TRPCClientError
    if (error instanceof TRPCClientError) {
      if (
        error.shape?.code === 'FORBIDDEN' ||
        error.data?.code === 'FORBIDDEN'
      ) {
        setIsOpen(true);
        return true;
      }
    }

    return false;
  };

  const UpgradeModal = (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Upgrade to Pro</AlertDialogTitle>
          <AlertDialogDescription>
            You need an active subscription to perform this action. Upgrade to
            Pro to unlock all features.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isUpgrading}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleUpgrade} disabled={isUpgrading}>
            {isUpgrading ? (
              <>
                <Loader2 className='size-4 animate-spin' />
                Upgrading...
              </>
            ) : (
              'Upgrade'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return {
    handleForbiddenError,
    UpgradeModal
  };
}
