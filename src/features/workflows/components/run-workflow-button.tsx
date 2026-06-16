'use client';

import { useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Play, Loader2 } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useExecutionStream } from '@/features/workflows/hooks/use-execution-stream';
import { useWorkflowExecution } from '@/features/workflows/contexts/workflow-execution-context';

interface RunWorkflowButtonProps {
  workflowId: string;
}

export function RunWorkflowButton({ workflowId }: RunWorkflowButtonProps) {
  const trpc = useTRPC();
  const { executionId, setExecutionId } = useWorkflowExecution();
  const [isRunning, setIsRunning] = useState(false);

  const handleComplete = useCallback(() => {
    setIsRunning(false);
    toast.success('Workflow executed successfully');
  }, []);

  const handleError = useCallback((error: string) => {
    setIsRunning(false);
    toast.error(error || 'Workflow execution failed');
  }, []);

  useExecutionStream({
    executionId,
    onComplete: handleComplete,
    onError: handleError
  });

  const executeMutation = useMutation(
    trpc.workflow.execute.mutationOptions({
      onSuccess: (data) => {
        setExecutionId(data.executionId);
        toast.success('Workflow started');
      },
      onError: (err) => {
        setIsRunning(false);
        toast.error(err.message || 'Failed to start workflow execution');
      }
    })
  );

  const handleRun = useCallback(() => {
    setIsRunning(true);
    setExecutionId(null); // Reset node states for new execution
    executeMutation.mutate({ id: workflowId });
  }, [workflowId, executeMutation, setExecutionId]);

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
