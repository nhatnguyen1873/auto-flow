import { Globe } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function HttpRequestNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='HTTP Request'
      description='Send custom HTTP requests to any webhook or URL.'
      icon={Globe}
      accentColor='border-blue-500'
    />
  );
}
