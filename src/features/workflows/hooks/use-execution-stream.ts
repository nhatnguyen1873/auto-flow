'use client';

import { useEffect, useRef } from 'react';
import { useWorkflowExecution } from '@/features/workflows/contexts/workflow-execution-context';

interface UseExecutionStreamOptions {
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export function useExecutionStream({
  onComplete,
  onError
}: UseExecutionStreamOptions = {}) {
  const { executionId, executionStatus, executionError } =
    useWorkflowExecution();

  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  const lastProcessedIdRef = useRef<string | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onErrorRef.current = onError;
  }, [onComplete, onError]);

  useEffect(() => {
    if (!executionId) {
      lastProcessedIdRef.current = null;
      return;
    }

    if (
      executionStatus === 'complete' &&
      lastProcessedIdRef.current !== executionId
    ) {
      lastProcessedIdRef.current = executionId;
      onCompleteRef.current?.();
    } else if (
      executionStatus === 'error' &&
      lastProcessedIdRef.current !== executionId
    ) {
      lastProcessedIdRef.current = executionId;
      onErrorRef.current?.(executionError || 'Workflow execution failed');
    }
  }, [executionId, executionStatus, executionError]);
}
