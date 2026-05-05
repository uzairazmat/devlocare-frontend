import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ROUTES } from '@/config/routes';

export function Disclaimer() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-start gap-2 rounded-xl border border-border bg-soft px-3 py-2 text-xs text-text-body">
      <ShieldAlert size={14} className="mt-0.5 shrink-0 text-warning" />
      <p className="flex-1">{t('disclaimer')}</p>
      <span className="ms-auto inline-flex shrink-0 items-center gap-3 text-text-muted">
        <Link to={ROUTES.PRIVACY} className="hover:text-text-body">
          {t('legal.privacy', 'Privacy')}
        </Link>
        <Link to={ROUTES.TERMS} className="hover:text-text-body">
          {t('legal.terms', 'Terms')}
        </Link>
      </span>
    </div>
  );
}
