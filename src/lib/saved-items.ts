
/** Shared with the portfolio (same origin): IndexedDB database `gk-saved`, store `items`, key = `url`. See docs/CONTRACTS.md. */
export interface SavedItem {
  url: string;
  title: string;
  kind: 'blog' | 'course';
  savedAt: string;
}

// Loaded on first use: keeps idb-keyval out of the first paint and lets the
// pure helpers below be unit-tested without node_modules installed.
let storePromise: Promise<import('idb-keyval').UseStore> | undefined;
const savedStore = () => (storePromise ??= import('idb-keyval')
  .then(({ createStore }) => createStore('gk-saved', 'items'))
  // A failed chunk load must not poison every later read/remove until
  // reload: drop the cached promise so the retry re-imports.
  .catch((err) => { storePromise = undefined; throw err; }));

const isSavedItem = (value: unknown): value is SavedItem => {
  const item = value as SavedItem;
  return (
    typeof item?.url === 'string' &&
    item.url.startsWith('/') &&
    !item.url.startsWith('//') &&
    // The URL parser treats backslashes/tabs/newlines as slashes, so
    // "/\evil.example" would resolve off-origin despite the checks above.
    !/[\\\t\r\n]/.test(item.url) &&
    // Encoded slash/dot segments: a decoding server turns
    // /blog/%2e%2e/admin into a path the writer never showed. Controls,
    // overlong-UTF8 (%c0%af) and double-encoded (%252f) forms too, and
    // '..;' path params some servers strip to '..'.
    !/%(2f|5c|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(item.url.split(/[?#]/)[0]) &&
    !/%(?:25)+(2f|5c|2e|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(item.url.split(/[?#]/)[0]) &&
    !item.url.split('/').some((seg) => /^(\.|%2e){1,2}((;|%3b).*)?$/i.test(seg.split(/[?#]/)[0])) &&
    item.url.length <= 2048 &&
    !/[\s\u0000-\u001f\u007f]/.test(item.url) &&
    typeof item.title === 'string' &&
    item.title.trim() !== '' &&
    item.title.length <= 300 &&
    // Bidi overrides / controls in a title written by another app can
    // visually spoof the row and its Remove label.
    !/[\u0000-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(item.title) &&
    (item.kind === 'blog' || item.kind === 'course') &&
    typeof item.savedAt === 'string' && !Number.isNaN(Date.parse(item.savedAt))
  );
};

/** Valid items only, newest first. Written by another app, so anything malformed is skipped. */
export const toSavedList = (values: unknown[], now: number = Date.now()): SavedItem[] => {
  const byUrl = new Map<string, SavedItem>();
  for (const item of values.filter(isSavedItem)) {
    // A far-future savedAt (corrupt/other-app row) would pin itself to
    // the top forever and crowd real items out of the cap. One day of
    // clock skew is plenty on the same device.
    if (Date.parse(item.savedAt) > now + 24 * 60 * 60 * 1000) continue;
    const existing = byUrl.get(item.url);
    if (!existing || Date.parse(item.savedAt) > Date.parse(existing.savedAt)) byUrl.set(item.url, item);
  }
  // Cap the rendered list: another app writing thousands of rows must not
  // turn the hub home into a thousand-row page.
  return [...byUrl.values()].sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt)).slice(0, 200);
};

// IndexedDB can hang (blocked upgrade, wedged profile): an unbounded read
// hid the section forever and an unbounded delete left Remove disabled.
// Bound both like the hub-config cache; callers already report failures.
const bounded = <T>(work: Promise<T>): Promise<T> =>
  Promise.race([work, new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error('saved items timeout')), 8000))]);

export const listSaved = async (): Promise<SavedItem[]> => {
  const { entries } = await import('idb-keyval');
  return toSavedList((await bounded(entries(await bounded(savedStore())))).map(([, value]) => value));
};

export const removeSaved = async (url: string): Promise<void> => {
  const { del } = await import('idb-keyval');
  await bounded(del(url, await bounded(savedStore())));
};

/**
 * Saved urls are portfolio paths (`/blog/...`). The hub runs on its own origin,
 * so resolve them against the portfolio site or the link would 404 here.
 */
export const resolveSavedUrl = (url: string): string => {
  const resolved = new URL(url, 'https://bestportofolio.vercel.app');
  return resolved.origin === 'https://bestportofolio.vercel.app' ? resolved.href : 'https://bestportofolio.vercel.app/';
};
