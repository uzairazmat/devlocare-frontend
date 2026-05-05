import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface RatingStarsProps {
  value?: number;
  onChange?: (v: number) => void;
  size?: number;
  readOnly?: boolean;
  ariaLabel?: string;
}

export function RatingStars({
  value = 0,
  onChange,
  size = 22,
  readOnly,
  ariaLabel = 'Rating',
}: RatingStarsProps) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value;

  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= display;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            disabled={readOnly}
            onClick={() => onChange?.(n)}
            onMouseEnter={() => !readOnly && setHover(n)}
            onMouseLeave={() => !readOnly && setHover(null)}
            onFocus={() => !readOnly && setHover(n)}
            onBlur={() => !readOnly && setHover(null)}
            className={cn(
              'rounded-md p-1 transition-colors',
              !readOnly && 'hover:bg-hover focus-visible:bg-hover',
              readOnly && 'cursor-default',
            )}
          >
            <Star
              width={size}
              height={size}
              className={active ? 'fill-warning text-warning' : 'text-text-disabled'}
            />
          </button>
        );
      })}
    </div>
  );
}
