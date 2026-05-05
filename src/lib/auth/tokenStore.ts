/**
 * Token storage.
 *
 * Default: in-memory + sessionStorage fallback (when VITE_TOKEN_STORAGE='session').
 * NEVER write the JWT to localStorage — XSS-resistant baseline.
 *
 * The tokenStore is intentionally a tiny module with no React dependency
 * so the axios interceptor can read it during boot before any component
 * mounts.
 */
import { env } from '@/config/env';
import { STORAGE_KEYS } from '@/config/constants';

let memoryToken: string | null = null;

// Helper — NOT a React hook. Renamed away from `useX` so eslint-plugin-
// react-hooks doesn't mistake it for one.
const isSessionStorageEnabled = () =>
  env.TOKEN_STORAGE === 'session' && typeof sessionStorage !== 'undefined';

export const tokenStore = {
  get(): string | null {
    if (memoryToken) return memoryToken;
    if (isSessionStorageEnabled()) {
      try {
        const value = sessionStorage.getItem(STORAGE_KEYS.TOKEN);
        if (value) memoryToken = value;
        return memoryToken;
      } catch {
        return null;
      }
    }
    return null;
  },

  set(token: string): void {
    memoryToken = token;
    if (isSessionStorageEnabled()) {
      try {
        sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
      } catch {
        /* storage full / disabled — keep memory copy */
      }
    }
  },

  clear(): void {
    memoryToken = null;
    if (isSessionStorageEnabled()) {
      try {
        sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
      } catch {
        /* ignore */
      }
    }
  },
};
