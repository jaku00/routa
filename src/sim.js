/* ROUTA – pelimoottori ja kentät. Puhdasta logiikkaa ilman piirtoa: sama koodi pelissä ja testibotissa. */
const EMPTY=0,SOIL=1,ROCK=2,GEM=3,STEEL=4,ICE=5,EXIT=6,CHARGE=7,BARREL=8,CRATE=9,PANEL=10,
  GR=11,GL=12,GU=13,GD=14,GX=15,SAW=16,SPARK=17,HERO=18,BOOM=19,LIT=20;
const CH=' .o*#%E!bcT><^v+sk@';               // merkki -> tyyppi samassa järjestyksessä
const DX=[0,1,0,-1],DY=[-1,0,1,0];            // 0 ylös, 1 oikea, 2 alas, 3 vasen
const HARD=t=>t===STEEL||t===EXIT||t===PANEL||(t>=GR&&t<=GX);
const ROUND=t=>t===ROCK||t===GEM||t===ICE;
const TAKE=t=>t===EMPTY||t===SOIL||t===GEM||t===CHARGE;
const GATE=(t,d)=>t===GX||(t===GR&&d===1)||(t===GL&&d===3)||(t===GU&&d===0)||(t===GD&&d===2);

function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Kentän rakennus: maata, satunnaisia kiviä ja kiteitä siemenluvusta, päälle käsin tehdyt huoneet.
   Leimassa "?" = jätä ennalleen, muut merkit CH-taulukosta. */
function build(L){
  const {w,h}=L,r=rng(L.seed),t=new Uint8Array(w*h).fill(SOIL);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const v=r();t[y*w+x]=v<L.rock?ROCK:v<L.rock+L.gem?GEM:v<L.rock+L.gem+(L.air||0)?EMPTY:SOIL}
  for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0;if(!x||!y||x===w-1||y===h-1)t[i]=STEEL}
  for(const [x,y,s] of L.put)s.split('|').forEach((row,j)=>[...row].forEach((c,i)=>{
    if(c!=='?')t[(y+j)*w+x+i]=CH.indexOf(c)}));
  const p=t.indexOf(HERO),S={w,h,t,f:new Uint8Array(w*h),g:new Uint8Array(w*h),dx:new Int8Array(w*h),dy:new Int8Array(w*h),
    p,face:1,alive:true,won:false,need:L.need,ch:0,armed:0,tick:0,push:0,q:[],ev:[]};
  for(const o of [-w-1,-w,-w+1,-1,1])if(t[p+o]===ROCK)t[p+o]=SOIL;   // ei kiviä heti pelaajan päälle
  for(let i=0;i<w*h;i++)if(t[i]===SAW||t[i]===SPARK)S.f[i]=1;
  return S}

const clone=S=>({...S,t:S.t.slice(),f:S.f.slice(),g:S.g.slice(),dx:S.dx.slice(),dy:S.dy.slice(),q:S.q.map(a=>a.slice()),ev:[]});

function explode(S,c,gem){
  const {t,f,g,w}=S;S.ev.push(['boom',c,gem]);
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
    const n=c+j*w+i,k=t[n];if(HARD(k))continue;
    if(k===HERO&&S.alive){S.alive=false;S.ev.push(['die',n])}
    if(n!==c&&(k===BARREL||k===CRATE||k===LIT||k===SAW||k===SPARK))S.q.push([n,k===SPARK]);
    g[n]=gem?GEM:(k===BOOM&&g[n]===GEM?GEM:EMPTY);t[n]=BOOM;f[n]=4;S.dx[n]=S.dy[n]=0}}

