import { Suspense } from 'react';
import {
  CredentialsTable,
  CredentialsTableSkeleton
} from '@/features/credentials/components/credentials-table';
import { CredentialsPagination } from '@/features/credentials/components/credentials-pagination';
import { CredentialsHeader } from '@/features/credentials/components/credentials-header';
import { CredentialsSearch } from '@/features/credentials/components/credentials-search';

export function CredentialsList() {
  return (
    <div className='flex flex-1 flex-col gap-6'>
      {/* Header */}
      <CredentialsHeader />

      {/* Search and filter bar */}
      <CredentialsSearch />

      {/* Main credentials content */}
      <Suspense fallback={<CredentialsTableSkeleton />}>
        <CredentialsTable />
        <CredentialsPagination />
      </Suspense>
    </div>
  );
}
