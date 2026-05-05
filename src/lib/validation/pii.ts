/**
 * Client-side PII guard.
 *
 * Mirrors the regex set used by the backend (`app/models/request.py`). Every
 * pattern that the server would reject is duplicated here so users get an
 * immediate inline error rather than a 422 round-trip.
 *
 * If the backend rules change, update them here in the same commit.
 */
const PII_PATTERNS: Array<{ pattern: RegExp; kind: string }> = [
  { pattern: /[\w.+-]+@[\w-]+\.[\w.-]+/, kind: 'email' },
  { pattern: /\b\d{5}-\d{7}-\d\b/, kind: 'cnic' },
  { pattern: /(?:\d[\s-]?){13,19}/, kind: 'card_or_long_number' },
  { pattern: /\+?\d[\d\s\-()]{6,}\d/, kind: 'phone' },
];

export interface PiiHit {
  kind: string;
  match: string;
}

export function detectPii(text: string): PiiHit | null {
  for (const { pattern, kind } of PII_PATTERNS) {
    const m = text.match(pattern);
    if (m) return { kind, match: m[0] };
  }
  return null;
}

export function containsPii(text: string): boolean {
  return detectPii(text) !== null;
}
