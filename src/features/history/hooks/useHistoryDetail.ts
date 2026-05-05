import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';

/**
 * Fetch a single saved consultation as the full PredictionResponse.
 * Cache key matches qk.historyItem so optimistic updates can write to it.
 */
export function useHistoryDetail(logId: number) {
  return useQuery({
    queryKey: qk.historyItem(logId),
    queryFn: () => api.history.detail(logId),
    enabled: Number.isFinite(logId) && logId > 0,
    staleTime: 60_000,
  });
}
