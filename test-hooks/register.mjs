import { register } from 'node:module';
// Resolve the private config package to the test stub only under `npm test`.
register('./hooks.mjs', import.meta.url);
