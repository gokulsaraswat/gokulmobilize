import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConfigStore, type KeyValueStorage } from './hub-config.ts';

const cachedConfig = { version: 1, apps: [{ id: 'gspace', name: 'GSpace', href: '/gspace', mode: 'bundled', enabled: true }] };
const freshConfig = { version: 1, apps: [{ id: 'portfolio', name: 'Portfolio', href: '/', mode: 'remote', enabled: true }] };

const memoryStorage = (initial?: unknown): KeyValueStorage & { saved?: unknown } => {
  const store: KeyValueStorage & { saved?: unknown } = {
    saved: initial,
    get: async () => store.saved,
    set: async (_key, value) => {
      store.saved = value;
    },
  };
  return store;
};

const respond = (body: unknown, ok = true) => (async () => ({ ok, text: async () => JSON.stringify(body) })) as unknown as typeof fetch;

test('emits the cached copy first, then the fresh one, and caches it', async () => {
  const storage = memoryStorage(cachedConfig);
  const seen: string[] = [];
  const store = createConfigStore('/config.json', storage, respond(freshConfig));
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['gspace', 'portfolio']);
  assert.deepEqual(storage.saved, freshConfig);
});

test('invalid fresh config keeps the cached copy', async () => {
  const storage = memoryStorage(cachedConfig);
  const seen: string[] = [];
  const store = createConfigStore('/config.json', storage, respond({ version: 2, apps: [] }));
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['gspace']);
  assert.deepEqual(storage.saved, cachedConfig);
});

test('an unchanged fresh config is not emitted again', async () => {
  const seen: string[] = [];
  const store = createConfigStore('/config.json', memoryStorage(cachedConfig), respond(cachedConfig));
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  await store.refresh();
  assert.deepEqual(seen, ['gspace']);
});

test('network failure without cache emits nothing and does not throw', async () => {
  const seen: unknown[] = [];
  const failing = (async () => {
    throw new TypeError('offline');
  }) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(), failing);
  store.subscribe((c) => seen.push(c));
  await store.load();
  assert.equal(seen.length, 0);
});

test('unreachable live config without cache falls back to the mock, uncached', async () => {
  const storage = memoryStorage();
  const seen: string[] = [];
  const fetcher = (async (url: string) =>
    url === '/mock.json' ? { ok: true, text: async () => JSON.stringify(freshConfig) } : { ok: false, text: async () => '{}' }) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', storage, fetcher, '/mock.json');
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['portfolio']);
  assert.equal(storage.saved, undefined);
});

test('cached config is never replaced by the mock fallback', async () => {
  const seen: string[] = [];
  const fetcher = (async (url: string) =>
    url === '/mock.json' ? { ok: true, text: async () => JSON.stringify(freshConfig) } : { ok: false, text: async () => '{}' }) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(cachedConfig), fetcher, '/mock.json');
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['gspace']);
});

test('source is reported: bundled fallback, then live clears it even with same tiles', async () => {
  const sources: string[] = [];
  let live = false;
  const fetcher = (async (url: string) =>
    url === '/mock.json' || live ? { ok: true, text: async () => JSON.stringify(freshConfig) } : { ok: false, text: async () => '{}' }) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(), fetcher, '/mock.json');
  store.subscribe((_c, source) => sources.push(source));
  await store.load();
  live = true;
  await store.refresh();
  assert.deepEqual(sources, ['bundled', 'live']);
});

test('bundled primary config reports bundled, not live', async () => {
  const sources: string[] = [];
  const storage = memoryStorage();
  const store = createConfigStore('/apps/config.mock.json', storage, respond(freshConfig));
  store.subscribe((_c, source) => sources.push(source));
  await store.load();
  assert.deepEqual(sources, ['bundled']);
  assert.equal(storage.saved, undefined);
});

test('concurrent refreshes coalesce into one fetch', async () => {
  let calls = 0;
  const fetcher = (async () => { calls += 1; return { ok: true, text: async () => JSON.stringify(freshConfig) }; }) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(), fetcher);
  await Promise.all([store.refresh(), store.refresh(), store.refresh()]);
  assert.equal(calls, 1);
});

