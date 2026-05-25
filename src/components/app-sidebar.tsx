'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Workflow, KeyRound, Activity } from 'lucide-react';

import { routes } from '@/lib/routes';
import { NavUser } from '@/features/dashboard/components/nav-user';
import { SidebarBilling } from '@/features/dashboard/components/sidebar-billing';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail
} from '@/components/ui/sidebar';

interface UserProps {
  name: string;
  email: string;
  image?: string | null;
}

const navItems = [
  {
    title: 'Workflows',
    url: routes.dashboard.workflows(),
    icon: Workflow
  },
  {
    title: 'Credentials',
    url: routes.dashboard.credentials(),
    icon: KeyRound
  },
  {
    title: 'Executions',
    url: routes.dashboard.executions(),
    icon: Activity
  }
];

export function AppSidebar({ user }: { user: UserProps | null }) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size='lg'>
              <Link href={routes.dashboard.workflows()}>
                <div className='bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg'>
                  <Workflow className='size-4' />
                </div>
                <div className='grid flex-1 text-left text-sm leading-tight'>
                  <p className='truncate font-semibold'>Auto Flow</p>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <item.icon className='size-4' />
                        <p>{item.title}</p>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {user && <SidebarBilling />}
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
