import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  MessageSquare,
  Loader2,
  History as HistoryIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import { useChatDraftStore } from '@/stores/useChatDraftStore';
import { useHistoryInfinite } from '@/features/history/hooks/useHistoryInfinite';
import { Button } from '@/components/ui/button';
import { TriagePill } from '@/components/ui/pill';
import { ROUTES } from '@/config/routes';
import { fromNow } from '@/lib/utils/format';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { useShortcut } from '@/hooks/useShortcut';
import { cn } from '@/lib/utils/cn';
import { useRef } from 'react';

interface SidebarProps {
  /**
   * Called whenever the user navigates from the sidebar (new consultation,
   * history item). Used by `MobileSidebar` to auto-close after a tap.
   */
  onNavigate?: () => void;
  /**
   * 'desktop' (default) renders the rail visible only on `md+`.
   * 'mobile' renders without the breakpoint guard, full height, full width
   * — meant for embedding inside the off-canvas MobileSidebar drawer.
   */
  variant?: 'desktop' | 'mobile';
}

/**
 * History sidebar — virtualised, infinite-scrolling list of past
 * consultations. Mirrors a ChatGPT-style left rail. Guests see a soft
 * "log in to save history" prompt.
 */
export function Sidebar({ onNavigate, variant = 'desktop' }: SidebarProps = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapse = useSidebarStore((s) => s.toggle);
  const user = useAuthStore((s) => s.user);
  const resetDraft = useChatDraftStore((s) => s.reset);
  const isMobile = variant === 'mobile';

  // Cmd/Ctrl+B toggles the desktop rail — same shortcut Claude/GPT use.
  useShortcut({ mod: true, key: 'b', enabled: !isMobile }, (e) => {
    e.preventDefault();
    toggleCollapse();
  });

  const {
    items,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useHistoryInfinite();

  const parentRef = useRef<HTMLDivElement | null>(null);
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 78,
    overscan: 6,
  });

  const sentinelRef = useIntersectionObserver<HTMLDivElement>(
    () => {
      if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
    },
    { rootMargin: '160px' },
    Boolean(user) && hasNextPage,
  );

  const empty = useMemo(() => !isLoading && items.length === 0, [isLoading, items.length]);

  return (
    <aside
      className={cn(
        // Desktop: sticky to the topbar so the rail visually stays full-height
        // as the main content scrolls. Without `sticky`, the sidebar shared
        // the page's scroll height and ran out below short pages.
        // Mobile variant: rendered inside the off-canvas drawer so it just
        // fills its container.
        isMobile
          ? 'flex h-full w-full flex-col bg-card'
          : 'sticky top-14 z-20 hidden h-[calc(100vh-3.5rem)] w-[260px] shrink-0 self-start border-e border-border bg-card transition-[width] duration-200 md:flex md:flex-col',
        !isMobile && collapsed && 'md:w-[64px]',
      )}
      aria-label="Sidebar"
    >
      {/* Top row: collapse toggle (desktop only) + new-consultation button */}
      <div
        className={cn(
          'flex items-center gap-2 p-3',
          !isMobile && collapsed && 'flex-col',
        )}
      >
        {!isMobile ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            aria-label={collapsed ? t('nav.expandSidebar', 'Expand sidebar') : t('nav.collapseSidebar', 'Collapse sidebar')}
            title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (Ctrl/Cmd+B)`}
            className="h-9 w-9 shrink-0 text-text-muted hover:text-text-main"
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </Button>
        ) : null}
        <Button
          className="flex-1 justify-center gap-2"
          onClick={() => {
            resetDraft();
            navigate(ROUTES.CHAT);
            onNavigate?.();
          }}
          aria-label={t('actions.newConsultation') ?? 'New consultation'}
          title={collapsed && !isMobile ? t('actions.newConsultation') ?? '' : undefined}
        >
          <Plus size={16} />
          {(!collapsed || isMobile) && <span>{t('actions.newConsultation')}</span>}
        </Button>
        {!isMobile && collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            aria-label={t('nav.history')}
            title={t('nav.history')}
            className="h-9 w-9 shrink-0 text-text-muted hover:text-text-main"
          >
            <HistoryIcon size={16} />
          </Button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className="flex items-center gap-2 px-4 pb-2 text-xs uppercase tracking-wide text-text-muted">
          <HistoryIcon size={14} />
          <span>{t('nav.history')}</span>
        </div>
      )}

      <div ref={parentRef} className="flex-1 overflow-y-auto px-2 pb-4">
        {(!collapsed || isMobile) && (!user ? (
          <div className="rounded-xl border border-dashed border-border bg-soft p-4 text-xs text-text-muted">
            {t('states.guestHistory')}
          </div>
        ) : empty ? (
          <div className="px-2 py-6 text-center text-xs text-text-muted">{t('states.empty')}</div>
        ) : isError ? (
          <div className="px-2 py-6 text-center text-xs text-danger">{t('states.error')}</div>
        ) : (
          <div
            style={{ height: rowVirtualizer.getTotalSize(), position: 'relative', width: '100%' }}
          >
            {rowVirtualizer.getVirtualItems().map((vRow) => {
              const item = items[vRow.index];
              if (!item) return null;
              return (
                <Link
                  key={item.log_id}
                  to={ROUTES.HISTORY_DETAIL(item.log_id)}
                  onClick={() => onNavigate?.()}
                  className="absolute inset-x-0 mx-1 block rounded-xl px-3 py-2 transition-colors hover:bg-hover"
                  style={{ transform: `translateY(${vRow.start}px)`, height: vRow.size - 6 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="line-clamp-1 text-sm font-medium text-text-main">
                      {item.main_condition ?? <MessageSquare size={14} />}
                    </p>
                    <span className="shrink-0 text-[10px] text-text-muted">
                      {fromNow(item.created_at)}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-xs text-text-muted">{item.raw_text}</p>
                  {item.triage_level ? (
                    <TriagePill level={item.triage_level} className="mt-1" label={item.triage_level} />
                  ) : null}
                </Link>
              );
            })}
            <div ref={sentinelRef} className="h-2" />
            {isFetchingNextPage ? (
              <div className="flex items-center justify-center gap-2 py-3 text-xs text-text-muted">
                <Loader2 size={14} className="animate-spin" />
                Loading…
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* Bottom settings link */}
      <div className={cn('border-t border-border p-3', !isMobile && collapsed && 'flex justify-center')}>
        <Link
          to={ROUTES.SETTINGS}
          className={cn(
            'flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-text-muted transition-colors hover:bg-hover hover:text-text-main',
            !isMobile && collapsed && 'justify-center px-2',
          )}
          title={collapsed && !isMobile ? 'Settings' : undefined}
        >
          <Settings size={16} />
          {(!collapsed || isMobile) && <span>{t('nav.settings', 'Settings')}</span>}
        </Link>
      </div>
    </aside>
  );
}
