'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useReactFlow } from '@xyflow/react';
import { toast } from 'sonner';
import { MessageSquare, Info } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent,
  FieldDescription
} from '@/components/ui/field';

const discordSchema = z.object({
  variableName: z
    .string()
    .trim()
    .min(1, 'Variable name is required')
    .regex(
      /^[a-zA-Z_][a-zA-Z0-9_]*$/,
      'Variable name must only contain letters, numbers, and underscores, and cannot start with a number.'
    ),
  webhookUrl: z
    .url('Must be a valid Webhook URL')
    .trim()
    .refine(
      (val) => val.includes('discord.com') || val.includes('discordapp.com'),
      'URL must be a valid Discord webhook URL'
    ),
  content: z.string().min(1, 'Message content is required'),
  username: z.string().trim(),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (val) =>
        !val ||
        val.startsWith('http://') ||
        val.startsWith('https://') ||
        val.startsWith('{{'),
      'Must be a valid URL or variable interpolation (e.g., {{avatarUrl}})'
    )
});

export type DiscordData = z.infer<typeof discordSchema>;

interface DiscordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  initialData?: Partial<DiscordData>;
}

export function DiscordDialog({
  open,
  onOpenChange,
  nodeId,
  initialData
}: DiscordDialogProps) {
  const { setNodes } = useReactFlow();

  const form = useForm({
    defaultValues: {
      variableName: initialData?.variableName ?? 'discordResponse',
      webhookUrl: initialData?.webhookUrl ?? '',
      content: initialData?.content ?? '',
      username: initialData?.username ?? '',
      avatarUrl: initialData?.avatarUrl ?? ''
    },
    validators: {
      onChange: discordSchema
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
                webhookUrl: value.webhookUrl,
                content: value.content,
                username: value.username || undefined,
                avatarUrl: value.avatarUrl || undefined
              }
            };
          }
          return node;
        })
      );
      toast.success('Discord action configured successfully');
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2.5 text-indigo-500 shadow-2xs'>
              <MessageSquare className='h-5 w-5' />
            </div>
            <div>
              <DialogTitle>Configure Discord Message</DialogTitle>
              <DialogDescription>
                Set up Webhook destination and construct dynamic Discord
                messages.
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
          <div className='flex-1 overflow-y-auto px-6'>
            <div className='flex flex-col gap-5 py-2'>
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
                          placeholder='e.g., discordResponse'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <FieldDescription>
                          Reference this node&apos;s output in subsequent blocks
                          (e.g., <code>{`{{discordResponse.success}}`}</code>).
                        </FieldDescription>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name='webhookUrl'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-webhook-url`}>
                        Webhook URL
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id={`${nodeId}-webhook-url`}
                          placeholder='https://discord.com/api/webhooks/...'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <FieldDescription>
                          Discord channel webhook URL generated from your
                          Channel Settings &gt; Integrations.
                        </FieldDescription>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name='content'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-content`}>
                        Message Content
                      </FieldLabel>
                      <FieldContent>
                        <Textarea
                          id={`${nodeId}-content`}
                          placeholder='Hello Team! A new lead was captured: {{trigger.email}}'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          className='min-h-28 font-mono text-sm leading-relaxed'
                        />
                        <FieldDescription>
                          Enter the text message to publish. Use{' '}
                          <code>{`{{variable}}`}</code> syntax to interpolate
                          fields. Supports standard Discord markdown styling.
                        </FieldDescription>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <div className='mt-2 border-t pt-4'>
                <h4 className='text-foreground mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase'>
                  <Info className='text-muted-foreground h-3.5 w-3.5' />
                  Bot Customization (Optional)
                </h4>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <form.Field name='username'>
                    {(field) => {
                      const isInvalid = !!(
                        field.state.meta.isTouched && !field.state.meta.isValid
                      );
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={`${nodeId}-username`}>
                            Bot Username
                          </FieldLabel>
                          <FieldContent>
                            <Input
                              id={`${nodeId}-username`}
                              placeholder='e.g., AutoFlow Bot'
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                            />
                            {isInvalid && (
                              <FieldError errors={field.state.meta.errors} />
                            )}
                          </FieldContent>
                        </Field>
                      );
                    }}
                  </form.Field>

                  <form.Field name='avatarUrl'>
                    {(field) => {
                      const isInvalid = !!(
                        field.state.meta.isTouched && !field.state.meta.isValid
                      );
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={`${nodeId}-avatar-url`}>
                            Bot Avatar Image URL
                          </FieldLabel>
                          <FieldContent>
                            <Input
                              id={`${nodeId}-avatar-url`}
                              placeholder='e.g., https://example.com/bot-avatar.png'
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                            />
                            {isInvalid && (
                              <FieldError errors={field.state.meta.errors} />
                            )}
                          </FieldContent>
                        </Field>
                      );
                    }}
                  </form.Field>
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
