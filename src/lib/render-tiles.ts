import type { HubConfig } from '@gokulsaraswat/config';
import { tileMeta } from './tile-meta';
import { tileSearchText } from './search';
import { resolveTileLink, type BuildTarget } from './tile-target';
import { monogramFor } from './grapheme';

/** Replaces the grid's children with one card per enabled, reachable tile. Uses textContent only, so config values can't inject markup. */
export function renderTiles(
  grid: HTMLElement,
  template: HTMLTemplateElement,
  config: HubConfig,
  target: BuildTarget = { native: false },
): void {
  const items = config.apps.flatMap((app) => {
    const tileLink = app.enabled ? resolveTileLink(app, target) : null;
    if (!tileLink) return [];
    const item = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
    item.dataset.appId = app.id;
    const link = item.querySelector('a')!;
    const meta = Object.hasOwn(tileMeta, app.id) ? tileMeta[app.id] : undefined;
    link.href = tileLink.href;
    if (tileLink.openInBrowser) {
      link.dataset.openInBrowser = '';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    if (meta) link.style.setProperty('--tile-accent', `var(${meta.accentVar})`);
    item.querySelector('.monogram')!.textContent = monogramFor(app.name);
    item.querySelector('.name')!.textContent = app.name;
    const description = item.querySelector<HTMLElement>('.description')!;
    item.dataset.search = tileSearchText(app.name, meta?.description ?? '');
    description.textContent = meta?.description ?? '';
    description.hidden = !meta?.description;
    const eye = item.querySelector<HTMLElement>('.eye');
    if (eye) eye.setAttribute('aria-label', `Preview ${app.name} (eye)`);
    const note = item.querySelector<HTMLElement>('.external-note');
    if (note) note.hidden = !tileLink.openInBrowser;
    return [item];
  });
  // A background refresh must not drop keyboard focus to <body> when the
  // focused tile still exists in the new list.
  const focusedItem = grid.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).closest<HTMLElement>('li[data-app-id]')
    : null;
  const focusedHref = focusedItem ? (document.activeElement as HTMLAnchorElement).href : null;
  // The pin button has no href: without this, a background refresh while
  // the pin was focused dropped keyboard focus to <body>.
  const focusedEye = !!(focusedItem && (document.activeElement as HTMLElement).classList.contains('eye'));
  const focusedPin = focusedItem && ((document.activeElement as HTMLElement).classList.contains('pin') || focusedEye);
  const focusedId = focusedItem?.dataset.appId;
  const gridFocused = document.activeElement === grid;
  grid.replaceChildren(...items);
  grid.setAttribute('aria-busy', 'false');
  if (focusedPin) {
    const pin = [...grid.querySelectorAll<HTMLButtonElement>('button.pin, button.eye')].find((b) => b.closest('li')?.dataset.appId === focusedId && b.classList.contains(focusedEye ? 'eye' : 'pin')) ?? [...grid.querySelectorAll<HTMLButtonElement>('button.pin')].find((b) => b.closest('li')?.dataset.appId === focusedId);
    if (pin) pin.focus({ preventScroll: true });
    else { grid.tabIndex = -1; grid.focus({ preventScroll: true }); }
  } else if (focusedHref) {
    // Two tiles can share one href (e.g. both open sign-in): match the
    // app id first so focus does not jump to the first duplicate.
    const links = [...grid.querySelectorAll<HTMLAnchorElement>('a.tile')];
    const match = links.find((link) => link.closest('li')?.dataset.appId === focusedId) ??
      links.find((link) => link.href === focusedHref);
    if (match) match.focus({ preventScroll: true }); // background refresh must not yank scroll
    else { grid.tabIndex = -1; grid.focus({ preventScroll: true }); }
  } else if (gridFocused) {
    grid.tabIndex = -1;
    grid.focus({ preventScroll: true });
  }
}
