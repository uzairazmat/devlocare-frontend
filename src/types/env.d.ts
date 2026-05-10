/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_BRAND_LOGO_URL?: string;
  readonly VITE_DEFAULT_LANGUAGE: 'English' | 'Urdu';
  readonly VITE_ENABLE_VOICE: string;
  readonly VITE_ENABLE_DEVTOOLS: string;
  readonly VITE_TOKEN_STORAGE: 'session' | 'memory';
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_BUILD_VERSION?: string;
  readonly VITE_CONFIDENCE_THRESHOLD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __APP_VERSION__: string;
