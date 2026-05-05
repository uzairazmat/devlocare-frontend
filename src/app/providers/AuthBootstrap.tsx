import { useCallback, useEffect, type PropsWithChildren } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/endpoints';
import { setUnauthorizedHandler } from '@/lib/api/axios';
import { tokenStore } from '@/lib/auth/tokenStore';
import { isExpired } from '@/lib/auth/jwt';
import { useAuthStore } from '@/stores/useAuthStore';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { IdleWarningModal } from '@/components/auth/IdleWarningModal';
import { ROUTES } from '@/config/routes';
import { toast } from '@/stores/useToastStore';

/**
 * Boots the auth state on app load:
 *  1. Wires the 401 -> logout side-effect into the axios interceptor.
 *  2. If a token exists AND isn't already expired locally, calls /auth/me
 *     to validate and hydrate the user profile.
 *  3. Marks the auth store as bootstrapped so guarded routes can render.
 *  4. While a user is logged in, runs an idle timeout: 30 minutes total,
 *     2 minute warning modal, then auto-logout. Cache is cleared on
 *     logout so the next user doesn't see leftover data.
 */
export function AuthBootstrap({ children }: PropsWithChildren) {
  const setUser = useAuthStore((s) => s.setUser);
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped);
  const storeLogout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const qc = useQueryClient();

  // AuthBootstrap is mounted ABOVE the RouterProvider, so we can't use
  // `useNavigate` here. A hard navigation on logout is fine — and actually
  // desirable, because it guarantees a clean app state for the next user.
  function goToLogin() {
    if (typeof window !== 'undefined') {
      window.location.assign(ROUTES.LOGIN);
    }
  }

  // Centralised logout that ALSO wipes server-state cache. Any code that
  // logs the user out should call this, not the raw store action.
  const logoutAll = useCallback(() => {
    storeLogout();
    qc.clear();
  }, [qc, storeLogout]);

  // 1. Wire the axios 401 handler exactly once.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logoutAll();
    });
  }, [logoutAll]);

  // 2. One-shot bootstrap: validate the token if any, hydrate /auth/me.
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const token = tokenStore.get();
      // Cheap local check — skip the network round-trip if the token is
      // already expired. The axios interceptor would still reject it, but
      // why pay the latency?
      if (!token || isExpired(token)) {
        tokenStore.clear();
        if (!cancelled) setBootstrapped(true);
        return;
      }
      try {
        const me = await api.auth.me();
        if (!cancelled) {
          setUser(me);
          setBootstrapped(true);
        }
      } catch {
        // 401 already cleared the token via interceptor.
        if (!cancelled) setBootstrapped(true);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [setBootstrapped, setUser]);

  // 3. Idle timeout — only active while a user is logged in.
  const { isWarning, msRemaining, reset } = useIdleTimeout({
    enabled: Boolean(user),
    timeoutMs: 30 * 60_000,
    warnBeforeMs: 2 * 60_000,
    onIdle: () => {
      logoutAll();
      toast.warn('Signed out due to inactivity. Please log in again.');
      goToLogin();
    },
  });

  return (
    <>
      {children}
      <IdleWarningModal
        open={isWarning && Boolean(user)}
        msRemaining={msRemaining}
        onStay={reset}
        onLogoutNow={() => {
          logoutAll();
          goToLogin();
        }}
      />
    </>
  );
}
