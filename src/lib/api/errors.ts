/**
 * Normalised API error type.
 *
 * Every error thrown by the axios interceptor is an `ApiError`. UI code can
 * branch on `error.code` for known cases and fall back to `error.message`
 * for unknown ones. Validation errors from FastAPI's RequestValidationError
 * are flattened into `details` so React Hook Form can attach them inline.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(opts: { status: number; code: string; message: string; details?: unknown }) {
    super(opts.message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.code = opts.code;
    this.details = opts.details;
  }

  isUnauthorized(): boolean {
    return this.status === 401;
  }
  isForbidden(): boolean {
    return this.status === 403;
  }
  isNotFound(): boolean {
    return this.status === 404;
  }
  isValidation(): boolean {
    return this.status === 422 || this.code === 'validation_error';
  }
  isServer(): boolean {
    return this.status >= 500;
  }
  isNetwork(): boolean {
    return this.status === 0;
  }
  isRateLimited(): boolean {
    return this.status === 429 || this.code === 'rate_limited';
  }

  /**
   * Map a server error into per-field `react-hook-form` setError() calls.
   *
   * Returns an array of {field, message} so the caller can fan them out:
   *   const fieldErrors = err.toFieldErrors(KNOWN_AUTH_FIELDS);
   *   fieldErrors.forEach((fe) => setError(fe.field, { message: fe.message }));
   *
   * Two flavours:
   *   1. Known business codes (e.g. "username_taken")  →  mapped via the
   *      `codeToField` lookup the caller supplies.
   *   2. FastAPI `RequestValidationError` (status 422 with `details: [...]`)
   *      →  each item's `loc` last segment is used as the field name.
   *
   * If we cannot pin the error to any field listed in `knownFields` we
   * return an empty array so the caller falls back to a toast.
   */
  toFieldErrors(
    knownFields: readonly string[],
    codeToField?: Record<string, string>,
  ): Array<{ field: string; message: string }> {
    const out: Array<{ field: string; message: string }> = [];

    // Validation array from FastAPI.
    if (Array.isArray(this.details)) {
      for (const raw of this.details) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as { loc?: unknown; msg?: unknown };
        const loc = Array.isArray(item.loc) ? item.loc : [];
        const last = String(loc[loc.length - 1] ?? '');
        const msg = typeof item.msg === 'string' ? item.msg : 'Invalid value';
        if (last && knownFields.includes(last)) {
          out.push({ field: last, message: msg });
        }
      }
    }

    // Business code mapping (e.g. "username_taken" → "username").
    if (codeToField && this.code in codeToField) {
      const field = codeToField[this.code];
      if (field && knownFields.includes(field)) {
        out.push({ field, message: this.message });
      }
    }

    return out;
  }
}

/**
 * Convert an unknown error into an ApiError with sensible defaults.
 * Anything we throw to upstream callers is one of these.
 */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;

  // Axios error shape (best-effort, no `any`).
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const e = err as {
      response?: { status?: number; data?: unknown };
      message?: string;
    };
    const status = e.response?.status ?? 0;
    const data = e.response?.data;
    let code = 'unknown_error';
    let message = e.message ?? 'Something went wrong';
    let details: unknown;

    if (typeof data === 'object' && data !== null) {
      const d = data as Record<string, unknown>;
      if (typeof d.code === 'string') code = d.code;
      if (typeof d.message === 'string') message = d.message;
      else if (typeof d.detail === 'string') message = d.detail;
      else if (Array.isArray(d.detail)) {
        code = 'validation_error';
        details = d.detail;
        message = 'One or more fields are invalid';
      }
    }

    return new ApiError({ status, code, message, details });
  }

  if (err instanceof Error) {
    return new ApiError({
      status: 0,
      code: 'network_error',
      message: err.message || 'Network error',
    });
  }

  return new ApiError({ status: 0, code: 'unknown_error', message: 'Unknown error' });
}
