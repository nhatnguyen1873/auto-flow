import { prisma } from '@/lib/prisma';
import { inngest } from '@/inngest/client';
import type { Execution } from '@/generated/prisma/client';
import { randomUUID } from 'crypto';

interface TriggerWorkflowParams {
  workflowId: string;
  userId: string;
  triggerPayload?: Record<string, unknown>;
}

/**
 * Triggers a workflow execution by creating an execution record and sending an event to Inngest.
 */
export async function triggerWorkflow({
  workflowId,
  userId,
  triggerPayload
}: TriggerWorkflowParams): Promise<Execution> {
  const tempEventId = `pending-${randomUUID()}`;

  // 1. Create the execution record first
  const execution = await prisma.execution.create({
    data: {
      workflowId,
      status: 'RUNNING',
      inngestEventId: tempEventId
    }
  });

  try {
    // 2. Send the Inngest event to trigger workflow execution
    const { ids } = (await inngest.send({
      name: 'app/workflow.execute',
      data: {
        workflowId,
        userId,
        executionId: execution.id,
        triggerPayload
      }
    })) as unknown as { ids: string[] };

    const actualEventId = ids[0];

    // 3. Update the execution record with the actual event ID
    return await prisma.execution.update({
      where: { id: execution.id },
      data: {
        inngestEventId: actualEventId
      }
    });
  } catch (error) {
    // If sending the event failed, fail the execution record
    await prisma.execution.update({
      where: { id: execution.id },
      data: {
        status: 'FAILED',
        error: `Failed to trigger workflow: ${error instanceof Error ? error.message : String(error)}`,
        completedAt: new Date()
      }
    });
    throw error;
  }
}
