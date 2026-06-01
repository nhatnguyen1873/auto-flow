import { Hash } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function SlackNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='Slack Message'
      description='Send dynamic notifications to Slack channels.'
      icon={Hash}
      accentColor='border-rose-500'
    />
  );
}
