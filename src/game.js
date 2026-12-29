{
const PAR=/*PAR*/[],DEMO=/*DEMO*/'';                 // testibotin tulokset: ihannetahdit ja alkuruudun esitys
const TICK=125,$=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WORLD=[
 {soil:'#7b4470',soil2:'#64345d',frost:'#e3a9cf',peb:'#985a89',bg0:'#24133a',bg1:'#3c2260',far:'#4c2f74',gem:['#d9fffb','#62f0e2','#1fa9b4','#0f6f86'],glow:'98,240,226',rock:['#efdccb','#b99a8c','#6d5058'],ice:['#d6e6ff','#8fb0ee','#5d79c4'],amb:'#9d91c0'},
 {soil:'#22727c',soil2:'#195a66',frost:'#a5ecdf',peb:'#328c92',bg0:'#08222f',bg1:'#0f3d4c',far:'#17536200',gem:['#ffe6f5','#ff86c8','#d63f92','#8d2169'],glow:'255,134,200',rock:['#e6e4dc','#a2a9ad','#54616e'],ice:['#f1fbff','#a9dcf0','#62a4c6'],amb:'#8bb0be'},
 {soil:'#a34b34',soil2:'#843728',frost:'#ffbe8a',peb:'#c06544',bg0:'#260c18',bg1:'#4c1a26',far:'#6b2a30',gem:['#f6ffe0','#d4f45f','#86bd2c','#4a7d1c'],glow:'212,244,95',rock:['#dfd3dc','#8f7f94','#4a3b54'],ice:['#ffe9dc','#eab4a0','#b87667'],amb:'#c09c9c'},
 {soil:'#4a3340',soil2:'#38242f',frost:'#ff7a35',peb:'#6b4650',bg0:'#1c0305',bg1:'#8c1c0a',far:'#5e1208',gem:['#fffbe6','#ffe27a','#f0a63a','#b8641c'],glow:'255,205,110',rock:['#cfc0c4','#7d6a74','#392a36'],ice:['#ffe3d6','#f0926e','#b04a35'],amb:'#c4a096'}];

/* ---------- tallennus ---------- */
let sv={stars:{},open:0,snd:1,pad:0,seen:0};
try{Object.assign(sv,JSON.parse(localStorage.getItem('routa1')||'{}'))}catch(e){}
if(sv.stars[11]&&sv.open===11)sv.open=12;            // vanha 12 kentän tallennus jatkuu uusiin
const BONUS=12,unlocked=i=>i<=sv.open||i===BONUS||sv.stars[i-1]>0;   // haastemaailman ensimmäinen kenttä on aina auki
let tr;const setLang=l=>{const k=I18N[l]?l:(navigator.languages||['en']).map(x=>x.slice(0,2)).find(x=>I18N[x])||'en';tr=I18N[k];document.documentElement.lang=k;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr[e.dataset.t]);document.querySelectorAll('[data-l]').forEach(e=>tr[e.dataset.l]&&e.setAttribute('aria-label',tr[e.dataset.l]));$('bLang').textContent=tr.lang+': '+tr._};
setLang(sv.lang);
const save=()=>{try{localStorage.setItem('routa1',JSON.stringify(sv))}catch(e){}};

/* ---------- ääni ---------- */
let ac,master,musT=0,musN=0;
const audio=()=>{if(!ac)try{ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)}catch(e){}
  if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});master.gain.value=sv.snd?.55:0}};
const tone=(f,d,v,type='sine',to=f,at=0)=>{if(!ac||!sv.snd)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)};
let nb;const noise=(d,v,f,to=f)=>{if(!ac||!sv.snd)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;q.type='lowpass';
  q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q).connect(g).connect(master);s.start(t,Math.random()*.5);s.stop(t+d)};
const SC=[0,3,5,7,10,12,15,17,19,22];
const music=()=>{if(!ac||!sv.snd||mode!=='play'||paused)return;const now=ac.currentTime;if(musT<now)musT=now+.05;
  while(musT<now+.2){const b=musN%32,at=musT-now,root=[110,110,87.3,98][(musN>>5)%4];
    if(b%16===0)tone(root/2,2.6,.13,'triangle',root/2,at);
    if([0,3,6,10,13,16,19,22,25,28].includes(b)&&(musN*7919%11)>3)tone(root*2*2**(SC[(musN*31+(musN>>4)*7)%7]/12),.7,.035,'triangle',undefined,at);
    musT+=.2;musN++}};
