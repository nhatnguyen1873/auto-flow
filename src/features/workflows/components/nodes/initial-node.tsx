'use client';

import { PlusIcon } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';

import { PlaceholderNode } from '@/components/nodes/placeholder-node';

export function InitialNode(props: NodeProps) {
  return (
    <PlaceholderNode {...props}>
      <div className='flex flex-col items-center justify-center gap-1 py-1'>
        <PlusIcon className='text-muted-foreground h-6 w-6' />
        <span className='text-muted-foreground text-[10px] font-medium'>
          Add Trigger
        </span>
      </div>
    </PlaceholderNode>
  );
}
