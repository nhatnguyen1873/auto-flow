import { db } from '@/lib/db';
import { inngest } from '@/inngest/client';
import type { Execution } from '@/generated/prisma/client';

interface TriggerWorkflowParams {
  workflowId: string;
  userId: string;
  triggerPayload?: Record<string, unknown>;
}

/**
 * Triggers a workflow execution by sending an event to Inngest and creating an execution record.
 */
export async function triggerWorkflow({
  workflowId,
  userId,
  triggerPayload
}: TriggerWorkflowParams): Promise<Execution> {
  // Send the Inngest event to trigger workflow execution
  const { ids } = (await inngest.send({
    name: 'app/workflow.execute',
    data: {
      workflowId,
      userId,
      triggerPayload
    }
  })) as unknown as { ids: string[] };

  const inngestEventId = ids[0];

  // Create an execution record
  return db.execution.create({
    data: {
      workflowId,
      status: 'RUNNING',
      inngestEventId
    }
  });
}
