/**
 * Decode-only JWT helpers. Never sign tokens client-side.
 *
 * Used to short-circuit role checks and detect imminent expiry. The server
 * is always the ground truth — we only inspect claims for UX.
 */

interface JwtClaims {
  sub?: string;
  exp?: number; // unix seconds
  iat?: number;
  is_admin?: boolean;
  is_super_admin?: boolean;
  [key: string]: unknown;
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(
    input.length + ((4 - (input.length % 4)) % 4),
    '=',
  );
  if (typeof atob !== 'undefined') return atob(padded);
  return Buffer.from(padded, 'base64').toString('binary');
}

export function decodeJwt(token: string): JwtClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    if (!payload) return null;
    const json = base64UrlDecode(payload);
    return JSON.parse(decodeURIComponent(escape(json))) as JwtClaims;
  } catch {
    return null;
  }
}

export function isExpired(token: string, skewSeconds = 30): boolean {
  const claims = decodeJwt(token);
  if (!claims?.exp) return false;
  return claims.exp <= Math.floor(Date.now() / 1000) + skewSeconds;
}
