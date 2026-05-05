import { useEffect, useRef, useState } from 'react';

/**
 * Returns the latest `value` after `delayMs` of stable inactivity.
 * The timer handle lives in a ref so React doesn't re-render on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setDebounced(value), delayMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [value, delayMs]);

  return debounced;
}
