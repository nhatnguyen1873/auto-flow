'use client';

import type { ComponentType, ReactNode } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';

import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent
} from '@/components/nodes/base-node';

export interface BaseWorkflowNodeProps extends NodeProps {
  title: string;
  icon: ComponentType<{ className?: string }>;
  category: 'trigger' | 'action' | 'integration';
  accentColor?: string;
  children?: ReactNode;
}

export function BaseWorkflowNode({
  title,
  icon: Icon,
  category,
  accentColor = 'border-primary',
  children,
  ...props
}: BaseWorkflowNodeProps) {
  const isTrigger = category === 'trigger';

  return (
    <BaseNode
      className={`min-w-[200px] border-t-4 ${accentColor} shadow-md`}
      {...props}
    >
      {/* Input Handle (Not for triggers) */}
      {!isTrigger && (
        <Handle
          type='target'
          position={Position.Top}
          className='!bg-muted-foreground h-2 w-2'
        />
      )}

      <BaseNodeHeader className='bg-muted/30 border-b'>
        <div className='flex items-center gap-2'>
          <Icon className='text-muted-foreground h-4 w-4' />
          <BaseNodeHeaderTitle className='text-sm font-medium'>
            {title}
          </BaseNodeHeaderTitle>
        </div>
        <span className='text-muted-foreground bg-muted rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase'>
          {category}
        </span>
      </BaseNodeHeader>

      <BaseNodeContent className='text-muted-foreground text-xs'>
        {children || (
          <p>Configure details for this {title.toLowerCase()} action.</p>
        )}
      </BaseNodeContent>

      {/* Output Handle */}
      <Handle
        type='source'
        position={Position.Bottom}
        className='!bg-muted-foreground h-2 w-2'
      />
    </BaseNode>
  );
}
