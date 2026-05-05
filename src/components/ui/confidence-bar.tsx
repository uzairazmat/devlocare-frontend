import { memo } from 'react';
import { cn } from '@/lib/utils/cn';
import { formatConfidence } from '@/lib/utils/format';

interface ConfidenceBarProps {
  value: number; // 0..1
  label?: string;
  className?: string;
}

function ConfidenceBarBase({ value, label, className }: ConfidenceBarProps) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between text-xs text-text-muted">
        {label ? <span className="text-text-body">{label}</span> : <span />}
        <span className="font-medium text-text-main tabular-nums">{formatConfidence(pct)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-soft">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${pct * 100}%` }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct * 100)}
        />
      </div>
    </div>
  );
}

export const ConfidenceBar = memo(ConfidenceBarBase);
