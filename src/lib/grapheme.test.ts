import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstGrapheme, monogramFor } from './grapheme.ts';

test('first grapheme keeps flags, ZWJ sequences and combining marks whole', () => {
  assert.equal(firstGrapheme('Portfolio'), 'P');
  assert.equal(firstGrapheme('  GSpace'), 'G');
  assert.equal(firstGrapheme('\u{1F1EE}\u{1F1F3} India'), '\u{1F1EE}\u{1F1F3}');
  assert.equal(firstGrapheme('e\u0301clair'), 'e\u0301');
  assert.equal(firstGrapheme(''), '');
  assert.equal(firstGrapheme('   '), '');
});

test('monogram uppercases without expanding to two letters', () => {
  assert.equal(monogramFor('Portfolio'), 'P');
  assert.equal(monogramFor('ßeta'), 'S');
  assert.equal(monogramFor('\uFB00oo'), 'F');
  assert.equal(monogramFor(''), '?');
});
