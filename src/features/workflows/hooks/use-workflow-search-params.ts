'use client';

import { useTransition } from 'react';
import { useQueryStates } from 'nuqs';
import { workflowSearchParamsParsers } from '@/features/workflows/search-params';

export function useWorkflowSearchParams() {
  const [, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(workflowSearchParamsParsers, {
    startTransition,
    shallow: false
  });

  return [params, setParams] as const;
}
