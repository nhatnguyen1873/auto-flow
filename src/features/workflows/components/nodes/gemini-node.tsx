import { Sparkles } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { ExecutionNode } from '@/features/workflows/components/nodes/execution-node';

export function GeminiNode(props: NodeProps) {
  return (
    <ExecutionNode
      {...props}
      name='Google Gemini'
      description='Generate context/responses using Gemini AI models.'
      icon={Sparkles}
      accentColor='border-indigo-500'
    />
  );
}
