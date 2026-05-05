import { create } from 'zustand';
import type { User } from '@/types/api';
import { tokenStore } from '@/lib/auth/tokenStore';

interface AuthState {
  user: User | null;
  hasBootstrapped: boolean;
  setUser: (user: User | null) => void;
  setBootstrapped: (v: boolean) => void;
  loginSuccess: (token: string, user: User) => void;
  logout: () => void;
  isAdmin: () => boolean;
  isSuperAdmin: () => boolean;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  hasBootstrapped: false,

  setUser: (user) => set({ user }),
  setBootstrapped: (v) => set({ hasBootstrapped: v }),

  loginSuccess: (token, user) => {
    tokenStore.set(token);
    set({ user, hasBootstrapped: true });
  },

  logout: () => {
    tokenStore.clear();
    set({ user: null, hasBootstrapped: true });
  },

  isAdmin: () => Boolean(get().user?.is_admin || get().user?.is_super_admin),
  isSuperAdmin: () => Boolean(get().user?.is_super_admin),
  isAuthenticated: () => Boolean(get().user),
}));
