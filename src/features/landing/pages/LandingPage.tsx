import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Sparkles,
  ShieldAlert,
  Globe2,
  Languages,
  Sun,
  Moon,
  Eye,
  EyeOff,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BrandLogo } from '@/components/ui/brand-logo';
import { PixelCanvas } from '@/components/effects/PixelCanvas';
import { ROUTES } from '@/config/routes';
import { env } from '@/config/env';
import { useThemeStore } from '@/stores/useThemeStore';
import { useLanguageStore } from '@/stores/useLanguageStore';
import { LoginSchema, type LoginFormValues } from '@/lib/validation/schemas';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import { cn } from '@/lib/utils/cn';

/**
 * Landing page — split-screen.
 *
 *  Left  (lg+ only): branded panel with the PixelCanvas effect, dynamic
 *                    logo, tagline, and a small feature list.
 *  Right (always)  : sign-in card with username/email + password +
 *                    Continue. Footer links to /register for full sign-up.
 *
 * On screens < lg the left panel is hidden — the auth card stretches to
 * the viewport. The theme + language toggles live in a floating corner
 * pill on the right side, present in every breakpoint.
 */
export default function LandingPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <BrandedPanel />
      <AuthPanel />
    </div>
  );
}

// ------------------------------------------------------------------ left ---
function BrandedPanel() {
  const { t } = useTranslation();
  return (
    <section className="relative hidden overflow-hidden bg-soft lg:flex lg:flex-col">
      {/* Mouse-reactive pixel grid behind the content (no idle motion) */}
      <PixelCanvas className="absolute inset-0" />

      {/* Soft gradient overlay so text stays legible over the effect */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-soft/20 via-transparent to-soft/40" />

      <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
        <header className="flex items-center gap-3">
          <BrandLogo width={44} height={44} className="rounded-xl" />
          <div className="leading-tight">
            <p className="text-[10px] uppercase tracking-[0.18em] text-text-muted">
              {env.APP_NAME}
            </p>
            <p className="text-sm font-medium text-text-heading">{t('tagline')}</p>
          </div>
        </header>

        <div className="max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-text-body backdrop-blur">
            <Sparkles size={12} className="text-primary" />
            AI-powered · Bilingual · Explainable
          </span>
          <h1 className="mt-4 text-display font-bold tracking-tight text-text-main">
            {t('appName')}
          </h1>
          <p className="mt-3 text-base leading-7 text-text-body">{t('tagline')}</p>

          <ul className="mt-8 space-y-3 text-sm text-text-body">
            <Bullet icon={<Sparkles size={14} />} title="Top-3 with confidence">
              Free-text symptom analysis returns the three most likely conditions and a
              specialist recommendation.
            </Bullet>
            <Bullet icon={<Globe2 size={14} />} title="English + Urdu">
              Full bilingual UI, RTL support, localised care tips and red flags.
            </Bullet>
            <Bullet icon={<ShieldAlert size={14} />} title="Always explained">
              Every prediction ships with a SHAP/LIME-style rationale and key-symptom
              chart.
            </Bullet>
          </ul>
        </div>

        <footer className="text-xs text-text-muted">
          © {new Date().getFullYear()} {env.APP_NAME} · Not a substitute for professional
          medical advice.
        </footer>
      </div>
    </section>
  );
}

function Bullet({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-card text-primary">
        {icon}
      </span>
      <div>
        <p className="font-medium text-text-heading">{title}</p>
        <p className="text-text-body">{children}</p>
      </div>
    </li>
  );
}

// ----------------------------------------------------------------- right ---
function AuthPanel() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useLogin();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { username_or_email: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      await login.mutateAsync(values);
      navigate(ROUTES.CHAT, { replace: true });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    }
  }

  return (
    <section className="relative flex flex-col">
      <FloatingControls />

      <div className="flex flex-1 items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          {/* Mobile-only logo — visible when the left panel is hidden */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandLogo width={36} height={36} className="rounded-lg" />
            <span className="font-display text-lg font-bold text-text-heading">
              {env.APP_NAME}
            </span>
          </div>

          <h2 className="text-2xl font-semibold text-text-heading">{t('actions.login')}</h2>
          <p className="mt-1 text-sm text-text-muted">
            Access your dashboard to manage consultations and history.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="usernameOrEmail"
                className="text-sm font-medium text-text-heading"
              >
                Username or email
              </label>
              <Input
                id="usernameOrEmail"
                autoComplete="username"
                placeholder="you@example.com"
                {...register('username_or_email')}
                aria-invalid={Boolean(errors.username_or_email)}
              />
              {errors.username_or_email ? (
                <p className="text-xs text-danger">{errors.username_or_email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium text-text-heading">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  aria-invalid={Boolean(errors.password)}
                  className="pe-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-text-muted hover:bg-hover"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password ? (
                <p className="text-xs text-danger">{errors.password.message}</p>
              ) : null}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full gap-2"
              disabled={isSubmitting || login.isPending}
            >
              Continue <ArrowRight size={16} />
            </Button>

            <p className="pt-2 text-xs text-text-muted">Press Enter to submit form</p>
          </form>

          <div className="my-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs uppercase tracking-wider text-text-muted">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-3">
            <Button asChild variant="secondary" size="lg" className="w-full">
              <Link to={ROUTES.CHAT}>Continue as guest</Link>
            </Button>
            <p className="text-center text-sm text-text-muted">
              Don&apos;t have an account?{' '}
              <Link to={ROUTES.REGISTER} className="font-medium text-primary hover:underline">
                {t('actions.register')}
              </Link>
            </p>
          </div>
        </div>
      </div>

      <footer className="px-10 pb-6 text-center text-[11px] text-text-muted">
        {env.APP_NAME} · Final Year Project
      </footer>
    </section>
  );
}

// --------------------------------------------------- floating top-right ---
function FloatingControls() {
  const { theme, toggle: toggleTheme } = useThemeStore();
  const { language, toggle: toggleLang } = useLanguageStore();
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <div className="absolute end-4 top-4 z-20 flex items-center gap-1 rounded-full border border-border bg-card/80 p-1 backdrop-blur">
      <button
        type="button"
        onClick={toggleLang}
        aria-label="Toggle language"
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-text-body',
          'transition-colors hover:bg-hover',
        )}
      >
        <Languages size={14} />
        {language === 'Urdu' ? 'UR' : 'EN'}
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-text-body transition-colors hover:bg-hover"
      >
        <ThemeIcon size={16} />
      </button>
    </div>
  );
}
