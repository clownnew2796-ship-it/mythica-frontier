const assert=require('node:assert/strict');const M=require('./engine');
// main 8c1f1fb の全カード・全手番の盤面と得点を順番も含めて比較する。
const trace = require('node:crypto').createHash('sha256');
trace.update(JSON.stringify(M.cards));
const allIds = Object.keys(M.cards).sort();
const tech = allIds.filter(id => M.cards[id].type === 'tech');
function invariant(s) {
  const unclaimed = tech.filter(id => !s.owned.includes(id));
  const ids = [...s.hand, ...s.owned, ...s.findings, ...s.archived, ...s.candidates,
    ...Object.values(s.decks).flat(), ...Object.values(s.discard).flat(),
    ...s.marketOrder, ...Object.values(s.regions).flat(), ...unclaimed];
  assert.deepEqual(ids.sort(), allIds);
  for (const [type, view] of Object.entries(s.market))
    assert.deepEqual(view, s.marketOrder.filter(id => M.cards[id].type === type));
  assert(s.marketOrder.length <= 6 && s.g >= 0 && s.k >= 0);
  trace.update(JSON.stringify([s,M.score(s)]));
}
let s=M.create(1);assert.equal(s.marketOrder.length,6);assert.equal(s.candidates.length,8);M.setup(s,s.orgOptions[0],s.chiefOptions[0],s.candidates.slice(0,4));let id=s.marketOrder[0],type=M.cards[id].type,a=type==='person'?'招聘':'整備';s.g=99;let snapshot=JSON.stringify(s);assert.throws(()=>M.act(s,a,{ids:[id]}),/強化面/);assert.equal(JSON.stringify(s),snapshot);s.order=['招聘','整備','運営','探査','研究'];let x=M.act(s,'運営',{mode:'market',marketId:id});assert(x.hand.includes(id)&&!x.marketOrder.includes(id));assert.equal(x.g,98);invariant(x);s.order=['運営','招聘','整備','探査','研究'];assert.throws(()=>M.act(s,'運営',{mode:'market',marketId:id}));s.upgrades[a]=M.upgrades[a][0].id;let y=M.act(s,a,{ids:[id]});assert(y.owned.includes(id));invariant(y);
let r=[];let markets=0;for(let seed=1;seed<=100;seed++){let s=M.create(seed);let first=s.candidates.slice(0,4);M.setup(s,s.orgOptions[0],s.chiefOptions[0],first);while(s.phase!=='end'){invariant(s);if(s.phase==='goal'){s=M.goal(s,s.goalOptions[0]);continue}if(s.phase==='trim'){s=M.trim(s,s.hand.slice(0,s.hand.length-8));continue}if(s.phase!=='play'){s=M.resolve(s,s.candidates.slice(0,s.pendingKeep));continue}if(M.upgradeAvailable(s)){let a=['招聘','整備','運営'].find(a=>!M.specialization(s,a));if(a)s=M.specialize(s,a,M.upgrades[a][0].id)}let done=false;for(let a of [...s.order].reverse()){let cap=M.capacity(s,a),o=[];if(a==='運営'){if(s.hand.length<3&&s.g>=4)o.push({mode:'draw'});o.push({mode:'money'})}else if(a==='探査'){for(let region of M.regions){let n=Math.min(cap,s.regions[region].length,5-s.findings.length);if(n)o.push({region,n})}}else if(a==='研究'){let ids=[...s.findings,...Object.keys(M.cards).filter(id=>M.canTech(s,id))].filter(id=>M.cards[id].cost<=s.k).slice(0,cap);while(ids.length){o.push({ids:[...ids]});ids.pop()}let pub=s.owned.filter(id=>M.cards[id].type==='discovery'&&!s.published.includes(id)&&s.projects[M.cards[id].region]<2);if(pub.length)o.push({ids:pub.slice(0,1),publish:true})}else{let t=a==='招聘'?'person':'facility';let ids=[...s.hand.filter(id=>M.cards[id].type===t),...(M.specialization(s,a)?s.market[t]:[])].filter(id=>M.cost(s,id)<=s.g).slice(0,cap);while(ids.length){o.push({ids:[...ids]});ids.pop()}}for(let opt of o){let n;try{n=M.act(s,a,opt)}catch{continue}assert.equal(n.total,s.total+1);markets+=(opt.ids||[]).filter(id=>s.marketOrder.includes(id)).length;s=n;done=true;break}if(done)break}assert(done)}invariant(s);assert.equal(s.total,25);r.push({owned:s.owned.length,score:M.score(s).total})}console.log(JSON.stringify({games:r.length,turns:2500,meanOwned:r.reduce((a,b)=>a+b.owned,0)/r.length,meanScore:r.reduce((a,b)=>a+b.score,0)/r.length,directMarketUses:markets},null,2));
assert.equal(trace.digest('hex'), '9ee4f25cc356034d79f2bf3a4166bfd17b6ed4084d8f12bfec893dcbc53f9a1d');
