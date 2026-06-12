'use client';

import { useState, useCallback } from 'react';
import {
  ReactFlow,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Background,
  Controls,
  MiniMap,
  Panel
} from '@xyflow/react';
import type {
  Node,
  Edge,
  OnConnect,
  OnNodesChange,
  OnEdgesChange
} from '@xyflow/react';
import { useWorkflowDetails } from '@/features/workflows/hooks/use-workflow-details';
import { nodeTypes } from '@/features/workflows/components/nodes/registry';
import { AddNodeDialog } from '@/features/workflows/components/add-node-dialog';
import { SaveWorkflowButton } from '@/features/workflows/components/save-workflow-button';
import { RunWorkflowButton } from '@/features/workflows/components/run-workflow-button';
import { Button } from '@/components/ui/button';
import { PlusIcon } from 'lucide-react';
import type { NodeType } from '@/generated/prisma/enums';
import type { NodeStatus } from '@/components/nodes/node-status-indicator';
import type { NodeStatusUpdate } from '@/features/workflows/hooks/use-execution-stream';
import { useTheme } from 'next-themes';

interface EditorProps {
  workflowId: string;
}

export function Editor({ workflowId }: EditorProps) {
  const { nodes: initialNodes, edges: initialEdges } =
    useWorkflowDetails(workflowId);
  const { theme } = useTheme();

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [addNodeOpen, setAddNodeOpen] = useState(false);
  const [nodeStatuses, setNodeStatuses] = useState<Map<string, NodeStatus>>(
    new Map()
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );
  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'INITIAL') {
      setAddNodeOpen(true);
    }
  }, []);

  const handleAddNode = useCallback(
    (type: NodeType, name: string) => {
      const newNodeId = `${type.toLowerCase()}_${Date.now()}`;

      // Compute non-overlapping position starting at (250, 250)
      let position = { x: 250, y: 250 };
      const isPositionTaken = (pos: { x: number; y: number }) =>
        nodes.some(
          (n) =>
            Math.abs(n.position.x - pos.x) < 20 &&
            Math.abs(n.position.y - pos.y) < 20
        );

      while (isPositionTaken(position)) {
        position = {
          x: position.x + 40,
          y: position.y + 40
        };
      }

      const newNode: Node = {
        id: newNodeId,
        type,
        position,
        data: { name }
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [nodes]
  );

  const handleNodeStatusChange = useCallback((update: NodeStatusUpdate) => {
    setNodeStatuses((prev) => {
      const next = new Map(prev);
      next.set(update.nodeId, update.status);
      return next;
    });
  }, []);

  const hasManualTrigger = nodes.some((node) => node.type === 'MANUAL_TRIGGER');

  // Merge execution status into node data for the NodeStatusIndicator
  const nodesWithStatus = nodes.map((node) => {
    const status = nodeStatuses.get(node.id);
    if (status) {
      return {
        ...node,
        data: { ...node.data, _status: status }
      };
    }
    return node;
  });

  return (
    <>
      <ReactFlow
        colorMode={theme as 'light' | 'dark'}
        nodes={nodesWithStatus}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />

        <Panel position='top-right' className='flex gap-2'>
          {hasManualTrigger && (
            <RunWorkflowButton
              workflowId={workflowId}
              onNodeStatusChange={handleNodeStatusChange}
            />
          )}
          <Button
            type='button'
            onClick={() => setAddNodeOpen(true)}
            className='cursor-pointer gap-2 shadow-md'
          >
            <PlusIcon className='h-4 w-4' />
            Add Node
          </Button>
          <SaveWorkflowButton
            workflowId={workflowId}
            nodes={nodes}
            edges={edges}
          />
        </Panel>
      </ReactFlow>

      <AddNodeDialog
        key={addNodeOpen ? 'open' : 'closed'}
        open={addNodeOpen}
        onOpenChange={setAddNodeOpen}
        onSubmit={handleAddNode}
        hasManualTrigger={hasManualTrigger}
      />
    </>
  );
}
