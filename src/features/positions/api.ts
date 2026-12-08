import { queryOptions } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';

import { PositionDetailSchema, PositionListSchema, type PositionFilters } from './schemas';

export const PAGE_SIZE = 24;

/** GET /api/positions (netlify/functions/positions.ts in production, MSW in dev). */
export const positionsQueries = {
  all: () => ['positions'] as const,
  list: ({ q, family, page = 1 }: PositionFilters = {}) =>
    queryOptions({
      queryKey: [...positionsQueries.all(), 'list', { q, family, page }] as const,
      queryFn: ({ signal }) =>
        apiRequest('/positions', PositionListSchema, {
          query: { q, family, page, pageSize: PAGE_SIZE },
          signal,
        }),
      placeholderData: (prev) => prev,
      // The graph only changes with a deploy.
      staleTime: 5 * 60_000,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...positionsQueries.all(), 'detail', id] as const,
      queryFn: ({ signal }) =>
        apiRequest(`/positions/${encodeURIComponent(id)}`, PositionDetailSchema, { signal }),
      staleTime: 5 * 60_000,
    }),
};
