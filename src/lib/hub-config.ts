import { parseHubConfig, type HubConfig } from '@gokulsaraswat/config';
import { isDeadUrlHost, isLoopbackHost, isPrivateHost } from './host-guard.ts';

export interface KeyValueStorage {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}

/** Where the shown tiles came from: live published file, last cached copy, or the bundled list (live not connected/reachable). */
export type ConfigSource = 'live' | 'cache' | 'bundled';

export interface ConfigStore {
  subscribe(listener: (config: HubConfig, source: ConfigSource) => void): () => void;
  load(): Promise<void>;
  refresh(): Promise<void>;
}

const CACHE_KEY = 'hub-config';
const idbStorage: KeyValueStorage = {
  get: async (key) => (await import('idb-keyval')).get(key),
  set: async (key, value) => { await (await import('idb-keyval')).set(key, value); },
};

/** Stale-while-revalidate store for config.json: emits the cached copy first, then the fresh one. Invalid or unreachable config never replaces a valid cached copy. */
export function createConfigStore(
  url: string,
  storage: KeyValueStorage = idbStorage,
  fetcher: typeof fetch = fetch,
  fallbackUrl?: string,
): ConfigStore {
  let current: HubConfig | undefined;
  let currentSource: ConfigSource = 'bundled';
  const listeners = new Set<(config: HubConfig, source: ConfigSource) => void>();
  // Bundled only when the primary IS the mock (no live URL configured, so no
  // fallback) or the fallback itself: a live file that happens to be named
  // config.mock.json on the config host is live, and must be cached.
  const sourceFor = (from: string): ConfigSource =>
    from === fallbackUrl || (!fallbackUrl && from.endsWith('/config.mock.json')) ? 'bundled' : 'live';

  // IndexedDB can hang (blocked upgrade from another app sharing the
  // origin, wedged profile): an unbounded get left the hub on skeletons
  // forever and an unbounded set coalesced every later refresh into a
  // promise that never settled. Cache is best-effort, so bound both.
  const bounded = <T>(work: Promise<T>): Promise<T> =>
    Promise.race([work, new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error('cache timeout')), 3000))]);

  const emit = (config: HubConfig, source: ConfigSource) => {
    current = config;
    currentSource = source;
    // One broken listener must not stop the others or reject load().
    listeners.forEach((listener) => { try { listener(config, source); } catch { /* listener bug */ } });
  };

  const fetchConfig = async (from: string): Promise<HubConfig | null> => {
    try {
      // A hanging config request must not leave the hub on skeletons forever:
      // time out and fall through to cache/bundled like any other failure.
      const res = await fetcher(from, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      // The configured URL is guarded, but fetch follows redirects: a live
      // config host answering 302 -> https://192.168.… (or an http
      // downgrade) would make every visitor's browser probe the LAN and
      // trust whatever answered. Judge the final URL like the first.
      // (capacitor://localhost is the native build serving its own bundle.)
      if (res.url) {
        const final = new URL(res.url);
        const local = isLoopbackHost(final.hostname);
        const schemeOk = final.protocol === 'https:' || (local && (final.protocol === 'http:' || final.protocol === 'capacitor:'));
        if (!schemeOk || final.username || final.password ||
            (isPrivateHost(final.hostname) && !local) || isDeadUrlHost(final)) return null;
      }
      // A tile list is a few KB: refuse an oversized body instead of parsing
      // unbounded JSON into memory on a phone. Content-Length first, then a
      // streaming cap so a lying/absent header cannot force a huge read.
      const declared = Number(res.headers?.get?.('content-length'));
      if (declared > 262144) return null;
      let text: string;
      if (res.body?.getReader) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let total = 0;
        text = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > 262144) { await reader.cancel().catch(() => {}); return null; }
          text += decoder.decode(value, { stream: true });
        }
        text += decoder.decode();
      } else {
        text = await res.text();
        if (text.length > 262144) return null;
      }
      return parseHubConfig(JSON.parse(text));
    } catch {
      return null;
    }
  };

  let refreshing: Promise<void> | null = null;
  const refresh = (): Promise<void> => {
    // Visibility + online + interval can fire together; coalesce so an older
    // response cannot land after (and overwrite) a newer one.
    refreshing ??= doRefresh().finally(() => { refreshing = null; });
    return refreshing;
  };

  const doRefresh = async () => {
    const fresh = await fetchConfig(url);
    if (!fresh) return;
    // Bundled -> live with identical tiles must still emit (clears the bundled
    // notice); cache -> live identical stays silent (no pointless re-render).
    const nextSource = sourceFor(url);
    const changed = JSON.stringify(fresh) !== JSON.stringify(current);
    const prevSource = currentSource;
    if (changed || (nextSource !== currentSource && currentSource === 'bundled')) {
      emit(fresh, nextSource);
    } else {
      currentSource = nextSource;
    }
    // Never cache the bundled list: it would later pose as a live cache and
    // hide the not-connected notice after the live URL is configured.
    // Identical live refreshes (visibility/online/interval) skip the IDB
    // write too: it was rewriting the same config on every tab return.
    if (nextSource === 'live' && (changed || prevSource === 'bundled')) {
      try { await bounded(storage.set(CACHE_KEY, fresh)); } catch { /* cache is best-effort */ }
    }
  };

  let loading: Promise<void> | null = null;
  const load = (): Promise<void> => {
    loading ??= doLoad().finally(() => { loading = null; });
    return loading;
  };
  const doLoad = async () => {
    try {
      const cached = await bounded(storage.get(CACHE_KEY));
      // A refresh that landed while the cache read was in flight is
      // newer than the cache: emitting the cache now would roll the
      // hub back to stale tiles until the next refresh.
      if (cached !== undefined && !current) emit(parseHubConfig(cached), 'cache');
    } catch {
      // Unreadable cache: fall through to the network / bundled config.
    }
    await refresh();
    // Live config unreachable/invalid and nothing cached: show the bundled config
    // instead of an empty hub. Not cached, so the next load retries the live URL.
    if (!current && fallbackUrl && fallbackUrl !== url) {
      const fallback = await fetchConfig(fallbackUrl);
      if (fallback && !current) emit(fallback, 'bundled');
    }
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (current) { try { listener(current, currentSource); } catch { /* listener bug */ } }
      return () => listeners.delete(listener);
    },
    load,
    refresh,
  };
}
