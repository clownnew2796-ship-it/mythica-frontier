let game=Session.start(),s=game.state,selected=[],org=s.orgOptions[0],chief=s.chiefOptions[0],action=null,region='森',quantity=1,pref='person',mode='money',publish=false,donor='',target='',exchange='',recover='',extra='',alternate='',bypass='',error='';const $=x=>document.querySelector(x);const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const label={recruit:'招聘',build:'整備',research:'研究完成',discover:'発見',operate:'運営',publish:'公開',gainG:'資金獲得',gainK:'知識獲得',tech:'技術獲得',draw:'ドロー'};const unit={g:'資金',k:'知識',draw:'ドロー'};function description(c){return c.prod?(c.prod[0]==='prodG'?'資金':'知識')+'生産＋'+c.prod[1]:c.trigger?`${label[c.trigger[0]]}時${c.trigger[1]==='*'?'':`（${c.trigger[1].replaceAll('|','／')}）`}：${unit[c.trigger[2]]}＋${c.trigger[3]}（1手番1回）`:c.req?'条件：'+c.req.join('・')+'各1タグ＋対応属性の研究成果1枚':'地域：'+c.region}
function card(id,clickable=true){const c=MF.cards[id];const cost=['person','facility'].includes(c.type)?MF.cost(s,id)+' G':MF.cost(s,id)+' 知識';return `<button class="item ${selected.includes(id)?'selected':''}" ${clickable?`onclick="toggle('${id}')"`:'disabled'}><div class="small">${esc({person:'人物',facility:'施設',discovery:'発見物',tech:'技術'}[c.type])}　${cost}　◆${c.vp}</div><strong>${esc(c.name)}</strong><div class="tags">${c.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><small>${esc(description(c))}</small>${c.power?`<small class="power">${esc(c.power)}${s.owned.includes(id)?(MF.powerReady(s,id)?'（使用可能）':'（使用済み）'):''}</small>`:''}${c.endBonus?`<small>終了時：自身以外の${c.endBonus.type==='person'?'人物':'施設'}${c.endBonus.per}枚につき1点（最大${c.endBonus.max}）</small>`:''}</button>`}
function cards(ids,click=true){return `<div class="cards">${ids.length?ids.map(id=>!phone.matches||!click?card(id,click):`<div class="tile">${card(id)}<a href="#info" class="infoLink" aria-label="${esc(MF.cards[id].name)}の詳細" onclick="showInfo('カード詳細',card('${id}',false));return false">詳細</a></div>`).join(''):'<p class="muted">なし</p>'}</div>`}
function toggle(id){if(selected.includes(id))selected=selected.filter(x=>x!==id);else selected.push(id);if(selected.includes(donor))donor='';if(!selected.includes(target))target=selected[0]||'';render()}
function optionList(ids,value){return ids.map(id=>`<option value="${id}" ${id===value?'selected':''}>${esc(MF.cards[id].name)}</option>`).join('')}
function transferUI(){if(!['整備','研究'].includes(action)||publish)return '';let pool=action==='整備'?s.hand.filter(id=>MF.cards[id].type==='facility'):s.findings;pool=pool.filter(id=>!selected.includes(id));let targets=selected.filter(id=>action==='整備'?MF.cards[id].type==='facility':s.findings.includes(id)&&MF.cards[id].cost>1);if(!pool.length||!targets.length){donor='';target='';return ''}if(!pool.includes(donor))donor='';if(!targets.includes(target))target=targets[0];return `<h4>${action==='整備'?'設計転用（最大2 G軽減）':'資料転用（知識1軽減）'}</h4><p class="muted">1行動1枚まで。転用したカードは展開されません。通常支払額は最低1。</p><label>転用するカード <select onchange="donor=this.value;render()"><option value="">転用しない</option>${optionList(pool,donor)}</select></label>${donor?`<label>軽減対象 <select onchange="target=this.value;render()">${optionList(targets,target)}</select></label><p>${esc(MF.cards[target].name)}：${MF.cost(s,target)} → ${MF.transferCost(s,target,true)}（軽減は処理順で変動）</p>`:''}`}
function powerUI(){let h='';if(['招聘','整備'].includes(action)){let pool=s.hand.filter(id=>!selected.includes(id)&&id!==donor&&MF.canExtra(s,action,id));if(!pool.includes(extra))extra='';if(pool.length)h+=`<h4>無料追加展開（通常枠とは別）</h4><label>手札から1枚 <select onchange="extra=this.value;render()"><option value="">使わない</option>${optionList(pool,extra)}</select></label><p class="muted">通常展開1枚以上が必要。各ラウンド1回。</p>`;let alt=selected.filter(id=>MF.cost(s,id)>=2);if(!alt.includes(alternate))alternate='';if(MF.powerReady(s,'t5')&&s.k>=1&&alt.length)h+=`<h4>代替支払い</h4><label>資金2 Gを知識1に変更 <select onchange="alternate=this.value;render()"><option value="">使わない</option>${optionList(alt,alternate)}</select></label><p class="muted">軽減後の支払額が2 G以上の場合のみ。</p>`;else alternate=''}else if(action==='研究'&&!publish){let pool=selected.filter(id=>MF.canTech(s,id,true)&&!MF.canTech(s,id));if(!pool.includes(bypass))bypass='';if(pool.length)h+=`<h4>不足属性を無視</h4><label>対象技術 <select onchange="bypass=this.value;render()"><option value="">使わない</option>${optionList(pool,bypass)}</select></label><p class="muted">不足属性1種類のみ。研究成果・費用は必要。</p>`}return h}
function upgradeUI(){let left=MF.upgradeAvailable(s),count=Object.keys(s.upgrades||{}).length;return `<details class="specialize" ${left&&!phone.matches?'open':''}><summary>行動カード専門化 ${count}/2${left?'・選択可能 '+left+'回':''}</summary><p class="muted">技術1種類・3種類の取得で各1回解放。行動消費なし。1行動1系統、変更不可。選択を保留できます。</p>${MF.actions.map(a=>{let sp=MF.specialization(s,a);return `<h4>${a}${sp?' Ⅱ':' Ⅰ'}</h4>${sp?`<p>${esc(sp.name)}：${esc(sp.desc)}</p>`:left?`<div class="cards">${MF.upgrades[a].map(z=>`<button class="item" onclick="commitMove('specialize','${a}','${z.id}')"><strong>${esc(z.name)}</strong><small>${esc(z.desc)}</small></button>`).join('')}</div>`:'<p class="muted">未強化</p>'}`}).join('')}</details>`}
function clearChoices(){donor='';target='';exchange='';recover='';extra='';alternate='';bypass=''}
function switchAction(a){if(a==="運営")mode="money";action=a;selected=[];clearChoices();publish=false;quantity=1;error='';render()}
function clearInput(){
  selected=[]; action=null; clearChoices(); error='';
  $('#saveMessage').textContent='';
}
function commitMove(...move){
  try {
    const previous=s;
    s=game.play(...move);
    if(move[0]==="act")rememberAction(previous,move[1]);
    clearInput();
    window.scrollTo(0,0);
  } catch(e){error=e.message}
  render();
}
function openGame(next){
  setupStep=0; outcome=null; game=next; s=game.state;
  org=s.orgOptions[0]; chief=s.chiefOptions[0];
  region='森'; quantity=1; mode='money'; publish=false;
  clearInput();
  render();
  window.scrollTo(0,0);
}
function reset(){
  if(confirm('未保存の進行を破棄して最初から始めますか？ セーブは残ります。'))
    openGame(Session.start());
}
function saveGame(){
  const message=$('#saveMessage');
  message.getAnimations().forEach(a=>a.cancel());
  message.textContent='';
  void message.offsetHeight;
  try {
    if(localStorage.getItem(Session.key)!==null && !confirm('保存済みのゲームを上書きしますか？')) return;
    localStorage.setItem(Session.key,game.encode());
    message.textContent='手番 '+s.total+'/25 まで保存しました。未確定の選択は含みません。';
  } catch {
    message.textContent='保存できません。ブラウザの保存設定と空き容量を確認してください。';
  }
}
function resumeGame(){
  const message=$('#saveMessage');
  message.getAnimations().forEach(a=>a.cancel());
  message.textContent='';
  void message.offsetHeight;
  let raw, next;
  try {raw=localStorage.getItem(Session.key)}
  catch {message.textContent='保存領域にアクセスできません。';return}
  if(raw===null){message.textContent='セーブがありません。';return}
  try {next=Session.decode(raw)}
  catch(e){message.textContent='再開できません。'+(e instanceof SyntaxError||e instanceof TypeError?'セーブ形式が不正です。':e.message);return}
  if(confirm('未保存の進行を破棄し、手番 '+next.state.total+'/25 のセーブを再開しますか？'))
    openGame(next);
}
// UI-001: the layout belongs to the view, never to the saved game.
let layout='C', setupStep=0, outcome=null;
const areas={人物:'person',施設:'facility',未解明:null,成果:'discovery',技術:'tech'};
const related={招聘:['人物'],整備:['施設'],探査:['未解明'],研究:['未解明','成果','技術'],運営:['手札']};
function inventory(name,state=s){
  if(name==='手札') return state.hand;
  if(name==='市場') return state.marketOrder;
  if(name==='未解明') return state.findings;
  return state.owned.filter(id=>MF.cards[id].type===areas[name]);
}
function inspectArea(name){
  const list=inventory(name);
  const info=name==='成果' ? '公開済み '+s.published.length+'件' : '';
  showInfo(name+' '+list.length,info+cards(list,false));
}
function settings(){
  showInfo('メニュー',`<div class="settings">
    <p>画面を比較（進行は共通）</p>
    ${['A　研究院中心','B　行動中心','C　一体型'].map(x=>
      `<button aria-pressed="${layout===x[0]}" onclick="layout='${x[0]}';$('#info').close();render()">${x}</button>`).join('')}
    <button onclick="$('#info').close();saveGame()">途中セーブ</button>
    <button onclick="$('#info').close();resumeGame()">再開</button>
    <button onclick="$('#info').close();reset()">新規ゲーム</button></div>`);
}
const skyline=`<svg class="skyline" viewBox="0 0 360 68" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#143446"/><stop offset="1" stop-color="#ce9464"/></linearGradient>
 <g id="spire"><path fill="#122c38" d="M-9 0v-23h-2L0-42l11 19H9V0"/><path stroke="#e9bb75" stroke-width="2" d="M-4-19v7m8-7v7M0-41v-6"/></g></defs>
 <path fill="url(#dusk)" d="M0 0H360V68H0Z"/>
 <circle cx="246" cy="32" r="21" fill="#ffe0a2"/>
 <path fill="#475962" d="M0 30L41 7l23 22 13-6 52 26 63-12 37 15 50-26 14 6 33-26 34 23v39H0"/>
 <path fill="#28444b" d="M0 16l85 35 64-13 89 19 76-14 46-23v48H0"/>
 <path fill="#102b34" d="M0 41l78 18 108-7 63 9 111-20v27H0"/>
 <g transform="translate(170 61)"><use href="#spire" x="-48"/><use href="#spire" x="48"/>
 <path fill="#102b34" d="M-46 0v-12l25-10v-7a21 21 0 0 1 42 0v7l25 10V0"/>
 <path stroke="#eccc8c" d="M0-59v9m-22 22h44M-37-9h74M-19-23h38"/>
 <path stroke="#ffc878" stroke-width="3" d="M-14-20v7m7-7v7m7-7v7m7-7v7m7-7v7"/></g>
 <path fill="#f8e1a0" d="M72 7l1 4 4 1-4 1-1 4-1-4-4-1 4-1zM300 12h2v2h-2zM105 20h2v2h-2zM205 7h2v2h-2z"/>
 </svg>`;
