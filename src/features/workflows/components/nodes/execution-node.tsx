'use client';

import { type ComponentType, type ReactNode, useCallback } from 'react';
import { Position, useReactFlow } from '@xyflow/react';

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

export interface ExecutionNodeProps {
  id?: string;
  name: string;
  description?: string;
  icon: ComponentType<{ className?: string }>;
  accentColor?: string;
  status?: NodeStatus;
  showSettings?: boolean;
  showDelete?: boolean;
  onSettings?: () => void;
  data?: Record<string, unknown>;
  children?: ReactNode;
}

export function ExecutionNode({
  id,
  name,
  description,
  icon: Icon,
  accentColor = 'border-blue-500',
  status,
  showSettings,
  showDelete,
  onSettings,
  data,
  children
}: ExecutionNodeProps) {
  const { setNodes, setEdges } = useReactFlow();

  const handleDelete = useCallback(() => {
    if (!id) return;
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) =>
      eds.filter((edge) => edge.source !== id && edge.target !== id)
    );
  }, [id, setNodes, setEdges]);

  // Use _status from node data (set during execution) as fallback
  const effectiveStatus = status ?? (data?._status as NodeStatus | undefined);

  return (
    <WorkflowNode
      name={name}
      description={description}
      showSettings={showSettings}
      showDelete={showDelete}
      onSettings={onSettings}
      onDelete={handleDelete}
      className={`border-t-4 ${accentColor}`}
    >
      {/* Target handle — execution nodes accept input */}
      <BaseHandle type='target' position={Position.Top} />

      <NodeStatusIndicator status={effectiveStatus}>
        <BaseNodeHeader className='bg-muted/30 border-b'>
          <div className='flex items-center gap-2'>
            <Icon className='text-muted-foreground h-4 w-4' />
            <BaseNodeHeaderTitle className='text-sm font-medium'>
              {name}
            </BaseNodeHeaderTitle>
          </div>
          <span className='text-muted-foreground bg-muted rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase'>
            Action
          </span>
        </BaseNodeHeader>

        <BaseNodeContent className='text-muted-foreground text-xs'>
          {children}
        </BaseNodeContent>
      </NodeStatusIndicator>

      {/* Source handle */}
      <BaseHandle type='source' position={Position.Bottom} />
    </WorkflowNode>
  );
}
