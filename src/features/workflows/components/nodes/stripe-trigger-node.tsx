'use client';

import React from 'react';
import { CreditCard } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function StripeTriggerNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Stripe Trigger'
      icon={CreditCard}
      category='trigger'
      accentColor='border-emerald-500'
    >
      <p>Triggers on selected Stripe webhooks/events.</p>
    </BaseWorkflowNode>
  );
}
