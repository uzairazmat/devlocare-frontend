/**
 * Runtime-validated environment.
 *
 * Imports of `import.meta.env.VITE_*` are confined to THIS file. Everywhere
 * else uses the typed, parsed `env` export. If a required value is missing
 * or malformed, the app refuses to start with a clear error — production
 * builds shouldn't ship with broken config.
 */
import { z } from 'zod';

const booleanish = z
  .union([z.boolean(), z.string()])
  .transform((v) => (typeof v === 'boolean' ? v : v.toLowerCase() === 'true'));

const positiveInt = (fallback: number) =>
  z
    .union([z.number(), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === '') return fallback;
      const n = typeof v === 'number' ? v : Number(v);
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
    });

/**
 * Parses a [0, 1] decimal env value (e.g. confidence threshold). Falls back
 * to `fallback` if the value is missing/empty, and rejects values outside
 * the valid range so misconfiguration is caught at boot.
 */
const unitInterval = (fallback: number) =>
  z
    .union([z.number(), z.string()])
    .optional()
    .transform((v, ctx) => {
      if (v === undefined || v === '') return fallback;
      const n = typeof v === 'number' ? v : Number(v);
      if (!Number.isFinite(n) || n < 0 || n > 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'must be a number between 0 and 1 (inclusive)',
        });
        return z.NEVER;
      }
      return n;
    });

const EnvSchema = z.object({
  API_BASE_URL: z.string().url({ message: 'VITE_API_BASE_URL must be a valid URL' }),
  APP_NAME: z.string().min(1).default('DevloCare'),
  /**
   * Path or URL of the brand logo. Anything <img src=…> can load works:
   *   /logo.svg               → loaded from /public/logo.svg
   *   /assets/clinic.png      → from /public/assets/clinic.png
   *   https://cdn…/logo.png   → remote URL
   * Default falls back to the favicon so the UI never breaks.
   */
  BRAND_LOGO_URL: z.string().min(1).default('/favicon.svg'),
  DEFAULT_LANGUAGE: z.enum(['English', 'Urdu']).default('English'),
  ENABLE_VOICE: booleanish.default(false),
  ENABLE_DEVTOOLS: booleanish.default(false),
  TOKEN_STORAGE: z.enum(['session', 'memory']).default('session'),
  SENTRY_DSN: z.string().optional(),
  BUILD_VERSION: z.string().default('dev'),
  IS_DEV: z.boolean(),
  IS_PROD: z.boolean(),

  // Tunable limits — see .env.example
  HISTORY_PAGE_SIZE: positiveInt(10),
  ADMIN_PAGE_SIZE: positiveInt(10),
  KB_PAGE_SIZE: positiveInt(15),
  SYMPTOM_MIN_CHARS: positiveInt(5),
  SYMPTOM_MAX_CHARS: positiveInt(500),
  FEEDBACK_TEXT_MAX: positiveInt(1000),
  QUESTION_PREVIEW_CHARS: positiveInt(180),
  HISTORY_RAW_PREVIEW_CHARS: positiveInt(240),
  /**
   * Top-condition confidence at/above which the prediction is treated as
   * "successful". Below this, the UI keeps the composer open and asks for
   * more context. Range [0, 1]. Default 0.35.
   */
  CONFIDENCE_THRESHOLD: unitInterval(0.35),
});

export type Env = z.infer<typeof EnvSchema>;

function readEnv(): Env {
  const raw = {
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
    APP_NAME: import.meta.env.VITE_APP_NAME,
    BRAND_LOGO_URL: import.meta.env.VITE_BRAND_LOGO_URL,
    DEFAULT_LANGUAGE: import.meta.env.VITE_DEFAULT_LANGUAGE,
    ENABLE_VOICE: import.meta.env.VITE_ENABLE_VOICE,
    ENABLE_DEVTOOLS: import.meta.env.VITE_ENABLE_DEVTOOLS,
    TOKEN_STORAGE: import.meta.env.VITE_TOKEN_STORAGE,
    SENTRY_DSN: import.meta.env.VITE_SENTRY_DSN,
    BUILD_VERSION: import.meta.env.VITE_BUILD_VERSION,
    IS_DEV: import.meta.env.DEV,
    IS_PROD: import.meta.env.PROD,
    HISTORY_PAGE_SIZE: import.meta.env.VITE_HISTORY_PAGE_SIZE,
    ADMIN_PAGE_SIZE: import.meta.env.VITE_ADMIN_PAGE_SIZE,
    KB_PAGE_SIZE: import.meta.env.VITE_KB_PAGE_SIZE,
    SYMPTOM_MIN_CHARS: import.meta.env.VITE_SYMPTOM_MIN_CHARS,
    SYMPTOM_MAX_CHARS: import.meta.env.VITE_SYMPTOM_MAX_CHARS,
    FEEDBACK_TEXT_MAX: import.meta.env.VITE_FEEDBACK_TEXT_MAX,
    QUESTION_PREVIEW_CHARS: import.meta.env.VITE_QUESTION_PREVIEW_CHARS,
    HISTORY_RAW_PREVIEW_CHARS: import.meta.env.VITE_HISTORY_RAW_PREVIEW_CHARS,
    CONFIDENCE_THRESHOLD: import.meta.env.VITE_CONFIDENCE_THRESHOLD,
  };

  const parsed = EnvSchema.safeParse(raw);
  if (!parsed.success) {
    // Aggregate Zod issues into a readable message and bail.
    const issues = parsed.error.issues
      .map((i) => `  • ${i.path.join('.') || '(root)'} — ${i.message}`)
      .join('\n');
    const message =
      `[DevloCare] Invalid environment configuration:\n${issues}\n\n` +
      `Make sure your .env file matches .env.example.`;
    // eslint-disable-next-line no-console
    console.error(message);
    throw new Error(message);
  }

  return parsed.data;
}

export const env: Env = readEnv();
