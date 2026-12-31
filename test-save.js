const assert = require('node:assert/strict');
const Session = require('./save');
const MF = require('./engine');
const phases = new Set();
for (let seed = 1; seed <= 5; seed++) {
  const game = Session.start(seed);
  for (;;) {
    const s = game.state;
    phases.add(s.phase);
    const restored = Session.decode(game.encode());
    assert.deepEqual(restored.state, s);
    if (s.phase === 'end') {
      assert.equal(s.total, 25);
      assert.deepEqual(MF.score(restored.state), MF.score(s));
      break;
    }
    let move;
    switch (s.phase) {
      case 'setup':
        assert.throws(() => game.play('setup', s.orgOptions[0], s.chiefOptions[0], []));
        assert.deepEqual(JSON.parse(game.encode()).moves, []);
        move = ['setup', s.orgOptions[0], s.chiefOptions[0], s.candidates.slice(0,4)];
        break;
      case 'play': move = ['act','運営',{mode:'draw'}]; break;
      case 'goal': move = ['goal',s.goalOptions[0]]; break;
      case 'trim': move = ['trim',s.hand.slice(8)]; break;
      default: move = ['resolve',s.candidates.slice(0,s.pendingKeep)];
    }
    assert.deepEqual(restored.play(...move), game.play(...move));
  }
}
assert.equal(phases.size, 7);
const valid = JSON.parse(Session.start(0).encode());
for (const patch of [{version:'old'}, {seed:-1}, {moves:[['constructor']]}, {moves:[['goal',1]]}])
  assert.throws(() => Session.decode(JSON.stringify({...valid,...patch})));
assert.throws(() => Session.decode('{'));
console.log('Save round trips:', ...phases);
