'use client';

import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import type { Node, NodeProps } from '@xyflow/react';
import dynamic from 'next/dynamic';

import type { StripeData } from '@/features/workflows/components/nodes/stripe-trigger/stripe-trigger-dialog';
import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';

const StripeTriggerDialog = dynamic(
  () =>
    import('@/features/workflows/components/nodes/stripe-trigger/stripe-trigger-dialog').then(
      (mod) => mod.StripeTriggerDialog
    ),
  { ssr: false }
);

type StripeTriggerNodeProps = NodeProps<Node<Partial<StripeData>>>;

export function StripeTriggerNode(props: StripeTriggerNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const nodeId = props.id;
  const data = props.data;
  const eventTypes = data?.eventTypes;
  const variableName = data?.variableName;

  return (
    <>
      <TriggerNode
        {...props}
        name='Stripe Trigger'
        description='Triggers on selected Stripe webhooks/events.'
        icon={CreditCard}
        accentColor='border-emerald-500'
        onSettings={() => setIsDialogOpen(true)}
      >
        {eventTypes ? (
          <div className='bg-muted/20 mt-2 flex flex-col gap-2 rounded-2xl border p-2.5 text-xs'>
            <div className='flex items-center gap-1.5'>
              <span className='shrink-0 rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-600 dark:text-emerald-400'>
                STRIPE
              </span>
              <span className='text-muted-foreground text-[10px] font-semibold tracking-wider uppercase'>
                Webhook
              </span>
            </div>

            <div className='bg-muted/40 border-border/50 text-foreground/80 flex flex-wrap gap-1 rounded-lg border p-1.5 font-mono text-[10px] leading-normal'>
              {eventTypes === '*' ? (
                <span className='font-semibold text-emerald-600 italic dark:text-emerald-400'>
                  Listening on all events (*)
                </span>
              ) : (
                Array.from(
                  new Set(
                    eventTypes
                      .split(',')
                      .map((evt) => evt.trim())
                      .filter(Boolean)
                  )
                ).map((evt) => (
                  <span
                    key={evt}
                    className='bg-background rounded border px-1 py-0.5 text-[9px]'
                  >
                    {evt}
                  </span>
                ))
              )}
            </div>

            {variableName && (
              <div className='border-border/50 text-muted-foreground mt-0.5 flex items-center gap-1 border-t pt-1 text-[10px]'>
                <span>Assign:</span>
                <code className='bg-muted text-foreground max-w-32 truncate rounded px-1 py-0.5 font-mono font-semibold'>
                  {variableName}
                </code>
              </div>
            )}
          </div>
        ) : (
          <div className='text-muted-foreground mt-2 rounded-2xl border border-dashed p-2.5 text-center text-xs italic'>
            Not configured. Click settings to set up.
          </div>
        )}
      </TriggerNode>

      <StripeTriggerDialog
        key={`${nodeId}_${isDialogOpen}`}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        nodeId={nodeId}
        initialData={{
          variableName,
          eventTypes
        }}
      />
    </>
  );
}
