// Test-only stand-in for @gokulsaraswat/config (private GitHub Packages;
// absent in a plain checkout, which made hub-config.test.ts fail to even
// load). Mirrors the contract the store relies on: version 1, >=1 tile,
// typed tile fields, throw on anything else. The real zod parser is
// tested in the platform repo; production builds use the real package.
export function parseHubConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('hub config must be an object');
  if (input.version !== 1) throw new Error('hub config version must be 1');
  if (!Array.isArray(input.apps) || input.apps.length === 0) throw new Error('hub config needs at least one app');
  for (const app of input.apps) {
    if (!app || typeof app !== 'object') throw new Error('tile must be an object');
    if (typeof app.id !== 'string' || !app.id) throw new Error('tile id required');
    if (typeof app.name !== 'string' || !app.name) throw new Error('tile name required');
    if (typeof app.href !== 'string' || !app.href) throw new Error('tile href required');
    if (app.mode !== 'bundled' && app.mode !== 'remote') throw new Error('tile mode invalid');
    if (typeof app.enabled !== 'boolean') throw new Error('tile enabled must be boolean');
  }
  return input;
}
