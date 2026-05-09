import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, Trash2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { Card } from '@/components/ui/card';
import { PredictionCard } from '@/components/chat/PredictionCard';
import { FeedbackBar } from '@/components/chat/FeedbackBar';
import { useHistoryDetail } from '../hooks/useHistoryDetail';
import { useDeleteLog } from '../hooks/useDeleteLog';
import { useExportPdf } from '../hooks/useExportPdf';
import { useAuthStore } from '@/stores/useAuthStore';
import { ROUTES } from '@/config/routes';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import type { InfiniteData } from '@tanstack/react-query';
import type { HistoryResponse } from '@/types/api';

export default function HistoryDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { logId } = useParams();
  const idNum = Number(logId);
  const isAuthed = useAuthStore((s) => Boolean(s.user));

  const { data, isLoading, isError, error, refetch } = useHistoryDetail(idNum);
  const del = useDeleteLog();
  const exp = useExportPdf();

  if (!Number.isFinite(idNum) || idNum <= 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <EmptyState
          title={t('history.invalidId', 'Invalid consultation id')}
          description={t('history.invalidIdHelp', 'Please go back to history.')}
          action={
            <Button asChild variant="secondary">
              <Link to={ROUTES.HISTORY}>{t('actions.cancel')}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  async function handleDelete() {
    if (!data) return;
    try {
      await del.mutateAsync(idNum);
      toast.success(t('history.deleted', 'Consultation deleted'));
      navigate(ROUTES.HISTORY, { replace: true });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    }
  }

  /**
   * The backend may include `raw_text` directly on the detail payload. If
   * not, fall back to whatever the history list cached for this log_id —
   * the user almost always lands here from that list anyway.
   *
   * NOTE: history list uses `useInfiniteQuery`, so its cache shape is
   * `InfiniteData<HistoryResponse>` ({ pages: [], pageParams: [] }) — we
   * iterate pages, not a single response.
   */
  const queryText: string | null =
    data?.raw_text ??
    (() => {
      const entries = qc.getQueriesData<InfiniteData<HistoryResponse>>({
        queryKey: ['history', 'list'],
      });
      for (const [, infinite] of entries) {
        const pages = infinite?.pages ?? [];
        for (const page of pages) {
          const hit = page?.items?.find((i) => i.log_id === idNum);
          if (hit) return hit.raw_text;
        }
      }
      return null;
    })();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 md:px-6">
      <header className="flex items-center justify-between gap-3">
        <Link
          to={ROUTES.HISTORY}
          className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text-main"
        >
          <ArrowLeft size={14} /> {t('history.back', 'Back to history')}
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exp.mutate({ log_ids: [idNum] })}
            disabled={exp.isPending || !data}
          >
            <Download size={14} /> {t('actions.exportPdf')}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.delete') ?? 'Delete'}
            disabled={del.isPending || !data}
            onClick={handleDelete}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError ? (
        <ErrorState
          title={
            error instanceof ApiError && error.isNotFound()
              ? t('history.notFound', 'Consultation not found')
              : t('errors.generic')
          }
          description={
            error instanceof ApiError && error.isNotFound()
              ? t('history.notFoundHelp', "It may have been deleted or it isn't yours.")
              : t('history.loadHelp', "We couldn't load this consultation. Please try again.")
          }
          onRetry={() => refetch()}
        />
      ) : data ? (
        <div className="space-y-6">
          {queryText ? <UserQueryBlock text={queryText} /> : null}
          <PredictionCard
            data={data}
            feedbackSlot={
              isAuthed && data.log_id ? <FeedbackBar logId={data.log_id} /> : null
            }
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Renders the original user message above the prediction so the page reads
 * like a single chat turn instead of a context-free result card.
 */
function UserQueryBlock({ text }: { text: string }) {
  const { t } = useTranslation();
  return (
    <Card className="bg-soft">
      <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-text-muted">
        <MessageSquare size={12} /> {t('history.yourQuery', 'Your query')}
      </div>
      <p className="whitespace-pre-wrap break-words text-sm text-text-main">{text}</p>
    </Card>
  );
}
