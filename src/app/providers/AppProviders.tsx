import type { PropsWithChildren } from 'react';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';
import { I18nProvider } from './I18nProvider';
import { AuthBootstrap } from './AuthBootstrap';
import { Toaster } from '@/components/ui/toaster';

/**
 * One place to compose every top-level provider.
 * Order matters: Query → Theme → i18n → Auth bootstrap → app.
 */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <I18nProvider>
          <AuthBootstrap>{children}</AuthBootstrap>
          <Toaster />
        </I18nProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
