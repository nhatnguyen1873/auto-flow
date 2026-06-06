'use client';

import { useState } from 'react';
import type { SubmitEventHandler } from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DialogFooter } from '@/components/ui/dialog';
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
  FieldContent
} from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { CredentialType } from '@/generated/prisma/enums';
import type { CredentialType as CredentialTypeType } from '@/generated/prisma/enums';

const PROVIDERS = [
  { value: CredentialType.OPENAI, label: 'OpenAI' },
  { value: CredentialType.ANTHROPIC, label: 'Anthropic' },
  { value: CredentialType.GEMINI, label: 'Gemini' }
] as const;

export const baseSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum([
    CredentialType.OPENAI,
    CredentialType.ANTHROPIC,
    CredentialType.GEMINI
  ]),
  value: z.string().min(1, 'API key/secret is required')
});

export const extendedSchema = baseSchema.extend({
  value: z.string()
});

export type CredentialFormValues = z.infer<typeof extendedSchema>;

interface CredentialFormProps {
  initialValues?: CredentialFormValues;
  onSubmit: (data: CredentialFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
  submitLabel: string;
  pendingSubmitLabel: string;
  idPrefix: string;
  isUpdate?: boolean;
}

export function CredentialForm({
  initialValues,
  onSubmit,
  onCancel,
  isPending = false,
  submitLabel,
  pendingSubmitLabel,
  idPrefix,
  isUpdate = false
}: CredentialFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const schema = isUpdate ? extendedSchema : baseSchema;

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? '',
      type: initialValues?.type ?? PROVIDERS[0].value,
      value: initialValues?.value ?? ''
    },
    validators: {
      onChange: schema
    },
    onSubmit: async ({ value }) => {
      onSubmit({
        name: value.name,
        type: value.type,
        value: value.value.trim()
      });
    }
  });

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4 py-2'>
      {/* Credential Name */}
      <form.Field name='name'>
        {(field) => {
          const isInvalid = !!(
            field.state.meta.isTouched && !field.state.meta.isValid
          );
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel htmlFor={`${idPrefix}-name`}>
                Credential Name <span className='text-destructive'>*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id={`${idPrefix}-name`}
                  value={field.state.value ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder='e.g., My OpenAI API Key'
                  disabled={isPending}
                  autoFocus
                  required
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldContent>
            </Field>
          );
        }}
      </form.Field>

      {/* Provider Type */}
      <form.Field name='type'>
        {(field) => {
          const isInvalid = !!(
            field.state.meta.isTouched && !field.state.meta.isValid
          );
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel htmlFor={`${idPrefix}-type`}>
                Provider Type <span className='text-destructive'>*</span>
              </FieldLabel>
              <FieldContent>
                <Select
                  value={field.state.value}
                  onValueChange={(val) =>
                    field.handleChange(val as CredentialTypeType)
                  }
                  disabled={isPending}
                >
                  <SelectTrigger id={`${idPrefix}-type`} className='w-full'>
                    <SelectValue placeholder='Select provider' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {PROVIDERS.map((provider) => (
                        <SelectItem key={provider.value} value={provider.value}>
                          {provider.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldContent>
            </Field>
          );
        }}
      </form.Field>

      {/* Credential Secret Value */}
      <form.Field name='value'>
        {(field) => {
          const isInvalid = !!(
            field.state.meta.isTouched && !field.state.meta.isValid
          );
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel htmlFor={`${idPrefix}-value`}>
                {isUpdate ? (
                  'API Key / Secret (Optional)'
                ) : (
                  <>
                    API Key / Secret <span className='text-destructive'>*</span>
                  </>
                )}
              </FieldLabel>
              <FieldContent>
                <InputGroup className='w-full'>
                  <InputGroupInput
                    id={`${idPrefix}-value`}
                    type={showPassword ? 'text' : 'password'}
                    value={field.state.value ?? ''}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder={
                      isUpdate
                        ? '•••••••• (leave blank to keep unchanged)'
                        : 'Enter your API key or secret token'
                    }
                    disabled={isPending}
                    required={!isUpdate}
                    aria-invalid={isInvalid}
                  />
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isPending}
                      tabIndex={-1}
                      size='icon-xs'
                    >
                      {showPassword ? (
                        <EyeOff className='size-4' />
                      ) : (
                        <Eye className='size-4' />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldContent>
            </Field>
          );
        }}
      </form.Field>

      <DialogFooter className='pt-2'>
        <Button
          type='button'
          variant='outline'
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit]) => (
            <Button type='submit' disabled={isPending || !canSubmit}>
              {isPending ? (
                <>
                  <Loader2 className='size-4 animate-spin' />
                  {pendingSubmitLabel}
                </>
              ) : (
                submitLabel
              )}
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
