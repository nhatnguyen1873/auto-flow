import { type ReactNode } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

import { BaseNode } from '@/components/nodes/base-node';

export type PlaceholderNodeProps = Partial<NodeProps> & {
  children?: ReactNode;
  onClick?: () => void;
};

export function PlaceholderNode({ children, onClick }: PlaceholderNodeProps) {
  return (
    <BaseNode
      className='border-border/60 text-muted-foreground hover:border-foreground/40 hover:text-foreground w-[150px] min-w-0 border-dashed p-2 text-center shadow-none transition-colors'
      onClick={onClick}
    >
      {children}
      <Handle
        type='target'
        style={{ visibility: 'hidden' }}
        position={Position.Top}
        isConnectable={false}
      />
      <Handle
        type='source'
        style={{ visibility: 'hidden' }}
        position={Position.Bottom}
        isConnectable={false}
      />
    </BaseNode>
  );
}
