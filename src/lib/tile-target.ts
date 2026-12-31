import type { HubTile } from '@gokulsaraswat/config';
import { isDeadUrlHost, isLoopbackHost, isPrivateHost } from './host-guard.ts';

export interface BuildTarget {
  native: boolean;
  siteOrigin?: string;
}

export interface TileLink {
  href: string;
  openInBrowser: boolean;
}

const isHttpsOrLocal = (url: URL) =>
  (url.protocol === 'https:' || (url.protocol === 'http:' && isLoopbackHost(url.hostname))) &&
  // Platform-schema parity: external/remote tiles are public apps, never
  // LAN services a published config could point visitors at. Loopback
  // dev tiles stay allowed.
  (!isPrivateHost(url.hostname) || isLoopbackHost(url.hostname)) && !isDeadUrlHost(url);

/**
 * Where a tile goes. Native app: bundled tiles stay in the app; remote and external ones open in the in-app browser (remote needs siteOrigin, else null).
 * Capacitor's Android server answers extension-less paths with the root index.html, so bundled links must name the file.
 * Defence in depth beyond the config schema: external/remote links are only
 * ever https (or localhost http), credential-free, and remote tiles must
 * resolve onto the configured site origin itself.
 */
/** Same-origin path only, mirroring the config schema: defence in depth if a
 *  tile ever reaches here unvalidated (javascript:, //evil, /\\evil, controls). */
const isLocalPath = (value: string): boolean =>
  value.length <= 2048 &&
  (value === '/' || (value.startsWith('/') && !value.startsWith('//') && !'/?#'.includes(value[1] ?? ''))) &&
  !/[\s\\\u0000-\u001f\u007f]/.test(value) &&
  // Encoded slash/backslash/controls/overlong-UTF8 inside a segment:
  // servers that decode %2f (or %c0%af) turn /a%2f..%2fadmin into a
  // traversal the segment check missed; double/triple-encoded %252f/%25252f is the
  // same escape one layer deeper (platform-schema parity).
  !/%(2f|5c|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(value.split(/[?#]/)[0]) &&
  !/%(?:25)+(2f|5c|2e|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(value.split(/[?#]/)[0]) &&
  // '..;' path params are stripped to '..' by some servers.
  !value.split(/[?#]/)[0].split('/').some((seg) => /^(\.|%2e){1,2}((;|%3b).*)?$/i.test(seg));

export function resolveTileLink(tile: Pick<HubTile, 'href' | 'mode'>, target: BuildTarget): TileLink | null {
  if (tile.mode === 'external') {
    try {
      const url = new URL(tile.href);
      if (!isHttpsOrLocal(url) || url.username || url.password) return null;
      return { href: url.href, openInBrowser: true };
    } catch {
      return null;
    }
  }
  if (!isLocalPath(tile.href)) return null;
  if (!target.native) return { href: tile.href, openInBrowser: false };
  if (tile.mode === 'bundled') {
    const cut = tile.href.search(/[?#]/);
    const path = cut === -1 ? tile.href : tile.href.slice(0, cut);
    const suffix = cut === -1 ? '' : tile.href.slice(cut);
    const file = /\.html$/.test(path) ? path : `${path.replace(/\/$/, '')}/index.html`;
    return { href: `${file}${suffix}`, openInBrowser: false };
  }
  if (!target.siteOrigin) return null;
  try {
    const origin = new URL(target.siteOrigin);
    // An origin, not a URL: a path/query here would be silently dropped by
    // resolution, sending remote tiles somewhere other than configured.
    if (!isHttpsOrLocal(origin) || origin.username || origin.password || origin.search || origin.hash || (origin.pathname !== '/' && origin.pathname !== '')) return null;
    const resolved = new URL(tile.href, origin);
    if (resolved.origin !== origin.origin) return null;
    return { href: resolved.href, openInBrowser: true };
  } catch {
    return null; // misconfigured PUBLIC_SITE_ORIGIN hides remote tiles, never crashes the grid
  }
}
