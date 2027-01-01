const fs=require('node:fs');
const template=fs.readFileSync('template.html','utf8');
for (const p of ['/*ENGINE*/','/*UI*/']) if(!template.includes(p)) throw Error('Missing '+p);
// 単体HTMLでも同じデータを使用し、カード本文が script を閉じるのを防ぐ。
const source = fs.readFileSync('engine.js','utf8');
const marker = "require('./cards/core.json')";
if (!source.includes(marker)) throw Error('Missing card import');
const data = JSON.stringify(require('./cards/core.json')).replaceAll('<', '\\u003c');
const engine = source.replace(marker, () => data);
const html=template.replace('/*ENGINE*/',()=>engine).replace('/*UI*/',()=>fs.readFileSync('save.js','utf8')+'\n'+fs.readFileSync('ui.js','utf8'));
fs.writeFileSync('index.html',html);
console.log('Built index.html');
