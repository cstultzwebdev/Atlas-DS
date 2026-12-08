import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api/client';

import {
  PathResultSchema,
  PlaceSchema,
  RollSchema,
  type PathTarget,
  type RollFilters,
} from './schemas';

/** GET /api/roll (netlify/functions/roll.ts in production, MSW in dev). */
export const rollQueries = {
  roll: ({ seed, style, moves }: RollFilters) =>
    queryOptions({
      queryKey: ['roll', { seed, style, moves }] as const,
      queryFn: ({ signal }) =>
        apiRequest('/roll', RollSchema, { query: { seed, style, moves }, signal }),
      // A seed always replays the same roll.
      staleTime: Infinity,
    }),
};

/** GET /api/path and /api/path/positions (netlify/functions/path.ts, MSW in dev). */
export const pathQueries = {
  places: () =>
    queryOptions({
      queryKey: ['path', 'places'] as const,
      queryFn: ({ signal }) => apiRequest('/path/positions', z.array(PlaceSchema), { signal }),
      staleTime: Infinity,
    }),
  find: (from: string, target: PathTarget) =>
    queryOptions({
      queryKey: ['path', from, target] as const,
      queryFn: ({ signal }) =>
        apiRequest('/path', PathResultSchema, {
          query: { from, ...('goal' in target ? { goal: target.goal } : { to: target.to }) },
          signal,
        }),
      // The graph doesn't change: the same question always has the same answer.
      staleTime: Infinity,
    }),
};
