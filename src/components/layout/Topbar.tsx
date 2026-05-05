import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Languages, Sun, Moon, LogOut, User as UserIcon, Shield, Menu } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { useLanguageStore } from '@/stores/useLanguageStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { env } from '@/config/env';

export function Topbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const { language, toggle: toggleLang } = useLanguageStore();
  const openMobileSidebar = useSidebarStore((s) => s.openMobile);

  // Show the destination icon, not the current state — Sun while in dark
  // (clicking sends you to light) and Moon while in light.
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={openMobileSidebar}
          aria-label="Open sidebar menu"
          className="md:hidden"
        >
          <Menu size={18} />
        </Button>
        <Link to={ROUTES.HOME} className="font-display text-lg font-bold text-text-heading">
          {env.APP_NAME}
        </Link>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLang}
          aria-label="Toggle language"
          className="gap-1.5"
        >
          <Languages size={16} />
          <span className="text-xs font-medium uppercase">{language === 'Urdu' ? 'UR' : 'EN'}</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <ThemeIcon size={18} />
        </Button>

        {user?.is_admin || user?.is_super_admin ? (
          <Button asChild variant="secondary" size="sm">
            <Link to={ROUTES.ADMIN.DASHBOARD} className="gap-1.5">
              <Shield size={14} />
              {t('nav.admin')}
            </Link>
          </Button>
        ) : null}

        {user ? (
          <>
            <Button asChild variant="ghost" size="sm">
              <Link to={ROUTES.SETTINGS} className="gap-1.5">
                <UserIcon size={16} />
                <span className="hidden sm:inline">{user.username}</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('actions.logout') ?? 'Log out'}
              onClick={() => {
                logout();
                navigate(ROUTES.HOME);
              }}
            >
              <LogOut size={18} />
            </Button>
          </>
        ) : (
          <>
            <Button asChild variant="ghost" size="sm">
              <Link to={ROUTES.LOGIN}>{t('actions.login')}</Link>
            </Button>
            <Button asChild size="sm">
              <Link to={ROUTES.REGISTER}>{t('actions.register')}</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
