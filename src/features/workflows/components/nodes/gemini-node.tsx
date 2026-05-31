'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function GeminiNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Google Gemini'
      icon={Sparkles}
      category='action'
      accentColor='border-indigo-500'
    >
      <p>Generate context/responses using Gemini AI models.</p>
    </BaseWorkflowNode>
  );
}
