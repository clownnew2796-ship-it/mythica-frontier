const fs=require('node:fs');
const template=fs.readFileSync('template.html','utf8');
for (const p of ['/*ENGINE*/','/*UI*/']) if(!template.includes(p)) throw Error('Missing '+p);
const html=template.replace('/*ENGINE*/',()=>fs.readFileSync('engine.js','utf8')).replace('/*UI*/',()=>fs.readFileSync('save.js','utf8')+'\n'+fs.readFileSync('ui.js','utf8'));
fs.writeFileSync('index.html',html);
console.log('Built index.html');
