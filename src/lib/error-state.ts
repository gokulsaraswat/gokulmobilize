/** Batch-4 error/offline honesty (pure, unit-tested). Offline only when
 *  the browser says so, "back" only after a real probe, diagnostics
 *  carry no URL/account/error text. Cached hub ≠ live apps: say so. */

export type ErrorKind = "offline" | "error" | "not-found";

export function classifyError(online: boolean): ErrorKind {
  return online ? "error" : "offline";
}

/** Retry cooldown: 0, 2s, 5s, 10s, capped 15s. No hammering. */
export function retryCooldownMs(attempt: number): number {
  const a = Number.isFinite(attempt) ? Math.max(0, Math.floor(attempt)) : 0;
  return [0, 2000, 5000, 10000][a] ?? 15000;
}

export function probeProvesBack(status: number | null): boolean {
  return typeof status === "number" && status >= 200 && status < 500;
}

export function honestCopy(kind: ErrorKind): { title: string; body: string; works: string } {
  if (kind === "offline") return {
    title: "Signal lost — party paused",
    body: "This device reports no connection. The cached app list still opens, but live apps cannot load until it returns.",
    works: "Saved items and settings on this device stay put. We probe for real before reloading — no fake “back online”.",
  };
  if (kind === "not-found") return {
    title: "Page not found",
    body: "That page wandered off. It may have moved, or the link may be mistyped — your saved items are untouched.",
    works: "All apps are one tap away — visitors welcome, progress saved on this device.",
  };
  return {
    title: "Apps couldn't load",
    body: "Something failed while loading. Your saved items and settings were not changed by this screen.",
    works: "Retry reloads this page only.",
  };
}

export function safeDiagnostics(kind: ErrorKind, attempt: number, online: boolean): string {
  return `G Mobilize ${kind} · online: ${online ? "yes" : "no"} · retries: ${Math.max(0, Math.floor(attempt) || 0)}`;
}

/** Embed preview honesty: only https app URLs may frame; a blocked
 *  frame (X-Frame-Options/CSP) must fall back to a plain open link,
 *  never a blank box pretending to preview. */
export function embeddableUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}

/** Excluded on purpose (broken/bad/harmful, labelled): blind auto-reload
 *  loops, fake back-online, navigateFallback masking the styled 404,
 *  blank blocked iframes, sound/vibration spam, blocking confetti. */
export const EXCLUDED = ["blind-auto-reload", "fake-back-online", "navigate-fallback-masks-404", "blank-blocked-iframe", "sound-vibration-spam", "blocking-confetti"] as const;