/* Yksi pelitahti. d = suunta tai -1, grab = kurkota liikkumatta, arm = viritä panos */
function step(S,d,grab,arm){
  const {t,f,g,dx,dy,w,h}=S,N=w*h,moved=new Uint8Array(N);S.tick++;S.ev=[];
  const even=!(S.tick&1);
  for(let i=0;i<N;i++){const k=t[i];
    if(k===BOOM&&--f[i]<=0){t[i]=g[i];g[i]=0;f[i]=0}
    if(!((k===SAW||k===SPARK)&&!even))dx[i]=dy[i]=0}
  const q=S.q;S.q=[];for(const [c,gem] of q)explode(S,c,gem);
  const go=(a,b)=>{t[b]=t[a];f[b]=f[a];t[a]=EMPTY;f[a]=0;dx[a]=dy[a]=0;
    dx[b]=(b%w)-(a%w);dy[b]=(b/w|0)-(a/w|0);moved[b]=1};
  const take=n=>{const k=t[n];
    if(k===GEM){if(S.need>0&&--S.need===0)S.ev.push(['open',n]);S.ev.push(['gem',n])}
    else if(k===CHARGE){S.ch++;S.ev.push(['pick',n])}
    else if(k===SOIL)S.ev.push(['dig',n]);
    t[n]=EMPTY;f[n]=0};

  if(S.alive&&!S.won){
    if(arm&&(S.armed||S.ch>0)){S.armed=S.armed?0:1;S.ev.push(['arm',S.p])}
    if(d>=0){
      const o=DX[d]+DY[d]*w,p=S.p,n=p+o,k=t[n];if(d&1)S.face=d;
      let to=-1;
      if(TAKE(k)){take(n);if(!grab)to=n}
      else if(k===EXIT&&S.need<=0){S.won=true;S.ev.push(['win',n]);t[p]=EMPTY;S.p=n;S.wd=d}
      else if(GATE(k,d)&&TAKE(t[n+o])){take(n+o);to=n+o;S.ev.push(['gate',n])}
      else if(k===SAW||k===SPARK)explode(S,p,false);
      else if(k===PANEL){let any=0;for(let i=0;i<N;i++)if(t[i]===CRATE){S.q.push([i,false]);any=1}
        if(any)S.ev.push(['panel',n])}
      else if(((k===ROCK||k===BARREL)&&(d&1)&&!f[n]||k===CRATE)&&t[n+o]===EMPTY){
        if(++S.push>1){go(n,n+o);S.ev.push(['push',n]);S.push=1;if(!grab)to=n}}
      if(t[n]!==k||to>=0){if(to<0||k!==ROCK&&k!==BARREL&&k!==CRATE)S.push=0}
      else if(!(k===ROCK||k===BARREL||k===CRATE))S.push=0;
      if(to>=0&&S.alive){go(p,to);S.p=to;
        if(S.armed){S.armed=0;S.ch--;t[p]=LIT;f[p]=14;S.ev.push(['plant',p])}}
    }else S.push=0}

  for(let y=h-2;y>0;y--)for(let x=1;x<w-1;x++){       // painovoima alhaalta ylös
    const i=y*w+x,k=t[i];
    if(k===LIT){if(--f[i]===0)explode(S,i,false);continue}
    if((k!==ROCK&&k!==GEM&&k!==BARREL)||moved[i])continue;
    const b=i+w,u=t[b];
    if(u===EMPTY){if(!f[i])f[i]=1;else{f[i]=2;go(i,b)}}
    else if(f[i]===2){f[i]=0;
      if(k===BARREL)explode(S,i,false);
      else if(u===HERO)explode(S,b,false);
      else if(u===SAW||u===BARREL)explode(S,b,false);
      else if(u===SPARK)explode(S,b,true);
      else S.ev.push([k===GEM?'tink':'thud',i])}
    else{f[i]=0;
      if(k!==BARREL&&ROUND(u)&&!f[b])for(const s of [-1,1])
        if(t[i+s]===EMPTY&&t[b+s]===EMPTY&&t[i+s-w]!==ROCK&&t[i+s-w]!==GEM){f[i]=1;go(i,i+s);break}}}

  if(even)for(let i=w;i<N-w;i++){const k=t[i];          // viholliset kiertävät vasenta seinää
    if((k!==SAW&&k!==SPARK)||moved[i])continue;
    const o=a=>DX[a&3]+DY[a&3]*w,free=n=>t[n]===EMPTY||t[n]===HERO,D=f[i];
    let e=-1;if(free(i+o(D+3)))e=D+3&3;else if(free(i+o(D)))e=D;
    if(e<0){f[i]=D+1&3;continue}
    f[i]=e;const n=i+o(e);if(t[n]===HERO)explode(S,n,k===SPARK);else go(i,n)}
  return S}

