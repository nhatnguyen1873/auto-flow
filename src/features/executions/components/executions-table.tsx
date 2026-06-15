'use client';

import { useState } from 'react';
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import {
  Play,
  Eye,
  Trash2,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2
} from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { DateTooltip } from '@/features/workflows/components/date-tooltip';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia
} from '@/components/ui/empty';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import { useExecutionSearchParams } from '@/features/executions/hooks/use-execution-search-params';
import { DeleteExecutionDialog } from '@/features/executions/components/delete-execution-dialog';

export function ExecutionsTableSkeleton() {
  return (
    <div className='border-border/40 bg-card/40 animate-pulse overflow-hidden rounded-2xl border backdrop-blur-[1px]'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Skeleton className='h-4 w-24' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-16' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-20' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-16' />
            </TableHead>
            <TableHead className='w-20'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <div className='flex items-center gap-4'>
                  <Skeleton className='size-8 rounded-xl' />
                  <div className='space-y-2'>
                    <Skeleton className='h-4 w-32' />
                    <Skeleton className='h-4 w-48' />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className='h-4 w-20 rounded-full' />
              </TableCell>
              <TableCell>
                <Skeleton className='h-4 w-28' />
              </TableCell>
              <TableCell>
                <Skeleton className='h-4 w-12' />
              </TableCell>
              <TableCell className='text-right'>
                <Skeleton className='ml-auto size-8 rounded-lg' />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ExecutionsTable() {
  const [params, setParams] = useExecutionSearchParams();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const onClearSearch = () => setParams({ search: '', status: '', page: 1 });

  const { data } = useSuspenseQuery(
    trpc.execution.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined,
      status: (params.status as 'RUNNING' | 'SUCCESS' | 'FAILED') || undefined
    })
  );

  // Modal State
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState('');
  const [deleteWorkflowName, setDeleteWorkflowName] = useState('');

  // Rerun workflow mutation
  const rerunMutation = useMutation(
    trpc.workflow.execute.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow run execution triggered successfully');
        queryClient.invalidateQueries({
          queryKey: trpc.execution.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to trigger rerun');
      }
    })
  );

  const handleRerun = (workflowId: string) => {
    rerunMutation.mutate({ id: workflowId });
  };

  if (data.items.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <Activity className='text-muted-foreground/80 size-4' />
          </EmptyMedia>
          <EmptyTitle>No executions found</EmptyTitle>
          <EmptyDescription>
            {params.search || params.status
              ? 'No workflow runs matched the filter criteria.'
              : 'No workflows have been executed yet.'}
          </EmptyDescription>
        </EmptyHeader>
        {(params.search || params.status) && (
          <EmptyContent>
            <Button variant='outline' onClick={onClearSearch}>
              Clear Filters
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <Badge variant='secondary'>
            <CheckCircle2 className='size-4' />
            Success
          </Badge>
        );
      case 'FAILED':
        return (
          <Badge variant='destructive'>
            <XCircle className='size-4' />
            Failed
          </Badge>
        );
      case 'RUNNING':
        return (
          <Badge variant='outline' className='animate-pulse'>
            <Clock className='size-4 animate-spin duration-3000' />
            Running
          </Badge>
        );
      default:
        return <Badge variant='outline'>{status}</Badge>;
    }
  };

  const getDuration = (
    started: Date | string,
    completed: Date | string | null
  ) => {
    if (!completed) return 'Running';
    const start = new Date(started);
    const end = new Date(completed);
    const ms = end.getTime() - start.getTime();
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className='border-border/40 bg-card/40 overflow-hidden rounded-2xl border shadow-xs backdrop-blur-[1px]'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Workflow Run / ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead className='w-20'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((execution) => (
            <TableRow key={execution.id} className='group'>
              <TableCell>
                <div className='flex items-center gap-4'>
                  <div className='bg-primary/5 text-primary border-primary/10 shadow-3xs group-hover:bg-primary/10 flex size-8 shrink-0 items-center justify-center rounded-xl border transition-colors'>
                    <Activity className='size-4' />
                  </div>
                  <div className='flex min-w-0 flex-col'>
                    <span className='text-foreground max-w-50 truncate text-sm font-bold sm:max-w-75'>
                      {execution.workflow?.name}
                    </span>
                    <span className='text-muted-foreground truncate font-mono text-sm select-all'>
                      Run ID: {execution.id}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(execution.status)}</TableCell>
              <TableCell>
                <DateTooltip date={execution.startedAt} />
              </TableCell>
              <TableCell>
                <span className='text-muted-foreground font-mono text-sm'>
                  {getDuration(execution.startedAt, execution.completedAt)}
                </span>
              </TableCell>
              <TableCell>
                <div className='text-right'>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant='ghost' size='icon-sm'>
                        <MoreHorizontal className='size-4' />
                        <span className='sr-only'>Open actions menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuItem asChild>
                        <Link
                          href={routes.dashboard.executionDetails(execution.id)}
                        >
                          <Eye className='text-muted-foreground size-4' />
                          Inspect details
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleRerun(execution.workflowId)}
                        disabled={rerunMutation.isPending}
                      >
                        {rerunMutation.isPending ? (
                          <Loader2 className='size-4 animate-spin' />
                        ) : (
                          <Play className='text-muted-foreground size-4' />
                        )}
                        Rerun workflow
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant='destructive'
                        onClick={() => {
                          setDeleteId(execution.id);
                          setDeleteWorkflowName(
                            execution.workflow?.name || 'Workflow'
                          );
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className='size-4' />
                        Delete run log
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Delete Confirmation Dialog */}
      <DeleteExecutionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        executionId={deleteId}
        workflowName={deleteWorkflowName}
      />
    </div>
  );
}
