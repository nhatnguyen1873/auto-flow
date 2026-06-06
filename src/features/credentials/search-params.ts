import { parseAsInteger, parseAsString } from 'nuqs/server';
import { PAGINATION } from '@/config/pagination';

export const credentialSearchParamsParsers = {
  page: parseAsInteger.withDefault(PAGINATION.DEFAULT_PAGE),
  size: parseAsInteger.withDefault(PAGINATION.DEFAULT_SIZE),
  search: parseAsString.withDefault('')
};
export type CredentialSearchParams = typeof credentialSearchParamsParsers;
