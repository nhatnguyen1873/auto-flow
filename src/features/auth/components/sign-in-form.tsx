'use client';

import { useState } from 'react';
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

const signInSchema = z.object({
  email: z.email('Invalid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
});

interface SignInFormProps {
  redirectUrl?: string;
}

export function SignInForm({ redirectUrl }: SignInFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    defaultValues: {
      email: '',
      password: ''
    },
    validators: {
      onChange: signInSchema
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      await authClient.signIn.email(
        {
          email: value.email,
          password: value.password,
          callbackURL: redirectUrl || '/'
        },
        {
          onError: (ctx) => {
            toast.error(
              ctx.error.message ||
                'Failed to sign in. Please check your credentials.'
            );
            setIsSubmitting(false);
          }
        }
      );
    }
  });

  const signUpLink = redirectUrl
    ? `/sign-up?redirectUrl=${encodeURIComponent(redirectUrl)}`
    : '/sign-up';

  return (
    <div className='bg-background flex min-h-screen w-full items-center justify-center px-4 transition-colors duration-300'>
      <div className='border-border bg-card/90 text-card-foreground flex w-full max-w-md flex-col gap-6 rounded-3xl border py-6 text-sm shadow-xl backdrop-blur-md'>
        <div className='grid auto-rows-min items-start gap-1.5 px-6 text-center'>
          <div>
            <h1 className='text-foreground text-2xl font-bold tracking-tight'>
              Sign In to Auto Flow
            </h1>
          </div>
          <p className='text-muted-foreground text-sm'>
            Enter your email and password to access your account
          </p>
        </div>
        <form
          className='flex flex-col gap-6'
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className='flex flex-col gap-4 px-6'>
            <form.Field name='email'>
              {(field) => {
                const isInvalid = !!(
                  field.state.meta.isTouched && !field.state.meta.isValid
                );
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor='sign-in-email'>
                      Email Address
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-in-email'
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
                    <FieldLabel htmlFor='sign-in-password'>Password</FieldLabel>
                    <FieldContent>
                      <Input
                        id='sign-in-password'
                        type='password'
                        placeholder='••••••••'
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={isSubmitting}
                        aria-invalid={isInvalid}
                        autoComplete='current-password'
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
                  id='sign-in-submit'
                  type='submit'
                  className='w-full'
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner className='text-primary-foreground' />
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              )}
            </form.Subscribe>
            <p className='text-muted-foreground text-center text-xs'>
              {"Don't have an account?"}{' '}
              <Link
                href={signUpLink}
                className='text-primary font-semibold underline underline-offset-4 hover:opacity-80'
              >
                Sign up
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