const buzz=p=>{if(sv.snd!==-1&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};

/* ---------- spritet: piirretään kerran näytön tarkkuudella ---------- */
let W,H,D,T,SP={},world=0;
const mk=(fn,z=1)=>{const c=document.createElement('canvas'),n=Math.ceil(T*z);c.width=c.height=n;const g=c.getContext('2d');g.translate(n/2,n/2);g.scale(T,T);g.lineJoin=g.lineCap='round';fn(g);c.z=z;return c};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const lin=(g,x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const rad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const poly=(g,...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
const glow=(rgb,a=1)=>mk(g=>{g.fillStyle=rad(g,0,0,2,`rgba(${rgb},${a})`,`rgba(${rgb},${a*.35})`,`rgba(${rgb},${a*.08})`,`rgba(${rgb},0)`);g.fillRect(-2,-2,4,4)},4);
function sprites(wi){
  world=wi;const w=WORLD[wi];SP={soil:[],rock:[]};
  for(let v=0;v<3;v++)for(let m=0;m<16;m++)SP.soil[v*16+m]=mk(g=>{   // m: bitti päällä = naapuri on maata
    const r=rng(v*77+5),c=(a,b)=>(m>>a&1)||(m>>b&1)?0:.3,R=[c(0,3),c(0,1),c(2,1),c(2,3)],e=.503;
    rr(g,-e,-e,2*e,2*e,R);g.fillStyle=w.soil;g.fill();g.save();g.clip();
    for(let i=0;i<7;i++){const x=r()*.86-.43,y=r()*.86-.43,s=.03+r()*.07;g.fillStyle=i%3?w.soil2:w.peb;g.beginPath();g.ellipse(x,y,s*1.4,s,r()*3,0,7);g.fill()}
    if(!(m>>2&1)){g.fillStyle=lin(g,0,.2,0,.5,w.soil2+'00',w.soil2);g.fillRect(-.51,.2,1.02,.31)}
    if(!(m&1)){g.fillStyle=w.frost;g.beginPath();g.moveTo(-.51,-.51);g.lineTo(.51,-.51);g.lineTo(.51,-.36);
      for(let i=3;i>=-3;i--){const x=i*.17;g.quadraticCurveTo(x+.085,-.24-r()*.12,x,-.38)}g.lineTo(-.51,-.36);g.fill()}
    g.strokeStyle=w.frost+'55';g.lineWidth=.05;
    for(const [b,x0,y0,x1,y1] of [[1,.48,-.5,.48,.5],[3,-.48,-.5,-.48,.5]])if(!(m>>b&1)){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
    g.restore()},1.02);
  for(let v=0;v<3;v++)SP.rock[v]=mk(g=>{const r=rng(v*31+3),p=[];for(let i=0;i<11;i++){const a=i/11*Math.PI*2,q=.43+r()*.055;p.push([Math.cos(a)*q,Math.sin(a)*q])}
    poly(g,...p);g.fillStyle=w.rock[1];g.fill();g.save();g.clip();
    for(let i=0;i<5;i++){const a=r()*6.3,x=Math.cos(a)*.25,y=Math.sin(a)*.25;g.fillStyle=i%2?w.rock[2]+'66':w.rock[0]+'55';poly(g,[x,y],[x+.2*Math.cos(a+1),y+.2*Math.sin(a+1)],[x+.26*Math.cos(a),y+.26*Math.sin(a)],[x+.17*Math.cos(a-1),y+.17*Math.sin(a-1)]);g.fill()}
    g.strokeStyle=w.rock[2];g.lineWidth=.03;g.beginPath();g.moveTo(-.1,-.3);g.lineTo(.02,-.1);g.lineTo(-.08,.06);g.moveTo(.02,-.1);g.lineTo(.2,-.04);g.stroke();g.restore()});
  SP.shade=mk(g=>{g.beginPath();g.arc(0,0,.46,0,7);g.clip();g.fillStyle=rad(g,-.16,-.2,.72,'#ffffff66','#ffffff10','#1a081c30','#1a081cb0');g.fillRect(-.5,-.5,1,1)});
  SP.gem=mk(g=>{const G=w.gem;poly(g,[0,-.4],[.36,-.12],[0,.42],[-.36,-.12]);g.fillStyle=G[2];g.fill();
    poly(g,[0,-.4],[-.36,-.12],[-.13,-.1]);g.fillStyle=G[0];g.fill();poly(g,[0,-.4],[-.13,-.1],[.13,-.1]);g.fillStyle='#fff';g.fill();
    poly(g,[0,-.4],[.36,-.12],[.13,-.1]);g.fillStyle=G[1];g.fill();poly(g,[-.36,-.12],[-.13,-.1],[0,.42]);g.fillStyle=G[1];g.fill();
    poly(g,[.36,-.12],[.13,-.1],[0,.42]);g.fillStyle=G[3];g.fill()});
  SP.steel=mk(g=>{g.fillStyle='#262c44';g.fillRect(-.51,-.51,1.02,1.02);rr(g,-.46,-.46,.92,.92,.1);g.fillStyle=lin(g,-.4,-.5,.4,.5,'#76829f','#4d5878','#39425f');g.fill();
    rr(g,-.3,-.3,.6,.6,.07);g.fillStyle=lin(g,0,-.3,0,.3,'#3b4462','#56617f');g.fill();
    for(const [x,y] of [[-.37,-.37],[.37,-.37],[-.37,.37],[.37,.37]]){g.fillStyle='#a5b0c9';g.beginPath();g.arc(x,y,.04,0,7);g.fill()}},1.02);
  SP.ice=mk(g=>{rr(g,-.48,-.48,.96,.96,.16);g.fillStyle=lin(g,-.4,-.5,.4,.5,...w.ice);g.fill();g.save();g.clip();g.fillStyle='#ffffff70';poly(g,[-.5,.1],[.1,-.5],[.28,-.5],[-.5,.28]);g.fill();poly(g,[-.5,.42],[.42,-.5],[.48,-.5],[-.5,.48]);g.fill();
    g.strokeStyle='#ffffffb0';g.lineWidth=.03;g.beginPath();g.moveTo(.1,.42);g.lineTo(.2,.2);g.lineTo(.4,.14);g.stroke();g.restore();rr(g,-.45,-.45,.9,.9,.14);g.strokeStyle='#ffffff90';g.lineWidth=.045;g.stroke()});
  const hatch=on=>mk(g=>{rr(g,-.49,-.49,.98,.98,.2);g.fillStyle='#39425f';g.fill();g.beginPath();g.arc(0,0,.4,0,7);g.fillStyle=on?rad(g,0,0,.4,'#fff',`rgb(${w.glow})`,w.gem[2]):lin(g,0,-.4,0,.4,'#6a7594','#454f6d');g.fill();g.strokeStyle='#a5b0c9';g.lineWidth=.06;g.stroke();
    if(!on){g.lineWidth=.07;g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3+.5;g.moveTo(Math.cos(a)*.26,Math.sin(a)*.26);g.lineTo(-Math.cos(a)*.26,-Math.sin(a)*.26)}g.stroke();g.beginPath();g.arc(0,0,.1,0,7);g.fillStyle='#ff6b45';g.fill()}});
  SP.exit=hatch(0);SP.exit1=hatch(1);
  const bomb=c=>mk(g=>{g.beginPath();g.arc(-.03,.08,.3,0,7);g.fillStyle=rad(g,-.13,-.04,.42,'#8a6aa8','#3a2352','#1c0f2c');g.fill();g.save();g.translate(.17,-.16);g.rotate(.75);rr(g,-.1,-.09,.2,.13,.03);g.fillStyle='#a5b0c9';g.fill();g.restore();
    g.strokeStyle='#e8cfa8';g.lineWidth=.055;g.beginPath();g.moveTo(.2,-.2);g.quadraticCurveTo(.26,-.38,.38,-.34);g.stroke();g.fillStyle=c;g.beginPath();g.arc(-.03,.08,.12,0,7);g.fill()});
  SP.charge=bomb('#62f0e2');SP.lit=bomb('#ff6b45');
  SP.barrel=mk(g=>{rr(g,-.36,-.45,.72,.9,.13);g.fillStyle=lin(g,-.36,0,.36,0,'#ffb08c','#ff6b45','#a22d24');g.fill();g.fillStyle='#5a1420';for(const y of [-.29,.22])g.fillRect(-.37,y,.74,.07);
    g.fillStyle='#ffe9c9';poly(g,[.05,-.18],[-.14,.04],[-.01,.04],[-.06,.18],[.14,-.05],[.01,-.05]);g.fill()});
  SP.crate=mk(g=>{rr(g,-.45,-.45,.9,.9,.1);g.fillStyle=lin(g,0,-.45,0,.45,'#ffd874','#e79a34');g.fill();g.strokeStyle='#8d4a1c';g.lineWidth=.07;rr(g,-.35,-.35,.7,.7,.06);g.stroke();g.beginPath();g.moveTo(-.33,-.33);g.lineTo(.33,.33);g.moveTo(.33,-.33);g.lineTo(-.33,.33);g.stroke();g.beginPath();g.arc(0,0,.15,0,7);g.fillStyle='#d8322f';g.fill();g.stroke()});
  SP.panel=mk(g=>{rr(g,-.48,-.48,.96,.96,.12);g.fillStyle=lin(g,0,-.5,0,.5,'#76829f','#39425f');g.fill();rr(g,-.36,-.38,.72,.36,.05);g.fillStyle='#10202c';g.fill();g.strokeStyle='#62f0e2';g.lineWidth=.045;g.beginPath();g.moveTo(-.28,-.2);g.lineTo(-.1,-.2);g.lineTo(-.03,-.31);g.lineTo(.07,-.09);g.lineTo(.13,-.2);g.lineTo(.28,-.2);g.stroke();
    g.fillStyle='#7d1d1f';g.beginPath();g.arc(0,.24,.17,0,7);g.fill();g.fillStyle='#ff5a45';g.beginPath();g.arc(0,.21,.15,0,7);g.fill()});
  const gate=ds=>mk(g=>{g.fillStyle='#262c44';g.fillRect(-.5,-.5,1,1);g.fillStyle='#10131f';g.beginPath();g.arc(0,0,.34,0,7);g.fill();if(ds.length>1||ds[0]&1)g.fillRect(-.5,-.2,1,.4);if(ds.length>1||!(ds[0]&1))g.fillRect(-.2,-.5,.4,1);
    for(const [x,y] of [[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]]){rr(g,x-.13,y-.13,.26,.26,.05);g.fillStyle='#76829f';g.fill()}
    g.strokeStyle='#ffd874';g.lineWidth=.1;for(const d of ds){g.save();g.rotate(d*Math.PI/2);for(const o of ds.length>1?[-.2]:[-.13,.11]){g.beginPath();g.moveTo(-.13,o+.1);g.lineTo(0,o-.04);g.lineTo(.13,o+.1);g.stroke()}g.restore()}});
  SP[GU]=gate([0]);SP[GR]=gate([1]);SP[GD]=gate([2]);SP[GL]=gate([3]);SP[GX]=gate([0,1,2,3]);
  SP.saw=mk(g=>{const p=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2,q=i&1?.34:.47;p.push([Math.cos(a+(i&1?0:.16))*q,Math.sin(a+(i&1?0:.16))*q])}poly(g,...p);g.fillStyle=lin(g,-.4,-.4,.4,.4,'#fff','#c3cbe0','#7c86a4');g.fill();g.beginPath();g.arc(0,0,.27,0,7);g.fillStyle='#5a1430';g.fill()});
  SP.gGem=glow(w.glow,.55);SP.gHot=glow('255,150,80',.8);SP.gSpark=glow('255,232,110',.8);SP.gRed=glow('255,70,90',.5);SP.light=glow('255,255,255',1);
  SP.vig=null;
}

/* ---------- hahmot piirretään elävinä ---------- */
function hero(g,t,o){                                   // o: face,dir,mv(0..1),armed,dead
  const b=calm?0:Math.sin(t/260)*.012,s=o.mv?Math.sin(o.mv*Math.PI):0,dir=o.dir,horiz=dir&1;
  g.save();if(dir>=0&&s)g.scale(horiz?1+s*.1:1-s*.07,horiz?1-s*.07:1+s*.1);
  if(o.face===3)g.scale(-1,1);
  g.fillStyle='#3a1420';const k=o.mv*Math.PI*2;                          // telat
  rr(g,-.3,.24,.6,.2,.1);g.fill();g.fillStyle='#8c4a4e';for(let i=-1;i<2;i++){g.beginPath();g.arc(i*.18+Math.sin(k)*.02,.34,.055,0,7);g.fill()}
  const y=b;rr(g,-.34,-.34+y,.68,.62,.24);g.fillStyle=lin(g,-.3,-.35,.25,.3,'#ffa07a','#ff6b45','#cf3b2c');g.fill();   // runko
  g.fillStyle='#ffffff50';g.beginPath();g.ellipse(-.14,-.26+y,.14,.045,-.2,0,7);g.fill();
  rr(g,-.2,-.2+y,.52,.3,.14);g.fillStyle='#2a1030';g.fill();                                            // visiiri
  const ex=dir===0||dir===2?0:.03,ey=dir===0?-.04:dir===2?.04:0,bl=(t%3400)<110?.15:1;g.fillStyle='#fff6d8';
  for(const x of [-.03,.17]){g.beginPath();g.ellipse(x+ex,-.05+ey+y,.055,.08*bl,0,0,7);g.fill()}
  g.fillStyle='#a5b0c9';                                                    // pora osoittaa kulkusuuntaan
  g.save();g.translate(0,.12+y);g.rotate(dir===0?-Math.PI/2:dir===2?Math.PI/2:0);const px=dir===0||dir===2?.2:.26,vib=o.mv?Math.sin(t/14)*.015:0;
  poly(g,[px,-.11+vib],[px+.24+s*.05,vib],[px,.11+vib]);g.fill();g.strokeStyle='#5d6885';g.lineWidth=.025;for(let i=1;i<3;i++){g.beginPath();g.moveTo(px+i*.07,-.11+i*.03);g.lineTo(px+i*.07+.03,.11-i*.03);g.stroke()}g.restore();
  g.strokeStyle='#cf3b2c';g.lineWidth=.045;g.beginPath();g.moveTo(-.08,-.33+y);g.lineTo(-.12,-.45+y);g.stroke();
  g.fillStyle=o.armed&&t%240<120?'#fff':o.armed?'#ff3050':'#ffd874';g.beginPath();g.arc(-.12,-.46+y,.05,0,7);g.fill();g.restore()}
function sparkle(g,t){g.fillStyle='#ffe96e';g.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,q=.33+.06*Math.sin(a*6+t/90)+.03*Math.sin(t/140);g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.fill();
  g.fillStyle='#fffbe0';g.beginPath();g.arc(0,0,.2,0,7);g.fill();g.fillStyle='#7a3b00';for(const x of [-.09,.09]){g.beginPath();g.arc(x,-.02,.045,0,7);g.fill()}
  g.strokeStyle='#fff7b0';g.lineWidth=.035;g.beginPath();for(let k=0;k<3;k++){let a=t/300+k*2.1,x=Math.cos(a)*.32,y=Math.sin(a)*.32;g.moveTo(x,y);g.lineTo(x*1.25+Math.sin(t/40+k)*.05,y*1.25);g.lineTo(x*1.5,y*1.5+Math.cos(t/40+k)*.05)}g.stroke()}
function sawFace(g,x){g.fillStyle='#fff';for(const e of [-.09,.09]){g.beginPath();g.arc(e,-.01,.075,0,7);g.fill()}g.fillStyle='#1a0610';for(const e of [-.09,.09]){g.beginPath();g.arc(e+x*.03,0,.038,0,7);g.fill()}
  g.strokeStyle='#ff5a7a';g.lineWidth=.04;g.beginPath();g.moveTo(-.18,-.14);g.lineTo(-.04,-.08);g.moveTo(.18,-.14);g.lineTo(.04,-.08);g.stroke()}

/* ---------- pelitila ---------- */
let mode='home',lvl=0,S,acc=0,last=0,paused=false,hist=[],usedRew=false,deadT=0,winT=0,rew=0,ticks=0,combo=0,comboT=0,demoI=0;
let camX=0,camY=0,zoom=1,mapOn=false,shake=0,parts=[],flash=0;
let held=-1,tapd=-1,grab=false,arm=false,keys=[];
const hintEl=$('hint');let hintT;
const say=(s,ms=6000)=>{hintEl.classList.toggle('up',!!sv.pad);hintEl.textContent=s;hintEl.classList.remove('off');clearTimeout(hintT);hintT=setTimeout(()=>hintEl.classList.add('off'),ms)};
function view(...ids){for(const i of ['home','lv','help','dlg','hud','act'])$(i).hidden=!ids.includes(i)}
function start(i){lvl=i;const L=LEVELS[i];if(world!==L.world)sprites(L.world);S=build(L);hist=[];usedRew=false;deadT=winT=rew=0;ticks=0;acc=0;parts=[];held=tapd=-1;grab=arm=false;keys=[];mapOn=false;paused=false;mode='play';
  camX=S.p%S.w;camY=S.p/S.w|0;zoom=.55;view('hud','act');hud();say(tr.hint[i])}
function home(){mode='home';paused=false;hintEl.classList.add('off');demo();view('home')}
function demo(){const i=DEMO?11:0;if(world!==LEVELS[i].world)sprites(LEVELS[i].world);S=build(LEVELS[i]);demoI=0;parts=[];deadT=winT=rew=0;mapOn=false;zoom=1;acc=0;camX=S.p%S.w;camY=S.p/S.w|0}
const fmt=k=>{const s=Math.floor(k*TICK/1000);return(s/60|0)+':'+String(s%60).padStart(2,'0')};
const parT=i=>Math.ceil(((PAR[i]||200)*4)/40)*40;
let hv='';function hud(){const v=[S.need,fmt(ticks),S.ch,S.armed].join();if(v===hv)return;hv=v;$('need').textContent=S.need>0?S.need:tr.open;$('gems').classList.toggle('open',S.need<=0);
  $('clock').textContent=fmt(ticks);$('nBomb').textContent=S.ch;$('bBomb').disabled=!S.ch;$('bBomb').classList.toggle('on',!!S.armed)}
function dialog(html,acts){$('box').innerHTML=html+acts.map((a,i)=>`<button class="${i?'':'go'}" data-a="${i}">${a[0]}</button>`).join('');
  $('box').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();tone(520,.07,.12,'triangle');acts[b.dataset.a][1]()});$('dlg').hidden=false}
