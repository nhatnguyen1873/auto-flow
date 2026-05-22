import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth';
import { routes } from '@/lib/routes';
import { SignUpForm } from '@/features/auth/components/sign-up-form';

export const metadata: Metadata = {
  title: 'Sign Up'
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SignUpPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const redirectUrl =
    typeof resolvedSearchParams.redirectUrl === 'string'
      ? resolvedSearchParams.redirectUrl
      : undefined;

  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (session) {
    redirect(routes.root());
  }

  return <SignUpForm redirectUrl={redirectUrl} />;
}
