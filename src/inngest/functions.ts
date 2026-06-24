import { inngest } from '@/inngest/client';
import { prisma } from '@/lib/prisma';
import {
  executeWorkflow,
  type ExecuteWorkflowResult
} from '@/features/workflows/executor';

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
    const { workflowId, userId, executionId, triggerPayload } = event.data as {
      workflowId: string;
      userId: string;
      executionId: string;
      triggerPayload?: Record<string, unknown>;
    };

    // Fetch the full workflow with nodes and connections
    const workflow = await step.run('fetch-workflow', async () => {
      return prisma.workflow.findUniqueOrThrow({
        where: { id: workflowId },
        include: {
          nodes: true,
          connections: true
        }
      });
    });

    // Find the execution record associated with this event
    const execution = await step.run('fetch-execution', async () => {
      return prisma.execution.findUniqueOrThrow({
        where: {
          id: executionId
        }
      });
    });

    let result: ExecuteWorkflowResult;
    try {
      // Execute the workflow DAG (nodes will run in individual steps internally)
      result = await executeWorkflow({
        executionId: execution.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        nodes: workflow.nodes as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        connections: workflow.connections as any,
        userId,
        triggerPayload,
        step
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      await step.run('update-execution-failed', async () => {
        await prisma.execution.update({
          where: { id: execution.id },
          data: {
            status: 'FAILED',
            error: `Workflow execution failed: ${errorMessage}`,
            completedAt: new Date()
          }
        });
      });
      throw err;
    }

    // Update the execution record with the result
    await step.run('update-execution', async () => {
      await prisma.execution.update({
        where: { id: execution.id },
        data: {
          status: result.success ? 'SUCCESS' : 'FAILED',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          output: result.output as any,
          error: result.error ?? null,
          completedAt: new Date()
        }
      });
    });

    return result;
  }
);
