/**
 * Private/intranet host check shared by every URL the hub auto-fetches or
 * navigates to from untrusted-ish config/metadata (tiles, config file,
 * auth origin, avatar). Mirrors the platform config schema's guard, plus
 * the single-label/.home/.corp/.intranet forms the avatar check already
 * rejected: a public hub must never make a visitor's browser probe LAN
 * services. Loopback dev origins are handled by callers explicitly.
 */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/\.+$/, '').toLowerCase();
  if (!host) return true;
  const v6 = host.startsWith('[') ? host.slice(1, -1) : '';
  if (v6) {
    return v6 === '::1' || v6 === '::' || /^f[cd]/.test(v6) || /^fe[89a-f]/.test(v6) ||
      v6.startsWith('ff') || v6.startsWith('::ffff:') || v6.startsWith('2001:db8:') ||
      v6 === '2001:db8::' || v6.startsWith('64:ff9b:') || v6.startsWith('100::');
  }
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') ||
      host.endsWith('.internal') || host.endsWith('.home.arpa') || host.endsWith('.lan') ||
      host.endsWith('.home') || host.endsWith('.corp') || host.endsWith('.intranet') ||
      // Reserved TLDs never resolve in a public browser (platform parity).
      host.endsWith('.invalid') || host.endsWith('.test') || host.endsWith('.example') ||
      host.endsWith('.onion') || host.endsWith('.alt') ||
      // A single-label host (https://nas/…) only resolves via LAN DNS.
      !host.includes('.')) return true;
  const ip = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host);
  if (!ip) return false;
  const [a, b, c] = [Number(ip[1]), Number(ip[2]), Number(ip[3])];
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || b === 0)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    // TEST-NET documentation ranges are non-routable, never public.
    (a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113);
}

/**
 * Dead URL host shapes that parse but can never connect/resolve: port 0,
 * >63-char labels, empty/underscore/hyphen-edge DNS labels (platform
 * config-schema parity). IPv6 literals and loopback names are exempt
 * from the label shape (their own checks live in isPrivateHost).
 */
export function isDeadUrlHost(url: URL): boolean {
  if (url.port === '0') return true;
  const host = url.hostname.replace(/\.+$/, '').toLowerCase();
  if (!host || host.startsWith('[')) return !host;
  if (host.length > 253) return true; // labels can each pass while the FQDN cannot resolve
  return host.split('.').some((label) =>
    label.length > 63 || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(label));
}

/** Loopback dev origin (local Supabase/config/tile), the one private exception. */
export const isLoopbackHost = (hostname: string): boolean =>
  hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
