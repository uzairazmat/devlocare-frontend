import { useToastStore, type ToastVariant } from '@/stores/useToastStore';
import { cn } from '@/lib/utils/cn';
import { X, Check, AlertTriangle, Info, type LucideIcon } from 'lucide-react';

const STYLE: Record<ToastVariant, string> = {
  default: 'border-border bg-card text-text-main',
  success: 'border-success/30 bg-card text-text-main',
  warning: 'border-warning/30 bg-card text-text-main',
  danger: 'border-danger/30 bg-card text-text-main',
  info: 'border-info/30 bg-card text-text-main',
};

const ICONS: Record<ToastVariant, LucideIcon> = {
  default: Info,
  success: Check,
  warning: AlertTriangle,
  danger: AlertTriangle,
  info: Info,
};

const ICON_COLORS: Record<ToastVariant, string> = {
  default: 'text-text-muted',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      className="pointer-events-none fixed bottom-4 end-4 z-50 flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
      role="region"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.variant];
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-2xl border p-3 shadow-md animate-fade-in',
              STYLE[t.variant],
            )}
          >
            <Icon size={18} className={cn('mt-0.5 shrink-0', ICON_COLORS[t.variant])} />
            <div className="min-w-0 flex-1 text-sm">
              {t.title ? <p className="font-medium text-text-heading">{t.title}</p> : null}
              <p className="text-text-body">{t.description}</p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="rounded-md p-1 text-text-muted hover:bg-hover"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
