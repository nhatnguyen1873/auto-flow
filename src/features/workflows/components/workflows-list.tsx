'use client';

import { Suspense } from 'react';

import {
  WorkflowsTable,
  WorkflowsTableSkeleton
} from '@/features/workflows/components/workflows-table';
import { WorkflowsPagination } from '@/features/workflows/components/workflows-pagination';
import { WorkflowsHeader } from '@/features/workflows/components/workflows-header';
import { WorkflowsSearch } from '@/features/workflows/components/workflows-search';

export function WorkflowsList() {
  return (
    <div className='flex flex-1 flex-col gap-6'>
      {/* Header */}
      <WorkflowsHeader />

      {/* Search and filter bar */}
      <WorkflowsSearch />

      {/* Main workflows content */}
      <Suspense fallback={<WorkflowsTableSkeleton />}>
        <WorkflowsTable />
      </Suspense>

      {/* Pagination Controls */}
      <WorkflowsPagination />
    </div>
  );
}
