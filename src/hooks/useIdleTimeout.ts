import { useEffect, useRef, useState } from 'react';

interface UseIdleTimeoutOptions {
  /** Total idle time before the user is logged out, in ms. Default 30 min. */
  timeoutMs?: number;
  /** Show a warning this many ms before timeout. Default 2 min. */
  warnBeforeMs?: number;
  /** Called when the warning window opens. */
  onWarn?: () => void;
  /** Called when the user has been idle for `timeoutMs`. */
  onIdle: () => void;
  /** Disable the hook (e.g., when no user is logged in). */
  enabled?: boolean;
}

interface UseIdleTimeoutReturn {
  /** True while the user is in the warning window (timeout - warnBefore). */
  isWarning: boolean;
  /** Milliseconds remaining until idle logout (live). */
  msRemaining: number;
  /** Reset both timers — call when the user clicks "Stay logged in". */
  reset: () => void;
}

/**
 * Tracks user activity (pointer / keyboard / scroll / touch) and fires
 * `onWarn` then `onIdle` after configurable thresholds.
 *
 * Implementation notes:
 *  - Activity events are throttled via a ref-based timestamp so we don't
 *    burn React renders on every mousemove.
 *  - Timers live in refs; React state holds only what the UI needs to
 *    render (isWarning + msRemaining).
 *  - Cross-tab activity is NOT shared; each tab has its own clock. A
 *    BroadcastChannel could sync them, but it's intentionally out of scope
 *    for the MVP.
 */
export function useIdleTimeout({
  timeoutMs = 30 * 60_000,
  warnBeforeMs = 2 * 60_000,
  onWarn,
  onIdle,
  enabled = true,
}: UseIdleTimeoutOptions): UseIdleTimeoutReturn {
  const [isWarning, setIsWarning] = useState(false);
  const [msRemaining, setMsRemaining] = useState(timeoutMs);

  const lastActivityRef = useRef(Date.now());
  const warnTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const isWarningRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    function clearTimers() {
      if (warnTimerRef.current) window.clearTimeout(warnTimerRef.current);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (tickRef.current) window.clearInterval(tickRef.current);
      warnTimerRef.current = null;
      idleTimerRef.current = null;
      tickRef.current = null;
    }

    function scheduleTimers() {
      clearTimers();
      lastActivityRef.current = Date.now();

      warnTimerRef.current = window.setTimeout(() => {
        isWarningRef.current = true;
        setIsWarning(true);
        onWarn?.();

        // Tick the countdown once per second while in the warning window
        // so the modal can show a live counter.
        tickRef.current = window.setInterval(() => {
          const elapsed = Date.now() - lastActivityRef.current;
          const remaining = Math.max(0, timeoutMs - elapsed);
          setMsRemaining(remaining);
        }, 1_000);
      }, Math.max(0, timeoutMs - warnBeforeMs));

      idleTimerRef.current = window.setTimeout(() => {
        clearTimers();
        isWarningRef.current = false;
        setIsWarning(false);
        setMsRemaining(0);
        onIdle();
      }, timeoutMs);
    }

    function onActivity() {
      // Activity during the warning window does NOT auto-reset — the user
      // has to click "Stay logged in" so we don't accidentally swallow the
      // warning when the cursor passes over the modal.
      if (isWarningRef.current) return;
      // Throttle: only re-arm if at least 1s passed since last reset.
      if (Date.now() - lastActivityRef.current < 1_000) return;
      scheduleTimers();
      setMsRemaining(timeoutMs);
    }

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    scheduleTimers();

    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      clearTimers();
    };
  }, [enabled, onIdle, onWarn, timeoutMs, warnBeforeMs]);

  function reset() {
    isWarningRef.current = false;
    lastActivityRef.current = Date.now();
    setIsWarning(false);
    setMsRemaining(timeoutMs);
    // Re-arm by triggering a fake activity — handled inside the effect via
    // a state-driven dep would re-init the whole effect. Instead, manually
    // schedule by clearing + re-running the same timers.
    if (warnTimerRef.current) window.clearTimeout(warnTimerRef.current);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (tickRef.current) window.clearInterval(tickRef.current);

    warnTimerRef.current = window.setTimeout(() => {
      isWarningRef.current = true;
      setIsWarning(true);
      tickRef.current = window.setInterval(() => {
        const elapsed = Date.now() - lastActivityRef.current;
        const remaining = Math.max(0, timeoutMs - elapsed);
        setMsRemaining(remaining);
      }, 1_000);
    }, Math.max(0, timeoutMs - warnBeforeMs));
  }

  return { isWarning, msRemaining, reset };
}
