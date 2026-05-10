import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Loader2, Plus } from 'lucide-react';
import { Composer } from '@/components/chat/Composer';
import { PredictionCard } from '@/components/chat/PredictionCard';
import { FeedbackBar } from '@/components/chat/FeedbackBar';
import { EmergencyResourcesCard } from '@/components/chat/EmergencyResourcesCard';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { Button } from '@/components/ui/button';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { usePredictText } from '../hooks/usePredictText';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import type { ChatTurn, PredictionResponse } from '@/types/api';
import { Card } from '@/components/ui/card';
import { containsCrisis } from '@/lib/safety/crisisKeywords';
import { QUESTION_PREVIEW_CHARS } from '@/config/constants';

export default function ChatPage() {
  const { t } = useTranslation();
  const draft = useChatDraftStore();
  const isAuthed = useAuthStore((s) => Boolean(s.user));
  const predict = usePredictText();

  // The backend owns the conversation state — we just keep a pointer to the
  // current SymptomLog, the latest server response, and a transient pending
  // user turn so the bubble appears immediately while the call is in flight.
  const [currentLogId, setCurrentLogId] = useState<number | null>(null);
  const [latest, setLatest] = useState<PredictionResponse | null>(null);
  const [pendingUserTurn, setPendingUserTurn] = useState<string | null>(null);
  const [crisisFlagged, setCrisisFlagged] = useState(false);

  const sessionId = useChatDraftStore((s) => s.sessionId);
  const resetDraft = useChatDraftStore((s) => s.reset);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // "New consultation" — clear the local thread; sessionId increments via
  // useChatDraftStore.reset() (in Composer/Sidebar) and lands here.
  useEffect(() => {
    setCurrentLogId(null);
    setLatest(null);
    setPendingUserTurn(null);
    setCrisisFlagged(false);
  }, [sessionId]);

  // Auto-scroll to the latest bubble whenever the thread grows or we're
  // waiting on a response.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [latest, pendingUserTurn, predict.isPending]);

  async function submitText(question: string) {
    if (containsCrisis(question)) setCrisisFlagged(true);
    setPendingUserTurn(question);
    try {
      const data = await predict.mutateAsync({
        text: question,
        age: draft.age,
        sex: draft.sex,
        duration: draft.duration,
        severity: draft.severity,
        pregnancy: draft.pregnancy,
        chronic_disease: draft.chronic_disease,
        log_id: currentLogId,
      });
      setLatest(data);
      if (data.log_id != null) setCurrentLogId(data.log_id);
      setPendingUserTurn(null);
      draft.setText('');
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

  // The thread we render: server history + an optimistic user bubble while
  // the request is in flight (server hasn't echoed it back yet).
  const history: ChatTurn[] = latest?.chat_history ?? [];
  const showOptimistic = pendingUserTurn != null;

  const isResolved = latest != null && latest.requires_followup === false;
  const showEmpty = history.length === 0 && !showOptimistic;

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] w-full max-w-2xl flex-col px-3 md:px-4">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto py-6" aria-live="polite">
        {showEmpty ? (
          <EmptyHero />
        ) : (
          <>
            {crisisFlagged ? <EmergencyResourcesCard /> : null}
            {history.map((turn, idx) =>
              turn.role === 'user' ? (
                <UserBubble key={`h-${idx}`} text={turn.text} />
              ) : (
                <AssistantBubble key={`h-${idx}`} text={turn.text} />
              ),
            )}

            {showOptimistic ? <UserBubble text={pendingUserTurn!} /> : null}
            {predict.isPending ? <ThinkingBubble /> : null}

            {/* Final assessment card — only when the server signals a
                resolved thread. ML fields are optional in the follow-up
                branch and may not be present here. */}
            {isResolved && latest && (latest.top_conditions?.length ?? 0) > 0 ? (
              <PredictionCard
                data={latest}
                feedbackSlot={
                  isAuthed && latest.log_id ? <FeedbackBar logId={latest.log_id} /> : null
                }
              />
            ) : null}
          </>
        )}
      </div>

      <div className="space-y-2 pb-4 pt-2">
        <Disclaimer />
        {isResolved ? (
          <Button
            type="button"
            onClick={() => resetDraft()}
            className="w-full justify-center gap-2"
            aria-label={t('actions.newConsultation') ?? 'New consultation'}
          >
            <Plus size={16} />
            <span>{t('actions.newConsultation', 'Start new consultation')}</span>
          </Button>
        ) : (
          <Composer onSubmit={handleSubmit} isPending={predict.isPending} />
        )}
      </div>
    </div>
  );
}

/**
 * User message bubble (right-aligned, primary color).
 * Long messages collapse to `QUESTION_PREVIEW_CHARS` with a "See more" toggle.
 */
function UserBubble({ text }: { text: string }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > QUESTION_PREVIEW_CHARS;
  const visible = !isLong || expanded ? text : `${text.slice(0, QUESTION_PREVIEW_CHARS).trimEnd()}…`;

  return (
    <div className="flex justify-end">
      <div className="ms-auto max-w-[88%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-[var(--primary-foreground)] [direction:inherit] animate-fade-in">
        <p className="whitespace-pre-wrap break-words">{visible}</p>
        {isLong ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 text-[11px] font-medium underline-offset-2 hover:underline opacity-90"
          >
            {expanded ? t('actions.seeLess', 'See less') : t('actions.seeMore', 'See more')}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Assistant message bubble (left-aligned, soft/muted background) used for
 * follow-up questions and the resolution acknowledgement.
 */
function AssistantBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-start">
      <div className="me-auto max-w-[88%] rounded-2xl bg-soft px-4 py-2.5 text-sm text-text-body animate-fade-in">
        <p className="whitespace-pre-wrap break-words">{text}</p>
      </div>
    </div>
  );
}

function EmptyHero() {
  const { t } = useTranslation();
  return (
    <Card className="text-center">
      <Sparkles size={28} className="mx-auto mb-2 text-primary" />
      <h2 className="text-2xl font-semibold text-text-heading">{t('appName')}</h2>
      <p className="mt-1 text-sm text-text-muted">{t('tagline')}</p>
      <p className="mt-4 text-sm text-text-body">{t('chat.placeholder')}</p>
    </Card>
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
