import { useEffect } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useSidebarStore } from '@/stores/useSidebarStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Sidebar } from './Sidebar';
import { cn } from '@/lib/utils/cn';

/**
 * Off-canvas sidebar for screens narrower than `md` (768 px). Shares the
 * Sidebar component verbatim so there's a single source of truth for the
 * history list, the new-consultation button, etc.
 *
 * Auto-closes when the viewport crosses into the desktop breakpoint, so
 * resizing a window doesn't leave the drawer hanging over the regular
 * sidebar.
 */
export function MobileSidebar() {
  const open = useSidebarStore((s) => s.mobileOpen);
  const closeMobile = useSidebarStore((s) => s.closeMobile);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    if (isDesktop && open) closeMobile();
  }, [isDesktop, open, closeMobile]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && closeMobile()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden animate-fade-in" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'fixed start-0 top-0 z-50 flex h-full w-[80%] max-w-[300px] flex-col',
            'border-e border-border bg-card md:hidden animate-fade-in',
            'focus:outline-none',
          )}
        >
          <header className="flex items-center justify-between border-b border-border p-3">
            <DialogPrimitive.Title className="text-sm font-medium text-text-heading">
              Menu
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close menu"
              className="rounded-md p-1.5 text-text-muted hover:bg-hover"
            >
              <X size={18} />
            </DialogPrimitive.Close>
          </header>

          {/* Reuse the desktop sidebar — it auto-closes via onMobileNavigate */}
          <div className="flex-1 overflow-hidden">
            <Sidebar onNavigate={closeMobile} variant="mobile" />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
