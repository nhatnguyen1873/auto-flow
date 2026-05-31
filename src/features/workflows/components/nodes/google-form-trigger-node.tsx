'use client';

import React from 'react';
import { ClipboardList } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function GoogleFormTriggerNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Google Form Trigger'
      icon={ClipboardList}
      category='trigger'
      accentColor='border-emerald-500'
    >
      <p>Triggers when a new form response is submitted.</p>
    </BaseWorkflowNode>
  );
}
