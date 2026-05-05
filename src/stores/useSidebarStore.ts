import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/config/constants';

interface SidebarState {
  /** Desktop-only: when true, sidebar collapses to a narrow rail. Persisted. */
  collapsed: boolean;
  /** Mobile-only: when true, the off-canvas drawer is open. Not persisted. */
  mobileOpen: boolean;
  toggle: () => void;
  setCollapsed: (v: boolean) => void;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      collapsed: false,
      mobileOpen: false,
      toggle: () => set({ collapsed: !get().collapsed }),
      setCollapsed: (v) => set({ collapsed: v }),
      openMobile: () => set({ mobileOpen: true }),
      closeMobile: () => set({ mobileOpen: false }),
      toggleMobile: () => set({ mobileOpen: !get().mobileOpen }),
    }),
    {
      name: STORAGE_KEYS.SIDEBAR,
      storage: createJSONStorage(() => localStorage),
      version: 2,
      // Drop transient mobileOpen from persisted snapshot.
      partialize: (state) => ({ collapsed: state.collapsed }),
    },
  ),
);
