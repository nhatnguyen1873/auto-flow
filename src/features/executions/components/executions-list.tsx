import { Suspense } from 'react';
import { ExecutionsHeader } from '@/features/executions/components/executions-header';
import { ExecutionsSearch } from '@/features/executions/components/executions-search';
import {
  ExecutionsTable,
  ExecutionsTableSkeleton
} from '@/features/executions/components/executions-table';
import { ExecutionsPagination } from '@/features/executions/components/executions-pagination';

export function ExecutionsList() {
  return (
    <div className='flex flex-1 flex-col gap-6'>
      {/* Page Header */}
      <ExecutionsHeader />

      {/* Filter and Search controls */}
      <ExecutionsSearch />

      {/* Main Content with Suspense Loading Skeletons */}
      <Suspense fallback={<ExecutionsTableSkeleton />}>
        <div className='flex flex-col gap-4'>
          <ExecutionsTable />
          <ExecutionsPagination />
        </div>
      </Suspense>
    </div>
  );
}
