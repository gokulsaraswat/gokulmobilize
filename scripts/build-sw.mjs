import { generateSW } from 'workbox-build';

const base = '/apps/'; // precache URL prefix

const toCleanUrl = (url) => url.replace(/index\.html$/, '').replace(/\.html$/, '');

/** Astro emits page.html, but pages are linked and served as /apps/page; precache them under that URL. */
const cleanHtmlUrls = async (manifest) => ({
  manifest: manifest.map((entry) => ({ ...entry, url: toCleanUrl(entry.url) })),
});

/** The sign-in island (React renderer + Supabase client) is optional and online-only: keep it out of the install precache and cache it on first use instead. */
const lazyIsland = ['_astro/client.*.js', '_astro/AccountMenu.*.js'];

const { count, size, warnings } = await generateSW({
  globDirectory: 'dist',
  globPatterns: ['**/*.{html,js,css,svg,png,ico,webmanifest}', 'config.mock.json'], // svg covers sample-media animated+poster (text assets)
  globIgnores: lazyIsland,
  modifyURLPrefix: { '': base },
  swDest: 'dist/sw.js',
  manifestTransforms: [cleanHtmlUrls],
  // No navigateFallback: every real page is precached, so a fallback would
  // only mask unknown routes (styled 404) by serving the hub home instead.
  runtimeCaching: [
    {
      urlPattern: ({ url }) => /\/_astro\/(client|AccountMenu)\.[^/]+\.js$/.test(url.pathname),
      handler: 'StaleWhileRevalidate',
      // Hashed filenames change per deploy: cap entries/age or every deploy's
      // island chunk accumulates in Cache Storage forever.
      options: { cacheName: 'sign-in-island', expiration: { maxEntries: 4, maxAgeSeconds: 30 * 24 * 60 * 60 } },
    },
  ],
  importScripts: ['/apps/notification-click.js'],
  skipWaiting: true,
  clientsClaim: true,
});

warnings.forEach((warning) => console.warn(warning));
console.log(`sw.js: precached ${count} files, ${(size / 1024).toFixed(1)} KB`);
