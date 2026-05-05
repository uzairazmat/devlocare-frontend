import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  ConfirmDialogPortal,
  type ConfirmDialogOptions,
} from './confirm-dialog-portal';

/**
 * Imperative confirm dialog. Returns a Promise<boolean>.
 *
 *   const ok = await confirmDialog({
 *     title: 'Delete consultation?',
 *     description: 'This action is permanent.',
 *     confirmLabel: 'Delete',
 *     variant: 'danger',
 *   });
 *   if (!ok) return;
 *
 * The renderer lives in `./confirm-dialog-portal.tsx`. Splitting it keeps
 * this module component-free so Fast Refresh / `react-refresh/only-export-
 * components` doesn't complain.
 */
export function confirmDialog(opts: ConfirmDialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(false);
      return;
    }
    const host = document.createElement('div');
    host.setAttribute('data-confirm-host', '');
    document.body.appendChild(host);
    const root: Root = createRoot(host);

    function cleanup() {
      // Defer unmount so React can finish the close animation.
      window.setTimeout(() => {
        root.unmount();
        host.remove();
      }, 150);
    }

    function handle(value: boolean) {
      resolve(value);
      cleanup();
    }

    root.render(createElement(ConfirmDialogPortal, { opts, onResolve: handle }));
  });
}

export type { ConfirmDialogOptions } from './confirm-dialog-portal';
