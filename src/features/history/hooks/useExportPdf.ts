import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { downloadBlob } from '@/lib/pdf/download';
import type { HistoryExportBody } from '@/types/api';

export function useExportPdf() {
  return useMutation({
    mutationFn: async (body: HistoryExportBody) => {
      const resp = await api.history.export(body);
      downloadBlob(resp);
      return resp;
    },
  });
}
