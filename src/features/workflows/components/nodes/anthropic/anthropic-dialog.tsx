'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useReactFlow } from '@xyflow/react';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import { Brain, KeyRound, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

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
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent,
  FieldDescription
} from '@/components/ui/field';

const anthropicSchema = z.object({
  credentialId: z.string().trim().min(1, 'Anthropic credential is required'),
  model: z.string().trim().min(1, 'Model is required'),
  prompt: z.string().min(1, 'Prompt is required'),
  systemInstruction: z.string().trim(),
  temperature: z.number().min(0).max(1),
  maxOutputTokens: z
    .number()
    .int()
    .positive('Max tokens must be a positive integer')
    .or(z.undefined()),
  responseMimeType: z.enum(['text/plain', 'application/json']),
  variableName: z
    .string()
    .trim()
    .min(1, 'Variable name is required')
    .regex(
      /^[a-zA-Z_][a-zA-Z0-9_]*$/,
      'Variable name must only contain letters, numbers, and underscores, and cannot start with a number.'
    )
});

export type AnthropicData = z.infer<typeof anthropicSchema>;

const ANTHROPIC_MODELS = [
  {
    value: 'claude-3-5-sonnet-latest',
    label: 'Claude 3.5 Sonnet (Recommended)'
  },
  { value: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku' },
  { value: 'claude-3-opus-latest', label: 'Claude 3 Opus' }
] as const;

interface AnthropicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  initialData?: {
    credentialId?: string;
    model?: string;
    prompt?: string;
    systemInstruction?: string;
    temperature?: number;
    maxOutputTokens?: number;
    responseMimeType?: 'text/plain' | 'application/json';
    variableName?: string;
  };
}

