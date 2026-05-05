import { create } from 'zustand';

export type ToastVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

export interface ToastItem {
  id: string;
  title?: string;
  description: string;
  variant: ToastVariant;
  durationMs: number;
}

interface ToastState {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, 'id' | 'durationMs'> & { durationMs?: number }) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = crypto.randomUUID();
    const item: ToastItem = { id, durationMs: 4500, ...t };
    set({ toasts: [...get().toasts, item] });
    if (item.durationMs > 0) {
      window.setTimeout(() => get().dismiss(id), item.durationMs);
    }
    return id;
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  clear: () => set({ toasts: [] }),
}));

export const toast = {
  success: (description: string, title?: string) =>
    useToastStore.getState().push({ description, title, variant: 'success' }),
  error: (description: string, title?: string) =>
    useToastStore.getState().push({ description, title, variant: 'danger' }),
  info: (description: string, title?: string) =>
    useToastStore.getState().push({ description, title, variant: 'info' }),
  warn: (description: string, title?: string) =>
    useToastStore.getState().push({ description, title, variant: 'warning' }),
};
