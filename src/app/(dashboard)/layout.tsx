import type { ReactNode } from 'react';
import { headers, cookies } from 'next/headers';

import { auth } from '@/lib/auth';
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';

export default async function DashboardLayout({
  children
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  const cookieStore = await cookies();
  const sidebarState = cookieStore.get('sidebar_state');
  const defaultOpen = sidebarState ? sidebarState.value === 'true' : undefined;

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={session?.user ?? null} />
      <SidebarInset>
        <header className='border-border/40 flex h-16 shrink-0 items-center gap-2 border-b px-4 md:hidden'>
          <SidebarTrigger />
        </header>
        <main className='flex flex-1 flex-col gap-4 p-6'>{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
