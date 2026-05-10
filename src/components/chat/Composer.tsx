import { useEffect, useState, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { useAutoResizeTextarea } from '@/hooks/useAutoResizeTextarea';
import { Button } from '@/components/ui/button';
import { containsPii } from '@/lib/validation/pii';
import { SYMPTOM_MAX_CHARS, SYMPTOM_MIN_CHARS } from '@/config/constants';
import { cn } from '@/lib/utils/cn';
import type { Sex, Severity } from '@/types/api';

interface Props {
  onSubmit: () => void;
  isPending: boolean;
}

export function Composer({ onSubmit, isPending }: Props) {
  const { t } = useTranslation();
  const draft = useChatDraftStore();
  const sessionId = useChatDraftStore((s) => s.sessionId);
  const ref = useAutoResizeTextarea<HTMLTextAreaElement>(draft.text, 6, 1);
  const [showMeta, setShowMeta] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-focus on mount and whenever a new chat session starts.
  useEffect(() => {
    ref.current?.focus();
  }, [sessionId, ref]);

  // Validate on text change
  useEffect(() => {
    if (!draft.text) {
      setError(null);
      return;
    }
    if (draft.text.length < SYMPTOM_MIN_CHARS) {
      setError(`Min ${SYMPTOM_MIN_CHARS} chars`);
    } else if (containsPii(draft.text)) {
      setError(t('errors.pii_detected'));
    } else {
      setError(null);
    }
  }, [draft.text, t]);

  const canSubmit =
    !isPending &&
    draft.text.length >= SYMPTOM_MIN_CHARS &&
    draft.text.length <= SYMPTOM_MAX_CHARS &&
    !containsPii(draft.text);

  const submit = useCallback(() => {
    if (canSubmit) onSubmit();
  }, [canSubmit, onSubmit]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // GPT-style: Enter sends, Shift+Enter inserts a newline.
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault();
        submit();
      }
    },
    [submit],
  );

  return (
    <div
      className={cn(
        'rounded-3xl border border-border bg-card shadow-sm transition-colors',
        'focus-within:border-strong focus-within:ring-2 focus-within:ring-primary/15',
      )}
    >
      <div className="flex items-end gap-2 px-3 pt-2.5 pb-2">
        <textarea
          ref={ref}
          value={draft.text}
          onChange={(e) => draft.setText(e.target.value.slice(0, SYMPTOM_MAX_CHARS))}
          onKeyDown={handleKeyDown}
          placeholder={t('chat.placeholder')}
          rows={1}
          className="textarea-composer max-h-40 px-1 py-1"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'composer-error' : undefined}
        />
        <Button
          onClick={submit}
          disabled={!canSubmit}
          size="icon"
          aria-label={t('actions.submit') ?? 'Send'}
          className="h-9 w-9 shrink-0 rounded-full"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pb-2">
        <button
          type="button"
          onClick={() => setShowMeta((v) => !v)}
          className="flex items-center gap-1 text-[11px] text-text-muted hover:text-text-main"
        >
          {showMeta ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {t('chat.metaTitle')}
        </button>

        <span className="text-[11px] text-text-muted tabular-nums">
          {draft.text.length}/{SYMPTOM_MAX_CHARS}
        </span>
      </div>

      {error ? (
        <p id="composer-error" className="px-3 pb-2 text-[11px] text-danger">
          {error}
        </p>
      ) : null}

      {showMeta ? (
        <div className="grid grid-cols-2 gap-3 border-t border-border px-3 py-3 md:grid-cols-3">
          <NumField
            label={t('chat.age')}
            value={draft.age ?? ''}
            onChange={(v) => draft.setMeta({ age: v })}
          />
          <SelectField
            label={t('chat.sex')}
            value={draft.sex ?? ''}
            options={['Male', 'Female', 'Other']}
            onChange={(v) => draft.setMeta({ sex: (v || null) as Sex | null })}
          />
          <TextField
            label={t('chat.duration')}
            value={draft.duration ?? ''}
            onChange={(v) => draft.setMeta({ duration: v || null })}
          />
          <SelectField
            label={t('chat.severity')}
            value={draft.severity ?? ''}
            options={['mild', 'moderate', 'severe']}
            onChange={(v) => draft.setMeta({ severity: (v || null) as Severity | null })}
          />
          <CheckboxField
            label={t('chat.pregnancy')}
            checked={draft.pregnancy}
            onChange={(v) => draft.setMeta({ pregnancy: v })}
          />
          <TextField
            label={t('chat.chronic')}
            value={draft.chronic_disease ?? ''}
            onChange={(v) => draft.setMeta({ chronic_disease: v || null })}
          />
        </div>
      ) : null}
    </div>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-text-muted">{label}</span>
      <input className="input-base h-9 text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | '';
  onChange: (v: number | null) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-text-muted">{label}</span>
      <input
        type="number"
        min={0}
        max={120}
        className="input-base h-9 text-sm"
        value={value === '' ? '' : value}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    </label>
  );
}
function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-text-muted">{label}</span>
      <select
        className="input-base h-9 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">—</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 self-end">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-border accent-primary"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-xs text-text-body">{label}</span>
    </label>
  );
}
