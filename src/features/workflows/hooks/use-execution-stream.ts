'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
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
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Keep latest callbacks in refs so they can be called without triggering useEffect
  const onNodeUpdateRef = useRef(onNodeUpdate);
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onNodeUpdateRef.current = onNodeUpdate;
    onCompleteRef.current = onComplete;
    onErrorRef.current = onError;
  }, [onNodeUpdate, onComplete, onError]);

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!executionId) return;

    const eventSource = new EventSource(
      `/api/executions/${executionId}/stream`
    );
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as {
          type: string;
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
            cleanup();
            break;

          case 'execution:error':
            onErrorRef.current?.(data.error ?? 'Workflow execution failed');
            cleanup();
            break;
        }
      } catch {
        // Ignore malformed events
      }
    };

    eventSource.onerror = () => {
      cleanup();
    };

    return () => {
      cleanup();
    };
  }, [executionId, cleanup]);

  return { isConnected, cleanup };
}
