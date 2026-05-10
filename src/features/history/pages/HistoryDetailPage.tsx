import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Download, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { PredictionCard } from '@/components/chat/PredictionCard';
import { FeedbackBar } from '@/components/chat/FeedbackBar';
import { Composer } from '@/components/chat/Composer';
import { EmergencyResourcesCard } from '@/components/chat/EmergencyResourcesCard';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { useHistoryDetail } from '../hooks/useHistoryDetail';
import { useDeleteLog } from '../hooks/useDeleteLog';
import { useExportPdf } from '../hooks/useExportPdf';
import { usePredictText } from '@/features/chat/hooks/usePredictText';
import { useAuthStore } from '@/stores/useAuthStore';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { ROUTES } from '@/config/routes';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import { containsCrisis } from '@/lib/safety/crisisKeywords';
import type { ChatTurn, PredictionResponse } from '@/types/api';

export default function HistoryDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logId } = useParams();
  const idNum = Number(logId);
  const isAuthed = useAuthStore((s) => Boolean(s.user));

  const { data, isLoading, isError, error, refetch } = useHistoryDetail(idNum);
  const del = useDeleteLog();
  const exp = useExportPdf();
  const predict = usePredictText();

  // Local state for continuing an incomplete thread. `latest` overrides the
  // fetched data once the user sends a follow-up; `pendingUserTurn` shows
  // the bubble immediately while the request is in flight.
  const [latest, setLatest] = useState<PredictionResponse | null>(null);
  const [pendingUserTurn, setPendingUserTurn] = useState<string | null>(null);
  const [crisisFlagged, setCrisisFlagged] = useState(false);

  const draft = useChatDraftStore();
  const setDraftText = useChatDraftStore((s) => s.setText);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Reset local state when switching to a different log row.
  useEffect(() => {
    setLatest(null);
    setPendingUserTurn(null);
    setCrisisFlagged(false);
    setDraftText('');
  }, [idNum, setDraftText]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [latest, pendingUserTurn, predict.isPending]);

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

  async function submitText(question: string) {
    if (containsCrisis(question)) setCrisisFlagged(true);
    setPendingUserTurn(question);
    try {
      const res = await predict.mutateAsync({
        text: question,
        age: draft.age,
        sex: draft.sex,
        duration: draft.duration,
        severity: draft.severity,
        pregnancy: draft.pregnancy,
        chronic_disease: draft.chronic_disease,
        log_id: idNum,
      });
      setLatest(res);
      setPendingUserTurn(null);
      setDraftText('');
      // Pull the canonical thread from the server so the next refetch is fresh.
      void refetch();
    } catch (err) {
      setPendingUserTurn(null);
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    }
  }

  function handleSubmit() {
    const next = draft.text.trim();
    if (!next) return;
    void submitText(next);
  }

  // Active view = latest server echo if we've sent a follow-up here, else the
  // fetched detail row. Same shape (PredictionResponse) either way.
  const active = latest ?? data ?? null;
  const chatHistory: ChatTurn[] = active?.chat_history ?? [];
  const hasAssessment = (active?.top_conditions?.length ?? 0) > 0;
  // Thread is "incomplete" when no final ML assessment has been produced yet.
  // That's the same signal the backend uses for `main_condition === null` on
  // the history list. While incomplete, the user can keep talking to the AI.
  const canContinue = !!active && !hasAssessment;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-3xl flex-col px-4 py-8 md:px-6">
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

      <div ref={scrollRef} className="mt-6 flex-1 space-y-4 overflow-y-auto" aria-live="polite">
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
        ) : active ? (
          <>
            {crisisFlagged ? <EmergencyResourcesCard /> : null}
            {chatHistory.length > 0 ? (
              chatHistory.map((turn, idx) =>
                turn.role === 'user' ? (
                  <HistoryUserBubble key={idx} text={turn.text} />
                ) : (
                  <HistoryAssistantBubble key={idx} text={turn.text} />
                ),
              )
            ) : active.raw_text ? (
              <HistoryUserBubble text={active.raw_text} />
            ) : null}

            {pendingUserTurn ? <HistoryUserBubble text={pendingUserTurn} /> : null}
            {predict.isPending ? <ThinkingBubble /> : null}

            {hasAssessment ? (
              <PredictionCard
                data={active}
                feedbackSlot={
                  isAuthed && active.log_id ? <FeedbackBar logId={active.log_id} /> : null
                }
              />
            ) : null}
          </>
        ) : null}
      </div>

      {canContinue ? (
        <div className="space-y-2 pb-4 pt-2">
          <Disclaimer />
          <Composer onSubmit={handleSubmit} isPending={predict.isPending} />
        </div>
      ) : null}
    </div>
  );
}

function HistoryUserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <div className="ms-auto max-w-[88%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-[var(--primary-foreground)] animate-fade-in">
        <p className="whitespace-pre-wrap break-words">{text}</p>
      </div>
    </div>
  );
}

function HistoryAssistantBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-start">
      <div className="me-auto max-w-[88%] rounded-2xl bg-soft px-4 py-2.5 text-sm text-text-body animate-fade-in">
        <p className="whitespace-pre-wrap break-words">{text}</p>
      </div>
    </div>
  );
}

function ThinkingBubble() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-soft px-4 py-3 text-sm text-text-body">
      <Loader2 size={14} className="animate-spin text-primary" />
      <span>{t('chat.thinking')}</span>
      <span className="ms-1 inline-flex gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse-mint" />
        <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse-mint [animation-delay:120ms]" />
        <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse-mint [animation-delay:240ms]" />
      </span>
    </div>
  );
}
