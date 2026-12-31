const Session = (() => {
  const engine = typeof module === 'undefined' ? MF : require('./engine');
  const legacy = 'V0.4.19R18-M1/1';
  const version = 'V0.4.19R18-M1/2';
  const key = 'mythica-frontier.solo';
  const versions = [{packId:'core',schemaVersion:1,contentVersion:'1.0.0'}];
  const tech = Object.keys(engine.cards).filter(id=>engine.cards[id].type==='tech');
  function start(seed) {
    let state = engine.create(seed);
    const moves = [];
    function play(name, ...args) {
      if (!['setup','act','resolve','trim','goal','specialize'].includes(name))
        throw Error('不明な操作');
      // setup だけは盤面を直接更新する。
      state = engine[name](state, ...args) || state;
      moves.push([name, ...args]);
      return state;
    }
    function snapshot() {
      return {state, unclaimedTech:tech.filter(id=>!state.owned.includes(id))};
    }
    return {
      engine, snapshot,
      get state() { return state },
      play,
      encode: () => JSON.stringify({version,seed:state.seed,packs:versions,moves,...snapshot()})
    };
  }
  function decode(raw) {
    const data = JSON.parse(raw);
    const {version:v, seed, moves} = data;
    if (v !== version && v !== legacy) throw Error('非対応のセーブ形式');
    if (seed !== (seed >>> 0) || !Array.isArray(moves) || moves.length > 100)
      throw Error('不正なセーブ');
    if (v===legacy && ['state','packs','unclaimedTech'].some(k=>Object.hasOwn(data,k)))
      throw Error('旧形式と現在のセーブ情報が混在しています');
    const packs = v===legacy ? [{packId:'core',schemaVersion:1,contentVersion:'1.0.0'}] : data.packs;
    if (!Array.isArray(packs)) throw Error('パック情報がありません');
    const game = start(seed);
    if (JSON.stringify(versions)!==JSON.stringify(packs))
      throw Error('基本パック core 1.0.0 のみ再開可能です');
    for (const move of moves) game.play(...move);
    if (v===version && JSON.stringify(game.snapshot())!==JSON.stringify({state:data.state,unclaimedTech:data.unclaimedTech}))
      throw Error('保存した盤面と操作履歴が一致しません');
    return game;
  }
  return {start, decode, key};
})();
if (typeof module !== 'undefined') module.exports = Session;
