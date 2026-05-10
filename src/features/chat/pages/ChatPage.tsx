import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Loader2 } from 'lucide-react';
import { Composer } from '@/components/chat/Composer';
import { PredictionCard } from '@/components/chat/PredictionCard';
import { FeedbackBar } from '@/components/chat/FeedbackBar';
import { EmergencyResourcesCard } from '@/components/chat/EmergencyResourcesCard';
import { ClarifyPrompt } from '@/components/chat/ClarifyPrompt';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { usePredictText } from '../hooks/usePredictText';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';
import type { PredictionResponse } from '@/types/api';
import { Card } from '@/components/ui/card';
import { containsCrisis } from '@/lib/safety/crisisKeywords';
import { QUESTION_PREVIEW_CHARS } from '@/config/constants';

interface ConversationTurn {
  id: string;
  question: string;
  answer: PredictionResponse | null;
  /** Sticky flag — once a question triggers crisis detection, the resources
   *  card stays attached to that turn for the whole session. */
  crisis: boolean;
}

export default function ChatPage() {
  const { t } = useTranslation();
  const draft = useChatDraftStore();
  const isAuthed = useAuthStore((s) => Boolean(s.user));
  const predict = usePredictText();
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);

  const sessionId = useChatDraftStore((s) => s.sessionId);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setConversation([]);
  }, [sessionId]);

  useEffect(() => {
    // Scroll to bottom when a new prediction lands.
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [conversation.length, predict.isPending]);

  async function submitText(question: string, options?: { clearDraft?: boolean }) {
    const id = crypto.randomUUID();
    const crisis = containsCrisis(question);
    setConversation((prev) => [...prev, { id, question, answer: null, crisis }]);

    try {
      const data = await predict.mutateAsync({
        text: question,
        age: draft.age,
        sex: draft.sex,
        duration: draft.duration,
        severity: draft.severity,
        pregnancy: draft.pregnancy,
        chronic_disease: draft.chronic_disease,
      });
      setConversation((prev) => prev.map((m) => (m.id === id ? { ...m, answer: data } : m)));
      if (options?.clearDraft !== false) draft.setText('');
    } catch (err) {
      setConversation((prev) => prev.filter((m) => m.id !== id));
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    }
  }

  function handleSubmit() {
    void submitText(draft.text.trim());
  }

  function handleAugment(originalQuestion: string, additional: string) {
    void submitText(`${originalQuestion} ${additional}`.trim(), { clearDraft: false });
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] w-full max-w-2xl flex-col px-3 md:px-4">
      <div ref={scrollRef} className="flex-1 space-y-6 overflow-y-auto py-6" aria-live="polite">
        {conversation.length === 0 ? (
          <EmptyHero />
        ) : (
          conversation.map((m) => (
            <article key={m.id} className="space-y-4 animate-fade-in">
              <QuestionBubble text={m.question} />
              {m.crisis ? <EmergencyResourcesCard /> : null}
              {m.answer ? (
                <>
                  <PredictionCard
                    data={m.answer}
                    feedbackSlot={
                      isAuthed && m.answer.log_id ? <FeedbackBar logId={m.answer.log_id} /> : null
                    }
                  />
                  <ClarifyPrompt
                    prediction={m.answer}
                    onAugment={(extra) => handleAugment(m.question, extra)}
                  />
                </>
              ) : (
                <ThinkingBubble />
              )}
            </article>
          ))
        )}
      </div>

      <div className="space-y-2 pb-4 pt-2">
        <Disclaimer />
        <Composer onSubmit={handleSubmit} isPending={predict.isPending} />
      </div>
    </div>
  );
}

/**
 * The user's submitted question, rendered as a chat bubble. Long messages
 * collapse to `QUESTION_PREVIEW_CHARS` with a "See more / less" toggle so the
 * conversation flow stays scannable.
 */
function QuestionBubble({ text }: { text: string }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > QUESTION_PREVIEW_CHARS;
  const visible = !isLong || expanded ? text : `${text.slice(0, QUESTION_PREVIEW_CHARS).trimEnd()}…`;

  return (
    <div className="flex justify-end">
      <div className="ms-auto max-w-[88%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-[var(--primary-foreground)] [direction:inherit]">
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
