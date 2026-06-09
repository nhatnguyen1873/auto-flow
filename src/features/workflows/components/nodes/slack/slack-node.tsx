'use client';

import { useState } from 'react';
import { Hash } from 'lucide-react';
import type { Node, NodeProps } from '@xyflow/react';

import dynamic from 'next/dynamic';
import type { SlackData } from '@/features/workflows/components/nodes/slack/slack-dialog';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

const SlackDialog = dynamic(
  () =>
    import('@/features/workflows/components/nodes/slack/slack-dialog').then(
      (mod) => mod.SlackDialog
    ),
  { ssr: false }
);

function maskWebhookUrl(url?: string) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/');
    if (parts.length > 3) {
      const maskedPath = parts
        .map((part, index) => (index > 2 ? '••••••••' : part))
        .join('/');
      return `${parsed.origin}${maskedPath}`;
    }
    return url;
  } catch {
    return url;
  }
}

type SlackNodeProps = NodeProps<Node<Partial<SlackData>>>;

export function SlackNode(props: SlackNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const nodeId = props.id;
  const data = props.data;
  const webhookUrl = data?.webhookUrl;
  const content = data?.content;
  const variableName = data?.variableName;
  const username = data?.username;
  const iconEmoji = data?.iconEmoji;

  return (
    <>
      <ExecutionNode
        {...props}
        name='Slack Message'
        description='Send dynamic notifications to Slack channels.'
        icon={Hash}
        accentColor='border-rose-500'
        onSettings={() => setIsDialogOpen(true)}
      >
        {webhookUrl && content ? (
          <div className='bg-muted/20 mt-2 flex flex-col gap-2 rounded-2xl border p-2.5 text-xs'>
            <div className='flex items-center gap-2 overflow-hidden'>
              <span className='shrink-0 rounded border border-rose-500/20 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-rose-600 dark:text-rose-400'>
                SLACK
              </span>
              <span
                className='text-muted-foreground truncate font-mono text-[10px]'
                title='Slack Webhook URL is masked for security'
              >
                {maskWebhookUrl(webhookUrl)}
              </span>
            </div>

            <div className='bg-muted/40 border-border/50 text-foreground/80 line-clamp-2 rounded-lg border p-1.5 font-mono text-[10px] leading-normal break-all'>
              {content}
            </div>

            {(variableName || username || iconEmoji) && (
              <div className='border-border/50 text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-1 text-[10px]'>
                {variableName && (
                  <div className='flex items-center gap-1'>
                    <span>Assign:</span>
                    <code className='bg-muted text-foreground max-w-20 truncate rounded px-1 py-0.5 font-mono font-semibold'>
                      {variableName}
                    </code>
                  </div>
                )}
                {username && (
                  <div
                    className={`border-border/60 flex items-center gap-1 pl-2 ${variableName ? 'border-l' : ''}`}
                  >
                    <span>Bot:</span>
                    <span
                      className='text-foreground max-w-16 truncate font-medium'
                      title={username}
                    >
                      {username}
                    </span>
                  </div>
                )}
                {iconEmoji && (
                  <div
                    className={`border-border/60 flex items-center gap-1 pl-2 ${variableName || username ? 'border-l' : ''}`}
                  >
                    <span>Emoji:</span>
                    <span
                      className='text-foreground font-medium'
                      title={iconEmoji}
                    >
                      {iconEmoji}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className='text-muted-foreground mt-2 rounded-2xl border border-dashed p-2.5 text-center text-xs italic'>
            Not configured. Click settings to set up.
          </div>
        )}
      </ExecutionNode>

      <SlackDialog
        key={`${nodeId}_${isDialogOpen}`}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        nodeId={nodeId}
        initialData={{
          variableName,
          webhookUrl,
          content,
          username,
          iconEmoji
        }}
      />
    </>
  );
}
