import { CreditCard } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';

export function StripeTriggerNode(props: NodeProps) {
  return (
    <TriggerNode
      {...props}
      name='Stripe Trigger'
      description='Triggers on selected Stripe webhooks/events.'
      icon={CreditCard}
      accentColor='border-emerald-500'
    />
  );
}
