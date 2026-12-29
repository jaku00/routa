// Every language must have the same keys, array lengths and placeholders as English.
const fs=require('fs'),I=new Function(fs.readFileSync(__dirname+'/../src/lang.js','utf8')+';return I18N')();let bad=0;
const n=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return LEVELS.length')();
for(const [l,t] of Object.entries(I)){for(const k in I.en){const a=I.en[k],b=t[k];
  if(!b||Array.isArray(a)&&(b.length!==a.length||b.some(x=>!x))||typeof b==='string'&&(a.match(/{.}/g)||[]).some(p=>!b.includes(p))){console.log('FAIL',l,k);bad=1}}
  if(t.lv.length!==n||t.hint.length!==n){console.log('FAIL',l,'level count');bad=1}}
console.log(bad?'':'ok   '+Object.keys(I).join(' '));process.exit(bad);
