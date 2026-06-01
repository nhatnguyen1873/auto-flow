import { Brain } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function AnthropicNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='Anthropic Claude'
      description='Run text prompts using Claude AI models.'
      icon={Brain}
      accentColor='border-orange-500'
    />
  );
}
