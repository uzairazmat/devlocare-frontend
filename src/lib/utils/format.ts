import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';

export function formatDate(iso: string, fmt = 'PPpp'): string {
  try {
    return format(parseISO(iso), fmt);
  } catch {
    return iso;
  }
}

export function fromNow(iso: string): string {
  try {
    return formatDistanceToNowStrict(parseISO(iso), { addSuffix: true });
  } catch {
    return iso;
  }
}

export function formatPercent(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(fractionDigits)}%`;
}

export function formatConfidence(value: number): string {
  return formatPercent(Math.max(0, Math.min(1, value)), 0);
}

/** Tiny content hash used to dedupe identical predict requests. */
export function stableHash(input: unknown): string {
  const json = JSON.stringify(input, Object.keys(input ?? {}).sort());
  let hash = 5381;
  for (let i = 0; i < json.length; i++) {
    hash = (hash * 33) ^ json.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}
