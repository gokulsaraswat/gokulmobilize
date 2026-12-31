# WORKLOG: gokulmobilize

## 2027-01-01: human-eye go-through x2 (main)
- Bottom nav works from legal/404 pages (home-anchored Apps/Saved, current pill only on home, Saved toast only on home); 404 GSpace first; settings search token-AND + accent swatch names searchable; sheet close returns focus to opener (bottom nav/gear); back-to-top honours reduce-motion; Transitions Smooth now has CSS.
- Notifications (default off) requests permission on turn-on, stays off with toast if blocked/unsupported, confirms via SW notification + notificationclick handler (public/notification-click.js via workbox importScripts). Analytics counts tile opens anonymously on-device only (off clears). Voice unsupported answers + listening state.
- Pass 2: empty Pinned/Recent filter states answer honestly (was 'No apps match ""'); hiding filter chips resets active filter (no invisible trap); saved links honour Open-apps new-tab setting. Crazy tiles unchanged: hold 2.5s touch / hover 2s mouse, scroll cancels. Nothing removed.
- Tests 99/99; Astro build not local (no node_modules/NODE_AUTH_TOKEN). Deploy after 05:30 IST cap.

## 2027-01-01: human-eye share/settings + tile hold + email login (main)
- FIXED: Share button also opened Display settings (`.gear` selector matched Share first; aria-expanded/focus landed on Share, broken when share hidden) — settings gear now `.settings-gear` everywhere.
- Crazy tiles: tap suppression now from release, not party start — holding >3.2s used to open the app on release. Hold 2.5s touch / hover 2s mouse, scroll cancels, unchanged otherwise.
- Sign-in chooser: Continue with email -> G Crew (one login Google/GitHub/email). Bundled/noscript tile order GSpace first (live order stays crew-editable in G Crew).
- Tests 97/97; bun transpile ok AccountMenu; astro build not run (no node_modules/private pkgs).

## 2027-01-01: hide descriptions setting (main)
- NEW Display settings > App descriptions Shown/Hidden (hideDescriptions pref, pre-paint dataset, junk-safe): icon-first tiles, names/monograms only; search still matches descriptions. Nothing removed.

Master status of all repos: platform/docs/WORKLOG.md (github.com/gokulsaraswat/platform). Update this file after every step. Last updated: 2026-11-25.

## 2026-12-31 late: number-key quick open (main, local)
- Keys 1-9 open the nth visible tile (not while typing/modifiers), hint row on fine-pointer devices only, Settings "Number keys 1-9" On/Off (pre-paint dataset, junk-safe). Nothing removed.
- Tests 65 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config; bun transpile ok.

## 2026-12-31 late round: pinned favourites + PWA update pill (main, local)
- Pinned apps: ☆/★ pin button (44px) on every tile, ids-only `hub-favourites` (cap 12, junk-safe, cross-tab sync), pinned-first within any App order, "★ Pinned" chip row, status announcement, focus kept across reorder. Nothing removed.
- Settings: Pinned apps Shown/Hidden + Tap vibration On/Off (10ms buzz on pin/open, guarded); pre-paint datasets incl. hideShare. Ctrl/Cmd+K focuses search ("/" kept).
- PWA: "Update ready — Reload" glass pill when a new service worker installs while the hub is open (dismiss returns focus to gear; print/glass-off/forced-colors handled).
- Tests 63 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config (no node_modules/NODE_AUTH_TOKEN); new favourites suite; bun transpile ok TileGrid/Base scripts; astro check/build not run (private packages absent).

