'use client';

import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function WorkflowDetailsSkeleton() {
  return (
    <div className='mx-auto flex w-full max-w-4xl flex-1 animate-pulse flex-col gap-6 py-6'>
      <div className='flex flex-col gap-2'>
        <Skeleton className='h-8 w-48' />
        <Skeleton className='h-4 w-72' />
      </div>

      <Card className='border-border/40 bg-card/40 rounded-2xl shadow-lg backdrop-blur-[1px]'>
        <CardHeader className='border-border/40 border-b pb-4'>
          <Skeleton className='h-6 w-36' />
          <Skeleton className='mt-1 h-4 w-60' />
        </CardHeader>
        <CardContent className='pt-6'>
          <Skeleton className='h-40 w-full rounded-xl' />
        </CardContent>
      </Card>
    </div>
  );
}
