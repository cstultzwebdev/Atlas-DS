import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './errors';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        // Only retry failures that can actually succeed on retry.
        retry: (failureCount, error) =>
          error instanceof ApiError ? error.isRetryable && failureCount < 2 : failureCount < 2,
      },
    },
  });
}
