'use client';

import { formatDistanceToNow, format } from 'date-fns';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@/components/ui/tooltip';

interface DateTooltipProps {
  date: Date | string | number;
}

export function DateTooltip({ date }: DateTooltipProps) {
  const dateObj = new Date(date);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className='decoration-muted-foreground/35 hover:decoration-muted-foreground/60 cursor-help underline decoration-dotted underline-offset-4 transition-colors'>
          {formatDistanceToNow(dateObj, {
            addSuffix: true
          })}
        </span>
      </TooltipTrigger>
      <TooltipContent>{format(dateObj, 'PPP p')}</TooltipContent>
    </Tooltip>
  );
}
