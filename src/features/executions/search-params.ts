import { parseAsInteger, parseAsString } from 'nuqs/server';
import { PAGINATION } from '@/config/pagination';

export const executionSearchParamsParsers = {
  page: parseAsInteger.withDefault(PAGINATION.DEFAULT_PAGE),
  size: parseAsInteger.withDefault(PAGINATION.DEFAULT_SIZE),
  search: parseAsString.withDefault(''),
  status: parseAsString.withDefault('')
};
export type ExecutionSearchParams = typeof executionSearchParamsParsers;
