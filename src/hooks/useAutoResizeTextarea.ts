import { useEffect, useRef } from 'react';

/**
 * Auto-resizes a textarea to fit its content. Uses a ref so we never
 * trigger an extra React render on each keystroke.
 */
export function useAutoResizeTextarea<T extends HTMLTextAreaElement>(value: string, maxRows = 8) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 22;
    const max = lineHeight * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [value, maxRows]);

  return ref;
}
