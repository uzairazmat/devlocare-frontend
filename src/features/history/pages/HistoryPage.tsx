import { useTranslation } from 'react-i18next';
import { Download, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TriagePill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useHistoryInfinite } from '../hooks/useHistoryInfinite';
import { useDeleteLog } from '../hooks/useDeleteLog';
import { useExportPdf } from '../hooks/useExportPdf';
import { confirmDialog } from '@/components/ui/confirm-dialog';
import { fromNow } from '@/lib/utils/format';
import { ROUTES } from '@/config/routes';
import { Link } from 'react-router-dom';
import { History as HistoryIcon } from 'lucide-react';

export default function HistoryPage() {
  const { t } = useTranslation();
  const { items, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useHistoryInfinite();
  const del = useDeleteLog();
  const exp = useExportPdf();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 md:px-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
            {t('nav.history')}
          </h1>
          <p className="text-sm text-text-muted">
            Saved consultations — search, review, export.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => exp.mutate({ last_n: 10 })}
          disabled={exp.isPending || items.length === 0}
        >
          <Download size={14} /> Last 10 as PDF
        </Button>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No consultations yet"
          description="Start a consultation and your saved history will appear here."
          action={
            <Button asChild>
              <Link to={ROUTES.CHAT}>{t('actions.newConsultation')}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((it) => (
            <Card key={it.log_id}>
              <CardHeader>
                <div>
                  <CardTitle>
                    <Link
                      to={ROUTES.HISTORY_DETAIL(it.log_id)}
                      className="hover:underline"
                    >
                      {it.main_condition ?? '—'}
                    </Link>
                  </CardTitle>
                  <CardDescription>{fromNow(it.created_at)}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {it.triage_level ? (
                    <TriagePill level={it.triage_level} label={t(`triage.${it.triage_level}`)} />
                  ) : null}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('actions.delete') ?? 'Delete'}
                    onClick={async () => {
                      const ok = await confirmDialog({
                        title: t('history.confirmDeleteTitle', 'Delete consultation?'),
                        description: t(
                          'history.confirmDeleteBody',
                          'This permanently removes the saved record. PDFs you already exported are unaffected.',
                        ),
                        confirmLabel: t('actions.delete'),
                        variant: 'danger',
                      });
                      if (ok) del.mutate(it.log_id);
                    }}
                    disabled={del.isPending}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-2 text-sm text-text-body">{it.raw_text}</p>
              </CardContent>
            </Card>
          ))}
          {hasNextPage ? (
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                Load more
              </Button>
            </div>
          ) : null}
        </ul>
      )}
    </div>
  );
}
