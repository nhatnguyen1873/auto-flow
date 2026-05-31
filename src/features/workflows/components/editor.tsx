import { useState, useCallback } from 'react';
import {
  ReactFlow,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type FitViewOptions,
  type OnConnect,
  type OnNodesChange,
  type OnEdgesChange,
  type DefaultEdgeOptions,
  Background,
  Controls,
  MiniMap
} from '@xyflow/react';
import { useWorkflowDetails } from '@/features/workflows/hooks/use-workflow-details';
import { nodeTypes } from '@/features/workflows/components/nodes/registry';

const fitViewOptions: FitViewOptions = {
  padding: 0.2
};

const defaultEdgeOptions: DefaultEdgeOptions = {
  animated: true
};

interface EditorProps {
  workflowId: string;
}

export function Editor({ workflowId }: EditorProps) {
  const { nodes: initialNodes, edges: initialEdges } =
    useWorkflowDetails(workflowId);

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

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

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      proOptions={{ hideAttribution: true }}
      fitView
      fitViewOptions={fitViewOptions}
      defaultEdgeOptions={defaultEdgeOptions}
    >
      <Background />
      <Controls />
      <MiniMap />
    </ReactFlow>
  );
}
