import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSavedUrl, toSavedList } from './saved-items.ts';

test('keeps valid same-origin items, newest first', () => {
  const older = { url: '/blog/a', title: 'A', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' };
  const newer = { url: '/courses/b', title: 'B', kind: 'course', savedAt: '2026-10-30T00:00:00Z' };
  assert.deepEqual(toSavedList([older, newer]), [newer, older]);
});

test('saved portfolio paths resolve against the portfolio origin, not the hub', () => {
  assert.equal(resolveSavedUrl('/blog/a'), 'https://bestportofolio.vercel.app/blog/a');
  assert.equal(resolveSavedUrl('/courses/b?x=1'), 'https://bestportofolio.vercel.app/courses/b?x=1');
});

test('skips malformed and off-site items', () => {
  const bad = [
    null,
    { url: 'https://evil.example/x', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '//evil.example/x', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/blog/x', title: 'X', kind: 'video', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/blog/x', title: 'X', kind: 'blog', savedAt: 'not a date' },
  ];
  assert.deepEqual(toSavedList(bad), []);
});

test('backslash/tab tricks and blank titles are skipped; resolve never leaves the portfolio origin', () => {
  const bad = [
    { url: '/\\evil.example/x', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/\t/evil.example', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/blog/x', title: '  ', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
  ];
  assert.deepEqual(toSavedList(bad), []);
  assert.equal(resolveSavedUrl('/\\evil.example/x'), 'https://bestportofolio.vercel.app/');
});

test('duplicate urls keep the newest copy once', () => {
  const older = { url: '/blog/a', title: 'Old', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' };
  const newer = { url: '/blog/a', title: 'New', kind: 'blog', savedAt: '2026-10-30T00:00:00Z' };
  assert.deepEqual(toSavedList([older, newer]), [newer]);
});

test('oversized titles/urls are skipped and the list is capped', () => {
  const many = Array.from({ length: 250 }, (_, i) => ({
    url: `/blog/${i}`, title: `Post ${i}`, kind: 'blog', savedAt: new Date(1700000000000 + i * 1000).toISOString(),
  }));
  assert.equal(toSavedList(many).length, 200);
  assert.equal(toSavedList([{ url: '/blog/x', title: 't'.repeat(301), kind: 'blog', savedAt: '2026-01-01' }]).length, 0);
  assert.equal(toSavedList([{ url: '/blog/a b', title: 'x', kind: 'blog', savedAt: '2026-01-01' }]).length, 0);
});

test('far-future and bidi-spoofed rows are skipped, near-future kept', () => {
  const now = Date.parse('2026-12-31T00:00:00Z');
  const future = { url: '/blog/f', title: 'F', kind: 'blog', savedAt: '9999-01-01T00:00:00Z' };
  const skew = { url: '/blog/s', title: 'S', kind: 'blog', savedAt: '2026-12-31T12:00:00Z' };
  const bidi = { url: '/blog/b', title: 'Safe\u202egnp.exe', kind: 'blog', savedAt: '2026-12-30T00:00:00Z' };
  assert.deepEqual(toSavedList([future, skew, bidi], now), [skew]);
});

test('encoded traversal and bidi-mark titles are skipped', () => {
  const bad = [
    { url: '/blog/%2e%2e/admin', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/blog/a%2f..%2fadmin', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
    { url: '/blog/x', title: 'Safe\u200f title', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' },
  ];
  assert.deepEqual(toSavedList(bad), []);
  // A literal slug containing dots mid-segment is still a normal post.
  assert.equal(toSavedList([{ url: '/blog/v1.2-notes', title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' }]).length, 1);
});

test('encoded-control/overlong/double-encoded and ..; saved paths are skipped', () => {
  const bad = ['/blog/a%01b', '/%c0%afevil.example', '/%252f%252fevil.example', '/blog/..;/admin']
    .map((url) => ({ url, title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' }));
  assert.deepEqual(toSavedList(bad), []);
});

test('triple-encoded and ..%3b saved paths are skipped', () => {
  const bad = ['/%25252fevil.example', '/blog/..%3b/admin', '/blog/%2e%2e%3b/admin']
    .map((url) => ({ url, title: 'X', kind: 'blog', savedAt: '2026-10-01T00:00:00Z' }));
  assert.deepEqual(toSavedList(bad), []);
});