function institute(){
  const goals=s.goal===null?s.goalOptions:[s.goal];
  const score=MF.score(s);
  return `<button class="identity" onclick="openBoard()">${skyline}${esc(MF.orgs[s.org].name)}　·　${esc(MF.chiefs[s.chief].name)} <span>詳細 ›</span></button>
    <div class="districts">${Object.keys(areas).map(name=>
      `<button class="${related[action]?.includes(name)?'linked':''}" onclick="inspectArea('${name}')">${name}<b>${inventory(name).length}${name==='未解明'?'/5':''}</b></button>`).join('')}</div>
    <div class="progress">${MF.regions.map(r=>r+' '+s.projects[r]+'/2').join('　')}<br>
    目的${s.goal===null?'候補':''}　${goals.map(i=>esc(MF.goals[i].name)).join('・')}　${score.goal}点<br>
    所持タグ　${esc(Object.entries(MF.tags(s)).map(([t,n])=>t+n).join(' ')||'なし')}</div>`;
}
function openBoard(){
  const score=MF.score(s);
  const totals=`<p>カード ${score.base} ・ 公開 ${score.pub} ・ 目的 ${score.goal} 点</p>`;
  if(s.org===undefined)return showInfo('初期情報',$('#side').innerHTML);
  const pair=`<div class="cards profiles">${profile('org',s.org,true)}${profile('chief',s.chief,true)}</div>`;
  showInfo('研究院',totals+pair+'<p class="fieldNote">'+esc(researchTip())+'</p>'+$('#side').innerHTML);
}
function actOptions(){
  return {ids:selected,region,n:quantity,mode,pref,publish,
    donor:['整備','研究'].includes(action)&&!publish?donor:null,target,exchange,recover,
    extra,alternate,bypass,marketId:selected.length===1?selected[0]:null};
}
function publishable(){
  return inventory('成果').filter(id=>!s.published.includes(id)&&s.projects[MF.cards[id].region]<2);
}
function candidatesFor(a){
  if(a==='研究')return [...s.findings,...Object.keys(MF.cards).filter(id=>MF.canTech(s,id,true))];
  const type=a==='招聘'?'person':'facility';
  return [...s.hand.filter(id=>MF.cards[id].type===type),...(MF.specialization(s,a)?s.market[type]:[])];
}
function availability(a){
  const cap=MF.capacity(s,a);
  if(a==='運営')return '資金＋'+MF.operationTerms(s,'money').money+' など';
  if(a==='探査'){
    const n=Math.min(cap,5-s.findings.length,Math.max(...Object.values(s.regions).map(x=>x.length)));
    return n?'最大'+n+'件':s.findings.length===5?'先に解明':'地域に残りなし';
  }
  const ids=candidatesFor(a);
  const count=ids.filter(id=>{
    try{MF.act(s,a,{ids:[id]});return true}catch{return false}
  }).length;
  if(count)return '通常候補 '+count+'枚';
  if(a==='研究'&&publishable().length)return '公開可 '+publishable().length+'件';
  return ids.length?'費用・条件確認':a==='研究'?'先に探査':'対象なし';
}
function delta(before,after){
  const rows=[['資金',after.g-before.g],['知識',after.k-before.k],
    ['資金生産',after.pg-before.pg],['知識生産',after.pk-before.pk],
    ['手札',after.hand.length-before.hand.length],['功績',MF.score(after).total-MF.score(before).total]];
  return rows.filter(([,n])=>n).map(([label,n])=>label+(n>0?'＋':'')+n).join('　');
}
function payment(){
  if(action==='運営')return mode==='market'?'支払 1G　':'';
  if(publish)return '';
  const shadow={...s,flags:{...s.flags}};
  let g=0,k=0;
  for(const id of selected){
    const q=MF.quote(shadow,id,!!donor&&id===target);
    for(const flag of q.uses)if(flag!=='donor')shadow.flags[flag]=true;
    if(action==='整備'&&s.org===1)shadow.flags.org=true;
    if(action==='研究')k+=q.p;
    else g+=q.p;
    if(alternate===id){g-=2;k++}
  }
  return '支払 '+(g?g+'G ':'')+(k?'知識'+k:'')+' ｜ ';
}
function previewAction(){
  const max=MF.capacity(s,action);
  if(['招聘','整備','研究'].includes(action)&&!selected.length){
    const ids=publish?publishable():candidatesFor(action);
    if(ids.length)return {reason:'対象を1〜'+max+'枚選んでください'};
    if(action==='研究')return {reason:publish?'公開できる成果がありません':publishable().length?'「研究公開」を選べます':'先に探査で発見物を獲得してください'};
    return {reason:'対象なし。運営で手札を補充してください'};
  }
  if(action==='探査' && quantity>Math.min(5-s.findings.length,s.regions[region].length))
    return {reason:s.findings.length===5?'未解明が満杯です。研究で解明してください':'発見数を減らすか地域を変更してください'};
  try{
    const next=MF.act(s,action,actOptions());
    // Do not reveal the contents of exploration or future draws.
    if(action==='探査')return {text:'発見 '+quantity+'件 ・ 基本知識＋'+quantity};
    return {text:payment()+'増減 '+(next.round!==s.round?'生産込み　':'')+(delta(s,next)||'資源・得点の増減なし')};
  }catch(e){return {reason:e.message==='処理枚数が不正'?'最大'+max+'枚までです':e.message}}
}
function rememberAction(old,a){
  const added=[...s.owned,...s.findings].filter(id=>!old.owned.includes(id)&&!old.findings.includes(id));
  const before=MF.tags(old);
  const tags=Object.entries(MF.tags(s)).filter(([k,n])=>n>(before[k]||0)).map(([k,n])=>k+' '+n);
  const unlocked=Object.keys(MF.cards).filter(id=>MF.canTech(s,id)&&!MF.canTech(old,id));
  const fired=old.round===s.round?['org','chief'].filter(k=>!old.flags[k]&&s.flags[k])
    .map(k=>(k==='org'?MF.orgs[s.org]:MF.chiefs[s.chief]).name+' ・ 固有能力使用'):[];
  const lines=[...fired,...added.map(id=>MF.cards[id].name),delta(old,s),
    tags.length?'タグ増加　'+tags.join(' ・ '):'',
    ...unlocked.map(id=>'技術条件達成　'+MF.cards[id].name),
    ...s.log.slice(old.log.length)].filter(Boolean);
  outcome={title:a+' '+(old.order.indexOf(a)+1)+'→1　'+(lines[0]||'完了'),lines};
}
function lastResult(){
  showInfo('直前の行動',outcome.lines.map(x=>'<p>'+esc(x)+'</p>').join(''));
}
// Presentation only. Keys follow the original save indexes in INITIAL_CHOICE_MASTER.
const schools=[
  ['学際研究','手札を見て方針を変える','補充で選べる候補が増えます。取れる枚数は同じです。','#ffd58e','M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14'],
  ['工房都市','施設を早く建てる','最初の建設は値引きが活きる価格の施設から。','#ffab78','M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10'],
  ['生態調査','探査から知識を蓄える','植物や幻獣を探すなら、まず森へ。','#a8e499','M4 19Q0 5 20 3q1 19-16 16zm-2 3L15 9m-6 6v-5'],
  ['海上交易','運営で手札を回す','手札が多い時は、運営で引く前に人物や施設を使いましょう。','#81dafa','M2 16h20l-4 5H6zM12 2v14M12 3l8 10h-8M9 6l-6 7h6z']
];
const leads=[
  ['植物の記録者','「この葉脈、昨日はなかったわ。」','森や山で植物を探し、研究で解明。','#a8e499','M12 12Q1 11 7 5q5-4 5 7 0-11 6-7 6 6-6 7 11 0 7 6-7 5-7-6 0 11-6 6-5-6 6-6z','植物'],
  ['技術の設計者','「理屈は通った。次は動かすぞ。」','解明した成果の属性と、人物・施設のタグを合わせて技術へ。','#f2bb80','M2 12h20M12 2v20M4 4l16 16M4 20L20 4M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0'],
  ['先遣隊の案内役','「地図の空白から行こう！」','地域を問わず、毎期の初探査が狙い目です。','#85dbe5','M2 20L10 5l4 8 3-5 5 12zM10 5V1l6 2-6 2'],
  ['星の解読者','「あの光は、誰かの手紙かも。」','遺跡で星を探し、研究で解明。','#d3bafa','M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z','星']
];
function profile(kind,i,active=false){
  const isOrg=kind==='org';
  const data=(isOrg?MF.orgs:MF.chiefs)[i];
  const spec=(isOrg?schools:leads)[i];
  if(!spec)return '<strong>'+esc(data.name)+'</strong><small>'+esc(data.desc)+'</small>';
  const [title,line,tip,color,path,tag]=spec;
  const finds=tag?Object.values(MF.cards).filter(c=>c.type==='discovery'&&c.tags.includes(tag)):[];
  const state=isOrg&&i===0?'定期補充時':s.flags[kind]?'今期使用済み':'今期未使用';
  const resources=isOrg?`開始　資金${data.g}・知識${data.k}<br>生産　資金＋${data.pg}・知識＋${data.pk}`:'';
  return `<span class="persona" style="--tint:${color}">
    <span class="badge"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${title}</span>
    <strong>${esc(data.name)}</strong>
    <span class="voice">${active?state:line}</span>
    <span>${esc(data.desc)}</span>
    ${resources?'<small>'+resources+'</small>':''}
    ${tag?'<small>対象 '+finds.length+'枚 ・ '+[...new Set(finds.map(c=>esc(c.region)))].join('／')+'</small>':''}
  </span>`;
}
function researchTip(){
  const lead=leads[s.chief];
  if(!lead)return '';
  const tag=lead[5];
  if(!tag)return lead[2];
  const match=id=>MF.cards[id].tags.includes(tag);
  if(s.findings.some(match))return tag+'の発見物を所持中。研究で解明できます。';
  if(![...Object.values(s.regions).flat()].some(match))return tag+'の発見物はもう地域に残っていません。';
  return lead[2];
}
function selectionHint(){
  const tip=setupStep===0?schools[org]?.[2]:leads[chief]?.[2];
  return tip?'<p class="fieldNote">'+esc(tip)+'</p>':'';
}

