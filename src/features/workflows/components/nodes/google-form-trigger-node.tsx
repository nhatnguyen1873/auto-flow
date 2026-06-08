'use client';

import { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import dynamic from 'next/dynamic';

import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';

const GoogleFormTriggerDialog = dynamic(
  () =>
    import('./google-form-trigger-dialog').then(
      (mod) => mod.GoogleFormTriggerDialog
    ),
  { ssr: false }
);

export function GoogleFormTriggerNode(props: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <TriggerNode
        {...props}
        name='Google Form Trigger'
        description='Triggers when a new form response is submitted.'
        icon={ClipboardList}
        accentColor='border-emerald-500'
        onSettings={() => setIsDialogOpen(true)}
      />

      <GoogleFormTriggerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        nodeId={props.id}
      />
    </>
  );
}
