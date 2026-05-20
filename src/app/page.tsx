import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Workflow } from 'lucide-react';

import { auth } from '@/lib/auth';
import { SignOutButton } from '@/features/auth/components/sign-out-button';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    const urlParams = new URLSearchParams();
    for (const [key, value] of Object.entries(resolvedSearchParams)) {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => urlParams.append(key, v));
        } else {
          urlParams.append(key, value);
        }
      }
    }
    const searchString = urlParams.toString();
    const currentUrl = searchString ? `/?${searchString}` : '/';
    redirect(`/sign-in?redirectUrl=${encodeURIComponent(currentUrl)}`);
  }

  const { user } = session;

  return (
    <div className='bg-background flex min-h-screen flex-col font-sans transition-colors duration-200'>
      <header className='border-border bg-card/80 text-card-foreground sticky top-0 z-50 w-full border-b backdrop-blur-md'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-6'>
          <div className='flex items-center gap-2.5'>
            <div className='bg-primary text-primary-foreground shadow-primary/20 flex h-9 w-9 items-center justify-center rounded-xl shadow-lg'>
              <Workflow className='h-5 w-5' />
            </div>
            <span className='from-foreground to-muted-foreground bg-linear-to-r bg-clip-text text-xl font-bold tracking-tight text-transparent'>
              Auto Flow
            </span>
          </div>

          <div className='flex items-center gap-4'>
            <div className='hidden flex-col text-right sm:flex'>
              <span className='text-foreground text-sm font-medium'>
                {user.name}
              </span>
              <span className='text-muted-foreground text-xs'>
                {user.email}
              </span>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>
    </div>
  );
}
