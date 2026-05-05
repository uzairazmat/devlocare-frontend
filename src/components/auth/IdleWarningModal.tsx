import { Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface IdleWarningModalProps {
  open: boolean;
  msRemaining: number;
  onStay: () => void;
  onLogoutNow: () => void;
}

/**
 * Two-minute warning before idle logout. Modal is intentionally not
 * dismissable by clicking outside — the user has to actively pick.
 */
export function IdleWarningModal({
  open,
  msRemaining,
  onStay,
  onLogoutNow,
}: IdleWarningModalProps) {
  const seconds = Math.max(0, Math.ceil(msRemaining / 1000));
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, '0');

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onStay()}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-warning/10 text-warning">
              <Clock size={20} />
            </span>
            <DialogTitle>Still there?</DialogTitle>
          </div>
          <DialogDescription>
            For your security you’ll be signed out automatically due to inactivity in{' '}
            <span className="font-semibold tabular-nums text-text-heading">
              {m}:{s}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={onLogoutNow}>
            Sign out now
          </Button>
          <Button onClick={onStay}>Stay signed in</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
