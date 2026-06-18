import toposort from 'toposort';
import type { Node, Connection, NodeType } from '@/generated/prisma/client';
import { getNodeHandler } from '@/features/workflows/node-handlers';
import { inngest } from '@/inngest/client';
import { executionChannel } from '@/inngest/channels';
import type { GetStepTools } from 'inngest';

async function broadcastNodeStatus(
  executionId: string,
  event: {
    status: 'start' | 'success' | 'error';
    nodeId: string;
    data?: Record<string, unknown>;
    error?: string;
  }
): Promise<void> {
  await inngest.realtime.publish(
    executionChannel(executionId).nodeStatus,
    event
  );
}

async function broadcastExecutionStatus(
  executionId: string,
  event: {
    status: 'complete' | 'error';
    data?: Record<string, unknown>;
    error?: string;
  }
): Promise<void> {
  await inngest.realtime.publish(executionChannel(executionId).status, event);
}

export interface ExecuteWorkflowParams {
  executionId: string;
  nodes: Node[];
  connections: Connection[];
  userId: string;
  triggerPayload?: Record<string, unknown>;
  step: GetStepTools<typeof inngest>;
}

export interface ExecuteWorkflowResult {
  success: boolean;
  output: Record<string, unknown>;
  error?: string;
}

/**
 * Build the topologically sorted execution order from nodes and connections.
 * Uses the `toposort` package to sort the DAG.
 */
function buildExecutionOrder(
  nodes: Node[],
  connections: Connection[]
): string[] {
  const nodeIds = nodes.map((n) => n.id);

  // Build edges array for toposort: [fromNodeId, toNodeId]
  const edges: Array<[string, string]> = connections.map((c) => [
    c.fromNodeId,
    c.toNodeId
  ]);

  // toposort.array handles disconnected nodes too
  const sorted = toposort.array(nodeIds, edges);

  return sorted;
}

/**
 * Execute a workflow by processing nodes in topological order.
 */
export async function executeWorkflow({
  executionId,
  nodes,
  connections,
  userId,
  triggerPayload,
  step
}: ExecuteWorkflowParams): Promise<ExecuteWorkflowResult> {
  // Build a lookup map for nodes by ID
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Get topological execution order
  const executionOrder = buildExecutionOrder(nodes, connections);

  // Accumulated context — outputs from all previously executed nodes
  const accumulatedContext: Record<string, unknown> = {};

  // Track per-node outputs
  const nodeOutputs: Record<string, unknown> = {};

  for (const nodeId of executionOrder) {
    const node = nodeMap.get(nodeId);
    if (!node) continue;

    // Skip INITIAL placeholder nodes
    if (node.type === 'INITIAL') continue;

    try {
      const handler = getNodeHandler(node.type as NodeType);
      const nodeData = (node.data as Record<string, unknown>) ?? {};

      // Ensure credentialId from the Node model is available in the data
      // (it may already exist inside data from the UI, but this guarantees it)
      if (node.credentialId && !nodeData.credentialId) {
        nodeData.credentialId = node.credentialId;
      }

      // Inject the webhook payload for trigger nodes
      const isTriggerNode =
        node.type === 'GOOGLE_FORM_TRIGGER' || node.type === 'STRIPE_TRIGGER';
      if (isTriggerNode && triggerPayload) {
        nodeData.webhookPayload = triggerPayload;
      }

      const result = await step.run(`execute-node-${node.id}`, async () => {
        // Broadcast node start
        await broadcastNodeStatus(executionId, {
          status: 'start',
          nodeId: node.id
        });

        const res = await handler({
          nodeId: node.id,
          nodeType: node.type as NodeType,
          data: nodeData,
          context: { ...accumulatedContext },
          userId
        });

        // Broadcast node success
        await broadcastNodeStatus(executionId, {
          status: 'success',
          nodeId: node.id,
          data: res.output
        });

        return res;
      });

      // Merge this node's output into the accumulated context
      Object.assign(accumulatedContext, result.output);
      nodeOutputs[nodeId] = result.output;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      // Broadcast node error
      await broadcastNodeStatus(executionId, {
        status: 'error',
        nodeId: node.id,
        error: errorMessage
      });

      // Broadcast execution error
      await broadcastExecutionStatus(executionId, {
        status: 'error',
        error: `Node ${node.name} (${node.id}) failed: ${errorMessage}`
      });

      return {
        success: false,
        output: nodeOutputs,
        error: `Node ${node.name} (${node.id}) failed: ${errorMessage}`
      };
    }
  }

  // Broadcast execution complete
  await broadcastExecutionStatus(executionId, {
    status: 'complete',
    data: nodeOutputs
  });

  return {
    success: true,
    output: nodeOutputs
  };
}
