import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, ChevronDown, ChevronUp } from 'lucide-react';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { useAutoResizeTextarea } from '@/hooks/useAutoResizeTextarea';
import { useShortcut } from '@/hooks/useShortcut';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { containsPii } from '@/lib/validation/pii';
import { SYMPTOM_MAX_CHARS, SYMPTOM_MIN_CHARS } from '@/config/constants';
import type { Sex, Severity } from '@/types/api';

interface Props {
  onSubmit: () => void;
  isPending: boolean;
}

export function Composer({ onSubmit, isPending }: Props) {
  const { t } = useTranslation();
  const draft = useChatDraftStore();
  const ref = useAutoResizeTextarea<HTMLTextAreaElement>(draft.text, 8);
  const [showMeta, setShowMeta] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  useShortcut({ mod: true, key: 'Enter' }, submit);

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-sm focus-within:border-strong">
      <Textarea
        ref={ref}
        value={draft.text}
        onChange={(e) => draft.setText(e.target.value.slice(0, SYMPTOM_MAX_CHARS))}
        placeholder={t('chat.placeholder')}
        className="border-0 bg-transparent p-0 focus:ring-0"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'composer-error' : undefined}
      />

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowMeta((v) => !v)}
          className="flex items-center gap-1 text-xs text-text-muted hover:text-text-main"
        >
          {showMeta ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {t('chat.metaTitle')}
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-text-muted tabular-nums">
            {draft.text.length}/{SYMPTOM_MAX_CHARS}
          </span>
          <Button onClick={submit} disabled={!canSubmit} size="sm" className="gap-1.5">
            <Send size={14} />
            {t('actions.submit')}
          </Button>
        </div>
      </div>

      {error ? (
        <p id="composer-error" className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : (
        <p className="mt-1 text-[11px] text-text-disabled">{t('chat.submitHint')}</p>
      )}

      {showMeta ? (
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 md:grid-cols-3">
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
