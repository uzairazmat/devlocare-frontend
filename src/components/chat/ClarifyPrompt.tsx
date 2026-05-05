import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle } from 'lucide-react';
import type { PredictionResponse } from '@/types/api';

interface ClarifyPromptProps {
  /** The just-returned prediction. We only show the prompt for weak signals. */
  prediction: PredictionResponse;
  /** When a chip is clicked, append its text to the original question and re-submit. */
  onAugment: (additional: string) => void;
}

/**
 * Shows quick clarifying questions when the model has weak signal (FRD §4).
 *
 * Trigger rule: top confidence < 40% OR fewer than 2 extracted symptoms.
 * If neither holds, the component renders nothing.
 *
 * Suggestions are intentionally generic and hardcoded; v2 could ask the
 * backend to return contextual clarifiers in the prediction payload.
 */
export const ClarifyPrompt = memo(function ClarifyPrompt({
  prediction,
  onAugment,
}: ClarifyPromptProps) {
  const { t } = useTranslation();

  const isAmbiguous = useMemo(() => {
    const topConfidence = prediction.top_conditions[0]?.confidence ?? 0;
    const symptomCount = prediction.extracted_symptoms.length;
    return topConfidence < 0.4 || symptomCount < 2;
  }, [prediction]);

  if (!isAmbiguous) return null;

  const suggestions: Array<{ label: string; appendText: string }> = [
    {
      label: t('chat.clarify.fever', 'Do you have a fever?'),
      appendText: 'I also have a fever.',
    },
    {
      label: t('chat.clarify.duration', 'How long has this lasted?'),
      appendText: 'This has lasted for several days.',
    },
    {
      label: t('chat.clarify.painType', 'Is the pain sharp or dull?'),
      appendText: 'The pain is sharp.',
    },
    {
      label: t('chat.clarify.nausea', 'Any nausea or vomiting?'),
      appendText: 'I also have nausea.',
    },
  ];

  return (
    <section
      aria-label={t('chat.clarify.heading', 'Help us refine this answer')}
      className="rounded-2xl border border-info/30 bg-info/5 p-4"
    >
      <header className="mb-3 flex items-start gap-2">
        <HelpCircle size={16} className="mt-0.5 text-info" />
        <div>
          <h3 className="text-sm font-medium text-text-heading">
            {t('chat.clarify.heading', 'Help us refine this answer')}
          </h3>
          <p className="text-xs text-text-muted">
            {t(
              'chat.clarify.body',
              'Adding a detail or two will sharpen the prediction.',
            )}
          </p>
        </div>
      </header>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onAugment(s.appendText)}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-text-body transition-colors hover:border-strong hover:bg-hover hover:text-text-main"
          >
            {s.label}
          </button>
        ))}
      </div>
    </section>
  );
});
