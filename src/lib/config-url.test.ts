import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveConfigUrls } from './config-url.ts';

test('unset, blank or invalid hub config URL uses the bundled mock', () => {
  for (const value of [undefined, '', '   ', 'not a url', 'http://example.com/config.json', 'javascript:alert(1)']) {
    assert.deepEqual(resolveConfigUrls(value, '/apps'), { primary: '/apps/config.mock.json' }, String(value));
  }
});

test('valid https hub config URL is primary with the mock as fallback', () => {
  assert.deepEqual(resolveConfigUrls(' https://x.supabase.co/storage/v1/object/public/public-config/hub/config.json ', '/apps/'), {
    primary: 'https://x.supabase.co/storage/v1/object/public/public-config/hub/config.json',
    fallback: '/apps/config.mock.json',
  });
  assert.equal(resolveConfigUrls('http://localhost:4321/config.json', '/apps').primary, 'http://localhost:4321/config.json');
});

test('credentialed hub config URL falls back to the bundled mock', () => {
  assert.deepEqual(resolveConfigUrls('https://user:pass@example.com/config.json', '/apps'), { primary: '/apps/config.mock.json' });
});

test('fragment in hub config URL falls back to the bundled mock', () => {
  assert.deepEqual(resolveConfigUrls('https://example.com/config.json#frag', '/apps'), { primary: '/apps/config.mock.json' });
});

test('private/intranet hub config hosts fall back to the bundled mock', () => {
  for (const value of ['https://192.168.1.1/config.json', 'https://nas/config.json',
      'https://box.intranet/config.json', 'https://[fd00::1]/config.json']) {
    assert.deepEqual(resolveConfigUrls(value, '/apps'), { primary: '/apps/config.mock.json' }, value);
  }
});

test('dead/reserved hub config hosts fall back to the bundled mock', () => {
  for (const value of ['https://example.com:0/config.json', 'https://foo_bar.example.com/config.json',
      'https://foo.onion/config.json', 'https://example..com/config.json']) {
    assert.deepEqual(resolveConfigUrls(value, '/apps'), { primary: '/apps/config.mock.json' }, value);
  }
});

test('over-253-char FQDN config host falls back to the bundled mock', () => {
  const host = `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(63)}.example.com`;
  assert.deepEqual(resolveConfigUrls(`https://${host}/config.json`, '/apps'), { primary: '/apps/config.mock.json' });
});