const stars=n=>`<div class="st">${[1,2,3].map(k=>`<i class="${n>=k?'y':''}"></i>`).join('')}</div>`;
function pause(){if(mode!=='play'||winT)return;paused=true;held=-1;keys=[];
  dialog(`<h2>${lvl+1}. ${tr.lv[lvl]}</h2>`,[[tr.resume,()=>{$('dlg').hidden=true;paused=false}],[tr.restart,()=>start(lvl)],
   [sv.snd?tr.sndOn:tr.sndOff,()=>{sv.snd=sv.snd?0:1;save();audio();pause()}],[sv.pad?tr.pad:tr.stick,()=>{sv.pad=sv.pad?0:1;save();pause()}],[tr.levels,levels]])}
function died(){dialog(`<h2>${tr.crash}</h2><p>${tr.crashT}</p>`,[[tr.rewind,()=>{$('dlg').hidden=true;rew=28;usedRew=true;tone(200,.6,.12,'sawtooth',900)}],[tr.again,()=>start(lvl)],[tr.levels,levels]])}
function won(){const n=1+(usedRew?0:1)+(ticks<=parT(lvl)?1:0),end=lvl===LEVELS.length-1;sv.stars[lvl]=Math.max(sv.stars[lvl]||0,n);if(lvl===sv.open&&!end)sv.open=lvl+1;save();
  dialog(`<h2>${end?tr.all:tr.done}</h2>${stars(n)}<p>${tr.time.replace('{t}',fmt(ticks)).replace('{p}',fmt(parT(lvl)))} ${usedRew?tr.used:tr.clean}</p>`,
   [end?[tr.levels,levels]:[tr.next,()=>start(lvl+1)],[tr.replay,()=>start(lvl)]].concat(end?[]:[[tr.levels,levels]]))}
