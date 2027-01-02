# gokulmobilize

Hub for all of Gokul's apps: one PWA page of app tiles at `/apps`, plus a Capacitor Android app that bundles the static apps for offline use. iOS users install the PWA (Add to Home Screen).

**Status (2026-10-31):**
- The web hub works offline as an installable PWA, with a "Saved for later" list. It is deployed on Vercel as `gokulmobilize`; sign-in and the live config stay off until their env vars below are set (bundled tiles until then).
- The signed Android APK **v0.1.0** is on [Releases](https://github.com/gokulsaraswat/gokulmobilize/releases).
- GSpace/Studio are placeholders until their builds are bundled.

What's next and how to resume: [WORKLOG.md](WORKLOG.md).

## Decided stack (2026-10-31)
- Hub: Astro 7 static output, a small vanilla-TS tile script, and `@gokulsaraswat/ui` components rendered at build time.
- Offline (web): Workbox service worker generated after the build (`scripts/build-sw.mjs`), plus an `idb-keyval` stale-while-revalidate store for `config.json`.
- Native: Capacitor 8.5 (pinned) + `@capacitor/browser` for remote apps. Android APK via GitHub Actions. iOS via PWA only; a free Xcode sideload is possible for the owner.
- Details and sources: [docs/RESEARCH-OPTIONS.md](docs/RESEARCH-OPTIONS.md).

## Path layout (one domain)
`/` portfolio · `/apps/` hub · `/admin` admin · `/gym` gym · `/gspace` GSpace (bundled in the app) · `/studio` Markdown Studio (bundled). The portfolio owns `/` and holds the rewrites.

## Run / build
Requirements: Node 24 (`.nvmrc`), plus `NODE_AUTH_TOKEN` (a GitHub token with `read:packages`) to install `@gokulsaraswat/*`. With the gh CLI: `gh auth refresh -h github.com -s read:packages`, then prefix installs with `NODE_AUTH_TOKEN=$(gh auth token)`.

| Command | What |
|---|---|
| `NODE_AUTH_TOKEN=... npm ci` | clean install from the lockfile |
| `npm run dev` | dev server at http://localhost:4321/apps |
| `npm run build` | static build to `dist/`, then `scripts/build-sw.mjs` writes `dist/sw.js` (Workbox precache) |
| `npm run generate-pwa-assets` | regenerate PWA icons from `public/favicon.svg` |
| `npm run preview` | serve `dist/` at http://localhost:4321/apps/ (the service worker covers `/apps/`) |
| `npm run build:native` | app build to `dist-native/` (base `/`, no service worker, file links), then `scripts/bundle-apps.mjs` copies `bundled/gspace`, `bundled/studio` or writes placeholders |
| `npm run android:sync` | `build:native` + `cap sync android` |
| `cd android && ./gradlew assembleDebug` | debug APK at `android/app/build/outputs/apk/debug/app-debug.apk` (needs JDK 21 as `JAVA_HOME` and `ANDROID_HOME=~/Library/Android/sdk`) |
| `npm run lint` | `astro check` (types + Astro diagnostics) |
| `npm test` | unit tests (Node test runner) |
| `npm run check:apk` | PWA + APK readiness check (manifest/icons/shortcuts, Capacitor, signing wiring; prints no secrets) |

## Environment variables
See [.env.example](.env.example): `NODE_AUTH_TOKEN` (install only), `PUBLIC_HUB_CONFIG_URL` (empty = bundled config), `PUBLIC_SUPABASE_URL` + `PUBLIC_SUPABASE_ANON_KEY` (empty = no sign-in menu), `PUBLIC_SITE_ORIGIN` (app build only; CI reads the repo variable `vars.PUBLIC_SITE_ORIGIN`), `PUBLIC_HUB_NATIVE` (set by `scripts/build-native.mjs`; never set it for the web build). All `PUBLIC_*` values are baked in at build time, so changing one on Vercel needs a redeploy.

## Android APK
- CI job `android` builds a debug APK on every push and uploads it as the artifact `gokulmobilize-debug-apk` (14 days). Install it by sideloading.
- App id is `com.gokulsaraswat.gokulmobilize`.
- **Release APK:** push a tag `vX.Y.Z` and the CI job `android-release` builds a signed APK and attaches it to that GitHub Release.
  - versionName = the tag; versionCode = the workflow run number, which always increases, so sideloaded updates install over older ones.
  - Requires 4 repo secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
  - Locally, the same values come from env vars (`ANDROID_KEYSTORE_PATH` instead of base64). Without them, `assembleRelease` gives an unsigned APK.
- The keystore never enters the repo. Losing it means installed apps can't be updated (Android requires the same signature).

## Deploy (Vercel)
- Project `gokulmobilize` (https://gokulmobilize.vercel.app). Framework: Astro. Install: `npm ci`. Build: `npm run build` (not plain `astro build`, which would skip `scripts/build-sw.mjs` and ship no service worker). Output: `dist`. Node: 24.x (`.nvmrc` / `engines`; keep the Vercel project setting on 24.x too). Framework/install/build/output are pinned in `vercel.json` so dashboard drift cannot change them.
- Env (names only): `NODE_AUTH_TOKEN` = a GitHub classic token with only `read:packages` (Production and Preview; without it `npm ci` fails with 401), `PUBLIC_SUPABASE_URL` + `PUBLIC_SUPABASE_ANON_KEY` for sign-in, and `PUBLIC_HUB_CONFIG_URL` once admin publishes config.json (until then the bundled config is served). Do not set `PUBLIC_HUB_NATIVE` or `PUBLIC_SITE_ORIGIN` for the web build.
- Supabase Auth must allow the OAuth redirect `https://gokulmobilize.vercel.app/apps/**` (plus `http://localhost:4321/apps/**` for local dev, and the portfolio domain's `/apps/**` once that rewrite exists).
- Astro `base: '/apps'` only prefixes URLs; it does not create `dist/apps/`. Files land at `dist/index.html`, `dist/<slug>.html`, `dist/sw.js`, so `vercel.json` redirects `/` and `/apps` to `/apps/`, rewrites `/apps/` to `/` explicitly and `/apps/:path*` to `/:path*` for everything else, and serves `sw.js` with `no-cache`. The portfolio (owner of `/`) rewrites `/apps/:path*` to `gokulmobilize.vercel.app/apps/:path*`.

## Docs
- This repo:
  - [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), [WORKLOG.md](WORKLOG.md)
  - [docs/CONTRACTS.md](docs/CONTRACTS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/RESEARCH-OPTIONS.md](docs/RESEARCH-OPTIONS.md) (decisions), [docs/KICKOFF-PROMPT.md](docs/KICKOFF-PROMPT.md)
- Master docs (all repos): [platform/docs](https://github.com/gokulsaraswat/platform/tree/main/docs): WORKLOG, CONTRACTS, REPO-KIT, PROMPTS.

## License
All rights reserved; see [LICENSE](LICENSE).