test('oversized config body is refused, cached copy kept', async () => {
  const seen: string[] = [];
  const huge = (async () => ({ ok: true, text: async () => ' '.repeat(300000) })) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(cachedConfig), huge);
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['gspace']);
});

test('live config named config.mock.json on the config host is live and cached', async () => {
  const storage = memoryStorage();
  const seen: string[] = [];
  const store = createConfigStore('https://cfg.example.com/config.mock.json', storage, respond(freshConfig), '/apps/config.mock.json');
  store.subscribe((_c, source) => seen.push(source));
  await store.load();
  assert.deepEqual(seen, ['live']);
  assert.deepEqual(storage.saved, freshConfig);
});

test('declared oversized body is refused before reading it', async () => {
  let read = false;
  const fetcher = (async () => ({
    ok: true,
    headers: { get: () => '999999999' },
    text: async () => { read = true; return '{}'; },
  })) as unknown as typeof fetch;
  const store = createConfigStore('/config.json', memoryStorage(cachedConfig), fetcher);
  const seen: string[] = [];
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['gspace']);
  assert.equal(read, false);
});

test('a throwing listener does not break other listeners or load', async () => {
  const seen: string[] = [];
  const store = createConfigStore('/config.json', memoryStorage(), respond(freshConfig));
  store.subscribe(() => { throw new Error('listener bug'); });
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['portfolio']);
});

test('a hanging cache read cannot wedge load on skeletons forever', async () => {
  const hanging: KeyValueStorage = { get: () => new Promise(() => {}), set: async () => {} };
  const seen: string[] = [];
  const store = createConfigStore('/config.json', hanging, respond(freshConfig));
  store.subscribe((c) => seen.push(c.apps[0].id));
  await store.load();
  assert.deepEqual(seen, ['portfolio']);
});

test('a refresh landing during the cache read is not rolled back by the cache', async () => {
  const slowCache: KeyValueStorage = {
    get: () => new Promise((resolve) => setTimeout(() => resolve(cachedConfig), 20)),
    set: async () => {},
  };
  const seen: string[] = [];
  const store = createConfigStore('/config.json', slowCache, respond(freshConfig));
  store.subscribe((c) => seen.push(c.apps[0].id));
  const loading = store.load();
  await store.refresh();
  await loading;
  assert.deepEqual(seen, ['portfolio']);
});

test('redirect to a private/http final URL is refused, cached copy kept', async () => {
  for (const finalUrl of ['https://192.168.1.1/config.json', 'http://cfg.example.com/config.json', 'https://user:pass@cfg.example.com/config.json']) {
    const fetcher = (async () => ({ ok: true, url: finalUrl, text: async () => JSON.stringify(freshConfig) })) as unknown as typeof fetch;
    const store = createConfigStore('https://cfg.example.com/config.json', memoryStorage(cachedConfig), fetcher);
    const seen: string[] = [];
    store.subscribe((c) => seen.push(c.apps[0].id));
    await store.load();
    assert.deepEqual(seen, ['gspace'], finalUrl);
  }
  // Same-host https redirect and the native capacitor bundle still load.
  for (const finalUrl of ['https://cdn.example.com/config.json', 'capacitor://localhost/config.mock.json']) {
    const fetcher = (async () => ({ ok: true, url: finalUrl, text: async () => JSON.stringify(freshConfig) })) as unknown as typeof fetch;
    const store = createConfigStore('https://cfg.example.com/config.json', memoryStorage(), fetcher);
    const seen: string[] = [];
    store.subscribe((c) => seen.push(c.apps[0].id));
    await store.load();
    assert.deepEqual(seen, ['portfolio'], finalUrl);
  }
});

test('identical live refresh does not rewrite the cache', async () => {
  let writes = 0;
  const storage: KeyValueStorage = { get: async () => cachedConfig, set: async () => { writes += 1; } };
  const store = createConfigStore('https://cfg.example.com/config.json', storage, respond(cachedConfig));
  store.subscribe(() => {});
  await store.load();
  await store.refresh();
  assert.equal(writes, 0);
});
