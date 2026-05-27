import { parseAsInteger, parseAsString } from 'nuqs/server';
import { PAGINATION } from '@/config/pagination';

export const workflowSearchParamsParsers = {
  page: parseAsInteger.withDefault(PAGINATION.DEFAULT_PAGE),
  size: parseAsInteger.withDefault(PAGINATION.DEFAULT_SIZE),
  search: parseAsString.withDefault('')
};
export type WorkflowSearchParams = typeof workflowSearchParamsParsers;