function levels(){mode='menu';hintEl.classList.add('off');$('grid').innerHTML=LEVELS.map((L,i)=>`<button class="w${L.world}" data-l="${i}" ${unlocked(i)?'':'disabled'}><b>${i+1}</b>${tr.lv[i]}${stars(sv.stars[i]||0)}</button>`).join('');
  $('grid').querySelectorAll('button').forEach(b=>b.onclick=()=>{audio();start(+b.dataset.l)});view('lv')}
const HELP=['hero','gem','exit1','rock','ice','saw','spark','charge','barrel','crate','panel',GR].map(k=>[k]);   // selitteet: lang.js, hl
function help(){mode='menu';$('hl').innerHTML=HELP.map(h=>`<li><canvas width="168" height="168"></canvas><span>${tr.hl[HELP.indexOf(h)]}</span></li>`).join('');
  $('hl').querySelectorAll('canvas').forEach((c,i)=>{const g=c.getContext('2d'),k=HELP[i][0];g.translate(84,84);
    if(k==='hero'||k==='spark'){g.scale(160,160);k==='hero'?hero(g,500,{face:1,dir:1,mv:0}):sparkle(g,500)}else{const s=k==='rock'?SP.rock[0]:SP[k];g.drawImage(s,-80,-80,160,160);if(k==='rock')g.drawImage(SP.shade,-80,-80,160,160);if(k==='saw'){g.scale(160,160);sawFace(g,1)}}});view('help')}

