import type { AdminUsersQuery, ConsultationsQuery, KbQuery, PageQuery } from '@/types/api';

/**
 * Centralised TanStack Query keys.
 *
 * Always import from here — never inline the array. Stable, typed keys
 * make `invalidateQueries` safe and refactor-friendly.
 */
export const qk = {
  health: ['health'] as const,
  me: ['auth', 'me'] as const,

  historyList: (limit: number) => ['history', 'list', { limit }] as const,
  historyItem: (logId: number) => ['history', 'item', logId] as const,

  predict: (hash: string) => ['predict', hash] as const,

  admin: {
    dashboard: ['admin', 'dashboard'] as const,
    counters: ['admin', 'counters'] as const,
    topDiseases: ['admin', 'topDiseases'] as const,
    triage: ['admin', 'triage'] as const,
    languages: ['admin', 'languages'] as const,
    consultations: (q: ConsultationsQuery) => ['admin', 'consultations', q] as const,
    consultation: (id: number) => ['admin', 'consultations', id] as const,
    feedbackSummary: ['admin', 'feedbackSummary'] as const,
    feedbackList: (q: PageQuery) => ['admin', 'feedbackList', q] as const,
    kb: (q: KbQuery) => ['admin', 'kb', q] as const,
    kbItem: (id: number) => ['admin', 'kb', id] as const,
    users: (q: AdminUsersQuery) => ['admin', 'users', q] as const,
  },
} as const;
