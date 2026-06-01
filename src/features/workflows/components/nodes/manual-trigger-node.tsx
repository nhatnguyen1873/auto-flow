import { Play } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';

export function ManualTriggerNode(props: NodeProps) {
  return (
    <TriggerNode
      {...props}
      name='Manual Trigger'
      description='Manually run this workflow at any time.'
      icon={Play}
      accentColor='border-emerald-500'
    />
  );
}
