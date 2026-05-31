'use client';

import React from 'react';
import { Brain } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function AnthropicNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Anthropic Claude'
      icon={Brain}
      category='action'
      accentColor='border-orange-500'
    >
      <p>Run text prompts using Claude AI models.</p>
    </BaseWorkflowNode>
  );
}
