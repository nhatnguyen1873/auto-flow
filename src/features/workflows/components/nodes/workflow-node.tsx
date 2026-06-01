import type { ComponentProps, ReactNode } from 'react';
import { NodeToolbar, Position } from '@xyflow/react';
import { Settings, Trash2 } from 'lucide-react';

import { BaseNode, BaseNodeFooter } from '@/components/nodes/base-node';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface WorkflowNodeProps extends ComponentProps<typeof BaseNode> {
  name: string;
  description?: string;
  showSettings?: boolean;
  showDelete?: boolean;
  onSettings?: () => void;
  onDelete?: () => void;
  children: ReactNode;
}

export function WorkflowNode({
  name,
  description,
  showSettings = true,
  showDelete = true,
  onSettings,
  onDelete,
  children,
  className,
  ...props
}: WorkflowNodeProps) {
  const hasToolbarButtons = showSettings || showDelete;

  return (
    <>
      {hasToolbarButtons && (
        <NodeToolbar
          position={Position.Top}
          className='flex items-center gap-1'
        >
          {showSettings && (
            <Button
              variant='outline'
              size='icon-xs'
              onClick={onSettings}
              aria-label='Node settings'
            >
              <Settings />
            </Button>
          )}
          {showDelete && (
            <Button
              variant='destructive'
              size='icon-xs'
              onClick={onDelete}
              aria-label='Delete node'
            >
              <Trash2 />
            </Button>
          )}
        </NodeToolbar>
      )}

      <BaseNode className={cn('min-w-[200px] shadow-md', className)} {...props}>
        {children}

        <BaseNodeFooter>
          <p className='text-foreground w-full text-xs font-semibold'>{name}</p>
          {description && (
            <p className='text-muted-foreground w-full text-[11px] leading-snug'>
              {description}
            </p>
          )}
        </BaseNodeFooter>
      </BaseNode>
    </>
  );
}
