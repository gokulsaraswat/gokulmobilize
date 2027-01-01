import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessLabel, explainAuthError, readAuthConfig, redirectTarget, safeAvatarUrl, stripAuthParams } from './account.ts';

test('auth config needs an https URL and an anon key', () => {
  assert.equal(readAuthConfig({}), null);
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'http://x.supabase.co', PUBLIC_SUPABASE_ANON_KEY: 'k' }), null);
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://x.supabase.co', PUBLIC_SUPABASE_ANON_KEY: ' ' }), null);
  assert.deepEqual(readAuthConfig({ PUBLIC_SUPABASE_URL: ' https://x.supabase.co/ ', PUBLIC_SUPABASE_ANON_KEY: 'k' }), { url: 'https://x.supabase.co', anonKey: 'k' });
  assert.deepEqual(readAuthConfig({ PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321', PUBLIC_SUPABASE_ANON_KEY: 'k' }), { url: 'http://127.0.0.1:54321', anonKey: 'k' });
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://', PUBLIC_SUPABASE_ANON_KEY: 'k' }), null);
});

test('auth config refuses a secret/service-role key in the public anon slot', () => {
  const jwt = (role: string) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.sig`;
  const env = (key: string) => readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://x.supabase.co', PUBLIC_SUPABASE_ANON_KEY: key });
  assert.equal(env('sb_secret_abc123'), null);
  assert.equal(env(jwt('service_role')), null);
  assert.equal(env('k'.repeat(4097)), null);
  assert.deepEqual(env(jwt('anon')), { url: 'https://x.supabase.co', anonKey: jwt('anon') });
  assert.deepEqual(env('sb_publishable_abc123'), { url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc123' });
});

test('redirect target drops query and hash', () => {
  assert.equal(redirectTarget({ origin: 'https://example.com', pathname: '/apps/' }), 'https://example.com/apps/');
});

test('stripAuthParams removes OAuth leftovers and keeps the rest', () => {
  assert.deepEqual(stripAuthParams('https://example.com/apps/?code=abc&state=s&tab=2#top'), { href: '/apps/?tab=2#top', error: null, changed: true });
  assert.deepEqual(stripAuthParams('https://example.com/apps/?error=access_denied&error_description=User+cancelled'), { href: '/apps/', error: 'Sign-in was cancelled.', changed: true });
  // Crafted error_description text is never shown verbatim.
  assert.equal(stripAuthParams('https://example.com/apps/?error=whatever&error_description=Send+money').error, 'Sign-in did not finish. Try again.');
  // Prototype keys must not resolve to Object members (function notice crash).
  for (const code of ['constructor', '__proto__', 'toString']) {
    assert.equal(stripAuthParams(`https://example.com/apps/?error=${code}`).error, 'Sign-in did not finish. Try again.');
  }
  // Token hash leftovers are stripped; plain anchors survive.
  assert.deepEqual(stripAuthParams('https://example.com/apps/#access_token=secret&refresh_token=secret2'), { href: '/apps/', error: null, changed: true });
  assert.deepEqual(stripAuthParams('https://example.com/apps/#top'), { href: '/apps/#top', error: null, changed: false });
  assert.deepEqual(stripAuthParams('https://example.com/apps/?tab=2'), { href: '/apps/?tab=2', error: null, changed: false });
});

test('access labels and error explanations', () => {
  assert.equal(accessLabel('admin'), 'Hub crew lead'); // never the Admin word in UI (Ft)
  assert.equal(accessLabel('pending'), 'Access pending approval');
  assert.equal(accessLabel('unknown'), 'Access status unavailable');
  assert.match(explainAuthError(new Error('Manual linking is disabled')), /Allow manual linking/);
  assert.match(explainAuthError(new Error('identity_already_exists')), /already linked/);
  assert.equal(explainAuthError(new Error('boom')), 'boom');
});

test('auth config rejects credentialed/path/query project URLs and spaced keys', () => {
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://user:pass@x.supabase.co', PUBLIC_SUPABASE_ANON_KEY: 'k' }), null);
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://x.supabase.co/auth/v1', PUBLIC_SUPABASE_ANON_KEY: 'k' }), null);
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://x.supabase.co?x=1', PUBLIC_SUPABASE_ANON_KEY: 'k' }), null);
  assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: 'https://x.supabase.co', PUBLIC_SUPABASE_ANON_KEY: 'a b' }), null);
  assert.match(explainAuthError(new Error('x'.repeat(400))), /…$/);
});

