'use client';

import { useState } from 'react';
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { formatDistanceToNow, format } from 'date-fns';
import { GitFork, MoreHorizontal, Edit2, Trash2, Loader2 } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { UpdateWorkflowDialog } from '@/features/workflows/components/update-workflow-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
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
  DropdownMenuItem
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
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
  const queryClient = useQueryClient();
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

  const deleteMutation = useMutation(
    trpc.workflow.remove.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow deleted successfully');
        setDeleteOpen(false);
        setDeleteId('');
        setDeleteName('');
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getMany.pathKey()
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to delete workflow');
      }
    })
  );

  const handleDeleteSubmit = () => {
    if (!deleteId) return;
    deleteMutation.mutate({ id: deleteId });
  };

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
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className='decoration-muted-foreground/35 hover:decoration-muted-foreground/60 cursor-help underline decoration-dotted underline-offset-4 transition-colors'>
                        {formatDistanceToNow(new Date(workflow.createdAt), {
                          addSuffix: true
                        })}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {format(new Date(workflow.createdAt), 'PPP p')}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </TableCell>
              <TableCell>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className='decoration-muted-foreground/35 hover:decoration-muted-foreground/60 cursor-help underline decoration-dotted underline-offset-4 transition-colors'>
                        {formatDistanceToNow(new Date(workflow.updatedAt), {
                          addSuffix: true
                        })}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {format(new Date(workflow.updatedAt), 'PPP p')}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </TableCell>
              <TableCell className='text-right'>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='icon-sm'>
                      <MoreHorizontal className='size-4' />
                      <span className='sr-only'>Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem
                      onClick={() => {
                        setRenameId(workflow.id);
                        setRenameName(workflow.name);
                      }}
                    >
                      <Edit2 className='text-muted-foreground size-3.5' />
                      Update name
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant='destructive'
                      onClick={() => {
                        setDeleteId(workflow.id);
                        setDeleteName(workflow.name);
                        setDeleteOpen(true);
                      }}
                    >
                      <Trash2 className='size-3.5' />
                      Delete workflow
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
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

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workflow</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{' '}
              <span className='text-foreground font-semibold'>
                &quot;{deleteName}&quot;
              </span>
              ? This action cannot be undone and will permanently delete the
              workflow.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant='destructive'
              onClick={handleDeleteSubmit}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className='size-4 animate-spin' />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
