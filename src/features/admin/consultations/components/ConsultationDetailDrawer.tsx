import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, User as UserIcon, Stethoscope, Quote } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { api } from '@/lib/api/endpoints';
import { qk } from '@/lib/api/queryKeys';
import { TriagePill } from '@/components/ui/pill';
import { ConfidenceBar } from '@/components/ui/confidence-bar';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { fromNow } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

interface ConsultationDetailDrawerProps {
  /** When > 0, drawer is open and showing this consultation. */
  logId: number | null;
  onClose: () => void;
}

/**
 * Side-sheet that hosts the full admin consultation detail. Renders nothing
 * when `logId` is null. The query is keyed so opening the same row twice
 * is instant on second open.
 *
 * Implementation note: we use Radix Dialog with custom sliding styles so it
 * lands on the right edge (start in RTL) instead of the centered modal we
 * use elsewhere.
 */
export function ConsultationDetailDrawer({
  logId,
  onClose,
}: ConsultationDetailDrawerProps) {
  const open = logId !== null;
  const closeRef = useRef<HTMLButtonElement | null>(null);

  // Close drawer on ESC across all browsers (Radix already does this, but
  // we also want to focus the close button when it opens).
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  const detail = useQuery({
    queryKey: logId ? qk.admin.consultation(logId) : ['admin', 'consultation', 'idle'],
    queryFn: () => api.admin.consultation(logId as number),
    enabled: Boolean(logId && logId > 0),
    staleTime: 60_000,
  });

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm animate-fade-in" />
        <DialogPrimitive.Content
          className={cn(
            'fixed end-0 top-0 z-50 flex h-full w-full max-w-[480px] flex-col',
            'border-s border-border bg-card shadow-md',
            'focus:outline-none animate-fade-in',
          )}
        >
          <header className="flex items-center justify-between gap-3 border-b border-border p-4">
            <div className="min-w-0">
              <DialogPrimitive.Title className="truncate text-lg font-semibold text-text-heading">
                Consultation #{logId ?? '—'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="truncate text-xs text-text-muted">
                {detail.data?.username ? (
                  <>
                    <UserIcon size={12} className="inline align-text-bottom" />{' '}
                    {detail.data.username}
                  </>
                ) : (
                  'Guest'
                )}
                {detail.data?.created_at ? <> · {fromNow(detail.data.created_at)}</> : null}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              ref={closeRef}
              aria-label="Close"
              className="rounded-md p-1.5 text-text-muted hover:bg-hover"
            >
              <X size={18} />
            </DialogPrimitive.Close>
          </header>

          <div className="flex-1 overflow-y-auto p-4">
            {detail.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : detail.isError || !detail.data ? (
              <ErrorState onRetry={() => detail.refetch()} />
            ) : (
              <DetailBody data={detail.data} />
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function DetailBody({
  data,
}: {
  data: NonNullable<ReturnType<typeof api.admin.consultation> extends Promise<infer T> ? T : never>;
}) {
  return (
    <div className="space-y-6">
      {/* Triage + specialist */}
      <section className="flex flex-wrap items-center gap-2">
        {data.triage_level ? (
          <TriagePill level={data.triage_level} label={data.triage_level} />
        ) : null}
        {data.recommended_specialist ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs text-text-body">
            <Stethoscope size={12} className="text-primary" />
            {data.recommended_specialist}
          </span>
        ) : null}
        {data.triage_rule ? (
          <span className="ms-auto rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-text-muted">
            rule: {data.triage_rule}
          </span>
        ) : null}
      </section>

      {/* Raw text */}
      <section>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">
          Patient input
        </h3>
        <blockquote className="rounded-xl border-s-2 border-primary bg-soft p-3 text-sm leading-6 text-text-body">
          <Quote size={12} className="me-1 inline align-text-top text-primary" />
          {data.raw_text}
        </blockquote>
      </section>

      {/* Top predictions */}
      {data.top_predictions.length > 0 ? (
        <section>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">
            Top predictions
          </h3>
          <ul className="space-y-3">
            {data.top_predictions.map((p) => (
              <li key={p.name_en} className="rounded-xl border border-border bg-card p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-medium text-text-main">{p.name_en}</p>
                  {p.specialist_type ? (
                    <span className="text-xs text-text-muted">{p.specialist_type}</span>
                  ) : null}
                </div>
                <ConfidenceBar value={p.confidence} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Extracted symptoms */}
      {data.extracted_symptoms.length > 0 ? (
        <section>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">
            Extracted symptoms
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {data.extracted_symptoms.map((s) => (
              <span
                key={s}
                className="rounded-full border border-border bg-soft px-2.5 py-0.5 text-xs"
              >
                {s}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {/* SHAP summary */}
      {data.shap_summary?.rationale || data.shap_summary?.top_features?.length ? (
        <section>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">
            Explanation
          </h3>
          {data.shap_summary.rationale ? (
            <p className="mb-3 text-sm leading-6 text-text-body">
              {data.shap_summary.rationale}
            </p>
          ) : null}
          {data.shap_summary.confidence_breakdown ? (
            <p className="mb-3 text-xs text-text-muted">
              {data.shap_summary.confidence_breakdown}
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Feedback */}
      {data.feedback_rating ? (
        <section className="rounded-xl border border-border bg-card p-3">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
            Feedback
          </h3>
          <p className="text-sm">
            <span className="font-medium text-text-main">
              {'★'.repeat(data.feedback_rating)}
              <span className="text-text-disabled">
                {'★'.repeat(5 - data.feedback_rating)}
              </span>
            </span>
            {data.feedback_text ? (
              <span className="ms-2 text-text-body">— {data.feedback_text}</span>
            ) : null}
          </p>
        </section>
      ) : null}
    </div>
  );
}
