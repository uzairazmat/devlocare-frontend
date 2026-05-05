import { useEffect, useRef } from 'react';

interface ShortcutOptions {
  /** "mod" stands for Cmd on macOS, Ctrl on others. */
  mod?: boolean;
  shift?: boolean;
  alt?: boolean;
  /** Lowercase key, e.g. 'enter', 'k', 'escape'. */
  key: string;
  enabled?: boolean;
}

/** Global keyboard shortcut. Handler stays stable thanks to a ref. */
export function useShortcut(opts: ShortcutOptions, handler: (e: KeyboardEvent) => void) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (opts.enabled === false) return;

    const isMac =
      typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

    function onKeyDown(e: KeyboardEvent) {
      const wantsMod = opts.mod ?? false;
      const modPressed = isMac ? e.metaKey : e.ctrlKey;
      if (wantsMod !== modPressed) return;
      if ((opts.shift ?? false) !== e.shiftKey) return;
      if ((opts.alt ?? false) !== e.altKey) return;
      if (e.key.toLowerCase() !== opts.key.toLowerCase()) return;
      handlerRef.current(e);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [opts.alt, opts.enabled, opts.key, opts.mod, opts.shift]);
}
