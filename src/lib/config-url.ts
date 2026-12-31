import { isDeadUrlHost, isLoopbackHost, isPrivateHost } from './host-guard.ts';

export interface ConfigUrls {
  /** Live published config, or the bundled when no valid live URL is configured. */
  primary: string;
  /** Bundled mock, used only when the live config cannot be loaded and nothing is cached. */
  fallback?: string;
}

/**
 * PUBLIC_HUB_CONFIG_URL is build-time and hand-set on Vercel, so tolerate blanks and
 * reject anything that is not an https URL (http allowed for localhost dev only):
 * a typo must degrade to the bundled tiles, never to an empty hub.
 */
export function resolveConfigUrls(configured: string | undefined, baseUrl: string): ConfigUrls {
  const mock = `${baseUrl.replace(/\/$/, '')}/config.mock.json`;
  const trimmed = configured?.trim();
  if (!trimmed) return { primary: mock };
  try {
    const url = new URL(trimmed);
    const localHttp = url.protocol === 'http:' && isLoopbackHost(url.hostname);
    // A fragment is never sent to the server: it is a paste error, and
    // keeping it would make source/cache comparisons lie about the URL.
    if ((url.protocol === 'https:' || localHttp) && !url.username && !url.password && !url.hash &&
        // Auto-fetched on every hub load: a private/intranet config host
        // would make every visitor's browser probe LAN services.
        (!isPrivateHost(url.hostname) || isLoopbackHost(url.hostname)) && !isDeadUrlHost(url)) return { primary: url.href, fallback: mock };
  } catch {
    // fall through to mock
  }
  return { primary: mock };
}
