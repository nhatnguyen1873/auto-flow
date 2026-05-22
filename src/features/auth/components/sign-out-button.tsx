'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';

import { routes } from '@/lib/routes';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success('Successfully signed out');
          router.push(routes.auth.signIn());
        },
        onError: (ctx) => {
          toast.error(ctx.error.message || 'Failed to sign out');
          setIsPending(false);
        }
      }
    });
  };

  return (
    <Button variant='destructive' onClick={handleSignOut} disabled={isPending}>
      {isPending ? (
        <Spinner className='mr-2 h-4 w-4' />
      ) : (
        <LogOut className='mr-2 h-4 w-4' />
      )}
      Log out
    </Button>
  );
}
