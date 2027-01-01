let game=Session.start(),s=game.state,selected=[],org=s.orgOptions[0],chief=s.chiefOptions[0],action=null,region='森',quantity=1,pref='person',mode='money',publish=false,donor='',target='',exchange='',recover='',extra='',alternate='',bypass='',error='';const $=x=>document.querySelector(x);const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const label={recruit:'招聘',build:'整備',research:'研究完成',discover:'発見',operate:'運営',publish:'公開',gainG:'資金獲得',gainK:'知識獲得',tech:'技術獲得',draw:'ドロー'};const unit={g:'資金',k:'知識',draw:'ドロー'};function description(c){return c.prod?(c.prod[0]==='prodG'?'資金':'知識')+'生産＋'+c.prod[1]:c.trigger?`${label[c.trigger[0]]}時${c.trigger[1]==='*'?'':`（${c.trigger[1].replaceAll('|','／')}）`}：${unit[c.trigger[2]]}＋${c.trigger[3]}（1手番1回）`:c.req?'条件：'+c.req.join('・')+'各1タグ＋対応属性の研究成果1枚':'地域：'+c.region}
function card(id,clickable=true){const c=MF.cards[id];const cost=['person','facility'].includes(c.type)?MF.cost(s,id)+' G':MF.cost(s,id)+' 知識';return `<button class="item ${selected.includes(id)?'selected':''}" ${clickable?`onclick="toggle('${id}')"`:'disabled'}><div class="small">${esc({person:'人物',facility:'施設',discovery:'発見物',tech:'技術'}[c.type])}　${cost}　◆${c.vp}</div><strong>${esc(c.name)}</strong><div class="tags">${c.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><small>${esc(description(c))}</small>${c.power?`<small class="power">${esc(c.power)}${s.owned.includes(id)?(MF.powerReady(s,id)?'（使用可能）':'（使用済み）'):''}</small>`:''}${c.endBonus?`<small>終了時：自身以外の${c.endBonus.type==='person'?'人物':'施設'}${c.endBonus.per}枚につき1点（最大${c.endBonus.max}）</small>`:''}</button>`}
function cards(ids,click=true){return `<div class="cards">${ids.length?ids.map(id=>!phone.matches||!click?card(id,click):`<div class="tile">${card(id)}<a href="#info" class="infoLink" aria-label="${esc(MF.cards[id].name)}の詳細" onclick="showInfo('カード詳細',card('${id}',false));return false">詳細</a></div>`).join(''):'<p class="muted">なし</p>'}</div>`}
function toggle(id){if(selected.includes(id))selected=selected.filter(x=>x!==id);else selected.push(id);if(selected.includes(donor))donor='';if(!selected.includes(target))target=selected[0]||'';render()}
function optionList(ids,value){return ids.map(id=>`<option value="${id}" ${id===value?'selected':''}>${esc(MF.cards[id].name)}</option>`).join('')}
function transferUI(){if(!['整備','研究'].includes(action)||publish)return '';let pool=action==='整備'?s.hand.filter(id=>MF.cards[id].type==='facility'):s.findings;pool=pool.filter(id=>!selected.includes(id));let targets=selected.filter(id=>action==='整備'?MF.cards[id].type==='facility':s.findings.includes(id)&&MF.cards[id].cost>1);if(!pool.length||!targets.length){donor='';target='';return ''}if(!pool.includes(donor))donor='';if(!targets.includes(target))target=targets[0];return `<h4>${action==='整備'?'設計転用（最大2 G軽減）':'資料転用（知識1軽減）'}</h4><p class="muted">1行動1枚まで。転用したカードは展開されません。通常支払額は最低1。</p><label>転用するカード <select onchange="donor=this.value;render()"><option value="">転用しない</option>${optionList(pool,donor)}</select></label>${donor?`<label>軽減対象 <select onchange="target=this.value;render()">${optionList(targets,target)}</select></label><p>${esc(MF.cards[target].name)}：${MF.cost(s,target)} → ${MF.transferCost(s,target,true)}（軽減は処理順で変動）</p>`:''}`}
function powerUI(){let h='';if(['招聘','整備'].includes(action)){let pool=s.hand.filter(id=>!selected.includes(id)&&id!==donor&&MF.canExtra(s,action,id));if(!pool.includes(extra))extra='';if(pool.length)h+=`<h4>無料追加展開（通常枠とは別）</h4><label>手札から1枚 <select onchange="extra=this.value;render()"><option value="">使わない</option>${optionList(pool,extra)}</select></label><p class="muted">通常展開1枚以上が必要。各ラウンド1回。</p>`;let alt=selected.filter(id=>MF.cost(s,id)>=2);if(!alt.includes(alternate))alternate='';if(MF.powerReady(s,'t5')&&s.k>=1&&alt.length)h+=`<h4>代替支払い</h4><label>資金2 Gを知識1に変更 <select onchange="alternate=this.value;render()"><option value="">使わない</option>${optionList(alt,alternate)}</select></label><p class="muted">軽減後の支払額が2 G以上の場合のみ。</p>`;else alternate=''}else if(action==='研究'&&!publish){let pool=selected.filter(id=>MF.canTech(s,id,true)&&!MF.canTech(s,id));if(!pool.includes(bypass))bypass='';if(pool.length)h+=`<h4>不足属性を無視</h4><label>対象技術 <select onchange="bypass=this.value;render()"><option value="">使わない</option>${optionList(pool,bypass)}</select></label><p class="muted">不足属性1種類のみ。研究成果・費用は必要。</p>`}return h}
function upgradeUI(){let left=MF.upgradeAvailable(s),count=Object.keys(s.upgrades||{}).length;return `<details class="specialize" ${left&&!phone.matches?'open':''}><summary>行動カード専門化 ${count}/2${left?'・選択可能 '+left+'回':''}</summary><p class="muted">技術1種類・3種類の取得で各1回解放。行動消費なし。1行動1系統、変更不可。選択を保留できます。</p>${MF.actions.map(a=>{let sp=MF.specialization(s,a);return `<h4>${a}${sp?' Ⅱ':' Ⅰ'}</h4>${sp?`<p>${esc(sp.name)}：${esc(sp.desc)}</p>`:left?`<div class="cards">${MF.upgrades[a].map(z=>`<button class="item" onclick="commitMove('specialize','${a}','${z.id}')"><strong>${esc(z.name)}</strong><small>${esc(z.desc)}</small></button>`).join('')}</div>`:'<p class="muted">未強化</p>'}`}).join('')}</details>`}
function clearChoices(){donor='';target='';exchange='';recover='';extra='';alternate='';bypass=''}
function switchAction(a){action=a;selected=[];clearChoices();publish=false;quantity=1;error='';render()}
function clearInput(){
  selected=[]; action=null; clearChoices(); error='';
  $('#saveMessage').textContent='';
}
function commitMove(...move){
  try {
    s=game.play(...move);
    clearInput();
    window.scrollTo(0,0);
  } catch(e){error=e.message}
  render();
}
function openGame(next){
  game=next; s=game.state;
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
  let raw, next;
  try {raw=localStorage.getItem(Session.key)}
  catch {message.textContent='保存領域にアクセスできません。';return}
  if(raw===null){message.textContent='セーブがありません。';return}
  try {next=Session.decode(raw)}
  catch(e){message.textContent='再開できません。'+(e instanceof SyntaxError||e instanceof TypeError?'セーブ形式が不正です。':e.message);return}
  if(confirm('未保存の進行を破棄し、手番 '+next.state.total+'/25 のセーブを再開しますか？'))
    openGame(next);
}
const actionGuide = {
  招聘:['人物を雇う','資金で手札の人物を雇い、能力を使えるようにします。','M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10M3 22a9 8 0 0 1 18 0'],
  整備:['施設を建てる','資金で施設を建て、生産や能力を増やします。','M2 9l10-6 10 6H2m3 3v7m7-7v7m7-7v7M2 22h20'],
  探査:['発見物と知識を得る','地域と発見数を選びます。発見物は研究で解明できます。','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 7l-2 7-7 3 3-7z'],
  研究:['解明・技術獲得・公開','知識で発見物を解明し、技術を獲得。解明済みの成果は公開で得点できます。','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  運営:['資金や手札を補う','資金獲得、手札補充、交換、回収、市場からの獲得を選べます。','M3 7h17v14H3zM3 7l15-5v5m3 5h-6v5h6z']
};
function actionMenu(){
  return `<h2>行動を選択 <span class="muted">今期 ${s.turn+1}/5</span></h2>
    <p class="hint">左の数字は強度。使った行動は強度1に戻ります。</p>
    <div class="actions">${s.order.map((a,i)=>{
      const [goal,,path]=actionGuide[a];
      const effect=a==='運営' ? '資金＋'+MF.operationTerms(s,'money').money+' など' : '最大'+MF.capacity(s,a)+'件';
      return `<button data-kind="${a}" aria-pressed="${a===action}" onclick="switchAction('${a}')">
        <b aria-label="強度${i+1}">${i+1}</b>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>
        <span><strong>${a}${MF.specialization(s,a)?' Ⅱ':''}</strong><small>${goal}</small></span>
        <em>${effect}</em></button>`;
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
    area.hidden=panel.scrollHeight <= panel.clientHeight + (area.hidden?0:area.offsetHeight+4) + 1;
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
  panel.onscroll=updatePages;
  panel.addEventListener('toggle',updatePages,true);
}
function arrangePhone(){
  const main=$('#main');
  document.body.dataset.phase=s.phase;
  $('#board').textContent=s.phase==='setup'?'初期情報':'盤面・手札'+s.hand.length;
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
  if(s.phase==='play' && action){
    const back=document.createElement('button');
    back.className='back';
    back.textContent='‹ 行動一覧　'+action+' ｜ 強度'+(s.order.indexOf(action)+1);
    back.onclick=()=>switchAction(null);
    main.prepend(back);
    const title=main.querySelector(':scope > h3');
    title.after(Object.assign(document.createElement('p'),{textContent:actionGuide[action][1]}));
  }
  for(const node of [...main.children]){
    if(node===submit || node===message || node.matches('.back'))continue;
    area.append(node);
  }
  main.insertBefore(area,submit||message);
  pageBar(area);
  if(message && submit)main.insertBefore(message,submit);
  if(submit && selected.length)submit.setAttribute('data-count',selected.length+'枚選択');
  updatePages();
}
phone.onchange=()=>{ $('#info').close(); render() };
window.addEventListener('resize',updatePages);
new ResizeObserver(updatePages).observe($('header'));
pageBar($('#info article'));
function render(){
const scroll=$('.work')?.scrollTop||0;
const view=[s.phase,s.total,action,mode,publish].join('/');
const sc=MF.score(s);$('#status').innerHTML=`<div class="stat"><span>ラウンド</span><b>${s.round}/5</b></div><div class="stat"><span>手番</span><b>${s.total}/25</b></div><div class="stat"><span>資金</span><b>${s.g} <small>+${s.pg}/期</small></b></div><div class="stat"><span>知識</span><b>${s.k} <small>+${s.pk}/期</small></b></div><div class="stat"><span>功績</span><b>${sc.total}</b></div>`;let h='';if(s.phase==='setup'){h=`<h2>学術機関を創設</h2><p>学術機関と主任研究官をそれぞれ選び、候補8枚から手札4枚を選択します。</p><h3>学術機関</h3><div class="cards">${s.orgOptions.map(i=>{let o=MF.orgs[i];return `<button class="item ${org===i?'selected':''}" onclick="org=${i};render()"><strong>${o.name}</strong><small>資金${o.g} / 知識${o.k} / 生産${o.pg}・${o.pk}</small><small>${o.desc}</small></button>`}).join('')}</div><h3>主任研究官</h3><div class="cards">${s.chiefOptions.map(i=>`<button class="item ${chief===i?'selected':''}" onclick="chief=${i};render()"><strong>${MF.chiefs[i].name}</strong><small>${MF.chiefs[i].desc}</small></button>`).join('')}</div><h3>初期手札 ${selected.length}/4</h3>${cards(s.candidates)}<button class="primary" onclick="commitMove('setup',org,chief,selected)">研究院を開設する</button>`}else if(['refill','opdraw'].includes(s.phase)){h=`<h2>${s.phase==='refill'?'ラウンド補充':'運営による補充'}</h2><p>${s.pendingKeep}枚を選択（${selected.length}枚選択中）</p>${cards(s.candidates)}<button class="primary" onclick="commitMove('resolve',selected)">獲得する</button>`}else if(s.phase==='trim'){h=`<h2>手札整理</h2><p>${s.hand.length-8}枚を捨ててください。</p>${cards(s.hand)}<button class="primary" onclick="commitMove('trim',selected)">整理する</button>`}else if(s.phase==='goal'){h=`<h2>個人目的を確定</h2><div class="cards">${s.goalOptions.map(i=>`<button class="item" onclick="commitMove('goal',${i})"><strong>${MF.goals[i].name}</strong><small>${MF.goals[i].desc}</small></button>`).join('')}</div>`}else if(s.phase==='end'){h=`<h2>研究期間終了</h2><p class="result">${sc.total} 功績点</p><p>カード得点（終了時能力含む） ${sc.base} ／ 公開・重大研究 ${sc.pub} ／ 個人目的 ${sc.goal}</p><p>展開 ${s.owned.length}枚（人物 ${s.owned.filter(id=>MF.cards[id].type==='person').length}・施設 ${s.owned.filter(id=>MF.cards[id].type==='facility').length}・研究 ${s.owned.filter(id=>MF.cards[id].type==='discovery').length}・技術 ${s.owned.filter(id=>MF.cards[id].type==='tech').length}）</p><button class="primary" onclick="reset()">もう一度</button>`}else{h=phone.matches&&action?'':actionMenu();if(action){let cap=MF.capacity(s,action);h+=`<h3>${action}（${action==="運営"?"方法を選択":"最大"+cap+"件"}）</h3>${MF.specialization(s,action)?`<p class="power">Ⅱ ${esc(MF.specialization(s,action).name)}：${esc(MF.specialization(s,action).desc)}</p>`:''}`;if(action==='招聘'||action==='整備'){let type=action==='招聘'?'person':'facility';h+=`<h4>手札</h4>${cards(s.hand.filter(id=>MF.cards[id].type===type))}<h4>公開市場（${MF.specialization(s,action)?'直接使用2枚まで':'強化後に直接使用可能'}）</h4>${cards(s.market[type],!!MF.specialization(s,action))}`}if(action==='探査'){h+=`<div class="choices">${MF.regions.map(r=>`<button class="${region===r?'selected':''}" onclick="region='${r}';render()">${r} 残${s.regions[r].length}</button>`).join('')}</div><label>発見数 <select onchange="quantity=Number(this.value)">${Array.from({length:cap},(_,i)=>`<option ${quantity===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label><p>1件につき知識＋1。未研究の発見物は最大5件。</p>`}if(action==='研究'){h+=`<div class="choices"><button class="${!publish?'selected':''}" onclick="publish=false;selected=[];clearChoices();render()">解明・技術</button><button class="${publish?'selected':''}" onclick="publish=true;selected=[];clearChoices();render()">研究公開</button></div>`;if(publish){h+=cards(s.owned.filter(id=>MF.cards[id].type==='discovery'&&!s.published.includes(id)&&s.projects[MF.cards[id].region]<2));h+='<p>公開1件につき2点。地域の2件目で重大研究完成（追加2点）。研究済みカードは保持。</p>'}else{h+=`<h4>発見物</h4>${cards(s.findings)}<h4>解放済み技術</h4>${cards(Object.keys(MF.cards).filter(id=>MF.canTech(s,id,true)))}`}}if(action==='運営'){h+=`<div class="choices"><button class="${mode==='money'?'selected':''}" onclick="mode='money';selected=[];render()">資金＋${MF.operationTerms(s,'money').money}</button><button class="${mode==='draw'?'selected':''}" onclick="mode='draw';selected=[];render()">${MF.operationTerms(s,'draw').candidates}枚から${MF.operationTerms(s,'draw').keep}枚選択 ＋2 G</button><button class="${mode==='exchange'?'selected':''}" onclick="mode='exchange';selected=[];render()">手札交換</button><button class="${mode==='recover'?'selected':''}" onclick="mode='recover';selected=[];render()">捨て札回収</button><button class="${mode==='market'?'selected':''}" onclick="mode='market';selected=[];render()">市場獲得 −1 G</button></div>`;if(mode==='market'){h+=`<p>強度${MF.specialization(s,'運営')?1:3}以上。市場から1枚を選択。</p>${cards(s.marketOrder)}`}if(mode==='exchange'){h+=`<p>手札1枚を捨て、${MF.operationTerms(s,'exchange').candidates}枚から${MF.operationTerms(s,'exchange').keep}枚を選択。＋2 G。</p><label>交換する手札 <select onchange="exchange=this.value"><option value="">選択してください</option>${optionList(s.hand,exchange)}</select></label>`}if(mode==='recover'){h+=`<p>人物・施設の捨て札から1枚を選び回収。＋2 G。</p><label>回収対象 <select onchange="recover=this.value"><option value="">選択してください</option>${optionList([...s.discard.person,...s.discard.facility],recover)}</select></label>`}}h+=transferUI();h+=powerUI();h+=`<button class="primary" onclick="commitMove('act',action,{ids:selected,region,n:quantity,mode,pref,publish,donor:['整備','研究'].includes(action)&&!publish?donor:null,target,exchange,recover,extra,alternate,bypass,marketId:selected.length===1?selected[0]:null})">${action}を実行</button>`}}
$('#main').innerHTML=h+(error?`<p class="error" role="alert">${esc(error)}</p>`:'');$('#side').innerHTML=s.org===undefined?'<h3>初期配置</h3><p>'+s.order.map((a,i)=>`${i+1} ${a}`).join(' / ')+'</p><h3>個人目的候補</h3>'+s.goalOptions.map(i=>`<p>${MF.goals[i].name}：${MF.goals[i].desc}</p>`).join(''):`<h3>${MF.orgs[s.org].name} × ${MF.chiefs[s.chief].name}</h3><p class="muted">${MF.orgs[s.org].desc} / ${MF.chiefs[s.chief].desc}</p><h3>重大研究</h3>${MF.regions.map(r=>`<p>${r}：${s.projects[r]}/2 ${s.projects[r]===2?'完成':''}</p>`).join('')}<h3>個人目的</h3><p>${s.goal===null?s.goalOptions.map(i=>MF.goals[i].name).join(' ／ '):MF.goals[s.goal].name}</p><details open><summary>共通市場 ${s.marketOrder.length}/6</summary>${cards(s.marketOrder,false)}</details><h3>所持タグ</h3><div class="tags">${Object.entries(MF.tags(s)).map(([k,v])=>`<span>${esc(k)} ${v}</span>`).join('')||'なし'}</div><details><summary>手札 ${s.hand.length}枚</summary>${cards(s.hand,false)}</details><details><summary>未研究 ${s.findings.length}件</summary>${cards(s.findings,false)}</details><details><summary>転用済み研究資料 ${s.archived.length}件</summary>${cards(s.archived,false)}</details><details><summary>捨て札 ${s.discard.person.length+s.discard.facility.length}枚</summary>${cards([...s.discard.person,...s.discard.facility],false)}</details><details><summary>展開済み ${s.owned.length}枚</summary>${cards(s.owned,false)}</details><details><summary>行動履歴</summary><div class="log">${s.log.slice().reverse().map(x=>`<div>${esc(x)}</div>`).join('')}</div></details>`;
arrangePhone();
if($('.work') && view===render.view) {
  $('.work').scrollTop=scroll;
  updatePages();
}
render.view=view;
}
render();
