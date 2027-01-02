/** Display preferences (this device only). Validated on read: junk in storage
 *  falls back per-field instead of leaving settings half-on. The pre-paint
 *  inline script in Base.astro mirrors these whitelists. */
export interface HubPrefs {
  theme: 'dark' | 'light' | 'system';
  density: 'comfortable' | 'compact';
  textSize: 'small' | 'medium' | 'large';
  reduceMotion: 'true' | 'false';
  hideSaved: 'true' | 'false';
  accent: 'green' | 'teal' | 'amber' | 'violet' | 'rose' | 'sky' | 'lime' | 'orange' | 'pink' | 'cyan' | 'indigo' | 'slate';
  contrast: 'normal' | 'high';
  glass: 'on' | 'off';
  hideInstall: 'true' | 'false';
  hideShare: 'true' | 'false';
  layout: 'grid' | 'list';
  sort: 'default' | 'az' | 'recent';
  hideRecent: 'true' | 'false';
  hideFavourites: 'true' | 'false';
  haptics: 'on' | 'off';
  hideQuickKeys: 'true' | 'false';
  hideDescriptions: 'true' | 'false';
  openNewTab: 'true' | 'false';
  hideBottomNav: 'true' | 'false';
  hideTileFilters: 'true' | 'false';
  ambientGlow: 'true' | 'false';
  crazyTiles: 'true' | 'false';
  notifications: 'true' | 'false';
  language: string;
  analytics: 'true' | 'false';
  fontFamily: 'system' | 'rounded' | 'serif' | 'mono';
  transitionStyle: 'spring' | 'smooth' | 'fade' | 'none';
  errorStyle: 'crazy' | 'calm';
  hideVisualizers: 'true' | 'false';
  visualizersPos: 'apps' | 'saved';
}

export const PREFS_KEY = 'hub-prefs';

export const DEFAULT_PREFS: HubPrefs = {
  theme: 'dark',
  density: 'comfortable',
  textSize: 'medium',
  reduceMotion: 'false',
  hideSaved: 'false',
  accent: 'green',
  contrast: 'normal',
  glass: 'on',
  hideInstall: 'false',
  hideShare: 'false',
  layout: 'grid',
  sort: 'default',
  hideRecent: 'false',
  hideFavourites: 'false',
  haptics: 'on',
  hideQuickKeys: 'false',
  hideDescriptions: 'false',
  openNewTab: 'false',
  hideBottomNav: 'false',
  hideTileFilters: 'false',
  ambientGlow: 'true',
  crazyTiles: 'true',
  notifications: 'false',
  language: 'en', // English primary
  analytics: 'true',
  fontFamily: 'system',
  transitionStyle: 'spring',
  errorStyle: 'crazy',
  hideVisualizers: 'false',
  visualizersPos: 'apps',
};

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

export function parsePrefs(raw: unknown): HubPrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof HubPrefs, unknown>>;
  return {
    theme: pick(p.theme, ['dark', 'light', 'system'], DEFAULT_PREFS.theme),
    density: pick(p.density, ['comfortable', 'compact'], DEFAULT_PREFS.density),
    textSize: pick(p.textSize, ['small', 'medium', 'large'], DEFAULT_PREFS.textSize),
    reduceMotion: pick(p.reduceMotion, ['true', 'false'], DEFAULT_PREFS.reduceMotion),
    hideSaved: pick(p.hideSaved, ['true', 'false'], DEFAULT_PREFS.hideSaved),
    accent: pick(p.accent, ['green', 'teal', 'amber', 'violet','rose','sky','lime','orange','pink','cyan','indigo','slate'], DEFAULT_PREFS.accent),
    contrast: pick(p.contrast, ['normal', 'high'], DEFAULT_PREFS.contrast),
    glass: pick(p.glass, ['on', 'off'], DEFAULT_PREFS.glass),
    hideInstall: pick(p.hideInstall, ['true', 'false'], DEFAULT_PREFS.hideInstall),
    hideShare: pick(p.hideShare, ['true', 'false'], DEFAULT_PREFS.hideShare),
    layout: pick(p.layout, ['grid', 'list'], DEFAULT_PREFS.layout),
    sort: pick(p.sort, ['default', 'az', 'recent'], DEFAULT_PREFS.sort),
    hideRecent: pick(p.hideRecent, ['true', 'false'], DEFAULT_PREFS.hideRecent),
    hideFavourites: pick(p.hideFavourites, ['true', 'false'], DEFAULT_PREFS.hideFavourites),
    haptics: pick(p.haptics, ['on', 'off'], DEFAULT_PREFS.haptics),
    hideQuickKeys: pick(p.hideQuickKeys, ['true', 'false'], DEFAULT_PREFS.hideQuickKeys),
    hideDescriptions: pick(p.hideDescriptions, ['true', 'false'], DEFAULT_PREFS.hideDescriptions),
    openNewTab: pick(p.openNewTab, ['true', 'false'], DEFAULT_PREFS.openNewTab),
    hideBottomNav: pick(p.hideBottomNav, ['true', 'false'], DEFAULT_PREFS.hideBottomNav),
    hideTileFilters: pick(p.hideTileFilters, ['true', 'false'], DEFAULT_PREFS.hideTileFilters),
    ambientGlow: pick(p.ambientGlow, ['true', 'false'], DEFAULT_PREFS.ambientGlow),
    crazyTiles: pick(p.crazyTiles, ['true', 'false'], DEFAULT_PREFS.crazyTiles),
    notifications: pick(p.notifications, ['true', 'false'], DEFAULT_PREFS.notifications),
    language: typeof p.language === 'string' && (/^[a-z]{2,3}$/.test(p.language) || p.language === 'auto') ? p.language : 'en',
    analytics: pick(p.analytics, ['true', 'false'], DEFAULT_PREFS.analytics),
    fontFamily: pick(p.fontFamily, ['system', 'rounded', 'serif', 'mono'], DEFAULT_PREFS.fontFamily),
    transitionStyle: pick(p.transitionStyle, ['spring', 'smooth', 'fade', 'none'], DEFAULT_PREFS.transitionStyle),
    errorStyle: pick(p.errorStyle, ['crazy', 'calm'], DEFAULT_PREFS.errorStyle),
    hideVisualizers: pick(p.hideVisualizers, ['true', 'false'], DEFAULT_PREFS.hideVisualizers),
    visualizersPos: pick(p.visualizersPos, ['apps', 'saved'], DEFAULT_PREFS.visualizersPos),
  };
}

/** The theme actually painted: "system" follows the OS scheme. */
export function resolveTheme(prefs: HubPrefs, systemDark: boolean): 'dark' | 'light' {
  return prefs.theme === 'system' ? (systemDark ? 'dark' : 'light') : prefs.theme;
}

export function themeColor(prefs: HubPrefs, systemDark: boolean): string {
  const resolved = resolveTheme(prefs, systemDark);
  if (prefs.contrast === 'high') return resolved === 'light' ? '#ffffff' : '#000000';
  return resolved === 'light' ? '#f4f8f5' : '#0d1512';
}


/** New-tab opening applies only to cross-origin https app links: same-origin
 *  paths and junk hrefs stay in this tab (native in-app-browser links are
 *  handled by their own click path and never get a target). */
export function opensInNewTab(prefs: HubPrefs, href: string, origin: string): boolean {
  if (prefs.openNewTab !== 'true') return false;
  try {
    const url = new URL(href, origin);
    return url.protocol === 'https:' && url.origin !== new URL(origin).origin;
  } catch {
    return false;
  }
}
