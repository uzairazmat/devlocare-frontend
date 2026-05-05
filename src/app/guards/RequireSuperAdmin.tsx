import type { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { ROUTES } from '@/config/routes';
import { Skeleton } from '@/components/ui/skeleton';

export function RequireSuperAdmin({ children }: PropsWithChildren) {
  const hasBootstrapped = useAuthStore((s) => s.hasBootstrapped);
  const user = useAuthStore((s) => s.user);

  if (!hasBootstrapped) {
    return <Skeleton className="m-8 h-32 w-full max-w-2xl rounded-2xl" />;
  }
  if (!user?.is_super_admin) {
    return <Navigate to={ROUTES.ADMIN.DASHBOARD} replace />;
  }
  return <>{children}</>;
}
