import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PREFS, parsePrefs, resolveTheme, themeColor } from './prefs.ts';

test('defaults are dark soft-green normal contrast', () => {
  assert.deepEqual(parsePrefs(null), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs('junk'), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs({}), DEFAULT_PREFS);
});

test('junk values fall back per-field, valid ones round-trip', () => {
  const prefs = parsePrefs({ theme: 'system', accent: 'hotpink', contrast: 'high', glass: 'maybe', hideInstall: 'true', textSize: 'huge' });
  assert.equal(prefs.theme, 'system');
  assert.equal(prefs.accent, 'green');
  assert.equal(prefs.contrast, 'high');
  assert.equal(prefs.glass, 'on');
  assert.equal(prefs.hideInstall, 'true');
  assert.equal(prefs.textSize, 'medium');
  assert.equal(parsePrefs({ layout: 'list', sort: 'recent', hideRecent: 'true' }).layout, 'list');
  assert.equal(parsePrefs({ layout: 'masonry', sort: 'random' }).sort, 'default');
  assert.equal(parsePrefs({ hideFavourites: 'true', haptics: 'off' }).haptics, 'off');
  assert.equal(parsePrefs({ hideFavourites: 'yes', haptics: 'loud' }).hideFavourites, 'false');
  assert.equal(parsePrefs({ haptics: 'loud' }).haptics, 'on');
});

test('system theme resolves from the OS scheme', () => {
  const system = { ...DEFAULT_PREFS, theme: 'system' as const };
  assert.equal(resolveTheme(system, true), 'dark');
  assert.equal(resolveTheme(system, false), 'light');
  assert.equal(resolveTheme(DEFAULT_PREFS, false), 'dark');
  assert.equal(themeColor(system, false), '#f4f8f5');
  assert.equal(themeColor({ ...system, contrast: 'high' }, true), '#000000');
  assert.equal(themeColor({ ...system, contrast: 'high' }, false), '#ffffff');
});

test('hideDescriptions round-trips, junk falls back to shown', () => {
  assert.equal(parsePrefs({ hideDescriptions: 'true' }).hideDescriptions, 'true');
  assert.equal(parsePrefs({ hideDescriptions: 'yes' }).hideDescriptions, 'false');
  assert.equal(parsePrefs({}).hideDescriptions, 'false');
});
