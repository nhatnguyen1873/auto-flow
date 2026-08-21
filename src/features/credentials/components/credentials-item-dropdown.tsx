import { MoreHorizontal, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

interface CredentialsItemDropdownProps {
  credential: {
    id: string;
    name: string;
  };
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
}

export function CredentialsItemDropdown({
  credential,
  onEdit,
  onDelete
}: CredentialsItemDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon-sm'>
          <MoreHorizontal className='size-4' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={() => onEdit(credential.id)}>
          <Edit2 className='text-muted-foreground size-4' />
          Edit credential
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onClick={() => onDelete(credential.id, credential.name)}
        >
          <Trash2 className='size-4' />
          Delete credential
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
