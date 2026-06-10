'use client';

import { useState } from 'react';
import { Brain, KeyRound } from 'lucide-react';
import type { Node, NodeProps } from '@xyflow/react';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';

import dynamic from 'next/dynamic';
import type { AnthropicData } from '@/features/workflows/components/nodes/anthropic/anthropic-dialog';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

const AnthropicDialog = dynamic(
  () =>
    import('@/features/workflows/components/nodes/anthropic/anthropic-dialog').then(
      (mod) => mod.AnthropicDialog
    ),
  { ssr: false }
);

type AnthropicNodeProps = NodeProps<Node<Partial<AnthropicData>>>;

export function AnthropicNode(props: AnthropicNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const trpc = useTRPC();

  const nodeId = props.id;
  const data = props.data;

  // Read credentialId from the node data object
  const credentialId = data?.credentialId;

  const model = data?.model;
  const prompt = data?.prompt;
  const systemInstruction = data?.systemInstruction;
  const temperature = data?.temperature;
  const maxOutputTokens = data?.maxOutputTokens;
  const responseMimeType = data?.responseMimeType;
  const variableName = data?.variableName;

  // Query details for the selected credential to display its name
  const { data: credential } = useQuery(
    trpc.credential.getOne.queryOptions(
      { id: credentialId || '' },
      { enabled: !!credentialId }
    )
  );

  const isConfigured = !!(credentialId && prompt && model);

  return (
    <>
      <ExecutionNode
        {...props}
        name='Anthropic Claude'
        description='Run text prompts using Claude AI models.'
        icon={Brain}
        accentColor='border-orange-500'
        onSettings={() => setIsDialogOpen(true)}
      >
        {isConfigured ? (
          <div className='bg-muted/20 mt-2 flex flex-col gap-2 rounded-2xl border p-2.5 text-xs'>
            <div className='flex items-center justify-between gap-2 overflow-hidden'>
              <div className='flex min-w-0 items-center gap-1.5'>
                <span className='shrink-0 rounded border border-orange-500/20 bg-orange-500/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-orange-600 dark:text-orange-400'>
                  CLAUDE
                </span>
                <span
                  className='text-muted-foreground truncate font-mono text-[10px]'
                  title={`Model: ${model}`}
                >
                  {model}
                </span>
              </div>
              {responseMimeType === 'application/json' && (
                <span className='py-0.2 shrink-0 rounded border border-emerald-500/20 bg-emerald-500/10 px-1 text-[9px] font-bold text-emerald-600 dark:text-emerald-400'>
                  JSON
                </span>
              )}
            </div>

            <div
              className='bg-muted/40 border-border/50 text-foreground/80 line-clamp-3 rounded-lg border p-1.5 font-mono text-[10px] leading-normal break-all'
              title={prompt}
            >
              {prompt}
            </div>

            <div className='border-border/50 text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-1.5 text-[10px]'>
              {variableName && (
                <div className='flex items-center gap-1'>
                  <span>Assign:</span>
                  <code className='bg-muted text-foreground max-w-20 truncate rounded px-1 py-0.5 font-mono font-semibold'>
                    {variableName}
                  </code>
                </div>
              )}

              {credential && (
                <div
                  className={`border-border/60 flex items-center gap-1 border-l pl-2`}
                  title={`Credential Key: ${credential.name}`}
                >
                  <KeyRound className='text-muted-foreground/70 h-3 w-3' />
                  <span className='text-foreground max-w-20 truncate font-medium'>
                    {credential.name}
                  </span>
                </div>
              )}

              {typeof temperature === 'number' && (
                <div className='border-border/60 flex items-center gap-1 border-l pl-2'>
                  <span>Temp:</span>
                  <span className='text-foreground font-medium'>
                    {temperature.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className='text-muted-foreground mt-2 rounded-2xl border border-dashed p-2.5 text-center text-xs italic'>
            Not configured. Click settings to set up.
          </div>
        )}
      </ExecutionNode>

      <AnthropicDialog
        key={`${nodeId}_${isDialogOpen}`}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        nodeId={nodeId}
        initialData={{
          credentialId,
          model,
          prompt,
          systemInstruction,
          temperature,
          maxOutputTokens,
          responseMimeType,
          variableName
        }}
      />
    </>
  );
}
