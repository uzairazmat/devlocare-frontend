/** Tunable limits read from validated env (see src/config/env.ts). */
import { env } from './env';

export const HISTORY_PAGE_SIZE = env.HISTORY_PAGE_SIZE;
export const ADMIN_PAGE_SIZE = env.ADMIN_PAGE_SIZE;
export const KB_PAGE_SIZE = env.KB_PAGE_SIZE;

export const SYMPTOM_MIN_CHARS = env.SYMPTOM_MIN_CHARS;
export const SYMPTOM_MAX_CHARS = env.SYMPTOM_MAX_CHARS;

export const FEEDBACK_TEXT_MAX = env.FEEDBACK_TEXT_MAX;

/** Char threshold beyond which user-question bubbles in chat collapse with "see more". */
export const QUESTION_PREVIEW_CHARS = env.QUESTION_PREVIEW_CHARS;
/** Char threshold beyond which raw_text in history list rows collapses. */
export const HISTORY_RAW_PREVIEW_CHARS = env.HISTORY_RAW_PREVIEW_CHARS;

export const STORAGE_KEYS = {
  THEME: 'devlocare:theme',
  LANGUAGE: 'devlocare:language',
  SIDEBAR: 'devlocare:sidebar',
  TOKEN: 'devlocare:token',
} as const;
