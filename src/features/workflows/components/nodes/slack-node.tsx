'use client';

import React from 'react';
import { Hash } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function SlackNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Slack Message'
      icon={Hash}
      category='integration'
      accentColor='border-rose-500'
    >
      <p>Send dynamic notifications to Slack channels.</p>
    </BaseWorkflowNode>
  );
}
