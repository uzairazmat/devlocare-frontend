import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';

export function useDeleteLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (logId: number) => api.history.delete(logId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['history', 'list'] });
    },
  });
}
