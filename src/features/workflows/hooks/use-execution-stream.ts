'use client';

import { useEffect, useRef } from 'react';
import { useRealtime } from 'inngest/react';
import { useTRPC } from '@/trpc/client';
import { useQueryClient } from '@tanstack/react-query';
import { executionChannel } from '@/inngest/channels';
import type { NodeStatus } from '@/components/nodes/node-status-indicator';

export interface NodeStatusUpdate {
  nodeId: string;
  status: NodeStatus;
  data?: Record<string, unknown>;
  error?: string;
}

interface UseExecutionStreamOptions {
  executionId: string | null;
  onNodeUpdate?: (update: NodeStatusUpdate) => void;
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export function useExecutionStream({
  executionId,
  onNodeUpdate,
  onComplete,
  onError
}: UseExecutionStreamOptions) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  // Keep latest callbacks in refs so they can be called without triggering useEffect
  const onNodeUpdateRef = useRef(onNodeUpdate);
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onNodeUpdateRef.current = onNodeUpdate;
    onCompleteRef.current = onComplete;
    onErrorRef.current = onError;
  }, [onNodeUpdate, onComplete, onError]);

  const { messages, connectionStatus, error } = useRealtime({
    channel: executionChannel(executionId || ''),
    topics: ['event'] as const,
    enabled: !!executionId,
    token: () =>
      queryClient.fetchQuery(
        trpc.workflow.getStreamToken.queryOptions({
          executionId: executionId || ''
        })
      ),
    autoCloseOnTerminal: true
  });

  const processedCountRef = useRef(0);

  useEffect(() => {
    if (!executionId) {
      processedCountRef.current = 0;
      return;
    }

    const allMsgs = messages.all;
    if (allMsgs.length > processedCountRef.current) {
      const newMsgs = allMsgs.slice(processedCountRef.current);
      processedCountRef.current = allMsgs.length;

      for (const msg of newMsgs) {
        const data = msg.data as {
          type:
            | 'node:start'
            | 'node:success'
            | 'node:error'
            | 'execution:complete'
            | 'execution:error';
          nodeId?: string;
          data?: Record<string, unknown>;
          error?: string;
        };
        switch (data.type) {
          case 'node:start':
            if (data.nodeId) {
              onNodeUpdateRef.current?.({
                nodeId: data.nodeId,
                status: 'loading'
              });
            }
            break;

          case 'node:success':
            if (data.nodeId) {
              onNodeUpdateRef.current?.({
                nodeId: data.nodeId,
                status: 'success',
                data: data.data
              });
            }
            break;

          case 'node:error':
            if (data.nodeId) {
              onNodeUpdateRef.current?.({
                nodeId: data.nodeId,
                status: 'error',
                error: data.error
              });
            }
            break;

          case 'execution:complete':
            onCompleteRef.current?.();
            break;

          case 'execution:error':
            onErrorRef.current?.(data.error ?? 'Workflow execution failed');
            break;
        }
      }
    }
  }, [messages.all, executionId]);

  useEffect(() => {
    if (error) {
      onErrorRef.current?.(error.message);
    }
  }, [error]);

  return {
    isConnected: connectionStatus === 'open',
    cleanup: () => {}
  };
}
