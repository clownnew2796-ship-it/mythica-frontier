const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const core = require('./cards/core.json');
const source = fs.readFileSync(require.resolve('./engine'), 'utf8');
const save = fs.readFileSync(require.resolve('./save'), 'utf8');

// 合成データは試験用の独立した実行環境だけに注入する。
function load(rows) {
  const context = vm.createContext({require(path) {
    assert.equal(path, './cards/core.json');
    return rows;
  }});
  return vm.runInContext(source + '\n' + save + '\nSession', context);
}
assert.throws(() => load([...core, core[0]]), /重複/);
assert.throws(() => load([...core, {id:'bad',type:'discovery',region:'?'}]), /地域/);
assert.throws(() => load([...core, {id:'bad',type:'unknown'}]), /種別/);

for (const size of [50, 100, 300, 500]) {
  const rows = [...core];
  while (rows.length < size) {
    const i = rows.length;
    rows.push({...core[i % core.length], id:'sample-' + i});
  }
  const session = load(rows);
  const game = session.start(42);
  const initial = game.state;
  game.play('setup', initial.orgOptions[0], initial.chiefOptions[0], initial.candidates.slice(0,4));
  game.play('act', '運営', {mode:'draw'});
  const restored = session.decode(game.encode());
  assert.equal(restored.encode(), game.encode());
  const {state:s, unclaimedTech} = restored.snapshot();
  const ids = [...s.hand, ...s.candidates, ...s.marketOrder, ...s.decks.main, ...Object.values(s.discard).flat(),
    ...Object.values(s.regions).flat(), ...unclaimedTech];
  assert.deepEqual(ids.sort(), rows.map(c => c.id).sort());
  assert.equal(Object.keys(restored.engine.cards).length, size);
  console.log('Catalog and save OK', size);
}
