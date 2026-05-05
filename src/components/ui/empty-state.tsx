import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-10 text-center',
        className,
      )}
    >
      {Icon ? (
        <div className="rounded-full bg-soft p-3 text-text-muted">
          <Icon size={24} />
        </div>
      ) : null}
      <h3 className="text-lg font-medium text-text-heading">{title}</h3>
      {description ? <p className="max-w-md text-sm text-text-muted">{description}</p> : null}
      {action}
    </div>
  );
}
