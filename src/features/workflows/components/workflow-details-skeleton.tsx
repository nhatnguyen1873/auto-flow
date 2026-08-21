'use client';

import { Skeleton } from '@/components/ui/skeleton';

export function WorkflowDetailsSkeleton() {
  return (
    <div className='flex w-full flex-1 animate-pulse flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <Skeleton className='h-4 w-32' />
        <Skeleton className='h-8 w-64' />
        <Skeleton className='h-4 w-80' />
      </div>

      <div className='border-border/40 bg-card/40 h-[calc(100vh-12rem)] min-h-125 w-full flex-1 rounded-2xl border p-6'>
        <div className='flex items-center justify-between'>
          <Skeleton className='h-8 w-40' />
          <div className='flex gap-2'>
            <Skeleton className='h-8 w-24 rounded-full' />
            <Skeleton className='h-8 w-24 rounded-full' />
          </div>
        </div>
      </div>
    </div>
  );
}
