import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Trash2, History as HistoryIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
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
import { HISTORY_PAGE_SIZE, HISTORY_RAW_PREVIEW_CHARS } from '@/config/constants';
import type { HistoryItem } from '@/types/api';

export default function HistoryPage() {
  const { t } = useTranslation();
  const { items, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useHistoryInfinite();
  const del = useDeleteLog();
  const exp = useExportPdf();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-4xl flex-col gap-6 px-4 py-8 md:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-text-heading">
            {t('nav.history')}
          </h1>
          <p className="text-sm text-text-muted">Saved consultations — search, review, export.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => exp.mutate({ last_n: HISTORY_PAGE_SIZE })}
          disabled={exp.isPending || items.length === 0}
        >
          <Download size={14} /> Last {HISTORY_PAGE_SIZE} as PDF
        </Button>
      </header>

      <div className="flex-1">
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
              <HistoryRow
                key={it.log_id}
                item={it}
                onDelete={async () => {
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
                deleting={del.isPending}
              />
            ))}
            {hasNextPage ? (
              <li className="flex justify-center pt-2">
                <Button
                  variant="secondary"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage
                    ? t('actions.loading', 'Loading…')
                    : t('actions.showMore', `Show ${HISTORY_PAGE_SIZE} more`)}
                </Button>
              </li>
            ) : (
              <li className="pt-2 text-center text-xs text-text-muted">
                {t('history.endOfList', 'You’ve reached the end.')}
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function HistoryRow({
  item,
  onDelete,
  deleting,
}: {
  item: HistoryItem;
  onDelete: () => void;
  deleting: boolean;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const isLong = item.raw_text.length > HISTORY_RAW_PREVIEW_CHARS;
  const preview =
    !isLong || expanded
      ? item.raw_text
      : `${item.raw_text.slice(0, HISTORY_RAW_PREVIEW_CHARS).trimEnd()}…`;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>
            <Link to={ROUTES.HISTORY_DETAIL(item.log_id)} className="hover:underline">
              {item.main_condition ?? '—'}
            </Link>
          </CardTitle>
          <CardDescription>{fromNow(item.created_at)}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          {item.triage_level ? (
            <TriagePill level={item.triage_level} label={t(`triage.${item.triage_level}`)} />
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.delete') ?? 'Delete'}
            onClick={onDelete}
            disabled={deleting}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-wrap break-words text-sm text-text-body">{preview}</p>
        {isLong ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-medium text-primary hover:underline"
          >
            {expanded ? t('actions.seeLess', 'See less') : t('actions.seeMore', 'See more')}
          </button>
        ) : null}
      </CardContent>
    </Card>
  );
}
