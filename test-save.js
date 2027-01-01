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

// 0d51cc2 の save.js で作成した補充途中のセーブ
const old=Session.decode('{"version":"V0.4.19R18-M1/1","seed":42,"moves":[["setup",2,0,["p5","p10","f5","p14"]],["act","運営",{"mode":"draw"}]]}');
assert.equal(old.state.rngState,1168486510);
assert.deepEqual(old.state.candidates,['p9','f7','p16']);
assert.deepEqual(Session.decode(old.encode()).state,old.state);
assert.throws(()=>Session.decode(JSON.stringify({...valid,version:'V0.4.19R18-M1/1'})),/混在/);
for (const packs of [[],[...valid.packs,{packId:'additional'}],[{...valid.packs[0],contentVersion:'2'}]])
  assert.throws(()=>Session.decode(JSON.stringify({...valid,packs})),/基本パック/);
assert.throws(()=>Session.decode(JSON.stringify({...valid,unclaimedTech:[]})),/盤面/);
assert.throws(()=>Session.decode(JSON.stringify({...valid,state:{...valid.state,rngState:42}})),/盤面/);
