import type { AppAccessStatus } from '@gokulsaraswat/auth';
import { isDeadUrlHost, isLoopbackHost, isPrivateHost } from './host-guard.ts';

export interface AuthConfig {
  url: string;
  anonKey: string;
}

/** Supabase settings from PUBLIC_ env, or null when sign-in is not configured (the menu then stays hidden). */
export function readAuthConfig(env: Record<string, string | boolean | undefined>): AuthConfig | null {
  const url = typeof env.PUBLIC_SUPABASE_URL === 'string' ? env.PUBLIC_SUPABASE_URL.trim().replace(/\/+$/, '') : '';
  const anonKey = typeof env.PUBLIC_SUPABASE_ANON_KEY === 'string' ? env.PUBLIC_SUPABASE_ANON_KEY.trim() : '';
  if (!anonKey) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
    const localHttp = parsed.protocol === 'http:' && isLoopbackHost(parsed.hostname);
    if (parsed.protocol !== 'https:' && !localHttp) return null;
    if (!parsed.hostname) return null;
    // A private/intranet auth origin would send the anon key (and OAuth
    // returns) to a LAN service from every visitor's browser; loopback
    // dev (local Supabase) is the only exception.
    if (isPrivateHost(parsed.hostname) && !isLoopbackHost(parsed.hostname)) return null;
    if (isDeadUrlHost(parsed)) return null; // port 0 / bad DNS labels: sign-in could never connect
    // Project URL is an origin only; credentials/path/query = paste error.
    if (parsed.username || parsed.password || parsed.search || parsed.hash || (parsed.pathname !== '/' && parsed.pathname !== '')) return null;
    if (/\s/.test(anonKey) || anonKey.length > 4096) return null;
    // A secret/service-role key pasted into the public anon slot must never
    // reach the page (it bypasses RLS): sb_secret_ keys, and legacy JWTs
    // whose role claim says service_role.
    if (anonKey.startsWith('sb_secret_')) return null;
    const payload = anonKey.split('.')[1];
    if (payload) {
      try {
        const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { role?: unknown };
        if (claims.role === 'service_role') return null;
      } catch { /* not a JWT: Supabase will reject it downstream */ }
    }
  } catch {
    return null;
  }
  return { url: parsed.origin, anonKey };
}

/** OAuth return address: the current page without query or hash. */
export function redirectTarget(location: Pick<Location, 'origin' | 'pathname'>): string {
  return `${location.origin}${location.pathname}`;
}

/** Race a promise against a deadline: hung auth calls must not wedge buttons forever. */
export function bounded<T>(work: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([work, new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error(message)), ms))]);
}

const AUTH_ERROR_TEXT: Record<string, string> = {
  access_denied: 'Sign-in was cancelled.',
  identity_already_exists: 'That account is already linked to another user.',
  manual_linking_disabled: 'Account linking is switched off in Supabase.',
  provider_disabled: 'That sign-in provider is not enabled yet.',
};

/**
 * URL with OAuth leftovers removed, plus a safe error to show, if any.
 * error_description is attacker-controlled text on a crafted link, so it is
 * never shown verbatim — only known error codes map to fixed wording.
 * Token-bearing hash params (implicit-flow leftovers) are stripped too, so
 * they do not linger in history; plain anchors survive.
 */
export function stripAuthParams(href: string): { href: string; error: string | null; changed: boolean } {
  const url = new URL(href);
  const keys = ['code', 'state', 'error', 'error_code', 'error_description',
    // Implicit-flow tokens can also land in the query, not only the hash.
    'access_token', 'refresh_token', 'provider_token', 'provider_refresh_token', 'id_token',
    // Implicit-flow companions: expiry/type leftovers name the token grant.
    'expires_in', 'expires_at', 'token_type'];
  let changed = keys.some((key) => url.searchParams.has(key));
  const hashParams = new URLSearchParams(url.hash.slice(1));
  const code = url.searchParams.get('error_code') || url.searchParams.get('error') || hashParams.get('error_code') || hashParams.get('error');
  // hasOwn: ?error=constructor must not resolve to Object's constructor
  // (a function rendered as the notice crashed the account island).
  const error = code ? (Object.hasOwn(AUTH_ERROR_TEXT, code) ? AUTH_ERROR_TEXT[code] : 'Sign-in did not finish. Try again.') : null;
  keys.forEach((key) => url.searchParams.delete(key));
  {
    // Also bare keys (#access_token with no '='): parse unconditionally, but
    // only rewrite when a sensitive key is present so plain anchors survive.
    const sensitive = ['access_token', 'refresh_token', 'provider_token', 'provider_refresh_token', 'id_token', 'expires_in', 'expires_at', 'token_type', 'code', 'state', 'error', 'error_code', 'error_description'];
    if (sensitive.some((key) => hashParams.has(key))) {
      sensitive.forEach((key) => hashParams.delete(key));
      changed = true;
      const rest = hashParams.toString();
      url.hash = rest ? `#${rest}` : '';
    }
  }
  return { href: `${url.pathname}${url.search}${url.hash}`, error, changed };
}

/** Cap display text without splitting a surrogate pair at the cut. */
export const capText = (value: string, max: number): string => {
  const capped = value.slice(0, max);
  return /[\uD800-\uDBFF]$/.test(capped) ? capped.slice(0, -1) : capped;
};

/** Provider avatar URLs: https, credential-free, bounded and public-host only, else no avatar. */
export function safeAvatarUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    // Provider metadata is attacker-influencable: an avatar on a
    // loopback/private/intranet host makes the visitor's browser probe
    // internal services (shared guard: CGNAT/benchmark/TEST-NET/NAT64 too).
    const priv = isPrivateHost(url.hostname);
    return priv || isDeadUrlHost(url) ? null : url.href;
  } catch {
    return null;
  }
}

const LABELS: Record<AppAccessStatus | 'unknown', string> = {
  admin: 'Hub crew lead',
  member: 'Hub member',
  pending: 'Access pending approval',
  denied: 'Access not approved',
  none: 'No hub access yet',
  unknown: 'Access status unavailable',
};

export function accessLabel(status: AppAccessStatus | 'unknown'): string {
  return Object.hasOwn(LABELS, status) ? LABELS[status] : LABELS.unknown;
}

/** Readable message for Supabase auth errors shown in the account menu. */
export function explainAuthError(error: unknown): string {
  const message = (error as { message?: unknown } | null)?.message;
  const raw = typeof message === 'string' && message ? message : typeof error === 'string' && error ? error : 'Unknown error';
  // Control/bidi characters in a server message can visually spoof the
  // notice; collapse them before the fixed-wording checks and display.
  const clean = raw.replace(/[\u0000-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim() || 'Unknown error';
  const text = clean.length > 300 ? `${capText(clean, 300)}…` : clean;
  if (/manual linking/i.test(text)) return 'Account linking is switched off in Supabase (Authentication → “Allow manual linking”).';
  if (/identity_already_exists|already linked/i.test(text)) return 'That account is already linked to another user.';
  if (/last_identity|only sign-in method/i.test(text)) return 'Link another account before removing this one.';
  return text;
}
