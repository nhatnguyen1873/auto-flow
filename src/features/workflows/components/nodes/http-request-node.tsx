'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function HttpRequestNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='HTTP Request'
      icon={Globe}
      category='action'
      accentColor='border-blue-500'
    >
      <p>Send custom HTTP requests to any webhook or URL.</p>
    </BaseWorkflowNode>
  );
}
