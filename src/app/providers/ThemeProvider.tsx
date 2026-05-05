import { useEffect, type PropsWithChildren } from 'react';
import { useThemeStore } from '@/stores/useThemeStore';
import { useLanguageStore, isRtl } from '@/stores/useLanguageStore';

/**
 * Applies the current theme + language to <html>:
 *   - data-theme = "light" | "dark" | "system" (CSS variables react)
 *   - dir        = "ltr" | "rtl"
 *   - lang       = "en" | "ur"
 *
 * No re-renders for children when these toggle — we mutate <html> attrs only.
 */
export function ThemeProvider({ children }: PropsWithChildren) {
  const theme = useThemeStore((s) => s.theme);
  const language = useLanguageStore((s) => s.language);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', isRtl(language) ? 'rtl' : 'ltr');
    root.setAttribute('lang', language === 'Urdu' ? 'ur' : 'en');
  }, [language]);

  return <>{children}</>;
}
