'use strict';
function auditCards(input){
 const cards=Array.isArray(input)?input:Object.values(input);
 const attrs=["木","火","土","金","水","風","雷","光","闇","時","空","星","魂","混沌","虚無"],races=["人間","エルフ","ドワーフ","獣人","竜人","妖精族","魔人族","人造人族"],jobs=["学者","技師","探査者","商人","魔術師","医療者","教育者","管理者"];
 const types=["person","facility","discovery","tech","plan"];
 const countTags=(list,keys)=>Object.fromEntries(keys.map(k=>[k,list.filter(c=>c.tags.includes(k)).length]));
 const tally=(list,key)=>{const out={};for(const x of list){const k=String(key(x));out[k]=(out[k]||0)+1}return out};
 const errors=[],ids=new Set();for(const c of cards){if(!c.id||ids.has(c.id))errors.push("missing or duplicate ID: "+c.id);ids.add(c.id);if(!types.includes(c.type))errors.push("unknown type: "+c.id);if(!Array.isArray(c.tags)||c.tags.length>3||new Set(c.tags).size!==c.tags.length)errors.push("invalid tags: "+c.id);else if(c.tags.filter(t=>attrs.includes(t)).length>2)errors.push("too many attributes: "+c.id);}
 if(errors.length)return {total:cards.length,errors};
 const by=t=>cards.filter(c=>c.type===t),p=by("person"),f=by("facility"),d=by("discovery"),t=by("tech"),main=cards.filter(c=>["person","facility","plan"].includes(c.type));
 const attributeCounts=countTags(cards,attrs);
 const costOf=c=>typeof c.cost==="number"?c.cost:(c.cost?.g??0)+(c.cost?.k??0);
 const abilities={};const add=k=>abilities[k]=(abilities[k]||0)+1;
 for(const c of cards){if(c.trigger)add("trigger:"+c.trigger[0]);if(c.prod)add("production:"+c.prod[0]);if(c.power)add("legacyTechPower");if(c.endBonus)add("endGame");for(const e of c.effects||[])add("effect:"+(e.timing||"unknown")+":"+(e.operation||"unknown"));}
 const conditionStatus=tally(cards,c=>Array.isArray(c.conditions)?(c.conditions.length?"explicit":"none"):c.req?.length?"legacyReq":"notDeclared");
 return {total:cards.length,errors,types:Object.fromEntries(types.map(k=>[k,by(k).length])),attributes:attributeCounts,attributesByType:Object.fromEntries(types.map(k=>[k,countTags(by(k),attrs)])),missingAttributes:attrs.filter(k=>!attributeCounts[k]),neutral:cards.filter(c=>!c.tags.some(t=>attrs.includes(t))).map(c=>c.id),races:countTags(p,races),jobs:countTags(p,jobs),personsWithoutRaceTag:p.filter(c=>!c.tags.some(t=>races.includes(t))).map(c=>c.id),facilities:countTags(f,["研究","生産","交易","教育","探査","特殊"]),discoveries:countTags(d,["幻獣","植物","鉱物","遺物","文献","異常現象"]),regions:tally(d,c=>c.region??"unassigned"),abilities,mainCostG:tally(main,c=>typeof c.cost==="number"?c.cost:c.cost?.g??0),costByType:Object.fromEntries(types.map(k=>[k,tally(by(k),costOf)])),conditionStatus,strength:tally(cards,c=>c.minStrength??"notDeclared"),techDiscoveryCoverage:t.map(c=>({id:c.id,requirements:c.req||null,eligibleDiscoveries:Array.isArray(c.req)?d.filter(x=>x.tags.some(k=>c.req.includes(k))).map(x=>x.id):null}))};
}
module.exports={auditCards};
if(require.main===module){const report=auditCards(require('../engine.js').cards);console.log(JSON.stringify(report,null,2));if(report.errors.length)process.exitCode=1;}
