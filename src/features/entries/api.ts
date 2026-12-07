import { queryOptions } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';

import { EntryListSchema, EntrySchema, type EntryFilters } from './schemas';

/**
 * Query key factory + queryOptions: one place defines how each piece of server state is
 * fetched and cached. Components call useQuery(entriesQueries.list(filters)).
 */
export const entriesQueries = {
  all: () => ['entries'] as const,
  list: (filters: EntryFilters = {}) =>
    queryOptions({
      queryKey: [...entriesQueries.all(), 'list', filters] as const,
      queryFn: ({ signal }) =>
        apiRequest('/entries', EntryListSchema, { query: { ...filters }, signal }),
      placeholderData: (prev) => prev,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...entriesQueries.all(), 'detail', id] as const,
      queryFn: ({ signal }) =>
        apiRequest(`/entries/${encodeURIComponent(id)}`, EntrySchema, { signal }),
    }),
};