function stepSetup(main,submit){
  const titles=['学術機関を選ぶ','主任研究官を選ぶ','初期手札を4枚選ぶ'];
  main.querySelector('h2').textContent=(setupStep+1)+'/3　'+titles[setupStep];
  main.querySelector('p').hidden=true;
  for(const tag of ['h3','.cards'])main.querySelectorAll(tag).forEach((el,i)=>el.hidden=i!==setupStep);
  if(setupStep){
    const back=document.createElement('button');
    back.textContent='‹ 前の選択に戻る';
    back.onclick=()=>{setupStep--;render()};
    main.prepend(back);
  }
  if(setupStep<2){
    submit.insertAdjacentHTML('beforebegin',selectionHint());
    submit.textContent='次へ　'+titles[setupStep+1];
    submit.onclick=()=>{setupStep++;render()};
  }else submit.disabled=selected.length!==4;
}

const actionGuide = {
  招聘:['人物を雇う','資金で手札の人物を雇い、能力を使えるようにします。','M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10M3 22a9 8 0 0 1 18 0'],
  整備:['施設を建てる','資金で施設を建て、生産や能力を増やします。','M2 9l10-6 10 6H2m3 3v7m7-7v7m7-7v7M2 22h20'],
  探査:['発見物と知識を得る','地域と発見数を選びます。発見物は研究で解明できます。','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 7l-2 7-7 3 3-7z'],
  研究:['解明・技術獲得・公開','知識で発見物を解明し、技術を獲得。解明済みの成果は公開で得点できます。','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  運営:['資金や手札を補う','資金獲得、手札補充、交換、回収、市場からの獲得を選べます。','M3 7h17v14H3zM3 7l15-5v5m3 5h-6v5h6z']
};
function actionMenu(){
  return `${phone.matches && layout!=='B'?institute():''}
    ${phone.matches && outcome?'<button class="receipt" onclick="lastResult()">'+esc(outcome.title)+'　›</button>':''}
    <h2>行動を選択 <span class="muted">今期 ${s.turn+1}/5</span></h2>
    <p class="hint">左の数字は強度。使った行動は強度1に戻ります。</p>
    <div class="actions">${s.order.map((a,i)=>{
      const [goal,,path]=actionGuide[a];
      const effect=availability(a);
      return `<button data-kind="${a}" aria-pressed="${a===action}" onclick="switchAction('${a}')">
        <b aria-label="強度${i+1}">${i+1}</b>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>
        <span><strong>${a}${MF.specialization(s,a)?' Ⅱ':''}</strong><small>${goal}</small></span>
        <em>${effect}${a==='運営'||a==='探査'?'':'<small>上限 '+MF.capacity(s,a)+'件</small>'}</em></button>`;
    }).join('')}</div>${upgradeUI()}`;
}
const phone=matchMedia('(max-width:680px)');
function showInfo(title,html){
  const box=$('#info');
  box.querySelector('h2').textContent=title;
  box.querySelector('article').innerHTML=html;
  box.showModal();
  box.querySelector('article').scrollTop=0;
  updatePages();
}
function updatePages(){
  for(const area of document.querySelectorAll('.pages')){
    const panel=area.previousElementSibling;
    if(!panel.clientHeight || (!!area.closest('dialog') !== $('#info').open))continue;
    const scroll=panel.scrollTop;
    area.hidden=true;
    area.hidden=panel.scrollHeight<=panel.clientHeight+1;
    if(scroll)panel.scrollTop=scroll;
    const end=panel.scrollHeight-panel.clientHeight;
    area.firstElementChild.disabled=panel.scrollTop<1;
    area.lastElementChild.disabled=panel.scrollTop>=end-1;
  }
}
function pageBar(panel){
  const bar=document.createElement('div');
  bar.className='pages';
  bar.hidden=true;
  for(const dir of [-1,1]){
    const button=document.createElement('button');
    button.textContent=dir<0?'↑ 前へ':'次へ ↓';
    button.onclick=()=>panel.scrollBy(0,dir*Math.max(40,panel.clientHeight-80));
    bar.append(button);
  }
  panel.after(bar);
  panel.onscroll=()=>{
    bar.firstElementChild.disabled=panel.scrollTop<1;
    bar.lastElementChild.disabled=panel.scrollTop>=panel.scrollHeight-panel.clientHeight-1;
  };
  panel.addEventListener('toggle',updatePages,true);
}
function arrangePhone(){
  const main=$('#main');
  document.body.dataset.phase=s.phase;
  document.body.dataset.layout=layout;
  $('#board').textContent=s.phase==='setup'?'初期情報':'研究院';
  $('#hand').textContent='手札 '+s.hand.length;
  $('#market').textContent='市場 '+s.marketOrder.length;
  $('#hand').classList.toggle('linked',action==='運営');
  $('#board').classList.toggle('linked',!!action && action!=='運営');
  if(!phone.matches)return;
  if(['招聘','整備'].includes(action) && !MF.specialization(s,action)){
    const market=main.querySelectorAll('h4')[1];
    const more=document.createElement('details');
    more.innerHTML='<summary>市場を見る（直接使用は強化後）</summary>';
    more.append(market.nextElementSibling);
    market.replaceWith(more);
  }
  const area=document.createElement('div');
  area.className='work';
  const submit=main.querySelector('.primary'), message=main.querySelector('.error');
  if(s.phase==='setup')stepSetup(main,submit);
  if(s.phase==='play' && action){
    const back=document.createElement('button');
    back.className='back';
    back.textContent='‹ 行動一覧　'+action+' ｜ 強度'+(s.order.indexOf(action)+1);
    back.onclick=()=>switchAction(null);
    main.prepend(back);
    const preview=previewAction();
    const note=document.createElement('div');
    note.className='estimate';
    note.setAttribute('role','status');
    note.textContent=preview.reason||preview.text;
    submit.disabled=!!preview.reason;
    main.insertBefore(note,submit);
    if(layout!=='B')back.insertAdjacentHTML('afterend',institute());
    const title=main.querySelector(':scope > h3');
    title.after(Object.assign(document.createElement('p'),{textContent:actionGuide[action][1]}));
  }
  for(const node of [...main.children]){
    if(node===submit || node===message || node.matches('.back,.estimate'))continue;
    area.append(node);
  }
  main.insertBefore(area,main.querySelector('.estimate')||submit||message);
  pageBar(area);
  if(message && submit)main.insertBefore(message,submit);
  if(submit && selected.length && (s.phase!=='setup'||setupStep===2))submit.setAttribute('data-count',selected.length+'枚選択');
  updatePages();
}
phone.onchange=()=>{ $('#info').close(); render() };
window.addEventListener('resize',updatePages);
new ResizeObserver(updatePages).observe($('header'));
pageBar($('#info article'));
function render(){
const scroll=$('.work')?.scrollTop||0;
const view=[setupStep,layout,s.phase,s.total,action,mode,publish].join('/');
const sc=MF.score(s);$('#status').innerHTML=`<div class="stat"><span>ラウンド</span><b>${s.round}/5</b></div><div class="stat"><span>手番</span><b>${s.total}/25</b></div><div class="stat"><span>資金</span><b>${s.g} <small>+${s.pg}/期</small></b></div><div class="stat"><span>知識</span><b>${s.k} <small>+${s.pk}/期</small></b></div><div class="stat"><span>功績</span><b>${sc.total}</b></div>`;let h='';if(s.phase==='setup'){h=`<h2>学術機関を創設</h2><p>学術機関と主任研究官をそれぞれ選び、候補8枚から手札4枚を選択します。</p><h3>学術機関</h3><div class="cards profiles">${s.orgOptions.map(i=>`<button class="item ${org===i?'selected':''}" aria-pressed="${org===i}" onclick="org=${i};render()">${profile('org',i)}</button>`).join('')}</div><h3>主任研究官</h3><div class="cards profiles">${s.chiefOptions.map(i=>`<button class="item ${chief===i?'selected':''}" aria-pressed="${chief===i}" onclick="chief=${i};render()">${profile('chief',i)}</button>`).join('')}</div><h3>初期手札 ${selected.length}/4</h3>${cards(s.candidates)}<button class="primary" onclick="commitMove('setup',org,chief,selected)">研究院を開設する</button>`}else if(['refill','opdraw'].includes(s.phase)){h=`<h2>${s.phase==='refill'?'ラウンド補充':'運営による補充'}</h2><p>${s.pendingKeep}枚を選択（${selected.length}枚選択中）</p>${cards(s.candidates)}<button class="primary" onclick="commitMove('resolve',selected)">獲得する</button>`}else if(s.phase==='trim'){h=`<h2>手札整理</h2><p>${s.hand.length-8}枚を捨ててください。</p>${cards(s.hand)}<button class="primary" onclick="commitMove('trim',selected)">整理する</button>`}else if(s.phase==='goal'){h=`<h2>個人目的を確定</h2><div class="cards">${s.goalOptions.map(i=>`<button class="item" onclick="commitMove('goal',${i})"><strong>${MF.goals[i].name}</strong><small>${MF.goals[i].desc}</small></button>`).join('')}</div>`}else if(s.phase==='end'){h=`<h2>研究期間終了</h2><p class="result">${sc.total} 功績点</p><p>カード得点（終了時能力含む） ${sc.base} ／ 公開・重大研究 ${sc.pub} ／ 個人目的 ${sc.goal}</p><p>展開 ${s.owned.length}枚（人物 ${s.owned.filter(id=>MF.cards[id].type==='person').length}・施設 ${s.owned.filter(id=>MF.cards[id].type==='facility').length}・研究 ${s.owned.filter(id=>MF.cards[id].type==='discovery').length}・技術 ${s.owned.filter(id=>MF.cards[id].type==='tech').length}）</p><button class="primary" onclick="reset()">もう一度</button>`}else{h=phone.matches&&action?'':actionMenu();if(action){let cap=MF.capacity(s,action);h+=`<h3>${action}（${action==="運営"?"方法を選択":"最大"+cap+"件"}）</h3>${MF.specialization(s,action)?`<p class="power">Ⅱ ${esc(MF.specialization(s,action).name)}：${esc(MF.specialization(s,action).desc)}</p>`:''}`;if(action==='招聘'||action==='整備'){let type=action==='招聘'?'person':'facility';h+=`<h4>手札</h4>${cards(s.hand.filter(id=>MF.cards[id].type===type))}<h4>公開市場（${MF.specialization(s,action)?'直接使用2枚まで':'強化後に直接使用可能'}）</h4>${cards(s.market[type],!!MF.specialization(s,action))}`}if(action==='探査'){h+=`<div class="choices">${MF.regions.map(r=>`<button class="${region===r?'selected':''}" onclick="region='${r}';render()">${r} 残${s.regions[r].length}</button>`).join('')}</div><label>発見数 <select onchange="quantity=Number(this.value);render()">${Array.from({length:cap},(_,i)=>`<option ${quantity===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label><p>1件につき知識＋1。未研究の発見物は最大5件。</p>`}if(action==='研究'){h+=`<div class="choices"><button class="${!publish?'selected':''}" onclick="publish=false;selected=[];clearChoices();render()">解明・技術</button><button class="${publish?'selected':''}" onclick="publish=true;selected=[];clearChoices();render()">研究公開</button></div>`;if(publish){h+=cards(publishable());h+='<p>公開1件につき2点。地域の2件目で重大研究完成（追加2点）。研究済みカードは保持。</p>'}else{h+=`<h4>発見物</h4>${cards(s.findings)}<h4>解放済み技術</h4>${cards(Object.keys(MF.cards).filter(id=>MF.canTech(s,id,true)))}`}}if(action==='運営'){h+=`<div class="choices"><button class="${mode==='money'?'selected':''}" onclick="mode='money';selected=[];render()">資金＋${MF.operationTerms(s,'money').money}</button><button class="${mode==='draw'?'selected':''}" onclick="mode='draw';selected=[];render()">${MF.operationTerms(s,'draw').candidates}枚から${MF.operationTerms(s,'draw').keep}枚選択 ＋2 G</button><button class="${mode==='exchange'?'selected':''}" onclick="mode='exchange';selected=[];render()">手札交換</button><button class="${mode==='recover'?'selected':''}" onclick="mode='recover';selected=[];render()">捨て札回収</button><button class="${mode==='market'?'selected':''}" onclick="mode='market';selected=[];render()">市場獲得 −1 G</button></div>`;if(mode==='market'){h+=`<p>強度${MF.specialization(s,'運営')?1:3}以上。市場から1枚を選択。</p>${cards(s.marketOrder)}`}if(mode==='exchange'){h+=`<p>手札1枚を捨て、${MF.operationTerms(s,'exchange').candidates}枚から${MF.operationTerms(s,'exchange').keep}枚を選択。＋2 G。</p><label>交換する手札 <select onchange="exchange=this.value;render()"><option value="">選択してください</option>${optionList(s.hand,exchange)}</select></label>`}if(mode==='recover'){h+=`<p>人物・施設の捨て札から1枚を選び回収。＋2 G。</p><label>回収対象 <select onchange="recover=this.value;render()"><option value="">選択してください</option>${optionList([...s.discard.person,...s.discard.facility],recover)}</select></label>`}}h+=transferUI();h+=powerUI();h+=`<button class="primary" onclick="commitMove('act',action,actOptions())">${action}を実行</button>`}}
$('#main').innerHTML=h+(error?`<p class="error" role="alert">${esc(error)}</p>`:'');$('#side').innerHTML=s.org===undefined?'<h3>初期配置</h3><p>'+s.order.map((a,i)=>`${i+1} ${a}`).join(' / ')+'</p><h3>個人目的候補</h3>'+s.goalOptions.map(i=>`<p>${MF.goals[i].name}：${MF.goals[i].desc}</p>`).join(''):`<h3>${MF.orgs[s.org].name} × ${MF.chiefs[s.chief].name}</h3><p class="muted">${MF.orgs[s.org].desc} / ${MF.chiefs[s.chief].desc}</p><h3>重大研究</h3>${MF.regions.map(r=>`<p>${r}：${s.projects[r]}/2 ${s.projects[r]===2?'完成':''}</p>`).join('')}<h3>個人目的</h3><p>${s.goal===null?s.goalOptions.map(i=>MF.goals[i].name).join(' ／ '):MF.goals[s.goal].name}</p><details open><summary>共通市場 ${s.marketOrder.length}/6</summary>${cards(s.marketOrder,false)}</details><h3>所持タグ</h3><div class="tags">${Object.entries(MF.tags(s)).map(([k,v])=>`<span>${esc(k)} ${v}</span>`).join('')||'なし'}</div><details><summary>手札 ${s.hand.length}枚</summary>${cards(s.hand,false)}</details><details><summary>未研究 ${s.findings.length}件</summary>${cards(s.findings,false)}</details><details><summary>転用済み研究資料 ${s.archived.length}件</summary>${cards(s.archived,false)}</details><details><summary>捨て札 ${s.discard.person.length+s.discard.facility.length}枚</summary>${cards([...s.discard.person,...s.discard.facility],false)}</details><details><summary>展開済み ${s.owned.length}枚</summary>${cards(s.owned,false)}</details><details><summary>行動履歴</summary><div class="log">${s.log.slice().reverse().map(x=>`<div>${esc(x)}</div>`).join('')}</div></details>`;
arrangePhone();
if($('.work') && view===render.view) {
  $('.work').scrollTop=scroll;
  updatePages();
}
render.view=view;
}
render();
