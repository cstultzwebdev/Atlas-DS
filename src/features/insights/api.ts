import { queryOptions } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';

import { HistorySchema, SubmissionStatsSchema } from './schemas';

export const insightsQueries = {
  all: () => ['insights'] as const,
  submissions: () =>
    queryOptions({
      queryKey: [...insightsQueries.all(), 'submissions'] as const,
      queryFn: ({ signal }) =>
        apiRequest('/insights/submissions', SubmissionStatsSchema, { signal }),
      staleTime: Infinity, // reference data: changes when the dataset is updated, not per visit
    }),
  history: () =>
    queryOptions({
      queryKey: [...insightsQueries.all(), 'history'] as const,
      queryFn: ({ signal }) => apiRequest('/insights/history', HistorySchema, { signal }),
      staleTime: Infinity,
    }),
};
