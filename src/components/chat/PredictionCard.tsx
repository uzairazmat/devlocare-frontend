import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Stethoscope, AlertTriangle, Sparkles } from 'lucide-react';
import { Card, CardSoft } from '@/components/ui/card';
import { TriagePill } from '@/components/ui/pill';
import { ConfidenceBar } from '@/components/ui/confidence-bar';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { useLanguageStore } from '@/stores/useLanguageStore';
import type { PredictionResponse } from '@/types/api';
import { ExplanationPanel } from './ExplanationPanel';

interface Props {
  data: PredictionResponse;
  /** Optional feedback bar slot (rendered only when log_id is present). */
  feedbackSlot?: React.ReactNode;
}

function PredictionCardBase({ data, feedbackSlot }: Props) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.language);

  const careTip =
    (lang === 'Urdu' ? data.care_tips?.ur : data.care_tips?.en) ?? data.care_tips?.en ?? null;
  const topConditions = data.top_conditions ?? [];
  const redFlags = data.red_flags ?? [];

  return (
    <CardSoft className="space-y-6">
      {/* Header: triage + specialist */}
      <div className="flex flex-wrap items-center gap-3">
        {data.triage_level ? (
          <TriagePill level={data.triage_level} label={t(`triage.${data.triage_level}`)} />
        ) : null}
        {data.recommended_specialist ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-text-body">
            <Stethoscope size={14} className="text-primary" />
            {t('chat.specialist')}: <strong className="text-text-main">{data.recommended_specialist}</strong>
          </span>
        ) : null}
      </div>

      {/* Top-3 conditions */}
      {topConditions.length > 0 ? (
        <section aria-label={t('chat.topConditions')}>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-text-muted">
            {t('chat.topConditions')}
          </h3>
          <ul className="space-y-3">
            {topConditions.map((c) => (
              <li key={c.name_en} className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-medium text-text-main">{c.name}</p>
                  {c.specialist_type ? (
                    <span className="text-xs text-text-muted">{c.specialist_type}</span>
                  ) : null}
                </div>
                <ConfidenceBar value={c.confidence} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Care tips */}
      {careTip ? (
        <section aria-label={t('chat.careTips')}>
          <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={14} className="text-primary" /> {t('chat.careTips')}
            </span>
          </h3>
          <Card className="whitespace-pre-line text-sm leading-7 text-text-body">{careTip}</Card>
        </section>
      ) : null}

      {/* Red flags */}
      {redFlags.length > 0 ? (
        <section
          aria-label={t('chat.redFlags')}
          className="rounded-2xl border border-danger/30 bg-danger/5 p-4"
        >
          <h3 className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-danger">
            <AlertTriangle size={14} /> {t('chat.redFlags')}
          </h3>
          <ul className="list-disc ps-5 text-sm text-text-body">
            {redFlags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Explanation */}
      {data.explanation ? <ExplanationPanel explanation={data.explanation} /> : null}

      {feedbackSlot}

      <Disclaimer />
    </CardSoft>
  );
}

export const PredictionCard = memo(PredictionCardBase);
