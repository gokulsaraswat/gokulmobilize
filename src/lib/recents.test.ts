import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRecents, recordRecent, RECENTS_CAP } from './recents.ts';
test('recents: junk dropped, deduped, newest first, capped', () => {
  assert.deepEqual(parseRecents('junk'), []);
  assert.deepEqual(parseRecents([{id:'a',at:1},{id:'a',at:9},{id:'../x',at:5},{id:'b',at:'now'},null,{id:'c',at:3}]),
    [{id:'c',at:3},{id:'a',at:1}]);
  let list = parseRecents([]);
  for (let i = 0; i < 12; i++) list = recordRecent(list, 'app' + i, i + 1);
  assert.equal(list.length, RECENTS_CAP);
  assert.equal(list[0].id, 'app11');
  list = recordRecent(list, 'app5', 99);
  assert.equal(list[0].id, 'app5');
  assert.equal(list.filter((e) => e.id === 'app5').length, 1);
  assert.deepEqual(recordRecent(list, 'bad id!', 100), list);
});
