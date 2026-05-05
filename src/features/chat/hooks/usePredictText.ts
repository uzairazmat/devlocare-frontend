import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { stableHash } from '@/lib/utils/format';
import type { PredictBody, PredictionResponse } from '@/types/api';

export function usePredictText() {
  const qc = useQueryClient();

  return useMutation<PredictionResponse, unknown, PredictBody>({
    mutationFn: async (body) => {
      // Tiny in-cache dedupe — identical payloads within 60s reuse the cached
      // response without burning a backend call.
      const key = qk.predict(stableHash(body));
      const cached = qc.getQueryData<PredictionResponse>(key);
      if (cached) return cached;
      const result = await api.predict.text(body);
      qc.setQueryData(key, result);
      // Auto-expire after 60s.
      setTimeout(() => qc.removeQueries({ queryKey: key }), 60_000);
      return result;
    },
    onSuccess: () => {
      // A new log was likely appended; invalidate the history sidebar.
      void qc.invalidateQueries({ queryKey: ['history', 'list'] });
    },
  });
}
