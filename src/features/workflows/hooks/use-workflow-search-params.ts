'use client';

import { useQueryStates } from 'nuqs';
import { workflowSearchParamsParsers } from '@/features/workflows/search-params';

export function useWorkflowSearchParams() {
  const [params, setParams] = useQueryStates(workflowSearchParamsParsers);

  return [params, setParams] as const;
}
