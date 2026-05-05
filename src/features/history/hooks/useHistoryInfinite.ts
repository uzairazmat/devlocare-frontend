import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { HISTORY_PAGE_SIZE } from '@/config/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import type { HistoryItem } from '@/types/api';

export function useHistoryInfinite() {
  const enabled = useAuthStore((s) => Boolean(s.user));

  const query = useInfiniteQuery({
    queryKey: qk.historyList(HISTORY_PAGE_SIZE),
    enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      api.history.list({ limit: HISTORY_PAGE_SIZE, offset: pageParam as number }),
    getNextPageParam: (last) => (last.has_more ? last.offset + last.limit : undefined),
  });

  const items: HistoryItem[] =
    query.data?.pages.flatMap((p) => p.items) ?? [];

  return {
    ...query,
    items,
  };
}
