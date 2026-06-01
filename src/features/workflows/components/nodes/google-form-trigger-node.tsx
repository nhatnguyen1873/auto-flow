import { ClipboardList } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';

export function GoogleFormTriggerNode(props: NodeProps) {
  return (
    <TriggerNode
      {...props}
      name='Google Form Trigger'
      description='Triggers when a new form response is submitted.'
      icon={ClipboardList}
      accentColor='border-emerald-500'
    />
  );
}
