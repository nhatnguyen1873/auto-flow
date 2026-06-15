'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useExecutionSearchParams } from '@/features/executions/hooks/use-execution-search-params';

export function ExecutionsSearch() {
  const [params, setParams] = useExecutionSearchParams();
  const [localSearch, setLocalSearch] = useState(params.search);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalSearch(params.search);
  }, [params.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== params.search) {
        setParams({ search: localSearch, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch, params.search, setParams]);

  const handleStatusChange = (val: string) => {
    // If "ALL" (or empty string), set to empty string
    const statusVal = val === 'ALL' ? '' : val;
    setParams({ status: statusVal, page: 1 });
  };

  return (
    <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
      {/* Search Input */}
      <InputGroup className='w-full max-w-sm'>
        <InputGroupAddon align='inline-start'>
          <Search className='text-muted-foreground/75 size-4' />
        </InputGroupAddon>
        <InputGroupInput
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder='Search workflow executions...'
        />
        {localSearch && (
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              onClick={() => {
                setLocalSearch('');
                setParams({ search: '', page: 1 });
              }}
              size='icon-xs'
              variant='ghost'
            >
              <X className='size-4' />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      {/* Status Filter */}
      <div className='w-full sm:w-40'>
        <Select
          value={params.status || 'ALL'}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger className='w-full'>
            <SelectValue placeholder='Filter by status' />
          </SelectTrigger>
          <SelectContent align='start'>
            <SelectGroup>
              <SelectItem value='ALL'>All Statuses</SelectItem>
              <SelectItem value='RUNNING'>Running</SelectItem>
              <SelectItem value='SUCCESS'>Success</SelectItem>
              <SelectItem value='FAILED'>Failed</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
