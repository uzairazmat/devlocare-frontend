import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { useAuthStore } from '@/stores/useAuthStore';
import { qk } from '@/lib/api/queryKeys';
import type { RegisterBody } from '@/types/api';

export function useRegister() {
  const qc = useQueryClient();
  const loginSuccess = useAuthStore((s) => s.loginSuccess);

  return useMutation({
    mutationFn: (body: RegisterBody) => api.auth.register(body),
    onSuccess: (data) => {
      loginSuccess(data.access_token, data.user);
      qc.setQueryData(qk.me, data.user);
    },
  });
}
