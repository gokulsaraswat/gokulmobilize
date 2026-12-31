import { get, set } from 'idb-keyval';
import { parseHubConfig, type HubConfig } from '@gokulsaraswat/config';

export interface KeyValueStorage {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}

export interface ConfigStore {
  subscribe(listener: (config: HubConfig) => void): () => void;
  load(): Promise<void>;
  refresh(): Promise<void>;
}

const CACHE_KEY = 'hub-config';
const idbStorage: KeyValueStorage = { get, set };

/** Stale-while-revalidate store for config.json: emits the cached copy first, then the fresh one. Invalid or unreachable config never replaces a valid cached copy. */
export function createConfigStore(
  url: string,
  storage: KeyValueStorage = idbStorage,
  fetcher: typeof fetch = fetch,
  fallbackUrl?: string,
): ConfigStore {
  let current: HubConfig | undefined;
  const listeners = new Set<(config: HubConfig) => void>();

  const emit = (config: HubConfig) => {
    current = config;
    listeners.forEach((listener) => listener(config));
  };

  const fetchConfig = async (from: string): Promise<HubConfig | null> => {
    try {
      const res = await fetcher(from, { cache: 'no-cache' });
      if (!res.ok) return null;
      return parseHubConfig(await res.json());
    } catch (error) {
      console.warn('hub config fetch failed', from, error);
      return null;
    }
  };

  const refresh = async () => {
    const fresh = await fetchConfig(url);
    if (!fresh) return;
    if (JSON.stringify(fresh) !== JSON.stringify(current)) emit(fresh);
    await storage.set(CACHE_KEY, fresh);
  };

  const load = async () => {
    try {
      const cached = await storage.get(CACHE_KEY);
      if (cached !== undefined) emit(parseHubConfig(cached));
    } catch (error) {
      console.warn('hub config cache unreadable', error);
    }
    await refresh();
    // Live config unreachable/invalid and nothing cached: show the bundled mock
    // instead of an empty hub. Not cached, so the next load retries the live URL.
    if (!current && fallbackUrl && fallbackUrl !== url) {
      const fallback = await fetchConfig(fallbackUrl);
      if (fallback && !current) emit(fallback);
    }
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (current) listener(current);
      return () => listeners.delete(listener);
    },
    load,
    refresh,
  };
}
