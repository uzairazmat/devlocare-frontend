/** Non-secret, non-tunable defaults. Anything tunable goes through env.ts. */

export const HISTORY_PAGE_SIZE = 15;
export const ADMIN_PAGE_SIZE = 20;
export const KB_PAGE_SIZE = 25;

export const SYMPTOM_MIN_CHARS = 5;
export const SYMPTOM_MAX_CHARS = 500;

export const FEEDBACK_TEXT_MAX = 1000;

export const STORAGE_KEYS = {
  THEME: 'devlocare:theme',
  LANGUAGE: 'devlocare:language',
  SIDEBAR: 'devlocare:sidebar',
  TOKEN: 'devlocare:token',
} as const;
