'use client';

import { useEffect, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2 } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Node, Edge } from '@xyflow/react';
import type { NodeType } from '@/generated/prisma/enums';

interface SaveWorkflowButtonProps {
  workflowId: string;
  nodes: Node[];
  edges: Edge[];
  onSaveSuccess?: () => void;
}

export function SaveWorkflowButton({
  workflowId,
  nodes,
  edges,
  onSaveSuccess
}: SaveWorkflowButtonProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const saveMutation = useMutation(
    trpc.workflow.update.mutationOptions({
      onMutate: async () => {
        // Cancel outgoing queries for getOne to avoid overwriting our state
        await queryClient.cancelQueries({
          queryKey: trpc.workflow.getOne.queryOptions({ id: workflowId })
            .queryKey
        });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to save workflow');
      },
      onSuccess: () => {
        toast.success('Workflow saved successfully');
        onSaveSuccess?.();
      },
      onSettled: () => {
        // Invalidate queries to synchronize database state with frontend
        queryClient.invalidateQueries({
          queryKey: trpc.workflow.getOne.queryOptions({ id: workflowId })
            .queryKey
        });
      }
    })
  );

  const handleSave = useCallback(() => {
    // Map React Flow nodes and edges back to DB schemas
    const formattedNodes = nodes.map((node) => {
      if (!node.type) {
        throw new Error(`Node ${node.id} has no type defined`);
      }
      return {
        id: node.id,
        type: node.type as NodeType,
        position: {
          x: Math.round(node.position.x),
          y: Math.round(node.position.y)
        },
        data: (node.data as Record<string, unknown>) || {},
        credentialId: (node.data?.credentialId as string | undefined) || null
      };
    });

    const formattedEdges = edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle
    }));

    saveMutation.mutate({
      id: workflowId,
      nodes: formattedNodes,
      edges: formattedEdges
    });
  }, [workflowId, nodes, edges, saveMutation]);

  // Bind keyboard shortcut Cmd + S or Ctrl + S to save the workflow
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSave]);

  return (
    <Button
      type='button'
      disabled={saveMutation.isPending}
      onClick={handleSave}
    >
      {saveMutation.isPending ? (
        <Loader2 className='h-4 w-4 animate-spin' />
      ) : (
        <Save className='h-4 w-4' />
      )}
      {saveMutation.isPending ? 'Saving...' : 'Save Workflow'}
    </Button>
  );
}