/* ---------- tahti ja tapahtumat ---------- */
const puff=(c,n,col,sp,life,sz,grav=0)=>{if(calm)n=n>>2;const x=c%S.w,y=c/S.w|0;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.3+Math.random()*.7);parts.push({x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:life*(.5+Math.random()*.5),L:life,c:col,s:sz*(.5+Math.random()),g:grav})}if(parts.length>420)parts.splice(0,parts.length-420)};
function events(){const w=WORLD[world],q=mode!=='play';for(const [e,c,x] of S.ev){
  if(e==='dig'){puff(c,5,w.peb,2.2,.4,.07,6);if(!q)noise(.06,.1,900+Math.random()*500)}
  else if(e==='gem'){puff(c,12,w.gem[1],3.2,.6,.06);if(!q){combo=performance.now()-comboT<1500?Math.min(combo+1,9):0;comboT=performance.now();const f=523*2**(SC[combo]/12);tone(f,.22,.16,'triangle');tone(f*2,.3,.07,'sine',undefined,.05);buzz(8)}}
  else if(e==='boom'){puff(c,26,x?w.gem[1]:'#ffb35c',7,.7,.12);puff(c,12,'#fff',4,.35,.1);puff(c,10,w.rock[1],5,.8,.09,9);shake=Math.max(shake,.3);if(!q){noise(.6,.7,1800,60);tone(120,.5,.4,'sine',35);buzz([30,20,50])}}
  else if(e==='die'){puff(c,24,'#ff6b45',6,1,.12,8);if(!q){deadT=1;flash=.5;tone(420,.7,.2,'sawtooth',60)}}
  else if(e==='thud'){puff(c+S.w,4,w.rock[1],1.5,.3,.06);shake=Math.max(shake,.05);if(!q){noise(.12,.35,320,90);buzz(10)}}
  else if(e==='tink'){if(!q)tone(1400,.12,.06,'triangle',1100)}
  else if(e==='push'){if(!q)noise(.12,.16,260)}
  else if(e==='gate'){if(!q)tone(300,.12,.12,'square',500)}
  else if(e==='pick'){puff(c,8,'#62f0e2',2.5,.5,.06);if(!q)tone(330,.2,.15,'square',660)}
  else if(e==='arm'){if(!q)tone(S.armed?700:400,.06,.1,'square')}
  else if(e==='plant'){if(!q)tone(880,.08,.1,'square')}
  else if(e==='panel'){if(!q)tone(200,.3,.2,'square',90)}
  else if(e==='open'){if(!q){flash=.35;[0,4,7,12].forEach((k,i)=>tone(392*2**(k/12),.5,.14,'triangle',undefined,i*.09));say(tr.hatch,2500);buzz([15,40,15])}}
  else if(e==='win'){puff(c,40,w.gem[1],6,1.2,.09);if(!q){winT=1;[0,4,7,12,16,19].forEach((k,i)=>tone(523*2**(k/12),.6,.14,'triangle',undefined,i*.1))}}}}
