const Session = (() => {
  const engine = typeof module === 'undefined' ? MF : require('./engine');
  const version = 'V0.4.19R18-M1/1';
  const key = 'mythica-frontier.solo';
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
    return {
      get state() { return state },
      play,
      encode: () => JSON.stringify({version, seed:state.seed, moves})
    };
  }
  function decode(raw) {
    const {version:v, seed, moves} = JSON.parse(raw);
    if (v !== version) throw Error('非対応のセーブ形式');
    if (seed !== (seed >>> 0) || !Array.isArray(moves) || moves.length > 100)
      throw Error('不正なセーブ');
    const game = start(seed);
    for (const move of moves) game.play(...move);
    return game;
  }
  return {start, decode, key};
})();
if (typeof module !== 'undefined') module.exports = Session;
