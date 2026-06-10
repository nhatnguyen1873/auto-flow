'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useReactFlow } from '@xyflow/react';
import { toast } from 'sonner';
import { CreditCard, Copy, Check, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent,
  FieldDescription
} from '@/components/ui/field';
import { envClient } from '@/lib/env-client';

const stripeSchema = z.object({
  variableName: z
    .string()
    .trim()
    .min(1, 'Variable name is required')
    .regex(
      /^[a-zA-Z_][a-zA-Z0-9_]*$/,
      'Variable name must only contain letters, numbers, and underscores, and cannot start with a number.'
    ),
  eventTypes: z
    .string()
    .trim()
    .min(1, 'At least one event type or "*" is required')
});

export type StripeData = z.infer<typeof stripeSchema>;

interface StripeTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  initialData?: Partial<StripeData>;
}

const COMMON_EVENTS = [
  { label: 'All Events', value: '*' },
  { label: 'Checkout Session Completed', value: 'checkout.session.completed' },
  { label: 'Payment Intent Succeeded', value: 'payment_intent.succeeded' },
  { label: 'Customer Created', value: 'customer.created' },
  { label: 'Invoice Paid', value: 'invoice.paid' }
];

export function StripeTriggerDialog({
  open,
  onOpenChange,
  nodeId,
  initialData
}: StripeTriggerDialogProps) {
  const params = useParams<{ workflowId: string }>();
  const workflowId = params?.workflowId ?? 'unknown';
  const { setNodes } = useReactFlow();

  const webhookUrl = useMemo(
    () =>
      `${envClient.NEXT_PUBLIC_APP_URL}/api/webhooks/stripe?workflowId=${workflowId}&nodeId=${nodeId}`,
    [workflowId, nodeId]
  );

  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!copiedUrl) return;
    const timer = setTimeout(() => setCopiedUrl(false), 2000);
    return () => clearTimeout(timer);
  }, [copiedUrl]);

  const handleCopyUrl = useCallback(() => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
    toast.success('Stripe webhook URL copied to clipboard');
  }, [webhookUrl]);

  const form = useForm({
    defaultValues: {
      variableName: initialData?.variableName ?? 'stripeEvent',
      eventTypes: initialData?.eventTypes ?? '*'
    },
    validators: {
      onChange: stripeSchema
    },
    onSubmit: async ({ value }) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: value.variableName,
                eventTypes: value.eventTypes
              }
            };
          }
          return node;
        })
      );
      toast.success('Stripe trigger configured successfully');
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-500 shadow-2xs'>
              <CreditCard className='h-5 w-5' />
            </div>
            <div>
              <DialogTitle>Stripe Trigger Settings</DialogTitle>
              <DialogDescription>
                Configure the Stripe webhook filter events and capture incoming
                payloads.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          className='flex min-h-0 flex-1 flex-col'
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className='flex-1 overflow-y-auto px-6 py-2'>
            <div className='space-y-6'>
              {/* Webhook URL configuration */}
              <div className='space-y-2'>
                <h4 className='text-foreground text-xs font-semibold tracking-wider uppercase'>
                  Webhook Endpoint URL
                </h4>
                <p className='text-muted-foreground text-[11px] leading-snug'>
                  Register this URL in your Stripe developer dashboard to
                  receive live event notifications.
                </p>
                <div className='mt-2 flex items-center gap-2'>
                  <Input
                    readOnly
                    value={webhookUrl}
                    className='font-mono text-xs select-all'
                  />
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    onClick={handleCopyUrl}
                    aria-label='Copy Webhook URL'
                  >
                    {copiedUrl ? (
                      <Check className='h-4 w-4 scale-110 text-emerald-500 transition-transform duration-200' />
                    ) : (
                      <Copy className='h-4 w-4' />
                    )}
                  </Button>
                </div>
              </div>

              {/* Form fields */}
              <div className='flex flex-col gap-5 border-t pt-4'>
                <form.Field name='variableName'>
                  {(field) => {
                    const isInvalid = !!(
                      field.state.meta.isTouched && !field.state.meta.isValid
                    );
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={`${nodeId}-variable-name`}>
                          Variable Name
                        </FieldLabel>
                        <FieldContent>
                          <Input
                            id={`${nodeId}-variable-name`}
                            placeholder='e.g., stripeEvent'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                          />
                          <FieldDescription>
                            Reference the event payload fields in downstream
                            nodes (e.g.,{' '}
                            <code>{`{{stripeEvent.data.object.amount}}`}</code>
                            ).
                          </FieldDescription>
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </FieldContent>
                      </Field>
                    );
                  }}
                </form.Field>

                <form.Field name='eventTypes'>
                  {(field) => {
                    const isInvalid = !!(
                      field.state.meta.isTouched && !field.state.meta.isValid
                    );
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={`${nodeId}-event-types`}>
                          Stripe Event Types
                        </FieldLabel>
                        <FieldContent>
                          <Input
                            id={`${nodeId}-event-types`}
                            placeholder='e.g., payment_intent.succeeded, checkout.session.completed'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                          />
                          <FieldDescription>
                            Comma-separated list of event types to trigger on.
                            Use <code>*</code> to trigger on all event payloads.
                          </FieldDescription>

                          {/* Quick-add Badges */}
                          <div className='mt-2.5 flex flex-wrap gap-1.5'>
                            {COMMON_EVENTS.map((evt) => {
                              const isSelected = (field.state.value || '')
                                .split(',')
                                .map((v) => v.trim())
                                .includes(evt.value);
                              return (
                                <button
                                  key={evt.value}
                                  type='button'
                                  onClick={() => {
                                    if (evt.value === '*') {
                                      field.handleChange('*');
                                      return;
                                    }
                                    const currentValues = (
                                      field.state.value || ''
                                    )
                                      .split(',')
                                      .map((v) => v.trim())
                                      .filter((v) => v !== '' && v !== '*');
                                    if (currentValues.includes(evt.value)) {
                                      const filtered = currentValues.filter(
                                        (v) => v !== evt.value
                                      );
                                      field.handleChange(
                                        filtered.length > 0
                                          ? filtered.join(', ')
                                          : '*'
                                      );
                                    } else {
                                      currentValues.push(evt.value);
                                      field.handleChange(
                                        currentValues.join(', ')
                                      );
                                    }
                                  }}
                                  className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                                    isSelected
                                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                      : 'border-border hover:bg-muted bg-muted/30 text-muted-foreground'
                                  }`}
                                >
                                  {evt.label}
                                </button>
                              );
                            })}
                          </div>

                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </FieldContent>
                      </Field>
                    );
                  }}
                </form.Field>
              </div>

              {/* Setup Guide */}
              <div className='space-y-3 border-t pt-4'>
                <h4 className='text-foreground flex items-center gap-1 text-xs font-semibold tracking-wider uppercase'>
                  <Info className='text-muted-foreground h-3.5 w-3.5' /> Setup
                  Guide
                </h4>
                <div className='space-y-2 text-xs'>
                  <div className='bg-muted/10 flex gap-3 rounded-xl border p-3'>
                    <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                      1
                    </span>
                    <p className='text-muted-foreground leading-relaxed'>
                      Log in to your <strong>Stripe Dashboard</strong> and go to{' '}
                      <strong>Developers &gt; Webhooks</strong>.
                    </p>
                  </div>
                  <div className='bg-muted/10 flex gap-3 rounded-xl border p-3'>
                    <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                      2
                    </span>
                    <p className='text-muted-foreground leading-relaxed'>
                      Click <strong>Add endpoint</strong>, paste the{' '}
                      <strong>Webhook Endpoint URL</strong> copied above, and
                      select your events.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className='bg-muted/10 border-t p-6 pt-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <form.Subscribe selector={(state) => [state.isSubmitting]}>
              {([isSubmitting]) => (
                <Button type='submit' disabled={isSubmitting}>
                  Save Settings
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
