'use client';

import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

// Beautiful layout skeleton matching the page layout for Suspense fallback
export function WorkflowsListSkeleton() {
  return (
    <div className='flex flex-1 animate-pulse flex-col gap-6'>
      {/* Header Skeleton */}
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-col gap-2'>
          <Skeleton className='h-8 w-40' />
          <Skeleton className='h-4 w-72' />
        </div>
        <Skeleton className='h-9 w-36' />
      </div>

      {/* Search Bar Skeleton */}
      <div className='flex items-center gap-3'>
        <Skeleton className='h-9 w-full max-w-sm' />
      </div>

      {/* Table Skeleton */}
      <div className='border-border/40 bg-card/40 overflow-hidden rounded-2xl border backdrop-blur-[1px]'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Skeleton className='h-4 w-12' />
              </TableHead>
              <TableHead>
                <Skeleton className='h-4 w-16' />
              </TableHead>
              <TableHead>
                <Skeleton className='h-4 w-16' />
              </TableHead>
              <TableHead className='w-[80px]'></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className='flex items-center gap-3'>
                    <Skeleton className='size-9' />
                    <Skeleton className='h-4 w-44' />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className='h-4 w-20' />
                </TableCell>
                <TableCell>
                  <Skeleton className='h-4 w-20' />
                </TableCell>
                <TableCell className='text-right'>
                  <Skeleton className='ml-auto size-8' />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
