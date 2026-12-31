/** Number-key quick open: keys 1-9 open the nth visible tile. Pure + junk-safe. */
export function quickOpenIndex(key: unknown, visibleCount: unknown): number {
  if (typeof key !== 'string' || !/^[1-9]$/.test(key)) return -1;
  const count = typeof visibleCount === 'number' && Number.isFinite(visibleCount) ? Math.floor(visibleCount) : 0;
  const index = Number(key) - 1;
  return index < count ? index : -1;
}

/** True when the keystroke is typing, not a shortcut (inputs, editors, modifiers). */
export function isTypingTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: unknown; isContentEditable?: unknown };
  return el.isContentEditable === true || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}