function tick(){
  if(mode==='home'){const a=DEMO[demoI++];if(a===undefined||S.won||!S.alive){if(demoI>DEMO.length+14)demo();else{step(S,-1);events()}return}step(S,a==='x'||a==='w'?-1:+a,false,a==='x');events();return}
  if(rew>0){const s=hist.pop();if(s){S=s;ticks=Math.max(0,ticks-1)}if(--rew<=0||!hist.length){rew=0;deadT=0;acc=0;held=-1;keys=[];say(tr.go,1600)}hud();return}
  if(S.alive&&!S.won){hist.push(clone(S));if(hist.length>120)hist.shift();ticks++}
  const d=held>=0?held:tapd;tapd=-1;step(S,d,grab,arm);arm=false;events();
  if(deadT&&++deadT===12)died();if(winT&&++winT===10)won();hud()}

/* ---------- ohjaus ---------- */
let stick=null;
const setDir=d=>{if(d!==held){held=d;if(d>=0){tapd=d;buzz(5)}}};
const padC=()=>({x:104,y:H/D-128});
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play'||paused)return;if(mapOn){mapOn=false;return}
  if(stick)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const c=padC();stick=sv.pad&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<130?{id:e.pointerId,x:c.x,y:c.y,pad:1}:{id:e.pointerId,x:e.clientX,y:e.clientY};stick.cx=e.clientX;stick.cy=e.clientY;if(stick.pad)aim(e)});
function aim(e){const s=stick;s.cx=e.clientX;s.cy=e.clientY;let x=s.cx-s.x,y=s.cy-s.y,m=Math.hypot(x,y);
  if(m<12){if(s.pad)setDir(-1);return}
  if(!s.pad&&m>44){s.x+=x*(1-44/m);s.y+=y*(1-44/m)}          // tatti seuraa sormea: suunnan vaihto on heti ulottuvilla
  const k=held>=0?(held&1?1.25:.8):1;setDir(Math.abs(x)*k>Math.abs(y)?(x>0?1:3):(y>0?2:0))}
cv.addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id)aim(e)});
const up=e=>{if(stick&&e.pointerId===stick.id){stick=null;held=-1}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const gb=$('bGrab');gb.addEventListener('pointerdown',e=>{e.preventDefault();audio();grab=true;gb.classList.add('on')});
for(const n of ['pointerup','pointercancel','pointerleave'])gb.addEventListener(n,()=>{grab=false;gb.classList.remove('on')});
$('bBomb').addEventListener('pointerdown',e=>{e.preventDefault();audio();if(mode==='play'&&!paused)arm=true});
const KEY={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3};
addEventListener('keydown',e=>{audio();const k=KEY[e.code];if(mode!=='play')return;if(e.code==='Escape'||e.code==='KeyP'){if(paused&&!$('dlg').hidden)$('box').querySelector('.go').click();else pause();return}
  if(paused||!$('dlg').hidden)return;if(k>=0){e.preventDefault();if(!e.repeat){keys.unshift(k);held=tapd=k}}else if(e.code==='Space'){e.preventDefault();grab=true}else if(e.code==='KeyX'||e.code==='ShiftLeft')arm=!e.repeat;else if(e.code==='KeyM')mapOn=!mapOn;else if(e.code==='KeyR')start(lvl)});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k>=0){keys=keys.filter(x=>x!==k);if(!stick)held=keys.length?keys[0]:-1}else if(e.code==='Space')grab=false});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!paused&&$('dlg').hidden)pause();ac&&ac.suspend()}});
$('bPlay').onclick=()=>{audio();const n=LEVELS.findIndex((_,i)=>unlocked(i)&&!sv.stars[i]);start(n<0?sv.open:n)};$('bLevels').onclick=()=>{audio();levels()};$('bHelp').onclick=()=>{audio();help()};
$('bLang').onclick=()=>dialog(`<h2>${tr.lang}</h2>`,Object.keys(I18N).sort((a,b)=>(I18N[b]===tr)-(I18N[a]===tr)).map(k=>[I18N[k]._,()=>{sv.lang=k;save();setLang(k);$('dlg').hidden=true}]));
$('bPause').onclick=()=>{audio();if($('dlg').hidden)pause()};$('bMap').onclick=()=>{audio();mapOn=!mapOn};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=home);
window.routaBack=()=>{if(mode==='home'){if($('dlg').hidden)return false;$('dlg').hidden=true;return true}if(mode==='play'){if(mapOn)mapOn=false;else if(paused)levels();else if($('dlg').hidden)pause();else levels()}else home();return true}; // Androidin takaisin-ele

