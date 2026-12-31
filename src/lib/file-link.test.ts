import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileHref } from './file-link.ts';

test('native file links name the file, keep suffixes and external links', () => {
  assert.equal(fileHref('/faq'), '/faq.html');
  assert.equal(fileHref('/faq?x=1#top'), '/faq.html?x=1#top');
  assert.equal(fileHref('/'), '/index.html');
  assert.equal(fileHref('/already.html'), '/already.html');
  assert.equal(fileHref('https://example.com/faq'), 'https://example.com/faq');
  assert.equal(fileHref('mailto:a@example.com'), 'mailto:a@example.com');
});

test('backslash/control paths degrade instead of resolving off-origin', () => {
  assert.equal(fileHref('/\\evil.example/x'), '#');
  assert.equal(fileHref('/\t/evil.example'), '#');
});

test('protocol-relative and encoded-separator paths degrade to #', () => {
  assert.equal(fileHref('//evil.example/x'), '#');
  assert.equal(fileHref('/%2f%2fevil.example'), '#');
  assert.equal(fileHref('/faq?next=%2fhome'), '/faq.html?next=%2fhome');
});

test('encoded-control/overlong/double-encoded paths degrade to #', () => {
  for (const href of ['/a%01b', '/%c0%afevil.example', '/%252f%252fevil.example']) {
    assert.equal(fileHref(href), '#', href);
  }
});

test('backslash-leading, script-scheme and triple-encoded hrefs degrade to #', () => {
  for (const href of ['\\\\evil.example/x', '\\/evil.example/x', 'javascript:alert(1)',
      'java\tscript:alert(1)', 'data:text/html,x', '/%25252fevil.example', '/app/..%3b/admin']) {
    assert.equal(fileHref(href), '#', href);
  }
  assert.equal(fileHref('tel:+911234567890'), 'tel:+911234567890');
});
