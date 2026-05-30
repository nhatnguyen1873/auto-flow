'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { GitFork } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { UpdateWorkflowDialog } from '@/features/workflows/components/update-workflow-dialog';
import { DeleteWorkflowDialog } from '@/features/workflows/components/delete-workflow-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { WorkflowItemDropdown } from '@/features/workflows/components/workflow-item-dropdown';
import { DateTooltip } from '@/features/workflows/components/date-tooltip';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia
} from '@/components/ui/empty';

export function WorkflowsTableSkeleton() {
  return (
    <div className='border-border/40 bg-card/40 animate-pulse overflow-hidden rounded-2xl border backdrop-blur-[1px]'>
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
  );
}

import { useWorkflowSearchParams } from '@/features/workflows/hooks/use-workflow-search-params';

export function WorkflowsTable() {
  const [params, setParams] = useWorkflowSearchParams();
  const onClearSearch = () => setParams({ search: '', page: 1 });
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.workflow.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined
    })
  );

  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameName, setRenameName] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState('');
  const [deleteName, setDeleteName] = useState('');

  if (data.items.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <GitFork className='text-muted-foreground/80 size-5' />
          </EmptyMedia>
          <EmptyTitle>No workflows found</EmptyTitle>
          <EmptyDescription>
            {params.search
              ? `No workflows matched the search term "${params.search}".`
              : 'No workflows have been created yet.'}
          </EmptyDescription>
        </EmptyHeader>
        {params.search && (
          <EmptyContent>
            <Button variant='outline' onClick={onClearSearch}>
              Clear Search
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  return (
    <div className='border-border/40 bg-card/40 overflow-hidden rounded-2xl border shadow-xs backdrop-blur-[1px]'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead className='w-[80px]'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((workflow) => (
            <TableRow key={workflow.id} className='group'>
              <TableCell>
                <div className='flex items-center gap-3'>
                  <div className='bg-primary/5 text-primary border-primary/10 shadow-3xs group-hover:bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors'>
                    <GitFork className='size-4' />
                  </div>
                  <span className='max-w-[200px] truncate sm:max-w-[320px]'>
                    {workflow.name}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <DateTooltip date={workflow.createdAt} />
              </TableCell>
              <TableCell>
                <DateTooltip date={workflow.updatedAt} />
              </TableCell>
              <TableCell className='text-right'>
                <WorkflowItemDropdown
                  workflow={workflow}
                  onRename={(id, name) => {
                    setRenameId(id);
                    setRenameName(name);
                  }}
                  onDelete={(id, name) => {
                    setDeleteId(id);
                    setDeleteName(name);
                    setDeleteOpen(true);
                  }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Rename Dialog */}
      <UpdateWorkflowDialog
        open={renameId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRenameId(null);
            setRenameName('');
          }
        }}
        workflowId={renameId || ''}
        initialName={renameName}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteWorkflowDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) {
            setDeleteId('');
            setDeleteName('');
          }
        }}
        workflowId={deleteId}
        workflowName={deleteName}
      />
    </div>
  );
}
