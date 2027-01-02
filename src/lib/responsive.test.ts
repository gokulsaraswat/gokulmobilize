import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('phone floating pills stack above the bottom nav, never over it', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /\.install-wrap, \.update-wrap \{ bottom: calc\(5\.25rem/);
  assert.match(base, /body\.install-shown \.back-top/);
  assert.match(base, /scroll-padding-top/);
  const account = read('../components/auth/account.css');
  assert.match(account, /@media \(max-width: 40rem\)[\s\S]*\.account-notice/);
});

test('search input shrinks beside voice instead of overflowing the phone', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /\.search input \{[^}]*flex: 1 1 auto;[^}]*min-width: 0;/); // Spotlight pill input shrinks, never overflows
  assert.match(grid, /\.recents-row \{[^}]*flex: 1; min-width: 0;/);
  assert.match(grid, /\.favourites-row \{[^}]*flex: 1; min-width: 0;/);
});

test('Saved bottom-nav tap answers when nothing is saved', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /bottom-nav-saved/);
  assert.match(base, /Nothing saved yet/);
});

test('account panel aligns to the bar edge, never off the left of the phone', () => {
  const account = read('../components/auth/account.css');
  assert.match(account, /\.account-panel \{[^}]*right: -6\.5rem;/);
  assert.match(account, /data-hide-share='true'\] \.account-panel \{ right: -3\.25rem; \}/);
  const base = read('../layouts/Base.astro');
  assert.match(base, /\.gear\[hidden\] \{ display: none; \}/); // hideShare actually hides
});

test('search clear button does not cover the voice button', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /\.search \.clear \{[^}]*right: 2\.875rem;/);
  assert.match(grid, /\.search:has\(\.clear:not\(\[hidden\]\)\) input \{ padding-right: 2\.75rem; \}/); // clear sits left of voice inside the pill
});

test('bottom nav reaches tablets; back-to-top sits low on laptop', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /@media \(max-width: 40rem\), \(max-width: 64rem\) and \(pointer: coarse\) and \(orientation: portrait\)[^\{]*\{\n    \.bottom-nav/);
  assert.match(base, /\.back-top \{[^}]*bottom: max\(1rem, env\(safe-area-inset-bottom\)\);/);
  assert.match(base, /body\.install-shown \.update-wrap \{ bottom: calc\(9\.25rem/); // update clears install
});

test('settings sheet chips one-line scroll, head stays reachable', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /\.chips \{ display: flex; flex-wrap: nowrap;[^}]*overflow-x: auto;/);
  assert.match(base, /\.swatches \{ display: flex; flex-wrap: nowrap;[^}]*overflow-x: auto;/);
  assert.match(base, /\.sheet-head \{ position: sticky;/);
  assert.match(base, /\.sheet \{ width: min\(28rem, 100%\); max-height: 100%;/);
});

test('settings search filters rows; voice result actually filters tiles', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /sheet-search-input/);
  assert.match(base, /querySelectorAll<HTMLElement>\('\.sheet \.sheet-row:not\(\.sheet-backup-preview\)'\)/);
  assert.match(base, /r\.dataset\.fontFamily=pick\(p\.fontFamily/); // pre-paint parity
  assert.match(base, /document\.documentElement\.dir = \(prefs\.language === 'ar'/);
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /transcript \?\? ''\)\.slice\(0, 100\); clear\.hidden = search\.value === ''; applySearch\(\); applyOrderAndRecents\(\);/);
  assert.match(grid, /Voice search unavailable/);
});

test('crazy tiles: hover 2s survives mouse move, hold party lingers, tap-eat expires', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /arm\(tile, 2000, e\.clientX, e\.clientY, false\)/);
  assert.match(grid, /arm\(tile, 2500, e\.clientX, e\.clientY, true\)/);
  assert.match(grid, /if \(holding && e\.pointerId === holdPointer && active && Math\.hypot/); // move cancels touch hold only
  assert.match(grid, /suppressUntil = Date\.now\(\) \+ 700/);
  assert.match(grid, /Date\.now\(\) < suppressUntil/);
  assert.match(grid, /-webkit-touch-callout: none/);
  const base = read('../layouts/Base.astro');
  assert.match(base, /\.sheet-search \{ position: sticky; top: 3\.2rem;/); // search pinned in sheet
  assert.match(grid, /if \(holding\) suppressUntil = Date\.now\(\) \+ 700;/); // long hold release never opens app
});

test('share button never opens settings; email login offered; GSpace first bundled', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /class="gear settings-gear" aria-label="Display settings"/);
  assert.match(base, /querySelector<HTMLButtonElement>\('\.settings-gear'\)/);
  assert.doesNotMatch(base, /querySelector(?:<[^>]+>)?\('\.gear'\)/); // share is .gear too
  const menu = read('../components/auth/AccountMenu.tsx');
  assert.match(menu, /Continue with email/);
  const cfg = JSON.parse(read('../../public/config.mock.json'));
  assert.equal(cfg.apps[0].id, 'gspace');
});

