import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { BrandLogo } from '@/components/ui/brand-logo';
import { env } from '@/config/env';

interface LegalPageShellProps {
  title: string;
  updatedOn?: string;
  children: React.ReactNode;
}

/**
 * Minimal chrome wrapping a static legal page so the headers, breadcrumbs,
 * and footer stay consistent between Privacy and Terms.
 */
export function LegalPageShell({ title, updatedOn, children }: LegalPageShellProps) {
  return (
    <div className="min-h-screen bg-app">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 md:px-6">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-main"
          >
            <ArrowLeft size={14} />
            <BrandLogo width={20} height={20} className="rounded" />
            <span className="font-medium text-text-heading">{env.APP_NAME}</span>
          </Link>
          <div className="text-xs text-text-muted">Legal</div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 md:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
            {title}
          </h1>
          {updatedOn ? (
            <p className="mt-1 text-xs text-text-muted">Last updated: {updatedOn}</p>
          ) : null}
        </div>
        <article className="space-y-6 text-[15px] leading-7 text-text-body [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-text-heading [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&_li]:my-1 [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_strong]:text-text-main">
          {children}
        </article>
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-12 text-xs text-text-muted md:px-6">
        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-6">
          <Link to={ROUTES.HOME} className="hover:text-text-body">
            Home
          </Link>
          <Link to={ROUTES.PRIVACY} className="hover:text-text-body">
            Privacy
          </Link>
          <Link to={ROUTES.TERMS} className="hover:text-text-body">
            Terms
          </Link>
          <span className="ms-auto">
            © {new Date().getFullYear()} {env.APP_NAME}
          </span>
        </div>
      </footer>
    </div>
  );
}