const LEVELS=[
 {n:'Ensikaivu',world:0,w:14,h:15,seed:11,rock:.07,gem:.1,need:10,
  put:[[2,2,'@'],[11,12,'E'],[5,6,'####']]},
 {n:'Vyöryt',world:0,w:18,h:17,seed:24,rock:.2,gem:.1,need:16,
  put:[[2,2,'@'],[15,14,'E'],[7,5,'%%%%'],[4,11,'%%%'],[11,10,'%%%']]},
 {n:'Yksisuuntainen',world:0,w:19,h:18,seed:37,rock:.15,gem:.1,need:18,
  put:[[2,2,'@'],[1,6,'########>#########'],[9,6,'v'],[8,6,'#'],[1,12,'####v########v###'],[9,7,'?'],[16,15,'E'],[14,6,'v'],[3,6,'^']]},
 {n:'Hyrrät',world:0,w:20,h:18,seed:45,rock:.14,gem:.09,need:20,
  put:[[2,2,'@'],[17,15,'E'],[6,4,'       | *%%%* | %***% |s      '],[4,11,'     | *** |    s'],[13,10,'     | %*% | *** |  s  ']]},
 {n:'Panostaja',world:1,w:20,h:18,seed:58,rock:.14,gem:.06,need:20,
  put:[[2,2,'@.!'],[17,15,'E'],[8,6,'%%%%%%|%****%|%****%|%%%%%%'],[3,12,'%%%%%|%***%|%%%%%'],[14,3,'!'],[5,9,'!'],[15,12,'!']]},
 {n:'Kipinä',world:1,w:20,h:18,seed:63,rock:.12,gem:.05,need:26,
  put:[[2,2,'@'],[17,15,'E'],[4,5,'??ooo??|.......|       |k      |.......'],[11,9,'??oo??|......|      |     k|......'],[3,13,'?oo??|.....|    k|.....']]},
 {n:'Tynnyrit',world:1,w:20,h:19,seed:71,rock:.14,gem:.08,need:22,
  put:[[2,2,'@'],[17,16,'E'],[6,4,'......|. b  .|####  |%***% |%***% |%%%%%.'],[12,10,'.....|.b  .|###  |***% |%%%% '],[3,13,'?b??|....|    |%**%|%%%%']]},
 {n:'Laukaisin',world:1,w:21,h:19,seed:86,rock:.13,gem:.06,need:26,
  put:[[2,2,'@'],[18,16,'E'],[8,5,'%%%%%%%|%*****%|%*****%|%%%%%%%'],[10,3,' c  '],[17,3,'T'],[4,11,'%%%%%|%***%|%***%|%%%%%'],[5,9,' c  '],[14,11,'     | *** |s    ']]},
 {n:'Sahalaitos',world:2,w:22,h:20,seed:92,rock:.13,gem:.08,need:32,
  put:[[2,2,'@'],[19,17,'E'],[5,4,'          | ***%%*** | *%%%%%%* | ***  *** |s         '],[4,11,'       | %*%*% | *%*%* |      s'],[14,11,'     | *#* | *#* | *#* |s    ']]},
 {n:'Kidekammio',world:2,w:22,h:20,seed:104,rock:.2,gem:.13,need:46,
  put:[[2,2,'@'],[19,17,'E'],[8,7,'%%%%%%|%****%|%****%|%****%|%%%%%%'],[4,4,'!'],[16,5,'!'],[5,14,'      | %**% |     k']]},
 {n:'Sulkuportit',world:2,w:23,h:20,seed:117,rock:.14,gem:.09,need:38,
  put:[[2,2,'@'],[20,17,'E'],[1,7,'#####v######+#####v##'],[1,13,'##v######v######+####'],[9,3,'     | *** |s    '],[4,9,'      | *%%* |     k'],[14,15,'    | ** |s   '],[14,9,'ooo|...|   |  k|...'],[7,15,'!']]},
 {n:'Syväjää',world:2,w:25,h:22,seed:131,rock:.15,gem:.08,need:42,
  put:[[2,2,'@'],[22,19,'E'],[8,3,'%%%%%%|%****%|%****%|%%%%%%'],[6,2,'!'],[16,4,'       | *%%%* |s      '],[3,8,'??ooo??|.......|       |k      |.......'],[13,9,'      | b    |####  |%***% |%***% |%%%%%.'],[3,15,'%%%%%|%***%|%***%|%%%%%'],[4,13,' c  '],[1,19,'T'],[12,17,'        | *%**%* |s       '],[21,12,'!']]},
 {n:'Pätsi',world:3,w:24,h:20,seed:141,rock:.17,gem:.06,need:40,
  put:[[2,2,'@'],[21,17,'E'],[4,4,'               s| *** ***** **** | ### ##### #### |                |s               | **** *** ***** | #### ### ##### |                |               s| ***** **** *** | ##### #### ### |s               ']]},
 {n:'Ei paluuta',world:3,w:23,h:22,seed:158,rock:.18,gem:.1,need:40,
  put:[[2,2,'@'],[20,19,'E'],[1,6,'###v#################'],[1,11,'#################v###'],[1,16,'####v################'],[11,2,'      | *%%* |s     '],[5,8,'         | **#**# *|s        '],[6,12,'     s| *#* *|      '],[12,17,'      |s *** '],[3,7,'...'],[17,12,'...'],[4,17,'...'],[12,14,'...|...']]},
 {n:'Neljä panosta',world:3,w:25,h:21,seed:163,rock:.18,gem:.05,need:36,
  put:[[2,2,'@'],[22,18,'E'],[6,3,'########|#******#|####%###'],[15,8,'####%###|#******#|########'],[3,10,'#######|#*****%|#######'],[14,14,'########|%******#|########'],[17,3,'!'],[5,7,'!'],[21,12,'!'],[4,16,'!'],[12,6,'        |        |k      s'],[3,13,'         |s        ']]},
 {n:'Helvetin portti',world:3,w:30,h:24,seed:176,rock:.17,gem:.08,need:64,
  put:[[2,2,'@'],[27,21,'E'],[6,2,'########|#******#|####%###'],[17,3,'          s| **** *** * | #### ### # |s          '],[2,7,'??ooo??|.......|       |k     s|.......'],[11,7,'         | *%*%*%* | *%*%*%* |s       s'],[1,13,'#####v###############v######'],[4,15,'      | b    |####  |#***% |#***% |#####.'],[12,15,'          s| *** *** * | ### ### # |s          '],[24,9,'!'],[4,5,'!'],[10,20,'!'],[25,15,'    |ooo |... |   k|....']]}
];
