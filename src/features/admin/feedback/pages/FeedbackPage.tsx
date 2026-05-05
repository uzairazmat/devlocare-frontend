import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { Button } from '@/components/ui/button';
import { ADMIN_PAGE_SIZE } from '@/config/constants';
import { fromNow } from '@/lib/utils/format';
import { RatingStars } from '@/components/ui/rating-stars';

export default function FeedbackPage() {
  const { t } = useTranslation();
  const [offset, setOffset] = useState(0);

  const summary = useQuery({
    queryKey: qk.admin.feedbackSummary,
    queryFn: () => api.admin.feedbackSummary(),
  });

  const list = useQuery({
    queryKey: qk.admin.feedbackList({ limit: ADMIN_PAGE_SIZE, offset }),
    queryFn: () => api.admin.feedbackList({ limit: ADMIN_PAGE_SIZE, offset }),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
        {t('nav.feedback')}
      </h1>

      <div className="grid gap-4 md:grid-cols-3">
        {summary.isLoading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : summary.isError || !summary.data ? (
          <ErrorState onRetry={() => summary.refetch()} />
        ) : (
          <>
            <Kpi label="Total" value={summary.data.total_feedback} />
            <Kpi
              label="Average rating"
              value={summary.data.average_rating.toFixed(2)}
            />
            <Kpi
              label="% positive (≥4)"
              value={`${summary.data.positive_percentage.toFixed(0)}%`}
            />
          </>
        )}
      </div>

      {list.isLoading ? (
        <Skeleton className="h-96 w-full" />
      ) : list.isError ? (
        <ErrorState onRetry={() => list.refetch()} />
      ) : (
        <Card className="space-y-3 p-0">
          <ul>
            {list.data!.items.map((f) => (
              <li key={f.feedback_id} className="border-b border-border p-4 last:border-b-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-main">
                      {f.username ?? `user ${f.user_id}`}
                      <span className="ms-2 text-xs text-text-muted">
                        on log {f.log_id} · {fromNow(f.created_at)}
                      </span>
                    </p>
                    {f.feedback_text ? (
                      <p className="mt-1 text-sm text-text-body">{f.feedback_text}</p>
                    ) : null}
                    {f.main_condition ? (
                      <p className="mt-1 text-xs text-text-muted">
                        Predicted: {f.main_condition}
                      </p>
                    ) : null}
                  </div>
                  <RatingStars value={f.helpfulness_rating} readOnly size={16} />
                </div>
              </li>
            ))}
            {list.data!.items.length === 0 ? (
              <li className="p-8 text-center text-sm text-text-muted">{t('states.empty')}</li>
            ) : null}
          </ul>
          <div className="flex items-center justify-between border-t border-border p-3 text-xs text-text-muted">
            <span>
              {offset + 1}–{offset + list.data!.items.length} of {list.data!.total}
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={offset === 0}
                onClick={() => setOffset((o) => Math.max(0, o - ADMIN_PAGE_SIZE))}
              >
                Prev
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!list.data!.has_more}
                onClick={() => setOffset((o) => o + ADMIN_PAGE_SIZE)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-wide text-text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-text-heading">{value}</p>
    </Card>
  );
}
