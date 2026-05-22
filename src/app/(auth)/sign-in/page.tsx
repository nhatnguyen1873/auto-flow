import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth';
import { routes } from '@/lib/routes';
import { SignInForm } from '@/features/auth/components/sign-in-form';

export const metadata: Metadata = {
  title: 'Sign In'
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SignInPage({ searchParams }: PageProps) {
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

  return <SignInForm redirectUrl={redirectUrl} />;
}
