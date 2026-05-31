'use client';

import React from 'react';
import { MessageSquare } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { BaseWorkflowNode } from './base-workflow-node';

export function DiscordNode(props: NodeProps) {
  return (
    <BaseWorkflowNode
      {...props}
      title='Discord Message'
      icon={MessageSquare}
      category='integration'
      accentColor='border-indigo-600'
    >
      <p>Post messages or alerts to a Discord channel.</p>
    </BaseWorkflowNode>
  );
}
