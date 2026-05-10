import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import type { PredictBody, PredictionResponse } from '@/types/api';

/**
 * POST /predict/text. The backend now keeps the conversation state — each
 * call may either start a new thread (no `log_id` in payload) or extend an
 * existing one. We don't dedupe responses on the client because two
 * consecutive turns with identical bodies (e.g. user retypes the same line)
 * legitimately produce different follow-up questions server-side.
 */
export function usePredictText() {
  const qc = useQueryClient();

  return useMutation<PredictionResponse, unknown, PredictBody>({
    mutationFn: (body) => api.predict.text(body),
    onSuccess: () => {
      // A log row was created or updated; refresh the sidebar list.
      void qc.invalidateQueries({ queryKey: ['history', 'list'] });
    },
  });
}
