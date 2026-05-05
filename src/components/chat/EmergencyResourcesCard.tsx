import { HeartPulse, Phone, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Emergency resources card surfaced when crisis keywords are detected
 * (FRD §4). Always renders ALONGSIDE the prediction, never instead of it,
 * because (a) we are not qualified to gate health information and (b) the
 * person may have written a turn of phrase that's not actually a crisis.
 *
 * The numbers / URLs below are for Pakistan + an international fallback.
 * They live in the component (not env) on purpose — these are safety
 * resources and shouldn't be silently configurable away.
 */
export function EmergencyResourcesCard() {
  const { t } = useTranslation();

  return (
    <section
      role="region"
      aria-labelledby="emergency-resources-title"
      className="rounded-2xl border border-danger/40 bg-danger/5 p-5"
    >
      <header className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger/15 text-danger">
          <HeartPulse size={18} />
        </span>
        <div>
          <h3
            id="emergency-resources-title"
            className="text-base font-semibold text-text-heading"
          >
            {t(
              'safety.title',
              'If you are in crisis, you are not alone.',
            )}
          </h3>
          <p className="mt-1 text-sm text-text-body">
            {t(
              'safety.body',
              'This tool is not a substitute for emergency care. If you are thinking of harming yourself, please reach out right now — talking to someone helps.',
            )}
          </p>
        </div>
      </header>

      <ul className="mt-4 space-y-2">
        <li>
          <a
            href="tel:03117786264"
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-text-main hover:bg-hover"
          >
            <Phone size={14} className="text-danger" />
            <span>
              {t('safety.umang', 'Pakistan · Umang helpline')}
              <span className="ms-2 text-text-muted">0311-7786264</span>
            </span>
          </a>
        </li>
        <li>
          <a
            href="https://findahelpline.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-text-main hover:bg-hover"
          >
            <ExternalLink size={14} className="text-danger" />
            {t('safety.international', 'International · findahelpline.com')}
          </a>
        </li>
      </ul>

      <p className="mt-3 text-xs text-text-muted">
        {t(
          'safety.note',
          'In a life-threatening emergency, call your local emergency number (1122 in Pakistan, 911 in the US, 112 in the EU).',
        )}
      </p>
    </section>
  );
}
