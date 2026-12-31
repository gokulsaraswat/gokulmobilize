import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTypingTarget, quickOpenIndex } from './quick-open.ts';
import { parsePrefs } from './prefs.ts';

test('quickOpenIndex: 1-9 within visible count only', () => {
  assert.equal(quickOpenIndex('1', 4), 0);
  assert.equal(quickOpenIndex('4', 4), 3);
  assert.equal(quickOpenIndex('5', 4), -1);
  assert.equal(quickOpenIndex('0', 9), -1);
  assert.equal(quickOpenIndex('a', 9), -1);
  assert.equal(quickOpenIndex(1, 9), -1);
  assert.equal(quickOpenIndex('1', Number.NaN), -1);
  assert.equal(quickOpenIndex('9', 20), 8);
});

test('isTypingTarget + hideQuickKeys pref junk-safe', () => {
  assert.equal(isTypingTarget({ tagName: 'INPUT' }), true);
  assert.equal(isTypingTarget({ isContentEditable: true }), true);
  assert.equal(isTypingTarget({ tagName: 'BODY' }), false);
  assert.equal(isTypingTarget(null), false);
  assert.equal(parsePrefs({ hideQuickKeys: 'true' }).hideQuickKeys, 'true');
  assert.equal(parsePrefs({ hideQuickKeys: 'yes' }).hideQuickKeys, 'false');
});
