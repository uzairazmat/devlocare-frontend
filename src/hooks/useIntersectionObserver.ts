import { useEffect, useRef } from 'react';

/**
 * Calls `onIntersect` when the returned ref's element enters the viewport.
 * Used by the history sidebar's infinite scroll trigger.
 */
export function useIntersectionObserver<T extends Element>(
  onIntersect: () => void,
  options: IntersectionObserverInit = { rootMargin: '120px' },
  enabled = true,
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting) onIntersect();
    }, options);
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, onIntersect, options]);

  return ref;
}
