import type { Metadata } from 'next';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Executions'
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ExecutionsPage({ searchParams }: PageProps) {
  await requireAuthWithRedirect(searchParams, routes.dashboard.executions());

  return (
    <div className='border-border/60 bg-card flex flex-1 items-center justify-center rounded-xl border border-dashed p-8 shadow-2xs'>
      <h1 className='text-muted-foreground font-sans text-2xl font-semibold tracking-tight'>
        Executions
      </h1>
    </div>
  );
}
