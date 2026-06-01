import type { ComponentType, ReactNode } from 'react';
import { Position } from '@xyflow/react';

import { BaseHandle } from '@/components/nodes/base-handle';
import {
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle
} from '@/components/nodes/base-node';
import {
  NodeStatusIndicator,
  type NodeStatus
} from '@/components/nodes/node-status-indicator';
import { WorkflowNode } from '@/features/workflows/components/nodes/workflow-node';

export interface TriggerNodeProps {
  name: string;
  description?: string;
  icon: ComponentType<{ className?: string }>;
  accentColor?: string;
  status?: NodeStatus;
  showSettings?: boolean;
  showDelete?: boolean;
  onSettings?: () => void;
  onDelete?: () => void;
  children?: ReactNode;
}

export function TriggerNode({
  name,
  description,
  icon: Icon,
  accentColor = 'border-emerald-500',
  status,
  showSettings,
  showDelete,
  onSettings,
  onDelete,
  children
}: TriggerNodeProps) {
  return (
    <WorkflowNode
      name={name}
      description={description}
      showSettings={showSettings}
      showDelete={showDelete}
      onSettings={onSettings}
      onDelete={onDelete}
      className={`border-l-4 ${accentColor}`}
    >
      <NodeStatusIndicator status={status}>
        <BaseNodeHeader className='bg-muted/30 border-b'>
          <div className='flex items-center gap-2'>
            <Icon className='text-muted-foreground h-4 w-4' />
            <BaseNodeHeaderTitle className='text-sm font-medium'>
              {name}
            </BaseNodeHeaderTitle>
          </div>
          <span className='text-muted-foreground bg-muted rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase'>
            Trigger
          </span>
        </BaseNodeHeader>

        <BaseNodeContent className='text-muted-foreground text-xs'>
          {children}
        </BaseNodeContent>
      </NodeStatusIndicator>

      {/* Source handle only — triggers have no input */}
      <BaseHandle type='source' position={Position.Bottom} />
    </WorkflowNode>
  );
}
