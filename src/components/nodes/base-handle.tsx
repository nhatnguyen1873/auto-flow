import type { ComponentProps } from 'react';
import { Handle, type HandleProps } from '@xyflow/react';

import { cn } from '@/lib/utils';

export type BaseHandleProps = HandleProps;

export function BaseHandle({
  className,
  children,
  ...props
}: ComponentProps<typeof Handle>) {
  return (
    <Handle
      {...props}
      className={cn(
        'border-border bg-background hover:bg-muted hover:border-foreground/50 h-2.75 w-2.75 rounded-full border transition-colors',
        className
      )}
    >
      {children}
    </Handle>
  );
}
