import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/config/constants';
import { env } from '@/config/env';
import type { Language } from '@/types/api';

interface LanguageState {
  language: Language;
  setLanguage: (l: Language) => void;
  toggle: () => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: env.DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language }),
      toggle: () => set({ language: get().language === 'Urdu' ? 'English' : 'Urdu' }),
    }),
    {
      name: STORAGE_KEYS.LANGUAGE,
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

export const isRtl = (language: Language) => language === 'Urdu';
