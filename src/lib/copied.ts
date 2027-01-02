/** Copied items shown inside search (Spotlight-style actions). Device-local
 *  only: what YOU copied in this app, newest first, capped. Junk in storage
 *  is dropped, never thrown. Text is capped so a huge copy cannot bloat it. */
export interface CopiedItem { label: string; text: string; at: number }
export const COPIED_KEY = "hub-copied-items";
export const COPIED_MAX = 8;

export function parseCopied(value: unknown): CopiedItem[] {
  if (!Array.isArray(value)) return [];
  const out: CopiedItem[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const { label, text, at } = item as Partial<CopiedItem>;
    if (typeof text !== "string" || !text.trim()) continue;
    out.push({
      label: typeof label === "string" && label.trim() ? label.slice(0, 80) : text.slice(0, 80),
      text: text.slice(0, 2000),
      at: typeof at === "number" && Number.isFinite(at) ? at : 0,
    });
    if (out.length >= COPIED_MAX) break;
  }
  return out;
}

/** Newest first, same text moves to top instead of duplicating. */
export function recordCopied(items: readonly CopiedItem[], label: string, text: string, at: number): CopiedItem[] {
  if (!text.trim()) return [...items];
  return parseCopied([{ label, text, at }, ...items.filter((i) => i.text !== text)]);
}

export function filterCopied(items: readonly CopiedItem[], query: string): CopiedItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter((i) => `${i.label} ${i.text}`.toLowerCase().includes(q));
}

/** Only http(s) copied items get an Open action (no javascript:/data:). */
export function copiedLink(text: string): string | null {
  try {
    const url = new URL(text.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
