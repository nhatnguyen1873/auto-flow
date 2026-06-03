import { useState } from 'react';
import { Globe } from 'lucide-react';
import type { Node, NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';
import { HttpRequestDialog } from '@/features/workflows/components/nodes/http-request/http-request-dialog';
import type { HttpRequestData } from '@/features/workflows/components/nodes/http-request/http-request-dialog';

type HttpRequestNodeProps = NodeProps<Node<Partial<HttpRequestData>>>;

function getMethodBadgeClass(method?: string) {
  switch (method) {
    case 'GET':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
    case 'POST':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20';
    case 'PUT':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
    case 'DELETE':
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
    case 'PATCH':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20';
    default:
      return 'bg-muted text-muted-foreground border';
  }
}

export function HttpRequestNode(props: HttpRequestNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const nodeId = props.id;
  const data = props.data;
  const method = data?.method;
  const endpoint = data?.endpoint;
  const variableName = data?.variableName;
  const body = data?.body;

  return (
    <>
      <ExecutionNode
        {...props}
        name='HTTP Request'
        description='Send custom HTTP requests to any webhook or URL.'
        icon={Globe}
        accentColor='border-blue-500'
        onSettings={() => setIsDialogOpen(true)}
      >
        {method && endpoint ? (
          <div className='bg-muted/20 mt-2 flex flex-col gap-2 rounded-2xl border p-2.5 text-xs'>
            <div className='flex items-center gap-2 overflow-hidden'>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${getMethodBadgeClass(
                  method
                )}`}
              >
                {method}
              </span>
              <span className='truncate font-mono text-[11px]' title={endpoint}>
                {endpoint}
              </span>
            </div>
            {variableName && (
              <div className='text-muted-foreground flex items-center gap-1 text-[10px]'>
                <span>Assign to:</span>
                <code className='bg-muted text-foreground max-w-30 truncate rounded px-1 py-0.5 font-mono font-semibold'>
                  {variableName}
                </code>
              </div>
            )}
          </div>
        ) : (
          <div className='text-muted-foreground mt-2 rounded-2xl border border-dashed p-2.5 text-center text-xs italic'>
            Not configured. Click settings to set up.
          </div>
        )}
      </ExecutionNode>

      <HttpRequestDialog
        key={`${nodeId}_${isDialogOpen}`}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        nodeId={nodeId}
        initialData={{
          variableName,
          endpoint,
          method,
          body
        }}
      />
    </>
  );
}
