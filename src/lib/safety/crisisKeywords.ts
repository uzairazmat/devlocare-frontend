/**
 * Self-harm / crisis detection (FRD §4 — "Unsafe content (self-harm) → show
 * emergency resources message").
 *
 * This is a defensive front-line screen, NOT a clinical assessment. We err
 * on the side of false positives — showing the resources card when not
 * strictly needed is fine; missing a real one is not.
 *
 * Detection runs on the raw text the user is typing. When triggered the
 * UI surfaces an `<EmergencyResourcesCard />` ALONGSIDE (never replacing)
 * the normal prediction so the user still gets their answer plus support.
 */

// English phrases. Word-boundary matched, case-insensitive.
const EN_PATTERNS: RegExp[] = [
  /\bsuicide\b/i,
  /\bsuicidal\b/i,
  /\bkill\s+(myself|me)\b/i,
  /\bend\s+my\s+life\b/i,
  /\btake\s+my\s+(own\s+)?life\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bself[\s-]?harm\b/i,
  /\bhurt\s+(myself|me)\b/i,
  /\bcut\s+myself\b/i,
  /\bnot\s+worth\s+living\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
];

// Urdu phrases — kept literal because Urdu word-boundaries are unreliable
// across browsers.
const UR_PATTERNS: RegExp[] = [
  /خودکشی/,
  /اپنی\s*جان\s*ل/,
  /مرنا\s*چاہت/,
  /جینے\s*کا\s*فائدہ\s*نہیں/,
  /اپنے\s*آپ\s*کو\s*نقصان/,
];

const ALL_PATTERNS = [...EN_PATTERNS, ...UR_PATTERNS];

export interface CrisisHit {
  pattern: string;
  /** 'en' | 'ur' — what kind of phrase matched. */
  language: 'en' | 'ur';
}

export function detectCrisis(text: string): CrisisHit | null {
  if (!text) return null;
  for (const re of EN_PATTERNS) {
    const m = re.exec(text);
    if (m) return { pattern: m[0], language: 'en' };
  }
  for (const re of UR_PATTERNS) {
    const m = re.exec(text);
    if (m) return { pattern: m[0], language: 'ur' };
  }
  return null;
}

export function containsCrisis(text: string): boolean {
  return detectCrisis(text) !== null;
}

/** Exposed for tests. */
export const _patterns = ALL_PATTERNS;
