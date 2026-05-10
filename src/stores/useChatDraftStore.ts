import { create } from 'zustand';
import type { Sex, Severity } from '@/types/api';

/**
 * Draft state for the chat composer.
 * In-memory only — survives navigation, not refresh.
 */
interface ChatDraftState {
  text: string;
  age: number | null;
  sex: Sex | null;
  duration: string | null;
  severity: Severity | null;
  pregnancy: boolean;
  chronic_disease: string | null;
  /** Increments on every reset() so consumers can react to "new chat" */
  sessionId: number;
  setText: (v: string) => void;
  setMeta: (m: Partial<Omit<ChatDraftState, 'setText' | 'setMeta' | 'reset' | 'sessionId'>>) => void;
  reset: () => void;
}

const initial = {
  text: '',
  age: null,
  sex: null,
  duration: null,
  severity: null,
  pregnancy: false,
  chronic_disease: null,
};

export const useChatDraftStore = create<ChatDraftState>((set, get) => ({
  ...initial,
  sessionId: 0,
  setText: (text) => set({ text }),
  setMeta: (m) => set(m),
  reset: () => set({ ...initial, sessionId: get().sessionId + 1 }),
}));
