'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { useCredentialSearchParams } from '@/features/credentials/hooks/use-credential-search-params';

export function CredentialsSearch() {
  const [params, setParams] = useCredentialSearchParams();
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

  return (
    <div className='flex items-center gap-3'>
      <InputGroup className='w-full max-w-sm'>
        <InputGroupAddon align='inline-start'>
          <Search className='text-muted-foreground/75 size-4' />
        </InputGroupAddon>
        <InputGroupInput
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder='Search credentials...'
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
              <X className='size-3' />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  );
}
