export interface ConfigUrls {
  /** Live published config, or the bundled mock when no valid live URL is configured. */
  primary: string;
  /** Bundled mock, used only when the live config cannot be loaded and nothing is cached. */
  fallback?: string;
}

/**
 * PUBLIC_HUB_CONFIG_URL is build-time and hand-set on Vercel, so tolerate blanks and
 * reject anything that is not an https URL (http allowed for localhost dev only):
 * a typo must degrade to the mock tiles, never to an empty hub.
 */
export function resolveConfigUrls(configured: string | undefined, baseUrl: string): ConfigUrls {
  const mock = `${baseUrl.replace(/\/$/, '')}/config.mock.json`;
  const trimmed = configured?.trim();
  if (!trimmed) return { primary: mock };
  try {
    const url = new URL(trimmed);
    const localHttp = url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
    if (url.protocol === 'https:' || localHttp) return { primary: url.href, fallback: mock };
  } catch {
    // fall through to mock
  }
  return { primary: mock };
}
