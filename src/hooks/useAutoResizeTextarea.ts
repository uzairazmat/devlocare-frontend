import { useEffect, useRef } from 'react';

/**
 * Auto-resizes a textarea to fit its content. Uses a ref so we never
 * trigger an extra React render on each keystroke.
 *
 * `minRows` keeps the box from collapsing below a comfortable single line
 * — when the user clears the draft (e.g. after submit), it returns to that
 * baseline height, GPT-style.
 */
export function useAutoResizeTextarea<T extends HTMLTextAreaElement>(
  value: string,
  maxRows = 6,
  minRows = 1,
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 22;
    const max = lineHeight * maxRows;
    const min = lineHeight * minRows;
    const next = Math.min(Math.max(el.scrollHeight, min), max);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [value, maxRows, minRows]);

  return ref;
}
