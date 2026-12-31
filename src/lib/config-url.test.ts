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
