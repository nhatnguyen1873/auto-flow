'use client';

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback
} from 'react';
import type { ReactNode } from 'react';
import { useRealtime } from 'inngest/react';
import { useTRPC } from '@/trpc/client';
import { useQueryClient } from '@tanstack/react-query';
import { executionChannel } from '@/inngest/channels';
import type { NodeStatus } from '@/components/nodes/node-status-indicator';

export interface WorkflowExecutionContextType {
  executionId: string | null;
  setExecutionId: (id: string | null) => void;
  getNodeStatus: (nodeId: string) => NodeStatus;
  executionStatus: 'idle' | 'running' | 'complete' | 'error';
  executionError: string | null;
}

export const WorkflowExecutionContext =
  createContext<WorkflowExecutionContextType | null>(null);

export function WorkflowExecutionProvider({
  children
}: {
  children: ReactNode;
}) {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { messages } = useRealtime({
    channel: executionChannel(executionId || ''),
    topics: ['nodeStatus', 'status'] as const,
    enabled: !!executionId,
    token: () =>
      queryClient.fetchQuery(
        trpc.workflow.getStreamToken.queryOptions({
          executionId: executionId || ''
        })
      )
  });

  const nodeStatuses = useMemo(() => {
    if (!executionId) {
      return {};
    }

    const statuses: Record<string, NodeStatus> = {};
    for (let i = messages.all.length - 1; i >= 0; i--) {
      const msg = messages.all[i];
      if (msg.topic === 'nodeStatus') {
        const payload = msg.data as
          | {
              status: 'start' | 'success' | 'error';
              nodeId: string;
            }
          | undefined;
        if (payload?.nodeId && !(payload.nodeId in statuses)) {
          const statusMap: Record<string, NodeStatus> = {
            start: 'loading',
            success: 'success',
            error: 'error'
          };
          statuses[payload.nodeId] = statusMap[payload.status] || 'initial';
        }
      }
    }
    return statuses;
  }, [messages.all, executionId]);

  const { executionStatus, executionError } = useMemo(() => {
    if (!executionId) {
      return { executionStatus: 'idle' as const, executionError: null };
    }

    let currentStatus: 'running' | 'complete' | 'error' = 'running';
    let currentError: string | null = null;

    for (let i = messages.all.length - 1; i >= 0; i--) {
      const msg = messages.all[i];
      if (msg.topic === 'status') {
        const payload = msg.data as
          | {
              status: 'complete' | 'error';
              error?: string;
            }
          | undefined;
        if (payload?.status === 'complete') {
          currentStatus = 'complete';
          break;
        } else if (payload?.status === 'error') {
          currentStatus = 'error';
          currentError = payload.error || 'Workflow execution failed';
          break;
        }
      }
    }

    return { executionStatus: currentStatus, executionError: currentError };
  }, [messages.all, executionId]);

  const getNodeStatus = useCallback(
    (nodeId: string): NodeStatus => {
      return nodeStatuses[nodeId] || 'initial';
    },
    [nodeStatuses]
  );

  const contextValue = useMemo(
    () => ({
      executionId,
      setExecutionId,
      getNodeStatus,
      executionStatus,
      executionError
    }),
    [
      executionId,
      setExecutionId,
      getNodeStatus,
      executionStatus,
      executionError
    ]
  );

  return (
    <WorkflowExecutionContext.Provider value={contextValue}>
      {children}
    </WorkflowExecutionContext.Provider>
  );
}

export function useWorkflowExecution() {
  const context = useContext(WorkflowExecutionContext);
  if (!context) {
    throw new Error(
      'useWorkflowExecution must be used within a WorkflowExecutionProvider'
    );
  }
  return context;
}
