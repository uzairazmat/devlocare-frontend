import { useState, type PropsWithChildren } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ApiError } from '@/lib/api/errors';
import { env } from '@/config/env';

/**
 * Single QueryClient for the whole app.
 *
 * Defaults are tuned for DevloCare:
 *   - SWR: 30s freshness, 5min GC.
 *   - Don't retry on 401 (we want a fast logout, not a retry loop).
 *   - Refetch on window focus and reconnect — clinician dashboards stale fast.
 */
export function QueryProvider({ children }: PropsWithChildren) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: 'always',
            refetchOnReconnect: 'always',
            retry: (failureCount, error) => {
              if (error instanceof ApiError && (error.isUnauthorized() || error.isForbidden())) {
                return false;
              }
              return failureCount < 2;
            },
          },
          mutations: { retry: 0 },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      {env.IS_DEV && env.ENABLE_DEVTOOLS ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
      ) : null}
    </QueryClientProvider>
  );
}
