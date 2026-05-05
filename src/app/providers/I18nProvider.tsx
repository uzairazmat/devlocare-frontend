import { useEffect, type PropsWithChildren } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n, { uiToCode } from '@/lib/i18n/i18n';
import { useLanguageStore } from '@/stores/useLanguageStore';

/**
 * Syncs i18next with our Zustand language store. The store is the single
 * source of truth — i18next follows it.
 */
export function I18nProvider({ children }: PropsWithChildren) {
  const language = useLanguageStore((s) => s.language);

  useEffect(() => {
    void i18n.changeLanguage(uiToCode(language));
  }, [language]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
