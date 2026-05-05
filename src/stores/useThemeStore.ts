import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/config/constants';

/**
 * Theme is a binary toggle. 'system' was dropped intentionally — the topbar
 * icon stays predictable (sun ↔ moon), no surprise third state.
 */
export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: STORAGE_KEYS.THEME,
      storage: createJSONStorage(() => localStorage),
      version: 2,
      // Migrate any persisted 'system' value from v1 → 'light' on read.
      migrate: (state) => {
        const s = state as { theme?: string } | undefined;
        if (s && s.theme === 'system') s.theme = 'light';
        return s as ThemeState;
      },
    },
  ),
);
