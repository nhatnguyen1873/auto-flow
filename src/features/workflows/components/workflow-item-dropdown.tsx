'use client';

import Link from 'next/link';
import { MoreHorizontal, Edit2, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from '@/components/ui/dropdown-menu';

interface WorkflowItemDropdownProps {
  workflow: {
    id: string;
    name: string;
  };
  onRename: (id: string, name: string) => void;
  onDelete: (id: string, name: string) => void;
}

export function WorkflowItemDropdown({
  workflow,
  onRename,
  onDelete
}: WorkflowItemDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon-sm'>
          <MoreHorizontal className='size-4' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem asChild>
          <Link href={`/workflows/${workflow.id}`}>
            <Eye className='text-muted-foreground size-3.5' />
            View details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onRename(workflow.id, workflow.name)}>
          <Edit2 className='text-muted-foreground size-3.5' />
          Update name
        </DropdownMenuItem>
        <DropdownMenuItem
          variant='destructive'
          onClick={() => onDelete(workflow.id, workflow.name)}
        >
          <Trash2 className='size-3.5' />
          Delete workflow
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
