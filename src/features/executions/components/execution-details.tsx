'use client';

import {
  useSuspenseQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import toposort from 'toposort';
import { format } from 'date-fns';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Terminal,
  AlertTriangle,
  Settings,
  Database,
  Play,
  Trash2,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { DeleteExecutionDialog } from '@/features/executions/components/delete-execution-dialog';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';

interface ExecutionDetailsProps {
  executionId: string;
}

export function ExecutionDetails({ executionId }: ExecutionDetailsProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: execution } = useSuspenseQuery(
    trpc.execution.getOne.queryOptions({ id: executionId })
  );

  // Rerun workflow mutation
  const rerunMutation = useMutation(
    trpc.workflow.execute.mutationOptions({
      onSuccess: () => {
        toast.success('Workflow run execution triggered successfully');
        queryClient.invalidateQueries({
          queryKey: trpc.execution.getMany.pathKey()
        });
        queryClient.invalidateQueries({
          queryKey: trpc.execution.getOne.queryOptions({ id: executionId })
            .queryKey
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to trigger rerun');
      }
    })
  );

  const handleRerun = () => {
    if (!execution?.workflowId) return;
    rerunMutation.mutate({ id: execution.workflowId });
  };

  // Topologically sort nodes based on connections
  const sortedNodes = useMemo(() => {
    if (!execution?.workflow?.nodes) return [];
    const nodes = execution.workflow.nodes;
    const connections = execution.workflow.connections || [];
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const nodeIds = nodes.map((n) => n.id);
      const edges: Array<[string, string]> = connections.map((c) => [
        c.fromNodeId,
        c.toNodeId
      ]);
      const sortedIds = toposort.array(nodeIds, edges);
      return sortedIds
        .map((id) => nodes.find((n) => n.id === id))
        .filter((n): n is Exclude<typeof n, undefined> => !!n);
    } catch {
      // Return original order if there is any cycle or issue
      return nodes;
    }
  }, [execution]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <Badge variant='secondary'>
            <CheckCircle2 className='size-4 text-emerald-500' />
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
            <Clock className='size-4 animate-spin text-blue-500' />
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
    return `${(ms / 1000).toFixed(2)}s`;
  };

  // Node Output mapping from the JSON structure
  const nodeOutputs = useMemo(() => {
    if (!execution?.output) return {} as Record<string, unknown>;
    return (execution.output as Record<string, unknown>) ?? {};
  }, [execution]);

  return (
    <div className='flex flex-1 flex-col gap-6'>
      {/* Breadcrumb navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={routes.dashboard.executions()}>Executions</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Run Details</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <div className='border-border/40 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-2'>
          <div className='flex flex-wrap items-center gap-4'>
            <h1 className='font-heading text-foreground text-3xl font-semibold tracking-tight'>
              {execution.workflow?.name}
            </h1>
            {getStatusBadge(execution.status)}
          </div>
          <p className='text-muted-foreground font-mono text-sm select-all'>
            Run ID: {executionId}
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <Button variant='outline' asChild>
            <Link href={routes.dashboard.executions()}>
              <ArrowLeft className='size-4' />
              Back
            </Link>
          </Button>
          <Button
            variant='outline'
            onClick={handleRerun}
            disabled={rerunMutation.isPending}
          >
            {rerunMutation.isPending ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Play className='text-muted-foreground size-4' />
            )}
            Rerun Workflow
          </Button>
          <Button variant='destructive' onClick={() => setDeleteOpen(true)}>
            <Trash2 className='size-4' />
            Delete Log
          </Button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Left main area */}
        <div className='space-y-6 lg:col-span-2'>
          {/* FAILED Alert Callout */}
          {execution.status === 'FAILED' && execution.error && (
            <Alert variant='destructive'>
              <AlertTriangle className='size-4' />
              <AlertTitle>Execution Failed</AlertTitle>
              <AlertDescription>
                <div className='mt-2 space-y-2'>
                  <p className='text-sm font-bold'>{execution.error}</p>
                  {execution.errorStack && (
                    <div className='border-destructive/20 max-h-60 scrollbar-thin overflow-x-auto rounded-lg border bg-black/90 p-4'>
                      <pre className='font-mono text-sm leading-relaxed whitespace-pre text-red-200'>
                        {execution.errorStack}
                      </pre>
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue='steps' className='w-full'>
            <div className='flex w-full max-w-md'>
              <TabsList>
                <TabsTrigger value='steps'>Node Runs</TabsTrigger>
                <TabsTrigger value='raw'>Raw JSON</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value='steps' className='mt-4'>
              <div className='space-y-4'>
                <div className='flex items-center gap-2'>
                  <Terminal className='text-muted-foreground size-4' />
                  <h3 className='text-foreground text-sm font-bold tracking-tight'>
                    Execution Steps Order
                  </h3>
                </div>

                {sortedNodes.length === 0 ? (
                  <p className='text-muted-foreground text-sm italic'>
                    No execution steps configured.
                  </p>
                ) : (
                  <Accordion type='multiple'>
                    {sortedNodes.map((node, index) => {
                      if (node.type === 'INITIAL') return null;

                      // Determine status of this specific node run
                      const hasOutput = nodeOutputs[node.id] !== undefined;
                      const isFailedNode =
                        execution.error?.includes(node.id) ||
                        execution.error?.includes(node.name);

                      let nodeStatus:
                        | 'success'
                        | 'failed'
                        | 'running'
                        | 'pending' = 'pending';
                      if (hasOutput) {
                        nodeStatus = 'success';
                      } else if (isFailedNode) {
                        nodeStatus = 'failed';
                      } else if (execution.status === 'RUNNING') {
                        const prevNodeId = sortedNodes[index - 1]?.id;
                        const prevNodeOutputExists =
                          index === 0 ||
                          (prevNodeId !== undefined &&
                            nodeOutputs[prevNodeId] !== undefined);
                        nodeStatus = prevNodeOutputExists
                          ? 'running'
                          : 'pending';
                      }

                      return (
                        <AccordionItem key={node.id} value={node.id}>
                          <AccordionTrigger>
                            <div className='flex w-full items-center gap-3 text-start'>
                              <div className='shrink-0'>
                                {nodeStatus === 'success' && (
                                  <CheckCircle2 className='size-4 text-emerald-500' />
                                )}
                                {nodeStatus === 'failed' && (
                                  <XCircle className='text-destructive size-4' />
                                )}
                                {nodeStatus === 'running' && (
                                  <Clock className='size-4 animate-pulse text-blue-500' />
                                )}
                                {nodeStatus === 'pending' && (
                                  <ChevronRight className='text-muted-foreground/60 size-4' />
                                )}
                              </div>
                              <div className='flex min-w-0 flex-col'>
                                <span className='text-foreground truncate text-sm font-normal'>
                                  {node.name}
                                </span>
                                <span className='text-muted-foreground font-mono text-sm tracking-wider uppercase'>
                                  {node.type}
                                </span>
                              </div>
                              <div className='ml-auto pr-4'>
                                <Badge variant='outline'>
                                  <span className='font-mono text-xs'>
                                    Step {index}
                                  </span>
                                </Badge>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className='space-y-4 pt-2'>
                              {/* Node Configuration */}
                              <div className='space-y-2'>
                                <div className='text-muted-foreground flex items-center gap-2 text-sm font-bold'>
                                  <Settings className='size-4' />
                                  Node Input Configuration
                                </div>
                                <div className='bg-background/80 border-border/40 max-h-36 overflow-y-auto rounded-lg border p-2 font-mono text-sm'>
                                  <pre className='text-muted-foreground leading-relaxed whitespace-pre-wrap'>
                                    {JSON.stringify(node.data || {}, null, 2)}
                                  </pre>
                                </div>
                              </div>

                              {/* Node Output */}
                              <div className='space-y-2'>
                                <div className='text-muted-foreground flex items-center gap-2 text-sm font-bold'>
                                  <Database className='size-4' />
                                  Node Output Result
                                </div>
                                {nodeStatus === 'success' ? (
                                  <div className='border-border/40 max-h-64 scrollbar-thin overflow-y-auto rounded-lg border bg-black/90 p-4 font-mono text-sm'>
                                    <pre className='leading-relaxed whitespace-pre-wrap text-emerald-400'>
                                      {JSON.stringify(
                                        nodeOutputs[node.id],
                                        null,
                                        2
                                      )}
                                    </pre>
                                  </div>
                                ) : nodeStatus === 'failed' ? (
                                  <div className='bg-destructive/5 border-destructive/10 text-destructive rounded-lg border p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap'>
                                    {execution.error}
                                  </div>
                                ) : (
                                  <div className='text-muted-foreground bg-background/50 border-border/60 rounded-lg border border-dashed p-2 text-sm italic'>
                                    {nodeStatus === 'running'
                                      ? 'Executing node step...'
                                      : 'Waiting for workflow run execution to reach this step.'}
                                  </div>
                                )}
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                )}
              </div>
            </TabsContent>

            <TabsContent value='raw' className='mt-4'>
              <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                  <Terminal className='text-muted-foreground size-4' />
                  <h3 className='text-foreground text-sm font-bold tracking-tight'>
                    Raw Execution JSON Output
                  </h3>
                </div>
                <div className='border-border/60 max-h-150 scrollbar-thin overflow-auto rounded-xl border bg-black/95 p-4 font-mono text-sm text-emerald-400'>
                  <pre className='leading-relaxed whitespace-pre'>
                    {JSON.stringify(execution, null, 2)}
                  </pre>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Sidebar Area */}
        <div className='lg:col-span-1'>
          <Card>
            <CardHeader>
              <CardTitle>Run Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='divide-border/40 space-y-4 divide-y [&>div]:pt-4 first:[&>div]:pt-0'>
                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Status
                  </span>
                  <div>{getStatusBadge(execution.status)}</div>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Started At
                  </span>
                  <span className='text-foreground text-sm font-normal'>
                    {format(new Date(execution.startedAt), 'PPP p')}
                  </span>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Completed At
                  </span>
                  <span className='text-foreground text-sm font-normal'>
                    {execution.completedAt
                      ? format(new Date(execution.completedAt), 'PPP p')
                      : '—'}
                  </span>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Duration
                  </span>
                  <span className='text-foreground font-mono text-sm font-bold'>
                    {getDuration(execution.startedAt, execution.completedAt)}
                  </span>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Workflow
                  </span>
                  <span className='text-foreground text-sm font-normal'>
                    {execution.workflow?.name}
                  </span>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-sm font-bold'>
                    Inngest Event ID
                  </span>
                  <span className='text-foreground bg-background/50 border-border/40 rounded-lg border p-2 font-mono text-sm break-all select-all'>
                    {execution.inngestEventId || '—'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteExecutionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        executionId={executionId}
        workflowName={execution.workflow?.name || 'Workflow'}
        onSuccess={() => router.push(routes.dashboard.executions())}
      />
    </div>
  );
}

export function ExecutionDetailsSkeleton() {
  return (
    <div className='flex flex-1 animate-pulse flex-col gap-6'>
      {/* Breadcrumb Skeleton */}
      <div className='flex items-center gap-2'>
        <Skeleton className='h-4 w-20' />
        <Skeleton className='h-4 w-4' />
        <Skeleton className='h-4 w-24' />
      </div>

      {/* Header Skeleton */}
      <div className='border-border/40 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-2'>
          <div className='flex items-center gap-4'>
            <Skeleton className='h-8 w-64 rounded-lg' />
            <Skeleton className='h-6 w-20 rounded-full' />
          </div>
          <Skeleton className='h-4 w-48' />
        </div>
        <div className='flex items-center gap-2'>
          <Skeleton className='h-8 w-20 rounded-lg' />
          <Skeleton className='h-8 w-36 rounded-lg' />
          <Skeleton className='h-8 w-28 rounded-lg' />
        </div>
      </div>

      {/* Grid Layout Skeleton */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        <div className='space-y-6 lg:col-span-2'>
          <Skeleton className='h-10 w-full rounded-lg' />
          <div className='border-border/40 space-y-4 rounded-xl border p-4'>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className='border-border/20 flex items-center justify-between border-b py-4 last:border-none'
              >
                <div className='flex items-center gap-4'>
                  <Skeleton className='size-4 rounded-full' />
                  <div className='space-y-2'>
                    <Skeleton className='h-4 w-32' />
                    <Skeleton className='h-4 w-16' />
                  </div>
                </div>
                <Skeleton className='h-4 w-16 rounded-full' />
              </div>
            ))}
          </div>
        </div>

        <div className='lg:col-span-1'>
          <Card>
            <CardHeader>
              <Skeleton className='h-4 w-28' />
            </CardHeader>
            <CardContent>
              <div className='space-y-4 pt-4'>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className='space-y-2'>
                    <Skeleton className='h-4 w-16' />
                    <Skeleton className='h-4 w-full' />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
