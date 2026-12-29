// Solver: node tools/bot.js [levelIndex,levelIndex] [tries]   (0 = first level). Saves solutions to solutions.json.
const fs=require('fs');
const M=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return{build,clone,step,LEVELS,GEM,ICE,CRATE,SPARK,LIT,BOOM,CHARGE}')();
const {build,clone,step,LEVELS,GEM,ICE,CRATE,SPARK,LIT,BOOM}=M;
const cnt=(S,k)=>{let n=0;for(const v of S.t)if(v===k)n++;return n};
function bfs(S0,goal,lim,rnd,cap,nogate){
  const seen=new Map(),q=[{S:S0,p:null,m:0}];let qi=0,exp=0;
  while(qi<q.length&&exp<lim){const n=q[qi++];exp++;
    const A=[0,1,2,3].sort(()=>rnd()-.5);A.push(-1);if(n.S.ch>0&&!n.S.armed&&!cnt(n.S,LIT))A.push(9);
    for(const a of A){const S=step(clone(n.S),a===9?-1:a,false,a===9);if(!S.alive||nogate&&S.ev.some(e=>e[0]==='gate'))continue;
      const e={S,p:n,m:a};if(goal(S)&&(S.won||safe(S))){const r=[];for(let k=e;k.p;k=k.p)r.push(k.m);return{S,path:r.reverse()}}
      const key=S.p+'|'+S.ch+'|'+S.armed+'|'+S.push+'|'+(S.f[S.t.indexOf(LIT)]|0)+'|'+cnt(S,BOOM);const c=seen.get(key)||0;if(c>=cap)continue;seen.set(key,c+1);q.push(e)}}
  return null}
const safe=S=>{let L=[S];for(let d=0;d<12;d++){const seen=new Set(),N=[];for(const s of L)for(const a of[-1,0,1,2,3]){const z=step(clone(s),a);if(z.won)return true;if(z.alive&&!seen.has(z.p)){seen.add(z.p);N.push(z)}}L=N;if(!L.length)return false}return true};
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function solve(L,tries){let best=null,far=1e9;
  for(let T=0;T<tries;T++){let S=build(L),path=[];
    for(let it=0;it<300;it++){
      let r;
      if(S.need<=0)r=bfs(S,s=>s.won,9000,rnd,5);
      else{const g=S.need;r=bfs(S,s=>s.need<g,2500,rnd,2,true);let gated=!r;
        if(rnd()<.12||!r){const i=cnt(S,ICE),c=cnt(S,CRATE),k=cnt(S,SPARK),ch=S.ch;
          const r2=bfs(S,s=>(s.ch>ch)||((cnt(s,ICE)<i||cnt(s,CRATE)<c||cnt(s,SPARK)<k)&&!cnt(s,BOOM)&&!cnt(s,LIT)&&!s.q.length),r?4000:25000,rnd,3,true);r=r2||r}
        if(!r)r=bfs(S,s=>s.need<g,9000,rnd,2)}
      if(!r)break;S=r.S;path.push(...r.path);if(S.won)break}
    far=Math.min(far,S.need);
    if(S.won&&(!best||path.length<best.length))best=path;
    if(best&&T>=(+process.argv[5]||2))break}
  return{best,far}}
const only=process.argv[2]?process.argv[2].split(',').map(Number):LEVELS.map((_,i)=>i);
const out={};
for(const i of only){const t0=Date.now(),S=build(LEVELS[i]),{best,far}=solve(LEVELS[i],+process.argv[3]||25);
  console.log(i+1,LEVELS[i].n,'kiteitä',cnt(S,GEM),'kipinöitä',cnt(S,SPARK),'tarve',S.need,best?'RATKESI '+best.length:'EI, jäi '+far,(Date.now()-t0)+'ms');
  if(best){let V=build(LEVELS[i]);for(const a of best)V=step(V,a===9?-1:a,false,a===9);if(!V.won)throw'replay';
   out[i]=best.map(a=>a===9?'x':a<0?'w':a).join('')}}
const F=__dirname+'/solutions.json';fs.writeFileSync(F,JSON.stringify({...(fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{}),...out}));
