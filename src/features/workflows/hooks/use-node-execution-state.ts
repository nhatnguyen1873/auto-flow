'use client';

import { useWorkflowExecution } from '@/features/workflows/contexts/workflow-execution-context';
import type { NodeStatus } from '@/components/nodes/node-status-indicator';

export function useNodeExecutionState(nodeId: string): NodeStatus {
  const { getNodeStatus } = useWorkflowExecution();
  return getNodeStatus(nodeId);
}
