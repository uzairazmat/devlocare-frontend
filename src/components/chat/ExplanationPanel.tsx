import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Lightbulb } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Title,
} from 'chart.js';
import { Card } from '@/components/ui/card';
import type { Explanation } from '@/types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Title);

interface Props {
  explanation: Explanation;
}

export function ExplanationPanel({ explanation }: Props) {
  const { t } = useTranslation();

  const data = useMemo(() => {
    const sorted = [...explanation.feature_importance].sort((a, b) => b.importance - a.importance);
    return {
      labels: sorted.map((f) => f.feature),
      datasets: [
        {
          label: t('chat.explanation'),
          data: sorted.map((f) => f.importance),
          backgroundColor: 'rgba(64, 138, 113, 0.7)',
          borderRadius: 8,
        },
      ],
    };
  }, [explanation.feature_importance, t]);

  return (
    <section aria-label={t('chat.explanation')}>
      <h3 className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium uppercase tracking-wide text-text-muted">
        <Lightbulb size={14} className="text-primary" /> {t('chat.explanation')}
      </h3>
      <Card className="space-y-4">
        <p className="text-sm leading-7 text-text-body">{explanation.rationale}</p>

        {explanation.key_symptoms.length > 0 ? (
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-text-muted">
              {t('chat.keySymptoms')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {explanation.key_symptoms.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-border bg-soft px-2.5 py-0.5 text-xs"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {explanation.feature_importance.length > 0 ? (
          <div className="h-[220px]">
            <Bar
              data={data}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { display: false } },
                  y: { grid: { display: false } },
                },
              }}
            />
          </div>
        ) : null}
      </Card>
    </section>
  );
}
