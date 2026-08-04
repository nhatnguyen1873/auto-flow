// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import type { Node, Edge } from '@xyflow/react';

import type { Workflow } from '@/features/workflows/types';

function selectWorkflowDetails(workflow: Workflow) {
  // Map database nodes to React Flow nodes
  const nodes: Node[] = workflow.nodes.map((node) => {
    const position = node.position as { x: number; y: number };
    const data = node.data as Record<string, unknown>;
    return {
      id: node.id,
      type: node.type,
      position,
      data
    };
  });

  // Map database connections to React Flow edges
  const edges: Edge[] = workflow.connections.map((conn) => ({
    id: conn.id,
    source: conn.fromNodeId,
    target: conn.toNodeId,
    sourceHandle: conn.fromOutput,
    targetHandle: conn.toInput
  }));

  return {
    workflow,
    nodes,
    edges
  };
}

export function useWorkflowDetails(workflowId: string) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.workflow.getOne.queryOptions(
      { id: workflowId },
      {
        select: selectWorkflowDetails
      }
    )
  );

  return data;
}
