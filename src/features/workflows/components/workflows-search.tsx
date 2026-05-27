'use client';

import { Search, X } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { useWorkflowSearchParams } from '@/features/workflows/hooks/use-workflow-search-params';

export function WorkflowsSearch() {
  const [params, setParams] = useWorkflowSearchParams();

  return (
    <div className='flex items-center gap-3'>
      <InputGroup className='w-full max-w-sm'>
        <InputGroupAddon align='inline-start'>
          <Search className='text-muted-foreground/75 size-4' />
        </InputGroupAddon>
        <InputGroupInput
          value={params.search}
          onChange={(e) => setParams({ search: e.target.value || '', page: 1 })}
          placeholder='Search workflows...'
        />
        {params.search && (
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              onClick={() => setParams({ search: '', page: 1 })}
              size='icon-xs'
              variant='ghost'
            >
              <X className='size-3' />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  );
}
