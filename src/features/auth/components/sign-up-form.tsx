'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { toast } from 'sonner';

import { authClient } from '@/lib/auth-client';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const signUpSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name is required')
      .min(2, 'Name must be at least 2 characters'),
    email: z.email('Invalid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
    confirmPassword: z.string().min(1, 'Confirm password is required')
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword']
  });

interface SignUpFormProps {
  redirectUrl?: string;
}

export function SignUpForm({ redirectUrl }: SignUpFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    },
    validators: {
      onChange: signUpSchema
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      await authClient.signUp.email(
        {
          email: value.email,
          password: value.password,
          name: value.name
        },
        {
          onError: (ctx) => {
            toast.error(
              ctx.error.message || 'Failed to create account. Please try again.'
            );
            setIsSubmitting(false);
          },
          onSuccess: () => {
            toast.success('Account created successfully!');
            router.push(redirectUrl || '/');
          }
        }
      );
    }
  });

  const signInLink = redirectUrl
    ? `/sign-in?redirectUrl=${encodeURIComponent(redirectUrl)}`
    : '/sign-in';

  return (
    <div className='bg-background flex min-h-screen w-full items-center justify-center px-4 transition-colors duration-300'>
      <div className='border-border bg-card/90 text-card-foreground flex w-full max-w-md flex-col gap-6 rounded-3xl border py-6 text-sm shadow-xl backdrop-blur-md'>
        <div className='grid auto-rows-min items-start gap-1.5 px-6 text-center'>
          <div>
            <h1 className='text-foreground text-2xl font-bold tracking-tight'>
              Create an Account
            </h1>
          </div>
          <p className='text-muted-foreground text-sm'>
            Enter your details below to sign up for Auto Flow
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className='flex flex-col gap-6'
        >
          <div className='flex flex-col gap-4 px-6'>
            <form.Field name='name'>
              {(field) => {
                const isInvalid = !!(
                  field.state.meta.isTouched && !field.state.meta.isValid
                );
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor='sign-up-name'>Full Name</FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-up-name'
                        type='text'
                        placeholder='John Doe'
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={isInvalid}
                        autoComplete='name'
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name='email'>
              {(field) => {
                const isInvalid = !!(
                  field.state.meta.isTouched && !field.state.meta.isValid
                );
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor='sign-up-email'>
                      Email Address
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-up-email'
                        type='email'
                        placeholder='name@example.com'
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={isInvalid}
                        autoComplete='email'
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name='password'>
              {(field) => {
                const isInvalid = !!(
                  field.state.meta.isTouched && !field.state.meta.isValid
                );
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor='sign-up-password'>Password</FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-up-password'
                        type='password'
                        placeholder='••••••••'
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={isInvalid}
                        autoComplete='new-password'
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name='confirmPassword'>
              {(field) => {
                const isInvalid = !!(
                  field.state.meta.isTouched && !field.state.meta.isValid
                );
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor='sign-up-confirm-password'>
                      Confirm Password
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-up-confirm-password'
                        type='password'
                        placeholder='••••••••'
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={isInvalid}
                        autoComplete='new-password'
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
          <div className='flex flex-col gap-4 px-6'>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit]) => (
                <Button
                  id='sign-up-submit'
                  type='submit'
                  className='w-full'
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner className='text-primary-foreground' />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              )}
            </form.Subscribe>
            <p className='text-muted-foreground text-center text-xs'>
              Already have an account?{' '}
              <Link
                href={signInLink}
                className='text-primary font-semibold underline underline-offset-4 hover:opacity-80'
              >
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