export function AnthropicDialog({
  open,
  onOpenChange,
  nodeId,
  initialData
}: AnthropicDialogProps) {
  const { setNodes } = useReactFlow();
  const trpc = useTRPC();
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Fetch all credentials to filter for Anthropic credentials
  const { data: credentialsData, isLoading: isLoadingCredentials } = useQuery(
    trpc.credential.getMany.queryOptions(
      { page: 1, size: 100 },
      { enabled: open }
    )
  );

  const anthropicCredentials =
    credentialsData?.items.filter((c) => c.type === 'ANTHROPIC') ?? [];

  const form = useForm({
    defaultValues: {
      credentialId: initialData?.credentialId ?? '',
      model: initialData?.model ?? 'claude-3-5-sonnet-latest',
      prompt: initialData?.prompt ?? '',
      systemInstruction: initialData?.systemInstruction ?? '',
      temperature: initialData?.temperature ?? 0.7,
      maxOutputTokens: initialData?.maxOutputTokens ?? undefined,
      responseMimeType: initialData?.responseMimeType ?? 'text/plain',
      variableName: initialData?.variableName ?? 'anthropicResponse'
    },
    validators: {
      onChange: anthropicSchema
    },
    onSubmit: async ({ value }) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                credentialId: value.credentialId,
                model: value.model,
                prompt: value.prompt,
                systemInstruction: value.systemInstruction || undefined,
                temperature: value.temperature,
                maxOutputTokens: value.maxOutputTokens || undefined,
                responseMimeType: value.responseMimeType,
                variableName: value.variableName
              }
            };
          }
          return node;
        })
      );
      toast.success('Anthropic action configured successfully');
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-orange-500/20 bg-orange-500/10 p-2.5 text-orange-500 shadow-2xs'>
              <Brain className='h-5 w-5' />
            </div>
            <div>
              <DialogTitle>Configure Anthropic Claude</DialogTitle>
              <DialogDescription>
                Generate reasoning and text outputs using Anthropic Claude
                models.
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
              {/* Credentials Select */}
              <form.Field name='credentialId'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-credential-id`}>
                        Anthropic Credential Key
                      </FieldLabel>
                      <FieldContent>
                        {isLoadingCredentials ? (
                          <div className='text-muted-foreground flex items-center gap-2 py-2 text-xs'>
                            <Loader2 className='h-4 w-4 animate-spin text-orange-500' />
                            <span>Loading credentials...</span>
                          </div>
                        ) : anthropicCredentials.length === 0 ? (
                          <div className='flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400'>
                            <KeyRound className='mt-0.5 h-4 w-4 shrink-0' />
                            <div>
                              <p className='font-semibold'>
                                No Anthropic credentials configured
                              </p>
                              <p className='text-muted-foreground mt-1 leading-normal'>
                                Please add an Anthropic API Key in the{' '}
                                <a
                                  href='/credentials'
                                  target='_blank'
                                  rel='noreferrer'
                                  className='font-bold text-amber-800 underline hover:text-amber-900 dark:text-amber-300'
                                >
                                  Credentials tab
                                </a>{' '}
                                first, then refresh this settings page.
                              </p>
                            </div>
                          </div>
                        ) : (
                          <Select
                            value={field.state.value}
                            onValueChange={(val) => field.handleChange(val)}
                          >
                            <SelectTrigger
                              id={`${nodeId}-credential-id`}
                              className='w-full'
                            >
                              <SelectValue placeholder='Select Anthropic credential key' />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {anthropicCredentials.map((cred) => (
                                  <SelectItem key={cred.id} value={cred.id}>
                                    {cred.name}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        )}
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              {/* Model Select */}
              <form.Field name='model'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-model`}>Model</FieldLabel>
                      <FieldContent>
                        <Select
                          value={field.state.value}
                          onValueChange={(val) => field.handleChange(val)}
                        >
                          <SelectTrigger
                            id={`${nodeId}-model`}
                            className='w-full'
                          >
                            <SelectValue placeholder='Select Claude model' />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {ANTHROPIC_MODELS.map((model) => (
                                <SelectItem
                                  key={model.value}
                                  value={model.value}
                                >
                                  {model.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              {/* Prompt Textarea */}
              <form.Field name='prompt'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-prompt`}>
                        Prompt
                      </FieldLabel>
                      <FieldContent>
                        <Textarea
                          id={`${nodeId}-prompt`}
                          placeholder='Ask Claude anything. E.g., Summarize the user message: {{trigger.message}}'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          className='min-h-28 font-mono text-sm leading-relaxed'
                        />
                        <FieldDescription>
                          Use <code>{`{{variable}}`}</code> syntax to
                          interpolate fields from preceding actions.
                        </FieldDescription>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              {/* Output Variable Name */}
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
                          placeholder='e.g., anthropicResponse'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <FieldDescription>
                          Reference this node&apos;s output text in subsequent
                          blocks (e.g., <code>{`{{anthropicResponse}}`}</code>).
                        </FieldDescription>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              {/* Advanced Settings Toggle */}
              <div className='mt-2 border-t pt-4'>
                <button
                  type='button'
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className='flex cursor-pointer items-center gap-1 text-xs font-semibold text-orange-500 hover:underline'
                >
                  {showAdvanced ? (
                    <>
                      <ChevronUp className='h-3.5 w-3.5' />
                      Hide Advanced Options
                    </>
                  ) : (
                    <>
                      <ChevronDown className='h-3.5 w-3.5' />
                      Show Advanced Options
                    </>
                  )}
                </button>

                {showAdvanced && (
                  <div className='mt-4 flex flex-col gap-5 transition-all duration-300'>
                    {/* System Instruction */}
                    <form.Field name='systemInstruction'>
                      {(field) => {
                        const isInvalid = !!(
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid
                        );
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel
                              htmlFor={`${nodeId}-system-instruction`}
                            >
                              System Instructions
                            </FieldLabel>
                            <FieldContent>
                              <Textarea
                                id={`${nodeId}-system-instruction`}
                                placeholder='Set the persona/instructions for Claude. E.g., You are a friendly customer service agent.'
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) =>
                                  field.handleChange(e.target.value)
                                }
                                aria-invalid={isInvalid}
                                className='min-h-20'
                              />
                              <FieldDescription>
                                Guide the model&apos;s overall behavior, style,
                                and tone.
                              </FieldDescription>
                              {isInvalid && (
                                <FieldError errors={field.state.meta.errors} />
                              )}
                            </FieldContent>
                          </Field>
                        );
                      }}
                    </form.Field>

                    {/* Temperature Slider */}
                    <form.Field name='temperature'>
                      {(field) => {
                        const isInvalid = !!(
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid
                        );
                        return (
                          <Field data-invalid={isInvalid}>
                            <div className='mb-1 flex items-center justify-between'>
                              <FieldLabel
                                htmlFor={`${nodeId}-temperature`}
                                className='m-0'
                              >
                                Temperature
                              </FieldLabel>
                              <span className='bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono text-xs font-semibold'>
                                {field.state.value.toFixed(1)}
                              </span>
                            </div>
                            <FieldContent>
                              <Slider
                                id={`${nodeId}-temperature`}
                                value={[field.state.value]}
                                min={0}
                                max={1}
                                step={0.1}
                                onValueChange={(val) =>
                                  field.handleChange(val[0])
                                }
                              />
                              <FieldDescription>
                                Controls randomness: lower values are more
                                deterministic, higher values are more creative
                                (up to 1.0).
                              </FieldDescription>
                              {isInvalid && (
                                <FieldError errors={field.state.meta.errors} />
                              )}
                            </FieldContent>
                          </Field>
                        );
                      }}
                    </form.Field>

                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                      {/* Max Tokens input */}
                      <form.Field name='maxOutputTokens'>
                        {(field) => {
                          const isInvalid = !!(
                            field.state.meta.isTouched &&
                            !field.state.meta.isValid
                          );
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor={`${nodeId}-max-tokens`}>
                                Max Output Tokens (Optional)
                              </FieldLabel>
                              <FieldContent>
                                <Input
                                  id={`${nodeId}-max-tokens`}
                                  type='number'
                                  placeholder='e.g., 4096'
                                  value={field.state.value ?? ''}
                                  onBlur={field.handleBlur}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    field.handleChange(
                                      val === '' ? undefined : Number(val)
                                    );
                                  }}
                                  aria-invalid={isInvalid}
                                />
                                {isInvalid && (
                                  <FieldError
                                    errors={field.state.meta.errors}
                                  />
                                )}
                              </FieldContent>
                            </Field>
                          );
                        }}
                      </form.Field>

                      {/* Response Format Select */}
                      <form.Field name='responseMimeType'>
                        {(field) => {
                          const isInvalid = !!(
                            field.state.meta.isTouched &&
                            !field.state.meta.isValid
                          );
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor={`${nodeId}-mime-type`}>
                                Response Format
                              </FieldLabel>
                              <FieldContent>
                                <Select
                                  value={field.state.value}
                                  onValueChange={(val) =>
                                    field.handleChange(
                                      val as 'text/plain' | 'application/json'
                                    )
                                  }
                                >
                                  <SelectTrigger
                                    id={`${nodeId}-mime-type`}
                                    className='w-full'
                                  >
                                    <SelectValue placeholder='Select format' />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectItem value='text/plain'>
                                        Plain Text
                                      </SelectItem>
                                      <SelectItem value='application/json'>
                                        JSON Object
                                      </SelectItem>
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                                {isInvalid && (
                                  <FieldError
                                    errors={field.state.meta.errors}
                                  />
                                )}
                              </FieldContent>
                            </Field>
                          );
                        }}
                      </form.Field>
                    </div>
                  </div>
                )}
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
