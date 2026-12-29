// Toistaa tallennetut ratkaisut: epäonnistuu, jos jokin kenttä ei ole enää läpäistävissä.
const fs=require('fs'),{build,step,LEVELS}=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return{build,step,LEVELS}')();
const sol=JSON.parse(fs.readFileSync(__dirname+'/solutions.json'));let bad=0;
LEVELS.forEach((L,i)=>{let S=build(L);for(const a of sol[i]||'')step(S,a==='x'||a==='w'?-1:+a,false,a==='x');console.log(S.won?'ok  ':'FAIL',i+1,(sol[i]||'').length);if(!S.won)bad=1});process.exit(bad);
