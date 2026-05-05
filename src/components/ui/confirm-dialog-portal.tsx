import { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';
import { Button } from './button';

export interface ConfirmDialogOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
}

interface ConfirmDialogPortalProps {
  opts: ConfirmDialogOptions;
  onResolve: (value: boolean) => void;
}

/**
 * Internal renderer mounted by `confirmDialog()` (see ./confirm-dialog.ts).
 * Lives in its own file so that file is component-only and Fast Refresh
 * stays happy.
 */
export function ConfirmDialogPortal({ opts, onResolve }: ConfirmDialogPortalProps) {
  const [open, setOpen] = useState(true);
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  // Focus the safer option (Cancel) when the dialog opens — prevents
  // accidental Enter-confirms on destructive actions.
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  function close(value: boolean) {
    setOpen(false);
    onResolve(value);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close(false)}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span
              className={
                opts.variant === 'danger'
                  ? 'inline-flex h-10 w-10 items-center justify-center rounded-full bg-danger/10 text-danger'
                  : 'inline-flex h-10 w-10 items-center justify-center rounded-full bg-soft text-primary'
              }
            >
              <AlertTriangle size={18} />
            </span>
            <DialogTitle>{opts.title}</DialogTitle>
          </div>
          {opts.description ? (
            <DialogDescription>{opts.description}</DialogDescription>
          ) : null}
        </DialogHeader>

        <div className="mt-4 flex justify-end gap-2">
          <Button ref={cancelRef} variant="ghost" onClick={() => close(false)}>
            {opts.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            variant={opts.variant === 'danger' ? 'danger' : 'primary'}
            onClick={() => close(true)}
          >
            {opts.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
