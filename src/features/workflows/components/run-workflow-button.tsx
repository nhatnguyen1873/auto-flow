'use client';

import { useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Play, Loader2 } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useExecutionStream } from '@/features/workflows/hooks/use-execution-stream';
import type { NodeStatusUpdate } from '@/features/workflows/hooks/use-execution-stream';

interface RunWorkflowButtonProps {
  workflowId: string;
  onNodeStatusChange?: (update: NodeStatusUpdate) => void;
}

export function RunWorkflowButton({
  workflowId,
  onNodeStatusChange
}: RunWorkflowButtonProps) {
  const trpc = useTRPC();
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleComplete = useCallback(() => {
    setIsRunning(false);
    setExecutionId(null);
    toast.success('Workflow executed successfully');
  }, []);

  const handleError = useCallback((error: string) => {
    setIsRunning(false);
    setExecutionId(null);
    toast.error(error || 'Workflow execution failed');
  }, []);

  useExecutionStream({
    executionId,
    onNodeUpdate: onNodeStatusChange,
    onComplete: handleComplete,
    onError: handleError
  });

  const executeMutation = useMutation(
    trpc.workflow.execute.mutationOptions({
      onSuccess: (data) => {
        setExecutionId(data.executionId);
      },
      onError: (err) => {
        setIsRunning(false);
        toast.error(err.message || 'Failed to start workflow execution');
      }
    })
  );

  const handleRun = useCallback(() => {
    setIsRunning(true);
    executeMutation.mutate({ id: workflowId });
  }, [workflowId, executeMutation]);

  return (
    <Button
      id='run-workflow-button'
      type='button'
      disabled={isRunning}
      onClick={handleRun}
      variant='default'
    >
      {isRunning ? (
        <Loader2 className='h-4 w-4 animate-spin' />
      ) : (
        <Play className='h-4 w-4' />
      )}
      {isRunning ? 'Running...' : 'Run Workflow'}
    </Button>
  );
}
