import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Ask AI / Music / Calendar entry in header on every page, labelled', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /entry-links/);
  assert.match(base, /bestportofolio\.vercel\.app\/#ask-ai/);
  assert.match(base, /bestportofolio\.vercel\.app\/#music/);
  assert.match(base, /admin-eta-six-83\.vercel\.app\/calendar/);
  assert.match(base, /aria-label="Ask AI on Portfolio \(opens in new tab\)"/);
  assert.match(base, /\.entry-links a \{[^}]*min-height: 2\.75rem/);
  assert.match(base, /@media \(max-width: 30rem\) \{ \.entry-links a span \{ display: none; \}/);
});

test('auto SEO/social: large card, image alt/dims, JSON-LD home only', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /summary_large_image/);
  assert.match(base, /og:image:alt/);
  assert.match(base, /application\/ld\+json/);
  assert.match(base, /isHome && canonical/);
  const sitemap = read('../../public/sitemap.xml');
  for (const slug of ['about', 'faq', 'contact', 'privacy', 'terms', 'cookies', 'data-deletion', 'accessibility', 'sitemap']) {
    assert.ok(sitemap.includes(`/apps/${slug}`), `sitemap missing ${slug}`);
  }
});

test('analytics summary in settings, device-only, off wins', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /sheet-analytics/);
  assert.match(base, /syncAnalyticsSummary/);
  assert.match(base, /Analytics off/);
  assert.match(base, /hub-open-counts/);
});

test('PWA shortcuts + APK readiness wiring', () => {
  const manifest = JSON.parse(read('../../public/manifest.webmanifest'));
  for (const name of ['Ask AI', 'Music', 'Calendar']) {
    assert.ok(manifest.shortcuts.some((s: { name: string }) => s.name === name), name);
  }
  assert.equal(manifest.launch_handler.client_mode, 'navigate-existing');
  const cap = JSON.parse(read('../../capacitor.config.json'));
  assert.equal(cap.backgroundColor, '#0d1512');
  assert.match(read('../../scripts/check-apk.mjs'), /PWA \+ APK readiness: pass/);
  assert.match(read('../../package.json'), /check:apk/);
});

test('one login entry stays: sign-in link + account menu, no Admin word in header entries', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /Sign in/);
  assert.doesNotMatch(base.match(/entry-links[\s\S]*?<\/nav>/)?.[0] ?? '', /Admin/);
});
