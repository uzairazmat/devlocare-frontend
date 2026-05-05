import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { useAuthStore } from '@/stores/useAuthStore';
import { qk } from '@/lib/api/queryKeys';
import type { LoginBody } from '@/types/api';

export function useLogin() {
  const qc = useQueryClient();
  const loginSuccess = useAuthStore((s) => s.loginSuccess);

  return useMutation({
    mutationFn: (body: LoginBody) => api.auth.login(body),
    onSuccess: (data) => {
      loginSuccess(data.access_token, data.user);
      qc.setQueryData(qk.me, data.user);
    },
  });
}
