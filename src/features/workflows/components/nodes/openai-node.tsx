'use client';

import React from 'react';
import { Bot } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function OpenaiNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='OpenAI GPT'
      icon={Bot}
      category='action'
      accentColor='border-teal-500'
    >
      <p>Generate completion text using GPT models.</p>
    </BaseWorkflowNode>
  );
}
