'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { toast } from 'sonner';

import { routes } from '@/lib/routes';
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
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleSubmitting(true);
    await authClient.signIn.social(
      {
        provider: 'google',
        callbackURL: redirectUrl || routes.root()
      },
      {
        onError: (ctx) => {
          toast.error(ctx.error.message || 'Failed to sign up with Google.');
          setIsGoogleSubmitting(false);
        }
      }
    );
  };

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
            router.push(redirectUrl || routes.root());
          }
        }
      );
    }
  });

  const signInLink = routes.auth.signIn(redirectUrl);

  return (
    <div className='bg-background flex min-h-screen w-full items-center justify-center px-4 transition-colors duration-300'>
      <div className='border-border bg-card/90 text-card-foreground flex w-full max-w-md flex-col gap-6 rounded-3xl border py-6 text-sm shadow-xl backdrop-blur-md'>
        <div className='grid auto-rows-min items-start gap-1.5 px-6 text-center'>
          <div>
            <h1 className='font-heading text-foreground text-2xl font-bold tracking-tight'>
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
                        disabled={isSubmitting || isGoogleSubmitting}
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
                        disabled={isSubmitting || isGoogleSubmitting}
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
                        disabled={isSubmitting || isGoogleSubmitting}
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
                        disabled={isSubmitting || isGoogleSubmitting}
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
                  disabled={!canSubmit || isSubmitting || isGoogleSubmitting}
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

            <div className='relative my-1 flex items-center justify-center text-xs uppercase'>
              <span className='bg-card text-muted-foreground z-10 px-2'>
                Or continue with
              </span>
              <div className='absolute inset-0 flex items-center'>
                <span className='border-border w-full border-t' />
              </div>
            </div>

            <Button
              id='google-sign-up'
              type='button'
              variant='outline'
              className='w-full'
              disabled={isSubmitting || isGoogleSubmitting}
              onClick={handleGoogleSignIn}
            >
              {isGoogleSubmitting ? (
                <>
                  <Spinner className='text-foreground' />
                  Connecting...
                </>
              ) : (
                <>
                  <svg
                    className='mr-2 h-4 w-4'
                    aria-hidden='true'
                    focusable='false'
                    role='img'
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 24 24'
                  >
                    <path
                      d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
                      fill='#4285F4'
                    />
                    <path
                      d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                      fill='#34A853'
                    />
                    <path
                      d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z'
                      fill='#FBBC05'
                    />
                    <path
                      d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z'
                      fill='#EA4335'
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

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