test('bottom nav works from legal/404 pages, GSpace first on 404, settings search token-AND', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /bottom-nav-item\$\{isHome/);
  assert.match(base, /\$\{base\}\/#apps-heading/);
  assert.match(base, /savedSection && savedSection\.hidden/); // toast only on home
  assert.match(base, /tokens\.every/); // "dark theme" matches
  assert.match(base, /aria-label.*title/); // accent swatch names searchable
  assert.match(base, /Notification\.requestPermission/);
  assert.match(base, /showNotification\('Apps notifications on'/);
  assert.match(base, /sheetOpener/); // focus returns to bottom-nav/gear opener
  assert.match(base, /data-transition-style='smooth'/);
  const notFound = read('../components/ErrorParty.astro');
  assert.ok(notFound.indexOf('GSpace') < notFound.indexOf('Portfolio'), 'GSpace first on 404');
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /Voice search is not supported/);
  assert.match(grid, /hub-open-counts/); // analytics actually counts, device-only
  assert.match(read('../../scripts/build-sw.mjs'), /notification-click\.js/);
  assert.match(read('../../public/notification-click.js'), /notificationclick/);
});

test('empty filter states answer honestly; hiding chips resets filter; saved honours new-tab', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /No pinned apps yet/);
  assert.match(grid, /No recent apps yet/);
  assert.match(grid, /hideTileFilters === 'true' && tileFilter !== 'all'/);
  assert.match(read('../components/SavedList.astro'), /opensInNewTab\(prefs, link\.href/);
});

test('crazy hover survives pin corner; cancel/hidden stop; filter chips one line', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /closest\?\.\('li'\)\?\.contains\(tile\)/); // pin corner still hovering
  assert.match(grid, /pointercancel', \(e\) => \{ if \(holding && e\.pointerId === holdPointer\) stop\(\); \}/);
  assert.match(grid, /visibilitychange.*document\.hidden.*stop/);
  assert.match(grid, /\.filter-chips \{ display: flex; flex-wrap: nowrap;/);
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/);
});

test('crazy party: hover click not eaten, scroll stops, pin-corner leave releases, right-click free', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /if \(holding\) suppressUntil = Date\.now\(\) \+ 700/);
  assert.match(grid, /addEventListener\('scroll', \(\) => \{ if \(active\) stop\(\); \}/);
  assert.match(grid, /li\?\.contains\(active\) && !li\.contains\(e\.relatedTarget/);
  assert.match(grid, /contextmenu.*holding \|\| active\?\.classList\.contains\('is-crazy'\)/);
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/);
});

test('prefs persist before hub-prefs; pin focus survives refresh; voice stops; party stops on rerender', () => {
  const base = read('../layouts/Base.astro');
  assert.ok(base.indexOf('Persist BEFORE announcing') < base.indexOf("dispatchEvent(new CustomEvent('hub-prefs'"), 'persist before dispatch');
  assert.match(base, /el\.tabIndex >= 0/); // sheet trap: tabbable only
  assert.match(read('../lib/render-tiles.ts'), /focusedPin/);
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /voiceRec\?\.stop/);
  assert.match(grid, /hub-tiles-rerender', stop/);
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/); // timings unchanged
});

test('notifications prompt: no double-ask, Off/reset/other-tab wins over late grant', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /if \(notifAsking\) return;/);
  assert.match(base, /if \(gen !== notifGen\) return;/);
  assert.match(base, /b\.dataset\.value === 'false'\) notifGen \+= 1/);
  assert.match(base, /disarmReset\(\); notifGen \+= 1;/);
  assert.match(read('./prefs.ts'), /notifications: 'false',/); // default off
});

test('no Admin/Super Admin words in visible legal/account copy (Ft: Boss/crew only)', () => {
  const legal = read('./legal-content.ts');
  assert.doesNotMatch(legal, /\bAdmin\b|\ban admin\b|Super Admin/);
  assert.match(legal, /Boss or a crew lead can approve/);
  assert.doesNotMatch(read('./account.ts'), /'Hub admin'/);
});

test('pin/recents/storage re-filter; voice generation; saved new-tab live; share fallback', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /applySearch\(\); \/\/ unpinning under the Pinned filter/);
  assert.match(grid, /voiceGen/);
  assert.match(read('../components/SavedList.astro'), /addEventListener\('hub-prefs'/);
  const base = read('../layouts/Base.astro');
  assert.match(base, /AbortError/);
  assert.match(base, /controllerchange/);
});

test('orientation: tablet portrait mobile-like, tablet landscape laptop-like', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /pointer: coarse\) and \(orientation: portrait\)/); // bottom nav vertical only
  assert.match(base, /max-height: 30rem\) and \(orientation: landscape\)/); // mobile landscape keeps icon dock
  assert.match(base, /Vertical tablet = mobile-like bottom sheet/);
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /Short horizontal \(landscape phone\)/);
  assert.match(grid, /min-height: 6\.5rem/);
});

test('picked YES: dated backup preview, keyboard-safe sheet, multi-touch party, 1024 portrait', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /g-mobilize-backup-\$\{new Date\(\)\.toISOString\(\)\.slice\(0, 10\)\}\.json/);
  assert.match(base, /sheet-backup-preview/);
  assert.match(base, /height: 100dvh; \/\* keyboard-safe/);
  assert.match(base, /scroll-margin-bottom/);
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /holdPointer/);
  assert.match(grid, /Multi-touch/);
  assert.match(grid, /min-width: 64rem\) and \(orientation: landscape\), \(min-width: 80rem\)/);
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/); // timings unchanged
});
