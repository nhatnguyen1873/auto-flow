import { Bot } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function OpenaiNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='OpenAI GPT'
      description='Generate completion text using GPT models.'
      icon={Bot}
      accentColor='border-teal-500'
    />
  );
}
