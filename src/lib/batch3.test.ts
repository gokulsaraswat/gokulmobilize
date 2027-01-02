import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const base = read('../layouts/Base.astro');

test('GSpace directory in settings, GSpace first, chip links 44px', () => {
  const row = base.match(/GSpace directory[\s\S]*?<\/div>/)?.[0] ?? '';
  assert.ok(row.indexOf('GSpace</a>') < row.indexOf('InkForge</a>'));
  assert.match(row, /g-space-mauve\.vercel\.app/);
  assert.match(base, /\.chips \.sheet-link \{[^}]*min-height: 2\.75rem/);
});

test('course progress summary reads the real saved store', () => {
  assert.match(base, /sheet-courses/);
  assert.match(base, /import\('\.\.\/lib\/saved-items'\)/);
  assert.match(base, /kind === 'course'/);
  assert.match(base, /syncCourseSummary\(\);/);
});

test('resume/inbox/sync entry opens G Crew Care, no Admin word, no quiz', () => {
  assert.match(base, /admin-eta-six-83\.vercel\.app\/care/);
  assert.match(base, /Resume · inbox · sync/);
  assert.doesNotMatch(base.match(/Resume · inbox · sync[\s\S]*?<\/div>/)?.[0] ?? '', /Admin/);
  assert.doesNotMatch(base, /quiz/i);
});

test('performance check: real nav timing + resources, graded, on tap only', () => {
  assert.match(base, /sheet-perf/);
  assert.match(base, /getEntriesByType\('navigation'\)/);
  assert.match(base, /getEntriesByType\('resource'\)/);
  assert.match(base, /very slow/);
});
