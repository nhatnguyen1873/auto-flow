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

function getPageNumbers(currentPage: number, totalPages: number) {
  const pages: (number | 'ellipsis')[] = [];

  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  pages.push(1);

  if (currentPage > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  let adjustedStart = start;
  let adjustedEnd = end;
  if (currentPage <= 3) {
    adjustedEnd = 4;
  } else if (currentPage >= totalPages - 2) {
    adjustedStart = totalPages - 3;
  }

  for (let i = adjustedStart; i <= adjustedEnd; i++) {
    if (i > 1 && i < totalPages) {
      pages.push(i);
    }
  }

  if (currentPage < totalPages - 2) {
    pages.push('ellipsis');
  }

  pages.push(totalPages);

  return pages;
}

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
    <div className='border-border/40 flex flex-col gap-4 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between'>
      <p className='text-muted-foreground text-center text-sm sm:text-left'>
        Showing <span className='text-foreground font-bold'>{startEntry}</span>{' '}
        to <span className='text-foreground font-bold'>{endEntry}</span> of{' '}
        <span className='text-foreground font-bold'>{data.total}</span>{' '}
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
