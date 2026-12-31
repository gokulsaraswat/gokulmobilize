import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTileLink } from './tile-target.ts';

const web = { native: false };
const app = { native: true, siteOrigin: 'https://example.com' };

test('web: paths stay as they are, external opens in a browser', () => {
  assert.deepEqual(resolveTileLink({ href: '/gym', mode: 'remote' }, web), { href: '/gym', openInBrowser: false });
  assert.deepEqual(resolveTileLink({ href: 'https://x.dev', mode: 'external' }, web), { href: 'https://x.dev/', openInBrowser: true });
});

test('native: bundled stays local, remote goes to the site origin in the browser', () => {
  assert.deepEqual(resolveTileLink({ href: '/gspace', mode: 'bundled' }, app), { href: '/gspace/index.html', openInBrowser: false });
  assert.deepEqual(resolveTileLink({ href: '/', mode: 'remote' }, app), { href: 'https://example.com/', openInBrowser: true });
  assert.deepEqual(resolveTileLink({ href: '/admin', mode: 'remote' }, app), { href: 'https://example.com/admin', openInBrowser: true });
});

test('native without a site origin hides remote tiles', () => {
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true }), null);
});

test('native: bundled href naming a file or carrying a query is not mangled', () => {
  assert.equal(resolveTileLink({ href: '/gspace/index.html', mode: 'bundled' }, app)?.href, '/gspace/index.html');
  assert.equal(resolveTileLink({ href: '/studio?x=1', mode: 'bundled' }, app)?.href, '/studio/index.html?x=1');
  assert.equal(resolveTileLink({ href: '/gspace/', mode: 'bundled' }, app)?.href, '/gspace/index.html');
});

test('native: invalid or non-https site origin hides remote tiles instead of throwing', () => {
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true, siteOrigin: 'not a url' }), null);
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true, siteOrigin: 'http://example.com' }), null);
});

test('bundled query+hash suffix survives whole', () => {
  assert.equal(resolveTileLink({ href: '/studio?x=1#top', mode: 'bundled' }, app)?.href, '/studio/index.html?x=1#top');
});

test('external and remote links cannot leave https or the site origin', () => {
  assert.equal(resolveTileLink({ href: 'javascript:alert(1)', mode: 'external' }, web), null);
  assert.equal(resolveTileLink({ href: 'https://user:pass@x.dev/', mode: 'external' }, web), null);
  assert.equal(resolveTileLink({ href: 'https://evil.example/phish', mode: 'remote' }, app), null);
  assert.equal(resolveTileLink({ href: '//evil.example/phish', mode: 'remote' }, app), null);
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true, siteOrigin: 'https://user:pass@example.com' }), null);
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true, siteOrigin: 'ftp://localhost' }), null);
});

test('web/native bundled+remote hrefs must be same-origin paths, even unvalidated', () => {
  for (const href of ['javascript:alert(1)', '//evil.example/x', '/\\evil.example/x', 'https://evil.example/x', '/a b', '/../admin', '/%2e%2e/admin', 'relative']) {
    assert.equal(resolveTileLink({ href, mode: 'remote' }, web), null, href);
    assert.equal(resolveTileLink({ href, mode: 'bundled' }, app), null, href);
  }
  assert.deepEqual(resolveTileLink({ href: '/gym', mode: 'bundled' }, web), { href: '/gym', openInBrowser: false });
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' }, { native: true, siteOrigin: 'https://example.com/apps' }), null);
});

test('encoded slash/backslash/NUL in a local path is rejected', () => {
  for (const href of ['/a%2f..%2fadmin', '/a%5c..%5cadmin', '/a%00b', '/%2e%2e%2fadmin']) {
    assert.equal(resolveTileLink({ href, mode: 'remote' }, web), null, href);
  }
  assert.deepEqual(resolveTileLink({ href: '/blog/caf%C3%A9?next=%2fhome', mode: 'remote' }, web),
    { href: '/blog/caf%C3%A9?next=%2fhome', openInBrowser: false });
});

test('dot segments in the query do not reject a clean path', () => {
  assert.deepEqual(resolveTileLink({ href: '/search?next=/../admin', mode: 'remote' }, web),
    { href: '/search?next=/../admin', openInBrowser: false });
  assert.equal(resolveTileLink({ href: '/../admin?next=/home', mode: 'remote' }, web), null);
});

test('external/remote tiles never point at private/intranet hosts (platform parity)', () => {
  for (const href of ['https://192.168.1.1/admin', 'https://10.0.0.5/', 'https://nas/admin',
      'https://box.intranet/', 'https://box.home/', 'https://[fd00::1]/',
      'https://192.0.2.1/', 'https://router.lan/']) {
    assert.equal(resolveTileLink({ href, mode: 'external' }, web), null, href);
  }
  assert.equal(resolveTileLink({ href: '/gym', mode: 'remote' },
    { native: true, siteOrigin: 'https://192.168.1.1' }), null);
  // Loopback dev tiles/origins stay allowed.
  assert.deepEqual(resolveTileLink({ href: 'http://localhost:4321/', mode: 'external' }, web),
    { href: 'http://localhost:4321/', openInBrowser: true });
});

test('encoded-control/overlong/double-encoded and ..; local paths are rejected', () => {
  for (const href of ['/a%01b', '/a%7fb', '/%c0%afevil.example', '/%252f%252fevil.example',
      '/blog/..;/admin', '/blog/%2e%2e;/admin']) {
    assert.equal(resolveTileLink({ href, mode: 'remote' }, web), null, href);
  }
});

test('dead/reserved external hosts and triple-encoded/..%3b paths rejected', () => {
  for (const href of ['https://example.com:0/', 'https://foo_bar.example.com/', 'https://example..com/',
      'https://foo.onion/', 'https://foo.invalid/', `https://${'a'.repeat(64)}.example.com/`]) {
    assert.equal(resolveTileLink({ href, mode: 'external' }, web), null, href);
  }
  for (const href of ['/%25252fevil.example', '/app/..%3b/admin', '/app/%2e%2e%3b/admin']) {
    assert.equal(resolveTileLink({ href, mode: 'remote' }, web), null, href);
  }
  assert.deepEqual(resolveTileLink({ href: 'https://example.com:8443/', mode: 'external' }, web),
    { href: 'https://example.com:8443/', openInBrowser: true });
});
