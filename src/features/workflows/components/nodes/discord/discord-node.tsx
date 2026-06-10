import { MessageSquare } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function DiscordNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='Discord Message'
      description='Post messages or alerts to a Discord channel.'
      icon={MessageSquare}
      accentColor='border-indigo-600'
    />
  );
}
