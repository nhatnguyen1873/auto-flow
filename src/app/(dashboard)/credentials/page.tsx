import type { Metadata } from 'next';
import { createSearchParamsCache } from 'nuqs/server';
import { requireAuthWithRedirect } from '@/utils/auth-guard';
import { routes } from '@/lib/routes';
import { trpc, HydrateClient, prefetch } from '@/trpc/server';
import { credentialSearchParamsParsers } from '@/features/credentials/search-params';
import { CredentialsList } from '@/features/credentials/components/credentials-list';

export const metadata: Metadata = {
  title: 'Credentials'
};

const credentialSearchParamsCache = createSearchParamsCache(
  credentialSearchParamsParsers
);

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CredentialsPage({ searchParams }: PageProps) {
  await requireAuthWithRedirect(searchParams, routes.dashboard.credentials());

  const params = await credentialSearchParamsCache.parse(searchParams);

  prefetch(
    trpc.credential.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined
    })
  );

  return (
    <HydrateClient>
      <CredentialsList />
    </HydrateClient>
  );
}
