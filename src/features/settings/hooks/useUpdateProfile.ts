import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { useAuthStore } from '@/stores/useAuthStore';
import { qk } from '@/lib/api/queryKeys';
import type { UpdateMeBody } from '@/types/api';

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: (body: UpdateMeBody) => api.auth.updateMe(body),
    onSuccess: (user) => {
      setUser(user);
      qc.setQueryData(qk.me, user);
    },
  });
}
