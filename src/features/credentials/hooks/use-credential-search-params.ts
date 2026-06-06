'use client';

import { useQueryStates } from 'nuqs';
import { credentialSearchParamsParsers } from '@/features/credentials/search-params';

export function useCredentialSearchParams() {
  const [params, setParams] = useQueryStates(credentialSearchParamsParsers);

  return [params, setParams] as const;
}