/* ---------- piirto ---------- */
let lc=document.createElement('canvas'),lx=lc.getContext('2d'),motes=[...Array(26)].map(()=>[Math.random(),Math.random(),.3+Math.random()*.7]);
function size(){D=Math.min(devicePixelRatio||1,3);W=cv.width=Math.round(innerWidth*D);H=cv.height=Math.round(innerHeight*D);const css=Math.max(34,Math.min(58,Math.min(innerWidth,innerHeight)/9.4));T=Math.round(css*D);lc.width=Math.ceil(W/8);lc.height=Math.ceil(H/8);sprites(world)}
function draw(now,dt){
  const w=WORLD[world],p=rew?1:Math.min(1,acc/TICK),SW=S.w,SH=S.h;
  const home=mode!=='play',top=home?0:66*D,bot=home?H*.36:118*D;
  const hx=S.p%SW-S.dx[S.p]*(1-p),hy=(S.p/SW|0)-S.dy[S.p]*(1-p);
  const fit=Math.min(W/(SW+.6),(H-top-bot)/(SH+.6))/T,zt=mapOn?Math.min(1,fit):1;zoom+=(zt-zoom)*(1-Math.exp(-dt*9));
  const z=T*zoom,vw=W/z,vh=(H-top-bot)/z;
  const lim=(v,n,s)=>n<=s?(n-1)/2:Math.max(s/2-.8,Math.min(n-s/2-.2,v));
  const tx=lim(hx+(S.dx[S.p]||0)*.6,SW,vw),ty=lim(hy+(S.dy[S.p]||0)*.6,SH,vh),f=1-Math.exp(-dt*(mapOn?12:7));camX+=(tx-camX)*f;camY+=(ty-camY)*f;
  shake=Math.max(0,shake-dt*.7);const sx=calm?0:Math.sin(now/17)*shake*T*.5,sy=calm?0:Math.cos(now/13)*shake*T*.5;
  const ox=W/2-camX*z+sx,oy=top+(H-top-bot)/2-camY*z+sy,X=x=>ox+x*z,Y=y=>oy+y*z;
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle=lin(cx,0,0,0,H,w.bg0,w.bg1);cx.fillRect(0,0,W,H);
  cx.fillStyle=w.far.slice(0,7);cx.globalAlpha=.45;                                            // etäiset kidetornit liikkuvat hitaammin
  for(let i=-1;i<9;i++){const bx=((i*1.9-camX*.35)%15+15)%15-1.5,x=bx*T,hh=(2.4+(i*37%5)*.7)*T,y=H*.72-camY*T*.12;poly(cx,[x-.6*T,y+3*T],[x-.35*T,y-hh*.6],[x,y-hh],[x+.3*T,y-hh*.55],[x+.7*T,y+3*T]);cx.fill();poly(cx,[x+.6*T,y+3*T],[x+.95*T,y-hh*.25],[x+1.3*T,y+3*T]);cx.fill()}
  cx.globalAlpha=1;
  const x0=Math.max(0,Math.floor(-ox/z-.5)),x1=Math.min(SW-1,Math.ceil((W-ox)/z+.5)),y0=Math.max(0,Math.floor(-oy/z-.5)),y1=Math.min(SH-1,Math.ceil((H-oy)/z+.5));
  const spr=(s,x,y,k=1)=>{const n=Math.ceil(z*s.z*k);cx.drawImage(s,Math.round(X(x)-n/2),Math.round(Y(y)-n/2),n,n)};
  const at=(x,y,a,s)=>{cx.setTransform(1,0,0,1,X(x),Y(y));if(a)cx.rotate(a);cx.scale(z*(s||1),z*(s||1))},rst=()=>cx.setTransform(1,0,0,1,0,0);
  const t=S.t,lights=[],L2=[];
  cx.fillStyle='#0000002e';                                                                     // varjot kaiverrettuun tilaan
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=t[y*SW+x];if(k===SOIL||k===STEEL||k===ICE)cx.fillRect(X(x)-z*.38,Y(y)-z*.36,z,z)}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*SW+x,k=t[i];
    if(k===SOIL){const so=n=>t[n]===SOIL||t[n]===STEEL?1:0;spr(SP.soil[((x*7+y*13)%3)*16+(so(i-SW)|so(i+1)<<1|so(i+SW)<<2|so(i-1)<<3)],x,y)}
    else if(k===STEEL)spr(SP.steel,x,y);else if(k===ICE)spr(SP.ice,x,y)}
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-2;x<=x1+2;x++){if(x<0||y<0||x>=SW||y>=SH)continue;const i=y*SW+x,k=t[i];if(k===EMPTY||k===SOIL||k===STEEL||k===ICE)continue;
    const ene=k===SAW||k===SPARK,q=ene?((S.tick&1)+p)/2:p,e=S.f[i]===2?q:q,vx=x-S.dx[i]*(1-e),vy=y-S.dy[i]*(1-e),wob=S.f[i]===1&&!S.dx[i]?Math.sin(now/18)*.035:0;
    if(k===ROCK){cx.save();at(vx+wob,vy,vx*1.9+(x*0));const m=SP.rock[(y*0+SW)%3];cx.drawImage(m,-.5,-.5,1,1);cx.restore();rst();spr(SP.shade,vx+wob,vy)}
    else if(k===GEM){const b=calm?0:Math.sin(now/500+x*1.7+y)*.02;spr(SP.gem,vx+wob,vy+b);lights.push([vx,vy,.55]);L2.push([SP.gGem,vx,vy,.34+.08*Math.sin(now/400+x*3+y*5)]);
      const tw=(now/1000+x*2.37+y*1.13)%3.2;if(tw<.4&&!calm){const s=Math.sin(tw/.4*Math.PI)*.17;at(vx+.12,vy-.16,tw*2);cx.fillStyle='#fff';poly(cx,[0,-s],[s*.18,-s*.18],[s,0],[s*.18,s*.18],[0,s],[-s*.18,s*.18],[-s,0],[-s*.18,-s*.18]);cx.fill();rst()}}
    else if(k===EXIT){const on=S.need<=0;spr(on?SP.exit1:SP.exit,x,y,on&&!calm?1+Math.sin(now/200)*.05:1);if(on){lights.push([x,y,1.5]);L2.push([SP.gGem,x,y,.9])}}
    else if(k===CHARGE)spr(SP.charge,x,y);
    else if(k===LIT){const s=1+(S.f[i]&1?.12:0);spr(SP.lit,x,y,s);L2.push([SP.gHot,x+.36,y-.34,.5+.4*Math.random()]);lights.push([x,y,1])}
    else if(k===BARREL)spr(SP.barrel,vx+wob,vy);else if(k===CRATE)spr(SP.crate,vx,vy);
    else if(k===PANEL)spr(SP.panel,x,y);
    else if(k===SAW){at(vx,vy,now/110);cx.drawImage(SP.saw,-.5,-.5,1,1);rst();at(vx,vy);sawFace(cx,DX[S.f[i]]);rst();L2.push([SP.gRed,vx,vy,.4]);lights.push([vx,vy,.6])}
    else if(k===SPARK){at(vx,vy);sparkle(cx,now);rst();L2.push([SP.gSpark,vx,vy,.6]);lights.push([vx,vy,1.1])}
    else if(k===HERO){let dir=-1;if(S.dx[i])dir=S.dx[i]>0?1:3;else if(S.dy[i])dir=S.dy[i]>0?2:0;else if(held>=0)dir=held;at(vx,vy);hero(cx,now,{face:S.face,dir,mv:S.dx[i]||S.dy[i]?p:0,armed:S.armed});rst();lights.push([vx,vy,2.3])}
    else if(k===BOOM){const a=1-(S.f[i]-p)/4,r=.3+a*.45;cx.globalAlpha=Math.max(0,1-a*.8);cx.fillStyle=S.g[i]===GEM?w.gem[1]:a<.35?'#fff6d0':a<.65?'#ffb35c':'#e2502f';cx.beginPath();cx.arc(X(x),Y(y),r*z,0,7);cx.fill();cx.globalAlpha=1;lights.push([x,y,1.6]);L2.push([SP.gHot,x,y,.7*(1-a*.6)])}}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=t[y*SW+x];if(k>=GR&&k<=GX)spr(SP[k],x,y)}      // portit robotin päälle
  for(const q of parts){q.l-=dt;q.vy+=q.g*dt;q.vx*=1-dt*2;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l>0){cx.globalAlpha=Math.min(1,q.l/q.L*1.6);cx.fillStyle=q.c;const s=q.s*z*(.4+q.l/q.L*.6);cx.fillRect(X(q.x)-s/2,Y(q.y)-s/2,s,s)}}
  parts=parts.filter(q=>q.l>0);cx.globalAlpha=1;
  /* valaistus: pieni valokartta kerrotaan kuvan päälle, hehkut lisätään lopuksi */
  const k=1/8;lx.globalCompositeOperation='source-over';lx.fillStyle=mapOn?'#e8e2f0':w.amb;lx.fillRect(0,0,lc.width,lc.height);lx.globalCompositeOperation='lighter';
  if(!mapOn)for(const [x,y,r] of lights){const n=r*z*4*k;lx.globalAlpha=Math.min(1,.45+r*.2);lx.drawImage(SP.light,X(x)*k-n/2,Y(y)*k-n/2,n,n)}lx.globalAlpha=1;
  cx.globalCompositeOperation='multiply';cx.drawImage(lc,0,0,W,H);cx.globalCompositeOperation='lighter';
  for(const [s,x,y,a] of L2){cx.globalAlpha=Math.max(0,a);spr(s,x,y,.62)}
  if(!calm){cx.fillStyle=w.frost;for(const m of motes){m[1]+=dt*.018*m[2];m[0]+=Math.sin(now/1900+m[2]*20)*dt*.006;if(m[1]>1)m[1]=0;cx.globalAlpha=.28*m[2];cx.beginPath();cx.arc(((m[0]-camX*.03*m[2])%1+1)%1*W,((m[1]-camY*.03*m[2])%1+1)%1*H,m[2]*2.2*D,0,7);cx.fill()}}
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  if(flash>0){flash-=dt;cx.globalAlpha=Math.max(0,flash)*.7;cx.fillStyle=S.alive?`rgb(${w.glow})`:'#ff4030';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  if(rew){cx.fillStyle='#62f0e218';cx.fillRect(0,0,W,H);cx.fillStyle='#ffffff14';for(let i=0;i<7;i++)cx.fillRect(0,(now*1.3+i*H/7)%H,W,H*.018)}
  if(mode==='play'&&!paused&&!mapOn){
    if(sv.pad){const c=padC();cx.lineWidth=2*D;for(let d=0;d<4;d++){cx.setTransform(D,0,0,D,c.x,c.y);cx.setTransform(D,0,0,D,c.x*D,c.y*D);cx.rotate(d*Math.PI/2);rr(cx,-27,-82,54,58,14);cx.fillStyle=held===d?'#ff6b45e0':'#33204cd0';cx.fill();cx.strokeStyle='#fff3ea';cx.lineWidth=3.5;cx.beginPath();cx.moveTo(-9,-50);cx.lineTo(0,-59);cx.lineTo(9,-50);cx.stroke()}rst()}
    else if(stick&&!stick.pad){cx.setTransform(D,0,0,D,0,0);cx.beginPath();cx.arc(stick.x,stick.y,44,0,7);cx.fillStyle='#fff3ea1c';cx.fill();cx.strokeStyle='#fff3ea70';cx.lineWidth=2;cx.stroke();cx.beginPath();cx.arc(stick.cx,stick.cy,20,0,7);cx.fillStyle='#ff6b45c0';cx.fill();rst()}}
}
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(mode!=='menu'){const run=!paused&&!mapOn&&!(winT>10)&&!(deadT>12&&!rew);
    if(run){acc+=dt*1000*(rew?3.2:1);while(acc>=TICK){acc-=TICK;tick()}}
    draw(now,dt)}
  music();requestAnimationFrame(frame)}
addEventListener('resize',size);size();home();requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(()=>({l:mode==='play'?lvl:-1}));const hd=d=>{if(d&&d.l>=0)start(d.l)};window.claude?.hot?.ready?window.claude.hot.ready(hd):hd(window.claude?.hot?.data);
window.__routa={get S(){return S},start,tick,set held(v){held=v},get mode(){return mode},set sv(v){Object.assign(sv,v)}};
}
