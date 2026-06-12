import { inngest } from '@/inngest/client';
import { db } from '@/lib/db';
import { executeWorkflow } from '@/features/workflows/executor';
import { cleanupExecution } from '@/features/workflows/execution-stream';

export const processTask = inngest.createFunction(
  { id: 'process-task', triggers: { event: 'app/task.created' } },
  async ({ event, step }) => {
    const result = await step.run('handle-task', async () => {
      return { processed: true, id: event.data.id };
    });

    await step.sleep('pause', '1s');

    return { message: `Task ${event.data.id} complete`, result };
  }
);

export const executeWorkflowFn = inngest.createFunction(
  { id: 'execute-workflow', triggers: { event: 'app/workflow.execute' } },
  async ({ event, step }) => {
    const { workflowId, userId } = event.data as {
      workflowId: string;
      userId: string;
    };

    // Fetch the full workflow with nodes and connections
    const workflow = await step.run('fetch-workflow', async () => {
      return db.workflow.findUniqueOrThrow({
        where: { id: workflowId },
        include: {
          nodes: true,
          connections: true
        }
      });
    });

    // Find the execution record associated with this event
    const execution = await step.run('find-execution', async () => {
      return db.execution.findFirstOrThrow({
        where: {
          workflowId,
          inngestEventId: event.id
        }
      });
    });

    // Execute the workflow DAG
    const result = await step.run('run-workflow', async () => {
      return executeWorkflow({
        executionId: execution.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        nodes: workflow.nodes as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        connections: workflow.connections as any,
        userId
      });
    });

    // Update the execution record with the result
    await step.run('update-execution', async () => {
      await db.execution.update({
        where: { id: execution.id },
        data: {
          status: result.success ? 'SUCCESS' : 'FAILED',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          output: result.output as any,
          error: result.error ?? null,
          completedAt: new Date()
        }
      });

      // Clean up SSE subscribers
      cleanupExecution(execution.id);
    });

    return result;
  }
);
