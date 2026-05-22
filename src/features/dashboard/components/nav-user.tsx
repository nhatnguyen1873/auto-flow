'use client';

import { useRouter } from 'next/navigation';
import { ChevronsUpDown, LogOut } from 'lucide-react';
import { toast } from 'sonner';

import { routes } from '@/lib/routes';
import { authClient } from '@/lib/auth-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@/components/ui/sidebar';
import { useState } from 'react';

interface NavUserProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
  } | null;
}

export function NavUser({ user }: NavUserProps) {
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
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size='lg'>
              <Avatar size='sm'>
                <AvatarImage src={user?.image || undefined} alt={user?.name} />
                <AvatarFallback>
                  {user?.name?.slice(0, 2).toUpperCase() || 'US'}
                </AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-sm leading-tight'>
                <p className='truncate font-medium'>{user?.name}</p>
                <p className='text-muted-foreground truncate text-xs'>
                  {user?.email}
                </p>
              </div>
              <ChevronsUpDown className='size-4' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side='top'>
            <DropdownMenuItem
              disabled={isPending}
              variant='destructive'
              onClick={handleSignOut}
            >
              <LogOut className='size-4' />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
