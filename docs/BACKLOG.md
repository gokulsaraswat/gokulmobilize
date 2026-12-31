# BACKLOG: gokulmobilize (MOB)

Rules: `RULES.md` section 4. Architecture: `docs/ARCHITECTURE.md`. Public-safe: no secrets, no employer material.
Priority: P0 broken/blocking or security, P1 important, P2 worthwhile, P3 nice to have.
Status: open, doing, blocked, done, dropped. Cross-repo: `needs:` waits on, `blocks:` is waited on by.

## Bugs
| ID | Title | Pri | Status | Needs/Blocks | Notes (where, repro, evidence) |
|---|---|---|---|---|---|
| MOB-B-006 | Offline, `/apps/<page>.html` shows the hub instead of the page | P3 | open | | Precache keys pages by clean URL (`/apps/faq`); Workbox does not strip `.html`, so `/apps/faq.html` hits `navigateFallback`. Online it serves the page. Nothing on the web links `.html`. Fix would precache each page twice (or map in a custom route). Repro: Chrome, SW active, offline, open `/apps/faq.html` -> "Apps". Found 2026-11-25 (phase B). |

## Improvements
| ID | Title | Pri | Status | Needs/Blocks | Notes |
|---|---|---|---|---|---|
| MOB-I-007 | UI pass notes (queued, 2026-12-31 audit): hub is light-only neutral, not dark-main soft-green (MOB-I-005); tiles are text cards with letter monograms, no icons; no search/filter (fine at 3 tiles, revisit when config grows); account menu + tiles + saved list + footer is the whole surface, no redundancy found | P2 | open | needs: MOB-I-001/I-005 design decision | One deliberate pass with Ft, not half-applied. |
| MOB-I-001 | UI/motion upgrade of hub (TileGrid, SavedList, Base) | P2 | open | pilot repo; master: PLT-I-001 | Prompt: docs/KICKOFF-PROMPT.md "UI UPGRADE ADD-ON". Note 2026-11-25 (phase A): motion and @formkit/auto-animate are NOT in package.json/lockfile (the earlier note was wrong). Verify: lint, test, build. |
| MOB-I-003 | Footer links are 24 px tall on touch (44 px preferred) | P2 | open | needs: platform `Footer` (ui) or a local override | Measured at 390 px mobile emulation: footer links 22-121 x 24 px. Tiles 138 px, Remove 44 px. |
| MOB-I-004 | Safe-area insets and theme colour | P2 | open | | theme-color/manifest colours done 2026-12-31 (#ffffff = light `--background`); still no `viewport-fit=cover`, no `env(safe-area-inset-*)`; matters for standalone PWA and Android edge-to-edge. Phase B check (2026-11-25): cosmetic only, no overlap: without `viewport-fit=cover` Capacitor 8 `SystemBars` (insetsHandling `css`) pads the WebView by the system-bar insets, and browsers letterbox standalone PWAs. Adding `cover` needs `env(safe-area-inset-*)` plus Capacitor's `--safe-area-inset-*` fallback; leave to the redesign (phase D). |
| MOB-I-005 | Dark theme / system theme | P2 | open | | `tokens.css` dark values sit under `.dark`, which nothing applies; the hub is light-only. Redesign (Atelier, theme system) covers it. |

## Features
| ID | Title | Pri | Status | Needs/Blocks | Notes |
|---|---|---|---|---|---|
| MOB-F-003 | Sign-in inside the Android app | P3 | open | | Web hub has it (MOB-F-002). Native needs OAuth in the system browser (`@capacitor/browser`; Google blocks embedded WebViews), a deep link back (e.g. `com.gokulsaraswat.gokulmobilize://auth/callback`, proposed in platform CONTRACTS), and PKCE exchange in the app. Until then the account menu is not built into the native app. |

## Ideas (unscoped, not committed to)
| ID | Idea | Pri | Status | Needs/Blocks | Notes |
|---|---|---|---|---|---|

## Tech debt
| ID | Title | Pri | Status | Needs/Blocks | Notes |
|---|---|---|---|---|---|
| MOB-D-001 | No Lighthouse / performance budget | P3 | open | | Lighthouse is not installed locally; baseline in docs/FEATURES.md uses CDP paint timings only. |

## Done (recent)
| ID | Title | Commit | Date |
|---|---|---|---|
| MOB-B-008 | Vercel alias `/apps/` 404: explicit rewrite + pinned build; prod `/apps/` 200 verified 2026-12-31 | f2312be | 2026-12-31 |
| MOB-B-005 | SavedList re-rendered on every visibilitychange: skip when signature unchanged | (this commit) | 2026-12-31 |
| MOB-B-007 | Native bundled tile href naming a file/query mangled: only append `/index.html` to bare paths | (this commit) | 2026-12-31 |
| MOB-I-006 | Empty state when no tile visible: "No apps to show yet." | (this commit) | 2026-12-31 |
| MOB-X-001 | Precache `config.mock.json` for first-ever offline visit | (this commit) | 2026-12-31 |
| MOB-D-003 | Removed unreferenced `.prompts.md` + blank `.claude-session.template.json`; hub config URL validated (blank/typo/non-https -> mock) and live-config failure falls back to mock uncached; manifest id/lang/theme/background + apple/mobile PWA meta | (this commit) | 2026-12-31 |
| MOB-D-002 | `.env.example` lists every variable name with comments, no values | branch `muse/perfect-state-2026-12-31` | 2026-12-31 |
| MOB-F-002 | Optional Google/GitHub sign-in on the web hub (shared contract, app `hub`): AccountMenu island, Connected accounts, access request | (this commit) | 2026-11-25 |
| MOB-B-001 | `build:native` / `android:sync` fail on Windows | 63b61bd | 2026-11-25 |
| MOB-B-002 | Skeleton cards look like empty white cards | e0e4020 | 2026-11-25 |
| MOB-B-003 | Failed first load keeps 5 pulsing skeletons and `aria-busy="true"` beside the error line | 55bf636 | 2026-11-25 |
| MOB-C-001 | Sign-in island (AccountMenu + Supabase client, 222 KB) was precached: install download 134.9 KB -> 357.2 KB | `perf(sw)` see WORKLOG | 2026-11-26 |
| MOB-B-004 | Returning to the tab re-rendered identical tiles and dropped keyboard focus to `<body>` | 06ced1c | 2026-11-25 |
| MOB-I-002 | Stop precaching the unused React client runtime (precache 23 files / 338.3 KB -> 22 / 122.8 KB) | f79db8a | 2026-11-25 |
