'use client';

import { useEffect, useRef } from 'react';
import { useWorkflowExecution } from '@/features/workflows/contexts/workflow-execution-context';

interface UseExecutionStreamOptions {
  executionId?: string | null;
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export function useExecutionStream({
  executionId,
  onComplete,
  onError
}: UseExecutionStreamOptions) {
  const {
    executionId: contextExecutionId,
    executionStatus,
    executionError
  } = useWorkflowExecution();

  const activeExecutionId = contextExecutionId || executionId;

  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  const lastProcessedIdRef = useRef<string | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onErrorRef.current = onError;
  }, [onComplete, onError]);

  useEffect(() => {
    if (!activeExecutionId) {
      lastProcessedIdRef.current = null;
      return;
    }

    if (
      executionStatus === 'complete' &&
      lastProcessedIdRef.current !== activeExecutionId
    ) {
      lastProcessedIdRef.current = activeExecutionId;
      onCompleteRef.current?.();
    } else if (
      executionStatus === 'error' &&
      lastProcessedIdRef.current !== activeExecutionId
    ) {
      lastProcessedIdRef.current = activeExecutionId;
      onErrorRef.current?.(executionError || 'Workflow execution failed');
    }
  }, [activeExecutionId, executionStatus, executionError]);
}
