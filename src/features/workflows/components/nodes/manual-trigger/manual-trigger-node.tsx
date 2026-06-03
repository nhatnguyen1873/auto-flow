import { useState } from 'react';
import { Play } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { TriggerNode } from '@/features/workflows/components/nodes/trigger-node';
import { ManualTriggerDialog } from '@/features/workflows/components/nodes/manual-trigger/manual-trigger-dialog';

export function ManualTriggerNode(props: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <TriggerNode
        {...props}
        name='Manual Trigger'
        description='Manually run this workflow at any time.'
        icon={Play}
        accentColor='border-emerald-500'
        onSettings={() => setIsDialogOpen(true)}
      />

      <ManualTriggerDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </>
  );
}
