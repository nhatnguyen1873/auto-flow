'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useReactFlow } from '@xyflow/react';
import { toast } from 'sonner';
import { Hash, Info } from 'lucide-react';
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

const slackSchema = z.object({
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
      (val) => val.includes('slack.com'),
      'URL must be a valid Slack webhook URL (containing slack.com)'
    ),
  content: z.string().min(1, 'Message content is required'),
  username: z.string().trim(),
  iconEmoji: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^:[a-zA-Z0-9_+-]+:$/.test(val),
      'Icon emoji must be in standard Slack emoji format, e.g., :robot_face:'
    )
});

export type SlackData = z.infer<typeof slackSchema>;

interface SlackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  initialData?: Partial<SlackData>;
}

export function SlackDialog({
  open,
  onOpenChange,
  nodeId,
  initialData
}: SlackDialogProps) {
  const { setNodes } = useReactFlow();

  const form = useForm({
    defaultValues: {
      variableName: initialData?.variableName ?? 'slackResponse',
      webhookUrl: initialData?.webhookUrl ?? '',
      content: initialData?.content ?? '',
      username: initialData?.username ?? '',
      iconEmoji: initialData?.iconEmoji ?? ''
    },
    validators: {
      onChange: slackSchema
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
                iconEmoji: value.iconEmoji || undefined
              }
            };
          }
          return node;
        })
      );
      toast.success('Slack action configured successfully');
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5 text-rose-500 shadow-2xs'>
              <Hash className='h-5 w-5' />
            </div>
            <div>
              <DialogTitle className='text-lg font-semibold tracking-tight'>
                Configure Slack Message
              </DialogTitle>
              <DialogDescription className='text-muted-foreground mt-0.5 text-xs'>
                Set up Webhook destination and construct dynamic notification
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
                          placeholder='e.g., slackResponse'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <FieldDescription>
                          Reference this node&apos;s output in subsequent blocks
                          (e.g., <code>{`{{slackResponse.success}}`}</code>).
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
                          placeholder='https://hooks.slack.com/services/T.../B.../...'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <FieldDescription>
                          Slack incoming webhook URL generated from your Slack
                          App dashboard.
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
                          fields.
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
                            Bot Name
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

                  <form.Field name='iconEmoji'>
                    {(field) => {
                      const isInvalid = !!(
                        field.state.meta.isTouched && !field.state.meta.isValid
                      );
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={`${nodeId}-icon-emoji`}>
                            Bot Icon Emoji
                          </FieldLabel>
                          <FieldContent>
                            <Input
                              id={`${nodeId}-icon-emoji`}
                              placeholder='e.g., :robot_face:'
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
