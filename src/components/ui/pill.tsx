import { cn } from '@/lib/utils/cn';
import type { TriageLevel } from '@/types/api';

interface TriagePillProps {
  level: TriageLevel | string | null | undefined;
  label?: string;
  className?: string;
}

const STYLES: Record<string, string> = {
  self_care: 'bg-mint/40 text-text-main',
  see_gp: 'bg-warning/15 text-warning',
  urgent_care: 'bg-danger/15 text-danger',
  unknown: 'bg-soft text-text-muted',
};

export function TriagePill({ level, label, className }: TriagePillProps) {
  const key = (level && level in STYLES ? level : 'unknown') as keyof typeof STYLES;
  return <span className={cn('pill', STYLES[key], className)}>{label ?? level ?? '—'}</span>;
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'outline' | 'soft' }) {
  const styles = {
    default: 'bg-primary text-[var(--primary-foreground)]',
    outline: 'border border-border text-text-body',
    soft: 'bg-soft text-text-main',
  }[variant];
  return <span className={cn('pill', styles, className)} {...props} />;
}
