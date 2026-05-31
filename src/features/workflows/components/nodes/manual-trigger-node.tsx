'use client';

import React from 'react';
import { Play } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function ManualTriggerNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Manual Trigger'
      icon={Play}
      category='trigger'
      accentColor='border-emerald-500'
    >
      <p>Manually run this workflow at any time.</p>
    </BaseWorkflowNode>
  );
}
