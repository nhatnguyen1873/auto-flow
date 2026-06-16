'use client';

import { useCallback } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { Position, useReactFlow } from '@xyflow/react';

import { BaseHandle } from '@/components/nodes/base-handle';
import {
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle
} from '@/components/nodes/base-node';
import { NodeStatusIndicator } from '@/components/nodes/node-status-indicator';
import type { NodeStatus } from '@/components/nodes/node-status-indicator';
import { WorkflowNode } from '@/features/workflows/components/nodes/workflow-node';
import { useNodeExecutionState } from '@/features/workflows/hooks/use-node-execution-state';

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
  children
}: ExecutionNodeProps) {
  const { setNodes, setEdges } = useReactFlow();
  const realTimeStatus = useNodeExecutionState(id || '');

  const handleDelete = useCallback(() => {
    if (!id) return;
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) =>
      eds.filter((edge) => edge.source !== id && edge.target !== id)
    );
  }, [id, setNodes, setEdges]);

  // Use hook status with optional prop override
  const effectiveStatus = status ?? realTimeStatus;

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
        <BaseNodeHeader>
          <div className='flex items-center gap-2'>
            <Icon className='text-muted-foreground h-4 w-4' />
            <BaseNodeHeaderTitle>{name}</BaseNodeHeaderTitle>
          </div>
          <span className='text-muted-foreground bg-muted rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase'>
            Action
          </span>
        </BaseNodeHeader>

        <BaseNodeContent>{children}</BaseNodeContent>
      </NodeStatusIndicator>

      {/* Source handle */}
      <BaseHandle type='source' position={Position.Bottom} />
    </WorkflowNode>
  );
}
