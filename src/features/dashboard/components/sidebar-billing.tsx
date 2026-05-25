'use client';

import { useState } from 'react';
import { Sparkles, CreditCard, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { authClient } from '@/lib/auth-client';
import { useCustomerState } from '@/hooks/use-customer-state';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@/components/ui/sidebar';

export function SidebarBilling() {
  const { isPro, isLoading } = useCustomerState();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);

  const handleUpgrade = async () => {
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

  const handleBillingPortal = async () => {
    try {
      setIsOpeningPortal(true);
      await authClient.customer.portal();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to open billing portal';
      toast.error(message);
      setIsOpeningPortal(false);
    }
  };

  if (isLoading) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton disabled tooltip='Loading billing...'>
            <Loader2 className='size-4 animate-spin' />
            <span>Loading billing...</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      {!isPro ? (
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={handleUpgrade}
            disabled={isUpgrading || isOpeningPortal}
            tooltip='Upgrade to Pro'
          >
            {isUpgrading ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Sparkles className='size-4 fill-amber-500/20 text-amber-500' />
            )}
            <span>Upgrade to Pro</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ) : (
        <SidebarMenuItem>
          <SidebarMenuButton
            disabled
            tooltip='Pro Active'
            className='cursor-default bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400'
          >
            <Sparkles className='size-4 fill-emerald-500/20 text-emerald-500' />
            <span>Pro Active</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={handleBillingPortal}
          disabled={isUpgrading || isOpeningPortal}
          tooltip='Billing Portal'
        >
          {isOpeningPortal ? (
            <Loader2 className='size-4 animate-spin' />
          ) : (
            <CreditCard className='size-4' />
          )}
          <span>Billing Portal</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
