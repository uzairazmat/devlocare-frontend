import type { PropsWithChildren } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Star,
  BookOpen,
  Users,
  ArrowLeft,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Topbar } from './Topbar';
import { ROUTES } from '@/config/routes';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils/cn';

export function AdminShell({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const isSuper = useAuthStore((s) => s.isSuperAdmin());
  const location = useLocation();

  const items = [
    { to: ROUTES.ADMIN.DASHBOARD, label: t('nav.dashboard'), icon: LayoutDashboard, end: true },
    { to: ROUTES.ADMIN.CONSULTATIONS, label: t('nav.consultations'), icon: Stethoscope },
    { to: ROUTES.ADMIN.FEEDBACK, label: t('nav.feedback'), icon: Star },
    { to: ROUTES.ADMIN.KNOWLEDGE_BASE, label: t('nav.knowledgeBase'), icon: BookOpen },
    ...(isSuper ? [{ to: ROUTES.ADMIN.USERS, label: t('nav.users'), icon: Users }] : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-app">
      <a href="#main" className="skip-to-content">
        Skip to content
      </a>
      <Topbar />
      <div className="flex flex-1">
        <aside className="hidden w-[260px] shrink-0 border-e border-border bg-card md:flex md:flex-col">
          <NavLink
            to={ROUTES.CHAT}
            className="flex items-center gap-2 px-5 py-4 text-sm font-medium text-text-muted hover:text-text-main"
          >
            <ArrowLeft size={14} />
            Patient app
          </NavLink>
          <nav className="flex-1 space-y-1 px-3 pb-4">
            {items.map((it) => {
              const Icon = it.icon;
              const active =
                it.end ? location.pathname === it.to : location.pathname.startsWith(it.to);
              return (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.end}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                    active
                      ? 'bg-primary text-[var(--primary-foreground)]'
                      : 'text-text-body hover:bg-hover hover:text-text-main',
                  )}
                >
                  <Icon size={16} />
                  {it.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <main id="main" className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
