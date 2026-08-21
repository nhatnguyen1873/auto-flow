'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination';

import { useExecutionSearchParams } from '@/features/executions/hooks/use-execution-search-params';
import { getPageNumbers } from '@/lib/pagination';

export function ExecutionsPagination() {
  const [params, setParams] = useExecutionSearchParams();
  const trpc = useTRPC();

  const { data } = useSuspenseQuery(
    trpc.execution.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined,
      status: (params.status as 'RUNNING' | 'SUCCESS' | 'FAILED') || undefined
    })
  );

  const totalPages = Math.ceil(data.total / params.size);
  const startEntry = (params.page - 1) * params.size + 1;
  const endEntry = Math.min(params.page * params.size, data.total);

  if (totalPages <= 1) return null;

  return (
    <div className='flex flex-col gap-4 px-2 py-1 sm:flex-row sm:items-center sm:justify-between'>
      <p className='text-muted-foreground text-center text-xs sm:text-left'>
        Showing{' '}
        <span className='text-foreground font-medium'>{startEntry}</span> to{' '}
        <span className='text-foreground font-medium'>{endEntry}</span> of{' '}
        <span className='text-foreground font-medium'>{data.total}</span>{' '}
        executions
      </p>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href='#'
              onClick={(e) => {
                e.preventDefault();
                if (params.page > 1) setParams({ page: params.page - 1 });
              }}
              className={
                params.page <= 1 ? 'pointer-events-none opacity-50' : undefined
              }
            />
          </PaginationItem>
          {getPageNumbers(params.page, totalPages).map((p, idx) => {
            if (p === 'ellipsis') {
              return (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              );
            }
            return (
              <PaginationItem key={p}>
                <PaginationLink
                  href='#'
                  isActive={p === params.page}
                  onClick={(e) => {
                    e.preventDefault();
                    setParams({ page: p });
                  }}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            );
          })}
          <PaginationItem>
            <PaginationNext
              href='#'
              onClick={(e) => {
                e.preventDefault();
                if (params.page < totalPages)
                  setParams({ page: params.page + 1 });
              }}
              className={
                params.page >= totalPages
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