## 2026-12-31 five-app local round (main, ahead of live, no push)
- Config fetch now judges the final URL after redirects (private/intranet, http downgrade, credentialed final URLs refused, cached copy kept; capacitor://localhost native bundle still loads) — the configured URL was guarded but a 302 could send every visitor's browser to the LAN. Identical live refreshes skip the IDB cache rewrite.
- Dead-host guard: >253-char FQDN rejected (labels could each pass). Search: punctuation is a separator ("g-space"/"markdown-studio" match spaced names). Tile monogram stays one grapheme after uppercasing (ß->S not SS).
- Print: accent/theme/high-contrast vars outranked the plain :root print reset (dark amber/high-contrast near-invisible on white); selectors now match that specificity, chart vars reset too. Pre-paint: corrupt/blocked prefs storage sets explicit defaults instead of no dataset until the module script. Settings sheet close restores focus with preventScroll (was scrolling back to the top bar). iOS install hint excluded in Google app (gsa/, admin parity).
- Perf: visibility/online config refresh throttled to 1/min (tab-flipping fetched no-cache config every return). Account name/identity headings wrap anywhere; legal meta description never splits a surrogate pair.
- Tests 59 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config (no node_modules/NODE_AUTH_TOKEN); new hub-config redirect/cache-skip tests verified vs stubbed parser via bun; bun transpile ok changed TS; astro check/build not run. PUBLIC_SUPABASE pair still main-chat blocker; no sign-in attempted.

## 2026-12-31 local round: security/a11y/error hunt (main, ahead of live, no push)
- HSTS header added (was missing); install pill hidden inside Space iframe; settings sheet makes background inert (aria-modal was focus-trap only); Reduce-motion setting now also kills view-transition animation; iOS status bar black-translucent.
- Account menu: hung getSession no longer hides Sign in forever (6s guest fallback); panel is a dialog, not a menu without arrow-key support. Connected accounts load bounded at 8s with retry instead of eternal Loading. Saved list clears stale read-error after a successful retry. External tiles announce "(opens in browser)".

## 2026-12-31 error-hunt slice (main)
- Footer legal pages (9) no longer render the shared package's pending-review copy: real minimal content in src/lib/legal-content.ts (about/accessibility/contact/cookies/data-deletion/faq/privacy/terms + linked sitemap page). public/sitemap.xml added; robots.txt points to it.
- Sign-in state functional without PUBLIC_SUPABASE_URL/ANON_KEY: header shows a Sign in link to Super Admin login instead of no account entry at all. In-hub OAuth still needs that env pair + redeploy (values not in repo).
- Saved-for-later links resolve portfolio paths against the portfolio origin (were 404s on the hub origin); test added.
- No-JS: static app links under the tile grid instead of eternal skeletons. iOS install hint (Share -> Add to Home Screen).
- Console-error sources removed: hub-config fetch/cache warnings, saved-items warning, SW registration and config load rejections, AccountMenu getSession rejection, install prompt rejection; cache-write failure no longer breaks config load.
- "mock" wording -> "bundled" in user/dev text (config.mock.json filename kept for SW/cache compatibility).

## 2026-12-31 five-app perfect-state slice (main)
- QA x3 (tiles/PWA/sign-in/config/cross-links/embed headers/responsive): mock config now shows all four other apps (Portfolio, Super Admin, GSpace, InkForge); skeleton count matches; tile search filter with honest empty/no-match states; styled 404 page; robots.txt; OG/Twitter meta.
- Embed/security headers (vercel.json): nosniff, Referrer-Policy, Permissions-Policy, CSP `frame-ancestors *` so the live hub embeds directly in a Muse Space; sw.js no-cache kept.
- Responsive: search full-width on phones, account panel scrolls within dvh, 40-44px touch targets. Safe-area/dark theme stay queued design decisions (MOB-I-004/005), not half-applied.
- Env names on Vercel verified: only NODE_AUTH_TOKEN. PUBLIC_SUPABASE_URL/ANON_KEY values are not in code/docs/live bundles (admin keeps them server-side), so they cannot be set without Ft supplying the public values or approving a decrypted read; PUBLIC_HUB_CONFIG_URL waits on admin bucket migration + first publish; PUBLIC_SITE_ORIGIN is native-only per .env.example.

## 2026-12-31 perfect-state follow-up (main, local commit, parent pushes; nothing installed)
- Prod verified by parent: main f2312be READY, gokulmobilize.vercel.app/apps/ 200 (MOB-B-008 done).
- Sign-in island: already hidden gracefully when PUBLIC_SUPABASE_URL/PUBLIC_SUPABASE_ANON_KEY are missing/invalid (`readAuthConfig` -> null, Base renders no header, tests cover it). No change needed; setting both env names on Vercel + redeploy turns it on.
- Mock config fallback hardened: PUBLIC_HUB_CONFIG_URL blank/typo/non-https -> bundled mock; live config unreachable/invalid with nothing cached -> mock shown uncached (next load retries live); cached live config never replaced by mock (`src/lib/config-url.ts`, hub-config fallback + tests).
- PWA: manifest id/lang/dir/theme_color/background_color (#ffffff, matches light `--background`), theme-color + mobile/apple capable meta, SW precaches config.mock.json. Still open: safe-area/viewport-fit (MOB-I-004), dark theme (MOB-I-005), offline `.html` URLs (MOB-B-006).
- Fixes: MOB-B-005, MOB-B-007, MOB-I-006. Removed unreferenced `.prompts.md`, `.claude-session.template.json`.
- Tests run locally without install: config-url+account+tile-target 10/10. hub-config/saved-items tests need node_modules (idb-keyval/@gokulsaraswat/config) — CI/Vercel build is the check; build/lint NOT run locally (NODE_AUTH_TOKEN absent).
- Remaining blockers (env names on Vercel, build-time so redeploy after): PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY (sign-in), PUBLIC_HUB_CONFIG_URL (after admin first publish; needs admin migration 20261031130000), PUBLIC_SITE_ORIGIN (native only). Supabase Auth redirect URL for https://gokulmobilize.vercel.app/apps/**.

## How to resume (new chat or new person)
1. Read in order: CLAUDE.md, this file, `.claude-session.json` (`sprint.todo_next`), docs/CONTRACTS.md, docs/ARCHITECTURE.md, docs/RESEARCH-OPTIONS.md (section 6 = every decision and why).
2. Set up: Node 24, `gh auth refresh -h github.com -s read:packages`, then `NODE_AUTH_TOKEN=$(gh auth token) npm ci`.
3. Check health: `npm run build && npm run lint && npm test` (all must pass). CI must be green on main.
4. Pick the next item from "Next" below. Propose it, wait for Gokul's OK, then build, verify, update the docs, commit and push.

## Current state
| Area | State |
|---|---|
| Web hub | Done. Astro 7.4 static at `/apps/`; card tiles from `public/config.mock.json` (stale-while-revalidate via IndexedDB); 9 footer pages from `@gokulsaraswat/ui`; installable offline PWA (Workbox service worker); "Saved for later" list. Verified in a browser, including offline. |
| Android app | Done. Capacitor 8.6. Signed release **v0.1.0** on [GitHub Releases](https://github.com/gokulsaraswat/gokulmobilize/releases/tag/v0.1.0) (3.4 MB, signature verified). Tested on an emulator: tiles, bundled placeholder, back button, FAQ, in-app browser. |
| CI | Green. Jobs: `verify` (kit check, npm ci, build, lint, test), `android` (debug APK artifact on every push), `android-release` (signed APK on `v*` tags). |
| Vercel | Project `gokulmobilize` deploys READY, but the alias `/` redirects to `/apps/` and 404s (MOB-B-008): Astro `base` does not create `dist/apps/`, and `/apps/` depended on an empty-capture rewrite. Branch `muse/perfect-state-2026-12-31` adds an explicit `/apps/` -> `/` rewrite, pins framework/install/build/output in `vercel.json`, and completes `.env.example` (MOB-D-002). Still needed from Gokul: merge + deploy, Node 24.x in project settings, env `PUBLIC_SUPABASE_URL`/`PUBLIC_SUPABASE_ANON_KEY` (+ `NODE_AUTH_TOKEN` on Preview too, `PUBLIC_HUB_CONFIG_URL` once admin publishes), Supabase redirect `https://gokulmobilize.vercel.app/apps/**`. Verify after deploy: `/`, `/apps/`, `/apps/faq`, `/apps/sw.js`, `/apps/config.mock.json`, `/apps/manifest.webmanifest`. |
| Placeholders | `config.mock.json` (no real config.json from admin yet); GSpace/Studio pages in the app say "not bundled yet"; app icon = Astro rocket; legal page text = placeholder from `@gokulsaraswat/ui`. |
| Hidden in the app | Portfolio, gym and admin tiles. They appear once the repo variable `PUBLIC_SITE_ORIGIN` is set. |

## Decisions (details + sources: docs/RESEARCH-OPTIONS.md section 6)
- **FOR NOW (Gokul, 2026-10-31): each app stays on its own URL** (GitHub/Vercel), like the portfolio today. The hub's mock config links them as `external` tiles: portfolio https://bestportofolio.vercel.app/, GSpace https://g-space-mauve.vercel.app/ (from the GSpace repo homepage; did not answer from here), Studio https://gokulsaraswat.github.io/Markdown-studio/. Gym and admin are left out until their URLs exist. In the app, external tiles open in the in-app browser. The one-domain layout below is the LATER target.
- Paths (one domain): portfolio `/`, hub `/apps/`, `/admin`, `/gym`, `/gspace`, `/studio`. The portfolio owns `/` and holds the Vercel rewrites. Free Vercel domain until a `.com` is bought.
- Hub: Astro 7 static + vanilla-TS tiles; React only at build time (shared Footer/LegalPage).
- `config.json` stays v1 (`@gokulsaraswat/config`); icon/description/accent come from a local map in `src/lib/tile-meta.ts`.
- Service worker: `workbox-build` generateSW after the build. `@vite-pwa/astro` doesn't support Astro 7 yet.
- Save for later = option B: the portfolio writes to IndexedDB `gk-saved`/`items`; the hub lists and removes.
- Native: Capacitor pinned with `~` (8.6.x since f687489). Remote and external tiles open in `@capacitor/browser` (Custom Tabs). `allowNavigation` is not used: the Capacitor docs mark it not for production.
- App build links must name files (`/faq.html`, `/gspace/index.html`): Capacitor's Android server serves extension-less paths as the root index.html.
- Bundled apps: gspace + studio, delivered as release zips from their repos (pinned version).
- App id `com.gokulsaraswat.gokulmobilize`. Release cert SHA-256 `59e7d15360520491b365b4ef89ca02212b30d858434c045e75e9f3a8a805ca12`. Every future APK must be signed with this key.
- iOS: PWA "Add to Home Screen" only for now. A native build needs Xcode plus a free Apple ID sideload (7-day expiry).

## Upgrade run 2026-11-25 (unattended, phases A-E; plan at workspace root)
- Phase A (inventory) done: docs/FEATURES.md (do-not-break list + baseline numbers). Baseline: build 9.6 s, dist 564 KB, precache 23 files / 338.2 KB, lint 0/0/0 (19 files), tests 8/8, `android:sync` exit 0 via Git Bash shell (fails under cmd: MOB-B-001), CI green. Offline verified (SW precache + IndexedDB tiles + navigate fallback).
- Kit fixes: CLAUDE.md tracking-files rule (28d510e); docs/master, docs/project and WORKLOG-PROJECT.md replaced by docs/PLATFORM-DOCS.md (copies identical to platform's or stale snapshots of it).
- Island audit: no `client:*` anywhere; React is build-time only. Findings filed: MOB-B-001, MOB-B-002, MOB-I-002..005, MOB-D-001, MOB-X-001.

- Phase B (bugs), 2026-11-25:
  - MOB-B-001 fixed: `build:native` runs `scripts/build-native.mjs` (sets `PUBLIC_HUB_NATIVE` in-process, Astro `build()` API); `npm run android:sync` exit 0 under cmd; `dist-native/` byte-identical to the old Git Bash build.
  - MOB-B-002 fixed: skeleton rule raised to `.grid .skeleton`; Chrome computed background now `--muted` (oklch 0.97) instead of `--card` white; loaded tiles unchanged.
  - MOB-B-003 found + fixed: with no cached config and the fetch failing, skeletons kept pulsing and the grid stayed `aria-busy="true"` next to "could not be loaded"; now the grid is emptied and marked not busy (Chrome, config blocked: 5 skeletons/busy true -> 0/false).
  - MOB-B-004 found + fixed: every tab return re-rendered identical tiles, so keyboard focus fell to `<body>` after opening an external tile; the store now skips emitting an unchanged config (new test; Chrome: focus stays on the tile). Logged MOB-B-005 (same in SavedList, P3).
  - MOB-I-002 done: SW precache 23 files / 338.3 KB -> 22 / 122.8 KB (React runtime skipped unless a page has `<astro-island>`; guard proven with a fake island page). Offline re-verified: hub 3 tiles, `/apps/faq`, unknown path -> hub.
  - Checked, no defect: `parseHubConfig` fallbacks (invalid/unreachable never replaces cache; tests), manifest (Chrome `getAppManifest`: 0 errors, 0 installability errors), SW cache versioning (Workbox per-file revisions, `skipWaiting`/`clientsClaim`, no lazy chunks on web), native links (all `dist-native` hrefs name files), Capacitor 8 insets (WebView padded natively, see MOB-I-004), touch targets (tiles 104 px+, Remove 44 px, footer 24 px = WCAG 2.5.8 AA minimum, MOB-I-003).
  - Logged, not fixed: MOB-B-005, MOB-B-006, MOB-B-007, MOB-I-006, MOB-D-002 (docs/BACKLOG.md).
  - Final: build 22 files / 122.8 KB precache, tests 9/9, astro check 0/0/0 (20 files), `npm run android:sync` exit 0 under cmd. Commits 63b61bd, e0e4020, 55bf636, 06ced1c, f79db8a.
- Next: phase C (cleanup), then phase D on branch redesign/gokulmobilize (Atelier; covers MOB-I-003/004/005).

### Assumptions (upgrade run)
- docs/CONTEXT.md is a synced copy from platform: its "docs/master/WORKLOG.md if present" line is left as is (conditional; change it in platform).
- docs/RESEARCH-OPTIONS.md and .claude-session.json keep their historical mentions of docs/master (records, not instructions).
- Android `cap sync` rewrites android/*.gradle with LF/CRLF only; those line-ending changes are reverted, never committed.
- Phase B: MOB-I-002 (precache trim) was done in phase B because this log's phase-A plan listed it there. MOB-I-004 (safe-area/theme-color) was left for the redesign: no overlap exists today, and theme colour belongs to the theme system.
- Phase B: `.project-architecture.md` changes written by the pre-commit hook that were line-ending-only or stale were reset, not committed.

## Done (2026-10-31, newest last; commits on main)
- 2026-11-25: optional sign-in on the web hub (shared platform contract, app id `hub`; `@gokulsaraswat/auth`/`config` 0.2.0 + supabase-js). Guests unchanged; header "Sign in" → Google/GitHub; signed in → status (request_access filed), Connected accounts (link/unlink, last kept), sign out. Shown only when `PUBLIC_SUPABASE_URL` + `PUBLIC_SUPABASE_ANON_KEY` are set (public anon key, RLS) and never in the native build. Tests 13/13 (4 new in `src/lib/account.test.ts`), astro check 0/0/0, build + `android:sync` green, browser-checked at 390/1280 light+dark. Needs: the two env vars on Vercel, redirect URLs `http://localhost:4321/apps/**` and the deployed `/apps/**` in Supabase. Android sign-in (system browser + deep link) not done: MOB-F-003.
- 2026-11-25: UI/motion upgrade queued as TODO only (no source changes). Prompt added to docs/KICKOFF-PROMPT.md; backlog item added; animation libs installed but unused (see backlog). MOB-I-001.
- `06496bb`: repo kit, research, decisions.
- `ce6e11a`, `27246c1`: Astro hub scaffold, config store + tests, CI with tests.
- `0e72a75`: offline PWA (manifest, icons, service worker, `/apps` -> `/apps/`).
- `b41e9bf`: "Saved for later" list.
- `46e025a`: Capacitor Android app, app build variant, native back handler, debug APK in CI.
- `9d810e9`: release signing from env/secrets; `android-release` job on tags.
- `9fa8df2`: first signed release v0.1.0. Setup hiccups (empty password secrets, emptied keystore secret, wrong alias) were fixed by Gokul in the GitHub UI.

## Next (propose each, wait for OK)
1. **Domain + Vercel deploy** (needs Gokul: create the Vercel project; env `NODE_AUTH_TOKEN`; later the domain). Then set the repo variable `PUBLIC_SITE_ORIGIN`, so the app shows the remote tiles. Verify the `vercel.json` redirect, `cleanUrls` and `sw.js` headers on the real host (UNVERIFIED so far).
2. **Real config.json** from admin: set `PUBLIC_HUB_CONFIG_URL` (web + app build) once admin publishes it; check CORS from `https://localhost`.
3. **Bundle real GSpace/Studio** once their repos publish release zips: download pinned versions into `bundled/<id>/` in CI before `android:sync`.
4. **Own app icon:** replace `public/favicon.svg`, run `npm run generate-pwa-assets`, and also set the Android launcher icons.
5. **Size:** the tile script is 24 KB gzip (zod). Optional trim (the unused React runtime is no longer precached since f79db8a).
6. **Later:** iOS (Capacitor iOS + Xcode sideload), OTA live update (`@capawesome/capacitor-live-update`), TWA "lite" APK, Android 13+ themed icon, splash screen.

## Owner to-dos (Gokul)
- Keep `~/keys/gokulmobilize-release.keystore` and its password safe (password manager + a backup). `~/keys/old-unused.keystore` can be deleted.
- GitHub repo settings: description, topics, branch protection on main.
- Release a new APK: `git tag vX.Y.Z && git push origin vX.Y.Z`.
- Real legal page text (shared across all apps; platform repo).

## Blockers / requests to other repos (planning chat syncs these into platform/docs/WORKLOG.md; this repo never edits others)
- **admin (URGENT):** `basePath: '/admin'`. Publish config.json (bucket path + CORS allowing the web domain, `https://localhost`, `capacitor://localhost`).
- **bestportofolio:**
  - Stays at `/`.
  - Add `next.config` rewrites: `/apps/:path*` -> `https://<hub-project>.vercel.app/apps/:path*`, plus `/admin`, `/gym`, `/gspace`, `/studio` to their projects.
  - Add a "Save for later" button on `/blog/[slug]` and `/courses/[slug]` writing `SavedItem` v1 (docs/CONTRACTS.md).
  - Add a portfolio service worker (scope `/`) for offline reading.
  - Later: CORS for the app.
- **Progress (GSpace):**
  - Build with base `/gspace`; publish `dist` as a zip on each GitHub Release.
  - App-build rule: every internal link must name a file (`/gspace/x.html` or `/gspace/x/index.html`).
  - Upgrading to Astro 7 (Gokul, in progress).
- **Markdown-studio:** same as GSpace, with base `/studio`.
- **checkers-gym-management (later):** serve under `/gym`; move off Create React App (deprecated) to Vite; use the same Supabase project for shared login.
- **platform (optional):** move the `SavedItem` type + validator into `@gokulsaraswat/config`; optionally a lighter config validator than zod.

## Gotchas (learned the hard way)
- **Service worker scope:** the scope is `/apps/`, so the bare `/apps` URL isn't controlled; always link `/apps/`.
- **Local permissions:** `dist/`, `node_modules/` and `android/app/build/` can't be read in this setup. Verify through the browser preview, `gh`, or the build tools instead.
- **Native APK build:**
  - Needs JDK 21: `JAVA_HOME=~/Library/Java/JavaVirtualMachines/corretto-21.0.13/Contents/Home`.
  - Needs `ANDROID_HOME=~/Library/Android/sdk`.
  - The default `java` is 26, which Gradle 8.14 does not support.
- **Emulator:** AVD `medium_phone`. The first paint takes about 3 s on the emulator.
- **Repo secrets:** Claude may not write them; Gokul sets them (website or `gh secret set`). During setup, some secrets ended up empty or wrong (cause unknown). Check update times with `gh secret list`, and read the `android-release` log when it fails.
- **Known audit warnings:** 9 low/moderate `npm audit` findings, all in `workbox-build`'s build-time dependencies (dev only).

- 2026-11-26 Upgrade program: status of all 7 repos and how to resume is in platform/docs/UPGRADE-PROGRAM.md (read it first).
- 2026-11-26 Phase C step 1 (MOB-C-001): after the sign-in merge the service worker precached the AccountMenu chunk (24 files / 357.2 KB). `scripts/build-sw.mjs` now ignores `_astro/client.*.js` and `_astro/AccountMenu.*.js` in the precache and caches them at runtime (StaleWhileRevalidate, cache `sign-in-island`): precache 23 files / 134.9 KB (-222 KB). Sign-in code untouched; the menu loads online as before and is available offline after its first load. Verified: `npm run build` ok, `npm run lint` 0/0/0, `npm test` 13/13, `npm run build:native` ok. Not browser-tested (no Supabase sign-in available here); the runtime cache is a standard Workbox route. Env note: this Mac's `npm` is `pmg npm` and fails on GitHub Packages blobs; installs need the real npm (`command npm ci` with NODE_AUTH_TOKEN; Gokul approved 2026-11-26).

- 2026-12-31 design/settings/perf iteration: gear display-settings sheet (theme/density/text/motion/hide-saved/reset, pre-paint, glass sheet), always-visible glass bar, prefetch+inline styles, immutable _astro cache, manifest categories/orientation. PUBLIC_SUPABASE pair still blocker (values not in repo).
- 2026-12-31 design iteration 2 (launcher + settings depth): brand mark+Apps in glass bar (was empty left); tiles app-launcher grid phone 2-col/tablet 3/laptop 4, larger monograms, 2-line clamped descriptions; search pill with icon + clear button; settings +accent swatches/contrast pure mode/glass on-off (pre-paint); sign-in/gear de-boxed; saved remove icon-only; 404 app quick-link pills; noscript rows hairlines. Tests 10 pass, 2 pre-existing ERR_MODULE_NOT_FOUND (idb-keyval, no node_modules). Error hunt: /apps/ + manifest/sw/robots/sitemap/config 200, unknown styled 404, 35 live links 0 bad. PUBLIC_SUPABASE pair still blocker; Sign in routes to Super Admin.
- 2026-12-31 local verify of prepared 4f29fb6 (push pending): diff sanity + tests re-run (10 pass, 2 pre-existing idb-keyval module-not-found, no node_modules); fixed native search cancel button doubling/overlapping the custom clear button.
- 2026-12-31 local iteration (push pending): install button dismissible + hide-in-settings (persisted, body clearance only when shown); theme-color follows theme/contrast pre-paint; settings sheet Tab focus trap; account panel glass (glass-off/reduced-transparency fallbacks), sign-out failure honest, stale access guard, Escape returns focus; connected-accounts retry + all-busy disable; search Escape clears, saved-remove focus return, empty tile description hidden, legal back-link 44px. Tests 10 pass, 2 pre-existing ERR_MODULE_NOT_FOUND (idb-keyval, no node_modules); astro check/build not run. PUBLIC_SUPABASE pair still blocker; Sign in routes to Super Admin.
- 2026-12-31 local iteration (push pending, local-only round): prefs extracted to src/lib/prefs.ts with per-field validation (junk storage no longer half-applies), System theme added (pre-paint resolve + OS flip + cross-tab storage apply live, theme-color follows); skip-to-apps link; canonical + og/twitter image (site set in astro.config); search "/" shortcut, tile config refresh every 5 min while visible (published changes land without reload), saved list re-renders on window focus; de-box: settings chips/account buttons borderless accent pills, skeleton tiles hairline+monogram blocks (was rounded muted box), sitemap hairline rows. Tests 13 pass + 2 pre-existing idb-keyval module-not-found (no node_modules; astro check/build not run), script/CSS syntax verified.
- 2026-12-31 local iteration (push pending, five-app round): honest bundled state — config store reports source (live/cache/bundled), TileGrid shows "Showing the bundled app list — live list not connected yet" only for bundled, bundled->live identical tiles still clears it, cache->live identical stays silent, bundled list never cached (would pose as live cache later). idb-keyval lazy-loaded (hub-config + saved-items): saved-items tests now run without node_modules, chunk off first paint. Auth config: URL-parsed (https:// alone rejected), localhost http allowed for local Supabase; Sign-in title says via Super Admin (single admin). Settings sheet scroll-locks background; saved-remove failure shows alert (was silent reappear); broken avatar falls back to initial; online refresh visible-only. Tests 16 pass + 1 pre-existing hub-config import failure (@gokulsaraswat/config, no node_modules); hub-config suite 8/8 verified against stubbed parser incl. 2 new source tests. Astro check/build not run (no node_modules). PUBLIC_SUPABASE/PUBLIC_HUB_CONFIG_URL still main-chat blocker; no sign-in attempted.
- 2026-12-31 local iteration (push pending, local-only round): SW navigateFallback removed (masked unknown routes/styled 404 by serving hub home; every real page is precached); saved-remove failure no longer leaves the button disabled forever (render no-op kept disabled state) and saved-list read failure shows honest error + retry instead of vanishing; saved-items reject backslash/tab URL tricks (resolved off-origin), blank titles, duplicate urls deduped, resolve pinned to portfolio origin; hub-config fetch 8s timeout (hanging config left skeletons forever) + concurrent refresh coalescing; auth/config URLs reject credentials/path/query, tile-target invalid PUBLIC_SITE_ORIGIN hides remote tiles instead of throwing, FileLink root/query/hash-safe, native sitemap links name .html files; canonical names clean URL not .html build file, og:url + twitter title/description, 404 noindex, legal pages get real descriptions; settings sheet labelled groups + gear aria-expanded/controls, search match-count status + aria-controls, "/" shortcut inert while sheet open, native in-app-browser failure falls back to navigation; avatar https-only, connected-accounts unmount guard, error text capped, view-transition off under prefers-reduced-motion, forced-colors layers, manifest shortcut, hub/converter tile meta. Tests 21 pass + 1 pre-existing hub-config import failure (@gokulsaraswat/config, no node_modules; coalesce/timeout verified vs stubbed parser); astro check/build not run. PUBLIC_SUPABASE/PUBLIC_HUB_CONFIG_URL still main-chat blocker; no sign-in attempted.

- 2026-12-31 local iteration (push pending, local-only round): fresh audit of untouched surfaces (Android/native/scripts). stripAuthParams prototype-key crash fixed (?error=constructor resolved to Object constructor, function notice; hasOwn + test; tileMeta lookup same guard). Android: allowBackup=false (WebView Supabase session was in device backups) + usesCleartextTraffic=false; FileProvider no longer exposes all external storage; launcher icon/splash were stock Capacitor defaults — regenerated dark soft-green G icons (legacy/round/adaptive foreground, safe-zone) + splash at every density, launcher background + splash window dark (no white flash), DayNight theme, colors.xml defines the colorPrimary/Dark/Accent styles.xml referenced. bundle-apps cleans target before copy (stale files), empty source without index.html becomes themed placeholder (dark/light, safe-area, 44px link) instead of missing page. SW sign-in-island runtime cache capped (4 entries/30d; hashed chunks accumulated per deploy). CI concurrency cancel (tags exempt). Tests 25 pass + 1 pre-existing hub-config import failure (no node_modules); bundle script smoke ok (stale file removed, placeholder themed); XML/YAML parse ok; Android build not run (no SDK/token here).
- 2026-12-31 local iteration (push pending, five-app round): tile links validated as same-origin paths for bundled/remote on web too (was unchecked off-native; javascript://evil/backslash/dot-segment now hidden), external href normalised, PUBLIC_SITE_ORIGIN with path/query rejected; hash OAuth errors surface + bare sensitive hash keys stripped, accessLabel/explainAuthError junk-safe; config store: live file named config.mock.json no longer mislabelled bundled/uncached, content-length + streaming size cap (was read-then-check), throwing listener isolation, load coalescing; savedAt must be string; FileLink backslash/control paths degrade to # (pure file-link helper + tests); pre-paint null prefs guard, initial/system prefs apply no longer persists (clear resurrect), settings sheet trap pulls outside focus in, install prompt consume-first + aria reset; account metadata type-sanitised (non-string name crash), panel view reconciles on cross-tab sign-in/out, avatar failure resets per user; native tile modifier/double-open guard; saved retry/remove focus retention + render race guard; tile refresh focus fallback to grid. Tests 29 pass + 1 pre-existing hub-config import failure (no node_modules; hub-config suite 13/13 vs stubbed parser incl. 3 new); bun transpile + astro script syntax ok; astro check/build not run.

- 2026-12-31 local iteration (push pending, local-only round): install prompt no longer preventDefault-suppressed when the user hid our button (browser install UI died too), appinstalled restores focus from the pill, text-size S/M/L chips labelled for SR; saved-items IndexedDB read/remove 8s-bounded (hung IDB hid the section / left Remove disabled forever); auth actions bounded 15s (sign-in/link/sign-out/unlink hung buttons forever) via shared bounded(); connected identities deduped + provider/email bidi-cleaned (dup rows inflated only-way-in, dup React keys); account menu reserves Sign-in space while session reads (gear jumped); implicit-flow companion params (expires_in/at, token_type) stripped; avatar single-label/.home/.corp/.intranet hosts rejected (LAN DNS probe); tile dot-segment check scoped to path (query ?next=/../ rejected clean tiles); FileLink protocol-relative/encoded-separator paths degrade to #; typing search pre-paint no longer hides skeletons. Tests 44 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config (no node_modules/NODE_AUTH_TOKEN); bun transpile ok changed TS/TSX; astro check/build not run. PUBLIC_SUPABASE pair still main-chat blocker; no sign-in attempted.
- 2026-12-31 local iteration (push pending, five-app round): shared host-guard (platform-schema parity) — external/remote tiles, auto-fetched config URL and auth origin no longer point at private/intranet/single-label/TEST-NET hosts (loopback dev kept; avatar guard now shares it, gaining TEST-NET/NAT64/discard ranges); tile/saved/FileLink local paths reject encoded controls, overlong-UTF8 (%c0%af), double-encoded (%252f) and '..;' segments. Account access chip resets on account switch (previous user's status labelled the new user), connected-identities capped at 50 rows/200-char ids, armed settings reset disarms after 5s, install prompt kept (without suppressing browser UI) when the button is hidden so unhiding in settings restores it. Tests 50 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND (no node_modules/NODE_AUTH_TOKEN); bun transpile ok; astro check/build not run. PUBLIC_SUPABASE pair still main-chat blocker; no sign-in attempted.
- 2026-12-31 local iteration (push pending, five-app round): platform round-16 parity — reserved-TLD (.invalid/.test/.example/.onion/.alt) hosts rejected in host-guard, dead URL hosts (port 0, >63-char/underscore/empty/hyphen-edge DNS labels) rejected for external tiles, config URL, auth origin and avatars; tile/saved/FileLink local paths reject triple-encoded (%25252f) separators and '..%3b' dot segments; FileLink also degrades backslash-leading (\\evil) and non-http/mailto/tel schemes incl. tab-smuggled 'java\tscript:'. Display settings single-select chips/swatches are radiogroup/radio with roving tabindex + arrow/Home/End keys (were toggle aria-pressed). Background tile/saved refresh focus restore no longer yanks scroll (preventScroll). Hub-config cache emit cannot roll back a refresh that landed during the cache read (verified vs stubbed parser). Saved-items store promise resets after a failed chunk load so retry works; connected-identities cap applies after junk filtering; account text caps never split surrogate pairs (capText); search folds ħ/ŋ/ı/ƒ/ŧ/ĸ/ſ and the status echo strips bidi controls; manifest drops window-controls-overlay (hub bar has no titlebar-area padding, desktop window controls would overlay the gear). Tests 56 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config (no node_modules/NODE_AUTH_TOKEN); bun transpile ok changed TS/TSX; astro check/build not run. PUBLIC_SUPABASE pair still main-chat blocker; no sign-in attempted.

- 2026-12-31 local feature round (push 403, local-only): Recent apps row (device-local app-id recents, clear button, hide-in-settings), settings App layout grid/list (de-boxed icon-first rows) + App order default/A-Z/recent-first (pre-paint, cross-tab), copy-all-app-links button, offline pill. Tests 60 pass + 1 pre-existing hub-config ERR_MODULE_NOT_FOUND @gokulsaraswat/config; astro build not run (no node_modules/NODE_AUTH_TOKEN).

- 2027-01-01 feature slice: Display settings Open apps Same tab/New tab (openNewTab pref, pre-paint; cross-origin https tiles + pinned/recent chips only, native in-app-browser path untouched). Fix: number keys no longer open apps behind the settings sheet/account panel or on key-repeat/composing. No Supabase sign-in attempted (PUBLIC_SUPABASE pair blocker known; Sign in routes to Super Admin).

- 2027-01-01 design iteration (Ft standard): phone bottom navigation glass pill Apps/Saved/Settings (safe-area, hideBottomNav setting), one-line filter chips All/Pinned/Recent horizontal scroll (hideTileFilters), typing search placeholder (reduce-motion calm, one clear cross, quick-hint line removed), staggered tile entrance + brand-gradient monograms with hover lift, tighter head spacing. CI workflow_dispatch added. No GIF/video: animated brand gradient instead of heavy media on a launcher.

- 2027-01-01 design iteration 2: Ambient glow setting (default on, pre-paint; off/high-contrast = flat, reduce-motion calms) + drifting hub glow + bottom-nav current-icon pop. Tests 86/86. Deploy of design slice pending Vercel webhook retry.

- 2027-01-01 Ft answers: big tiles + crazy GIF-style party only on touch hold 2.5s / mouse hover 2s (scroll/move/release cancels, hold suppresses tap; crazyTiles setting, reduce-motion calm); G Crew wording; notifications off by default (Minimal opt-in). Tests 87/87.

- 2027-01-01 Ft round: 12 colour themes, language select (Indian+major, auto detect), analytics anonymous/off. Offline PWA + Capacitor APK path already present. Tests 87/87.

- 2027-01-01 Ft rounds: font/transition/error-style settings, crazy 404, voice search, glass back-to-top (NO scroll progress), blurred GS skeleton tiles.

- 2027-01-01 responsive/human-eye slice: phone floating stack fixed — install/update pills, install hint, account notice and back-to-top now clear the bottom nav (install was covering its Settings tap target), page bottom room grows with the stack, hideBottomNav restores low pills; search input shrinks beside voice (was 100% + 44px voice = overflow offscreen), recents/pinned rows shrink-scroll instead of pushing clear offscreen, list tiles keep pin clearance; anchor scroll-padding under sticky bar; Saved bottom-nav tap answers "Nothing saved yet" instead of dead-tapping, current pill follows section; tiny-phone brand name hides (mark stays), short-landscape icon-only bottom nav, language select 16px (no iOS zoom). Tests 90/90 (new responsive suite), bun transpile + CSS brace check ok; astro build not run (no node_modules/NODE_AUTH_TOKEN).

- 2027-01-01 responsive/human-eye slice 2: account panel was right-aligned to the avatar with share+gear to its right, so its 320px ran off the left edge on phones — now aligns to the bar edge (hideShare offset accounted) and .gear[hidden] actually hides (display:grid overrode [hidden], hideShare never worked); search clear button sat exactly on the voice button — clear moves left of voice, input padding grows while clear shows; bottom nav now also on tablets (coarse pointer ≤64rem) with the floating pill stack + account notice following, back-to-top sits low on laptop instead of floating 6rem up (lifts only while install shows, phone/tablet stack unchanged); update pill lifts above install pill instead of overlapping it on phones, page room grows; settings sheet chips/swatches one-line horizontal scroll (was tall wrap stacks), sheet max-height 100% (top clipped on short screens), sticky glass sheet head keeps close reachable; search full-row up to 34rem (was stranded intrinsic-width at 30-34rem), recent/pinned chips capped to viewport, legal text overflow-wrap, saved remove shrink-0, glass bar/nav/back-top 72%->82% readability. Nothing removed. Tests 94/94, CSS braces balanced; astro build not run (no node_modules/NODE_AUTH_TOKEN).

- 2027-01-01 five-app next pass: settings sheet search (28 rows filter by label/choices, no-match note, focus trap includes input/select); voice search result now actually filters tiles + shows clear + errors answer instead of silent dead tap; clear/Escape restores recents/pinned rows; pre-paint font/transition/error/analytics + RTL ar/ur. Nothing removed. Tests 95/95; astro build not run (no node_modules/NODE_AUTH_TOKEN).

- 2027-01-01 Ft slice: crazy GIF tiles repaired — mouse hover 2s no longer cancels on any move (start was 0,0), touch hold 2.5s party lingers 2.4s after release instead of vanishing, tap-suppression expires (700ms) so it cannot eat the next tap, long-press callout/selection/drag blocked; settings-sheet search pinned sticky under sheet head. Nothing removed. Tests 96/96; astro build not run (no node_modules/NODE_AUTH_TOKEN), Vercel capped until 05:30 IST.
- 2027-01-01 human go-through: crazy-tile hover no longer cancels when the mouse crosses the pin button over the tile corner (2s hover kept); pointercancel (scroll/OS gesture) and tab-hide stop the party outright instead of lingering; filter chips explicitly one-line nowrap + overscroll-contained. Hold 2.5s/hover 2s, login Google/GitHub/email verified. Nothing removed.
- 2027-01-01 human go-through 2: crazy GIF party — hover party no longer eats the click that opens the app (only touch-hold release suppressed), any scroll stops the party (hover included, never scroll-triggered), leaving via the pin corner releases (2s timer no longer fires off-tile), right-click menu free while merely hovering. Hold 2.5s touch / hover 2s mouse, big tiles, one-line filters, login Google/GitHub/email verified. Nothing removed. Tests 101/101.