test('avatar URLs must be https and credential-free', () => {
  assert.equal(safeAvatarUrl('https://cdn.example.com/a.png'), 'https://cdn.example.com/a.png');
  assert.equal(safeAvatarUrl('https://user:pass@cdn.example.com/a.png'), null);
  assert.equal(safeAvatarUrl('http://cdn.example.com/a.png'), null);
  assert.equal(safeAvatarUrl('javascript:alert(1)'), null);
  assert.equal(safeAvatarUrl(42), null);
});

test('hash auth errors surface safely and bare sensitive keys are stripped', () => {
  assert.deepEqual(stripAuthParams('https://example.com/apps/#error=access_denied&error_description=x'),
    { href: '/apps/', error: 'Sign-in was cancelled.', changed: true });
  assert.deepEqual(stripAuthParams('https://example.com/apps/#access_token'),
    { href: '/apps/', error: null, changed: true });
  assert.equal(accessLabel('constructor' as never), 'Access status unavailable');
  assert.equal(explainAuthError({ message: 'boom' }), 'boom');
  assert.equal(explainAuthError({}), 'Unknown error');
  assert.equal(explainAuthError(''), 'Unknown error');
});

test('avatar private/intranet hosts rejected, public kept', () => {
  for (const u of ['https://127.0.0.1/a.png', 'https://10.0.0.5/a.png', 'https://192.168.1.1/a.png',
    'https://100.64.0.1/a.png', 'https://[::1]/a.png', 'https://[fd00::1]/a.png',
    'https://nas.local/a.png', 'https://box.internal/a.png', 'https://printer.home.arpa/a.png']) {
    assert.equal(safeAvatarUrl(u), null, u);
  }
  assert.equal(safeAvatarUrl('https://lh3.googleusercontent.com/a.png'), 'https://lh3.googleusercontent.com/a.png');
});

test('token query params stripped; error text control/bidi-cleaned', () => {
  assert.deepEqual(stripAuthParams('https://example.com/apps/?access_token=x&tab=2'),
    { href: '/apps/?tab=2', error: null, changed: true });
  assert.equal(explainAuthError(new Error('bad\u202egnp\n  thing')), 'bad gnp thing');
});

test('implicit-flow companion params stripped; intranet avatar hosts rejected', async () => {
  assert.deepEqual(stripAuthParams('https://example.com/apps/?expires_in=3600&token_type=bearer&tab=2'),
    { href: '/apps/?tab=2', error: null, changed: true });
  assert.deepEqual(stripAuthParams('https://example.com/apps/#expires_at=1&top=1'),
    { href: '/apps/#top=1', error: null, changed: true });
  for (const u of ['https://nas/a.png', 'https://box.home/a.png', 'https://box.corp/a.png', 'https://box.intranet/a.png']) {
    assert.equal(safeAvatarUrl(u), null, u);
  }
  const { bounded } = await import('./account.ts');
  assert.equal(await bounded(Promise.resolve(7), 1000, 'x'), 7);
  await assert.rejects(bounded(new Promise(() => {}), 10, 'timed out'), /timed out/);
});

test('auth config and avatars reject private/intranet/TEST-NET hosts, loopback dev kept', () => {
  for (const url of ['https://192.168.1.1', 'https://nas', 'https://box.intranet', 'https://192.0.2.1']) {
    assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_ANON_KEY: 'k' }), null, url);
  }
  assert.deepEqual(readAuthConfig({ PUBLIC_SUPABASE_URL: 'http://localhost:54321', PUBLIC_SUPABASE_ANON_KEY: 'k' }),
    { url: 'http://localhost:54321', anonKey: 'k' });
  for (const u of ['https://192.0.2.1/a.png', 'https://[64:ff9b::a9fe:a9fe]/a.png', 'https://[100::1]/a.png']) {
    assert.equal(safeAvatarUrl(u), null, u);
  }
});

test('dead/reserved auth and avatar hosts rejected; capText keeps surrogate pairs whole', async () => {
  for (const url of ['https://example.com:0', 'https://foo.onion', 'https://foo_bar.example.com']) {
    assert.equal(readAuthConfig({ PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_ANON_KEY: 'k' }), null, url);
  }
  for (const u of ['https://example.com:0/a.png', 'https://foo.onion/a.png', 'https://foo_bar.example.com/a.png']) {
    assert.equal(safeAvatarUrl(u), null, u);
  }
  const { capText } = await import('./account.ts');
  assert.equal(capText('ab\u{1F600}cd', 3), 'ab');
  assert.equal(capText('ab\u{1F600}cd', 4), 'ab\u{1F600}');
});
