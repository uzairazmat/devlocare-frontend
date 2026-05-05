/**
 * Typed route paths — single source of truth for navigation links.
 * Use these constants instead of inlining strings; they survive refactors.
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CHAT: '/chat',
  HISTORY: '/history',
  HISTORY_DETAIL: (logId: number | string) => `/history/${logId}`,
  SETTINGS: '/settings',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin',
    CONSULTATIONS: '/admin/consultations',
    CONSULTATION_DETAIL: (id: number | string) => `/admin/consultations/${id}`,
    FEEDBACK: '/admin/feedback',
    KNOWLEDGE_BASE: '/admin/knowledge-base',
    USERS: '/admin/users',
  },
} as const;

export type RoutePath = string;
