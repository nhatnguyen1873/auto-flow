import { useQueryStates } from 'nuqs';
import { executionSearchParamsParsers } from '@/features/executions/search-params';

export function useExecutionSearchParams() {
  const [params, setParams] = useQueryStates(executionSearchParamsParsers);

  return [params, setParams] as const;
}
