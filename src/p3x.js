/* ===== World expansion: every world is 10x its original area =====
   Each world's original 140x100 map is generated exactly as before and kept, tile for tile, in the
   top-left corner of a 443x316 map. So every old coordinate still points at the same place, and saved
   bases, chests, animals, pets, quests and discoveries stay where they were.
   The new land around it is generated from the world's own biomes: each biome (region) gets about 9x
   its original area again, so its total area becomes about 10x. The new land gets the same ground,
   the same kinds of trees, plants, resources and ores (measured from the original world), plus caves,
   ruins, lakes, rivers, treasure chests and waystones. It is joined to the original lands by land
   bridges, so everything can be reached on foot. Chopped trees still never regrow on their own. */
const LEG_N=LW*LH;
const WEXP={
 island:{bg:G.DEEP,coast:G.WATER,bridge:G.SAND,river:G.WATER,lake:G.WATER,rf:G.TFLOOR,rw:G.TWALL,decor:'pillar',scale:.022},
 ice:{bg:G.IWATER,coast:0,bridge:G.FROZEN,river:G.IWATER,lake:G.IWATER,rf:G.ITFLOOR,rw:G.ITWALL,decor:'icrys',scale:.016},
 ember:{bg:G.DEEP,coast:0,bridge:G.SAND,river:G.WATER,lake:G.WATER,rf:G.VFLOOR,rw:G.OBSW,decor:'charred',scale:.022},
 wilds:{bg:G.VOID,coast:0,bridge:G.CLOUD,river:0,lake:0,rf:G.RUINF,rw:G.RUINW,decor:'pebble',scale:.03},
 sky:{bg:G.VOID,coast:0,bridge:G.CLOUD,river:0,lake:0,rf:G.CLOUD,rw:G.CASTLEW,decor:'pebble',scale:.034},
 magic:{bg:G.STARV,coast:0,bridge:G.MBRIDGE,river:G.MLAKE,lake:G.MLAKE,rf:G.RUINF,rw:G.ARCW,decor:'glowplant',scale:.03}};
// object kinds that belong to one story place and are never copied into the new land
const EXP_NOCOPY=new Set(['waystone','portal','mportal','note','merchant','npc','relic','lever','crack','boulder','tdoor','gate','igate','mgate','vault','rvault','altar','mural','imural','iseal','starseal','pedestal','glyph','statue','vfire','snowman','wtower','cfountain','cbanner','xmark','wreck','ruin','fairyring','chest','cchest','gchest','ichest','bchest','buried','runeslab','rpillar','runenode','mbrazier','brazier','ibrazier','alamp','fossil','clam','shelter','campfire','smelter']);
const POI_IDX=['levers','cchest','vault','glyphs','seal','peds','runes','braz'];
// tile index <-> storage key. Keys 0-13999 are the original 140x100 tiles (so old saves and old servers
// stay valid forever); every new tile uses 14000 + its index.
function idxToKey(i){const x=i%W,y=(i/W)|0;return x<LW&&y<LH?y*LW+x:LEG_N+i}
function keyToIdx(k){k=+k;if(!(k>=0))return -1;if(k<LEG_N)return ((k/LW)|0)*W+k%LW;const i=k-LEG_N;return i<W*H?i:-1}
const legIdx=i=>((i/LW)|0)*W+i%LW;
// object fields that hold tile indices (Stone Golem jobs); stored as keys
function objDec(o){if(!o||typeof o!=='object')return o;if(typeof o.mi==='number'&&o.mi>=0)o.mi=keyToIdx(o.mi);if(typeof o.dst==='number'&&o.dst>=0)o.dst=keyToIdx(o.dst);if(o.gc&&typeof o.gc.to==='number'&&o.gc.to>=0)o.gc.to=keyToIdx(o.gc.to);return o}
function objEnc(o){if(!o||typeof o!=='object')return o;if(!((typeof o.mi==='number'&&o.mi>=0)||(typeof o.dst==='number'&&o.dst>=0)||(o.gc&&o.gc.to>=0)))return o;const c=Object.assign({},o);
 if(c.mi>=0)c.mi=idxToKey(c.mi);if(c.dst>=0)c.dst=idxToKey(c.dst);if(c.gc&&c.gc.to>=0)c.gc=Object.assign({},c.gc,{to:idxToKey(c.gc.to)});return c}
function xrng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
// a small binary heap for the region growth
function xheap(){const a=[];return {push(c,v){a.push([c,v]);let i=a.length-1;while(i){const p2=(i-1)>>1;if(a[p2][0]<=a[i][0])break;[a[p2],a[i]]=[a[i],a[p2]];i=p2}},
 pop(){const top=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){const L2=2*i+1,R2=L2+1;let m=i;if(L2<a.length&&a[L2][0]<a[m][0])m=L2;if(R2<a.length&&a[R2][0]<a[m][0])m=R2;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m}}return top},get size(){return a.length}}}

function expandWorld(w0,id){
 const P=WEXP[id]||WEXP.island,N=W*H,seed=(w0.seed|0)^0x5bd1e995,rnd=xrng(seed),bg=P.bg;
 const g=new Uint8Array(N).fill(bg),reg=new Uint8Array(N),objs=new Array(N).fill(null),floors=new Array(N).fill(null),prot=new Uint8Array(N);
 // 1. the original map, unchanged, in the top-left corner
 for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const a=y*LW+x,b=y*W+x;g[b]=w0.g[a];reg[b]=w0.reg[a];objs[b]=w0.objs[a];floors[b]=w0.floors?w0.floors[a]:null;prot[b]=1}
 const poi=w0.poi;for(const k of POI_IDX){const v=poi[k];if(typeof v==='number')poi[k]=legIdx(v);else if(Array.isArray(v)&&v.length&&typeof v[0]==='number'&&k!=='pass')poi[k]=v.map(legIdx)}
 if(poi.ways)for(const r in poi.ways)poi.ways[r]=legIdx(poi.ways[r]);
 const nb4=i=>{const x=i%W,y=(i/W)|0,o=[];for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx>=0&&ny>=0&&nx<W&&ny<H)o.push(ny*W+nx)}return o};
 const inZone=(x,y)=>(x>=LW||y>=LH)&&x>=3&&y>=3&&x<W-3&&y<H-3;
 // 2. measure the original biomes: size, ground mix, objects per ground, distance from the coast
 const cd0=new Int16Array(LEG_N).fill(999),q0=[];for(let i=0;i<LEG_N;i++)if(!w0.reg[i]){cd0[i]=0;q0.push(i)}
 for(let h=0;h<q0.length;h++){const i=q0[h],x=i%LW,y=(i/LW)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=LW||ny>=LH)continue;const j=ny*LW+nx;if(cd0[j]>cd0[i]+1){cd0[j]=cd0[i]+1;q0.push(j)}}}
 const tcount={};for(let i=0;i<LEG_N;i++){const o=w0.objs[i];if(o)tcount[o.t]=(tcount[o.t]||0)+1}
 const RS={};for(let i=0;i<LEG_N;i++){const r=w0.reg[i];if(!r)continue;const e=RS[r]||(RS[r]={r,n:0,cdSum:0,gr:{},og:{},ot:[]});e.n++;e.cdSum+=Math.min(cd0[i],40);const gg=w0.g[i];e.gr[gg]=(e.gr[gg]||0)+1;
  const o=w0.objs[i];const og=e.og[gg]||(e.og[gg]={tiles:0,list:[]});og.tiles++;
  if(o&&!EXP_NOCOPY.has(o.t)&&(tcount[o.t]||0)>=5&&OBJ[o.t]&&!OBJ[o.t].built&&o.n===undefined&&o.pass===undefined&&o.loot===undefined&&o.k===undefined){const c=Object.assign({},o);delete c.sh;delete c.hp;delete c.at;og.list.push(c)}}
 const regs=Object.values(RS).filter(e=>e.n>=20);
 for(const e of regs){e.cd=e.cdSum/e.n;const walk=[],water=[],wall=[];for(const k in e.gr){const t=+k,n=e.gr[k];(SOLIDG[t]?(WATERG[t]?water:wall):walk).push([t,n])}
  for(const L2 of [walk,water,wall])L2.sort((a,b)=>b[1]-a[1]);e.walk=walk;e.water=water;e.wall=wall;
  const f=a=>a.reduce((s2,[,n])=>s2+n,0)/e.n;e.fw=f(water);e.fl=f(wall);
  const dw=wall[0]&&wall[0][0];e.style=!walk.length?'skip':e.fl>=.35&&dw&&WALLG[dw]?'cave':e.fl>=.08&&[G.TWALL,G.ITWALL,G.RUINW,G.CASTLEW,G.ARCW,G.OBSW].includes(dw)?'ruin':e.fl>=.05?'ring':'open'}
 // 3. new land: a noise field, thresholded so the new land is 9x the original land
 const want=regs.reduce((s2,e)=>s2+e.n,0)*9;const zone=[];const nz=new Float32Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inZone(x,y))continue;const i=y*W+x;const edge=Math.min(x-3,y-3,W-4-x,H-4-y),fall=Math.min(1,edge/18);
  const near=x<LW?y-LH:y<LH?x-LW:Math.hypot(x-LW,y-LH),gap=Math.min(1,near/6); // a narrow strait only along the original map
  nz[i]=(fbm(x*P.scale,y*P.scale,seed&0xffff)*.75+fbm(x*P.scale*3.1,y*P.scale*3.1,(seed>>8)&0xffff)*.25)*(.35+.65*fall)*(.55+.45*gap);zone.push(i)}
 const sorted=zone.map(i=>nz[i]).sort((a,b)=>b-a);const land=new Uint8Array(N);
 // remove specks of land and fill tiny holes so the shapes look natural
 const comps=(test)=>{const lab=new Int32Array(N).fill(-1),out=[];for(const s0 of zone){if(lab[s0]>=0||!test(s0))continue;const c2=[s0];lab[s0]=out.length;for(let h=0;h<c2.length;h++){const i=c2[h],x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const j=(y+ay)*W+x+ax;if(x+ax<0||x+ax>=W||y+ay<0||y+ay>=H)continue;if(lab[j]<0&&inZone(x+ax,y+ay)&&test(j)){lab[j]=out.length;c2.push(j)}}}out.push(c2)}return out};
 let aim=want*1.06;
 for(let pass=0;pass<4;pass++){const thr=sorted[Math.min(sorted.length-1,Math.max(0,Math.round(aim)-1))];land.fill(0);for(const i of zone)if(nz[i]>=thr)land[i]=1;
  for(const c2 of comps(i=>land[i]))if(c2.length<120)for(const i of c2)land[i]=0;
  for(const c2 of comps(i=>!land[i]))if(c2.length<40)for(const i of c2)land[i]=1;
  let n=0;for(const i of zone)if(land[i])n++;const ratio=n/(want*1.06);if(Math.abs(ratio-1)<.025)break;aim=Math.min(sorted.length,aim/ratio)}
 // coast distance on the new land
 const cd=new Int16Array(N).fill(999),qq=[];for(const i of zone)if(!land[i]){cd[i]=0;qq.push(i)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!inZone(x,y)){cd[y*W+x]=0;qq.push(y*W+x)}
 for(let h=0;h<qq.length;h++){const i=qq[h],x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(land[j]&&cd[j]>cd[i]+1){cd[j]=cd[i]+1;qq.push(j)}}}
 // 4. biomes: every original region grows from a few seeds until it has 9x its original size
 const landT=zone.filter(i=>land[i]),tot=landT.length,sumN=regs.reduce((s2,e)=>s2+e.n,0);const quota={},owner=new Int16Array(N).fill(-1),H2=xheap(),seeds=[];
 const order=regs.slice().sort((a,b)=>a.cd-b.cd);
 for(const e of order){quota[e.r]=Math.round(tot*e.n/sumN);const k=Math.max(2,Math.min(14,Math.round(e.n/240)+1));
  const cand=landT.filter(i=>Math.abs(cd[i]-e.cd)<=Math.max(1.5,e.cd*.35));for(let t=0,got=0;t<400&&got<k&&cand.length;t++){const i=cand[Math.floor(rnd()*cand.length)];if(owner[i]>=0)continue;
   if(seeds.some(s2=>Math.hypot(s2.i%W-i%W,((s2.i/W)|0)-((i/W)|0))<(t<200?24:12)))continue;seeds.push({i,r:e.r});owner[i]=e.r;quota[e.r]--;H2.push(0,[i,e.r]);got++}}
 const cdw=e=>e.cd;const RB={};for(const e of regs)RB[e.r]=e;
 while(H2.size){const [c0,[i,r]]=H2.pop();const x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(!land[j]||owner[j]>=0||quota[r]<=0)continue;
  owner[j]=r;quota[r]--;H2.push(c0+1+Math.min(3,Math.abs(cd[j]-cdw(RB[r]))*.18)+rnd()*.6,[j,r])}}
 // second phase: biomes that have not reached their share keep growing into unclaimed land
 for(let round=0;round<3;round++){const H3=xheap();for(const i of landT){if(owner[i]<0||quota[owner[i]]<=0)continue;if(nb4(i).some(j=>land[j]&&owner[j]<0))H3.push(rnd(),[i,owner[i]])}
  while(H3.size){const [c0,[i,r]]=H3.pop();for(const j of nb4(i)){if(!land[j]||owner[j]>=0||quota[r]<=0)continue;owner[j]=r;quota[r]--;H3.push(c0+1+rnd()*.5,[j,r])}}}
 // third phase (worlds of many small islands): a biome still short of its share starts again on unclaimed land
 for(let it=0;it<80;it++){let best=null;for(const e of regs)if(quota[e.r]>20&&(!best||quota[e.r]>quota[best.r]))best=e;if(!best)break;const free=landT.filter(i=>owner[i]<0);if(!free.length)break;
  let s0=-1;for(let t=0;t<40;t++){const i=free[Math.floor(rnd()*free.length)];if(s0<0||Math.abs(cd[i]-best.cd)<Math.abs(cd[s0]-best.cd))s0=i}
  owner[s0]=best.r;quota[best.r]--;seeds.push({i:s0,r:best.r});const H4=xheap();H4.push(0,[s0,best.r]);
  while(H4.size){const [c0,[i,r]]=H4.pop();for(const j of nb4(i)){if(!land[j]||owner[j]>=0||quota[r]<=0)continue;owner[j]=r;quota[r]--;H4.push(c0+1+rnd()*.5,[j,r])}}}
 // any land left over joins the nearest biome
 {const qx=[];for(const i of landT)if(owner[i]>=0)qx.push(i);for(let h=0;h<qx.length;h++){const i=qx[h],x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(land[j]&&owner[j]<0){owner[j]=owner[i];qx.push(j)}}}}
 for(const i of landT)if(owner[i]>=0)reg[i]=owner[i];
 // 5. ground for each new biome, in the style of the original
 const byR={};for(const i of landT){const r=reg[i];if(r)(byR[r]=byR[r]||[]).push(i)}
 const isR=(i,r)=>reg[i]===r&&land[i];
 const edgeOf=(i,r)=>nb4(i).some(j=>!isR(j,r));
 const quant=(list,val,fracs)=>{const v=list.map(val).sort((a,b)=>a-b);let acc=0;return fracs.map(f=>{acc+=f;return v[Math.min(v.length-1,Math.floor(acc*v.length))]})};
 const chests=[],decor=[];
 for(const e of regs){const T=byR[e.r];if(!T||!T.length||e.style==='skip')continue;const main=e.walk[0][0],wn=e.walk.reduce((s2,[,n])=>s2+n,0);
  // walkable ground patches
  const fr=e.walk.map(([,n])=>n/wn),th=quant(T,i=>fbm((i%W)*.09,((i/W)|0)*.09,e.r*131+seed%977),fr);
  for(const i of T){const v=fbm((i%W)*.09,((i/W)|0)*.09,e.r*131+seed%977);let k=0;while(k<th.length-1&&v>th[k])k++;g[i]=e.walk[k][0]}
  if(e.style==='cave'){const wallT=e.wall[0][0];for(const i of T)g[i]=wallT;const cham=[];const nCh=Math.max(2,Math.round(T.length*(1-e.fl)/55));
   for(let t=0;t<nCh*6&&cham.length<nCh;t++){const c0=T[Math.floor(rnd()*T.length)],cx=c0%W,cy=(c0/W)|0,rx=2.5+rnd()*3.5,ry=2+rnd()*2.5;let ok=0;
    for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const i=y*W+x;if(x<0||y<0||x>=W||y>=H||!isR(i,e.r))continue;if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1){g[i]=main;ok++}}if(ok>6)cham.push(c0)}
   const carve=(a,b)=>{let x=a%W,y=(a/W)|0;const tx=b%W,ty=(b/W)|0;let guard=0;while((x!==tx||y!==ty)&&guard++<600){if(rnd()<.5&&x!==tx)x+=Math.sign(tx-x);else if(y!==ty)y+=Math.sign(ty-y);else x+=Math.sign(tx-x);const i=y*W+x;if(isR(i,e.r))g[i]=main}};
   for(let k=1;k<cham.length;k++)carve(cham[k-1],cham[k]);
   if(cham.length){const far=cham[cham.length-1];chests.push({i:far,r:e.r,deep:1})}}
  else if(e.style==='ruin'){const wallT=e.wall[0][0];let made=0,want2=Math.round(T.length*e.fl);for(let t=0;t<220&&made<want2;t++){const c0=T[Math.floor(rnd()*T.length)],x0=c0%W,y0=(c0/W)|0,ww=5+Math.floor(rnd()*5),hh=5+Math.floor(rnd()*4);
    let ok=true;for(let y=y0;y<y0+hh&&ok;y++)for(let x=x0;x<x0+ww;x++){const i=y*W+x;if(x>=W||y>=H||!isR(i,e.r)||g[i]===wallT){ok=false;break}}if(!ok)continue;
    const dx=x0+(ww>>1),dy=y0+(hh>>1);for(let y=y0;y<y0+hh;y++)for(let x=x0;x<x0+ww;x++){const i=y*W+x,edge2=y===y0||y===y0+hh-1||x===x0||x===x0+ww-1;if(edge2){if((x===dx&&(y===y0||y===y0+hh-1))||(y===dy&&(x===x0||x===x0+ww-1)))g[i]=e.walk[0][0];else{g[i]=wallT;made++}}else g[i]=e.walk[0][0]}
    chests.push({i:dy*W+dx,r:e.r,deep:rnd()<.5?1:0})}}
  else if(e.style==='ring'){const wallT=e.wall[0][0];let made=0,want2=Math.round(T.length*e.fl);for(const i of T)if(made<want2&&edgeOf(i,e.r)&&hash(i%W,(i/W)|0,seed+e.r)<.72){g[i]=wallT;made++}}
  if(e.fw>=.03&&e.style!=='cave'){const watT=e.water[0][0],inner=T.filter(i=>!nb4(i).some(j=>!isR(j,e.r))&&g[i]!==(e.wall[0]&&e.wall[0][0]));const [q]=quant(inner,i=>fbm((i%W)*.11,((i/W)|0)*.11,e.r*71+seed%313),[Math.min(.45,e.fw*1.05)]);
   for(const i of inner)if(fbm((i%W)*.11,((i/W)|0)*.11,e.r*71+seed%313)<q)g[i]=watT}
 }
 // 6. rivers and lakes in the open country
 const openR=new Set(regs.filter(e=>e.style==='open').map(e=>e.r));
 if(P.river){for(let n=0;n<4;n++){const start=landT.filter(i=>cd[i]>=12&&openR.has(reg[i]));if(!start.length)break;let i=start[Math.floor(rnd()*start.length)],dir=rnd()*6.28,steps=0;
  while(steps++<260&&land[i]&&cd[i]>0){const x=i%W,y=(i/W)|0;let best=-1,bd=1e9;for(const [ax,ay] of DIRS){const j=(y+ay)*W+x+ax;const sc=cd[j]+(rnd()-.5)*2.4;if(sc<bd){bd=sc;best=j}}
   for(const j of [i,i+1])if(land[j]&&openR.has(reg[j]))g[j]=steps%14===7?P.bridge:P.river;i=best;if(!land[i])break}}
  for(let n=0;n<6;n++){const cand=landT.filter(i=>cd[i]>=8&&openR.has(reg[i]));if(!cand.length)break;const c0=cand[Math.floor(rnd()*cand.length)],cx=c0%W,cy=(c0/W)|0,rx=3+rnd()*5,ry=2.5+rnd()*3.5;
   for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const i=y*W+x;if(x<0||y<0||x>=W||y>=H||!land[i]||!openR.has(reg[i]))continue;if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1-hash(x,y,seed+5)*.25)g[i]=P.lake}}}
 // 7. small ruins with treasure in the open country
 for(let n=0;n<14;n++){const cand=landT.filter(i=>cd[i]>=5&&openR.has(reg[i]));if(!cand.length)break;const c0=cand[Math.floor(rnd()*cand.length)],x0=c0%W,y0=(c0/W)|0;let ok=true;
  for(let y=y0-3;y<=y0+3&&ok;y++)for(let x=x0-3;x<=x0+3;x++){const i=y*W+x;if(x<0||y<0||x>=W||y>=H||!land[i]||SOLIDG[g[i]]){ok=false;break}}if(!ok)continue;
  for(let y=y0-3;y<=y0+3;y++)for(let x=x0-3;x<=x0+3;x++){const i=y*W+x,ring=Math.max(Math.abs(x-x0),Math.abs(y-y0))===3;g[i]=P.rf;if(ring&&hash(x,y,seed+11)<.55&&!(x===x0||y===y0))g[i]=P.rw}
  chests.push({i:c0,r:reg[c0],deep:0,ruin:1});for(const [dx,dy] of [[-2,-2],[2,-2],[-2,2],[2,2]])decor.push(c0+dy*W+dx)}
 // 8. objects: the same kinds and density as on the same ground in the same biome of the original world
 for(const i of landT){const r=reg[i],e=RS[r];if(!e||SOLIDG[g[i]])continue;const og=e.og[g[i]]||e.og[e.walk[0]&&e.walk[0][0]];if(!og||!og.list.length)continue;
  if(hash(i%W,(i/W)|0,seed+17)<og.list.length/og.tiles){const src=og.list[Math.floor(hash(i%W,(i/W)|0,seed+23)*og.list.length)];objs[i]=Object.assign({},src)}}
 for(const i of decor)if(land[i]&&!SOLIDG[g[i]]&&OBJ[P.decor])objs[i]={t:P.decor,v:Math.floor(hash(i,1,seed)*4)};
 // 9. join every piece of land to the original lands with land bridges
 {const blockT=new Set(['boulder','gate','igate','mgate','tdoor','rvault','vault','crack','iseal','starseal']);
  const walk=i=>!SOLIDG[g[i]],src=new Uint8Array(N);const sp=w0.spawn?(Math.floor(w0.spawn.y)*W+Math.floor(w0.spawn.x)):0;const st=[sp];src[sp]=1;
  for(let h=0;h<st.length;h++){const i=st[h],x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(src[j]||!walk(j))continue;const o=objs[j];if(prot[j]&&o&&blockT.has(o.t))continue;src[j]=1;st.push(j)}}
  // 0-1 search outward from the lands you can already reach; crossing sea, void, water or walls costs 1
  const dist=new Int32Array(N).fill(1e9),par=new Int32Array(N).fill(-1);let cur=[];for(let i=0;i<N;i++)if(src[i]){dist[i]=0;cur.push(i)}
  const canPass=j=>!prot[j]||src[j]||g[j]===bg||(P.coast&&g[j]===P.coast);
  for(let d=0;cur.length&&d<400;d++){const next=[];for(let h=0;h<cur.length;h++){const i=cur[h];if(dist[i]!==d)continue;const x=i%W,y=(i/W)|0;
    for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(nx<3||ny<3||nx>=W-3||ny>=H-3)continue;const j=ny*W+nx;if(!canPass(j))continue;const c=walk(j)?0:1,nd=d+c;
     if(nd<dist[j]){dist[j]=nd;par[j]=i;if(c===0)cur.push(j);else next.push(j)}}}cur=next}
  const reached=new Uint8Array(N);for(let i=0;i<N;i++)if(src[i])reached[i]=1;
  const lab=new Int32Array(N).fill(-1);let nl=0;
  for(const s0 of landT){if(lab[s0]>=0||!walk(s0))continue;const c2=[s0];lab[s0]=nl;let best=s0;
   for(let h=0;h<c2.length;h++){const i=c2[h];if(dist[i]<dist[best])best=i;for(const j of nb4(i))if(lab[j]<0&&walk(j)&&!prot[j]){lab[j]=nl;c2.push(j)}}nl++;
   if(c2.length<6||dist[best]===0)continue;let i=best,guard=0,rr=reg[best]||1;
   while(i>=0&&dist[i]>0&&guard++<4000){if(SOLIDG[g[i]]){const inLand=land[i]&&reg[i];g[i]=inLand?(RS[reg[i]]&&RS[reg[i]].walk[0]?RS[reg[i]].walk[0][0]:P.bridge):P.bridge;if(!reg[i])reg[i]=rr;objs[i]=null}i=par[i]}}}
 // shallow water along the new coasts
 if(P.coast){const d2=bfs(i=>!SOLIDG[g[i]]&&(reg[i]>0));for(let i=0;i<N;i++){const x=i%W,y=(i/W)|0;if(g[i]===bg&&d2[i]<=2&&(!prot[i]||d2[i]<=1))g[i]=P.coast}}
 // 10. treasure chests (about 9x the original number), new waystones and extra buried caches
 const legChest=Object.entries(tcount).filter(([t])=>['chest','cchest','gchest','ichest','bchest','buried'].includes(t)).reduce((s2,[,n])=>s2+n,0);
 const wantC=Math.max(12,legChest*9);let made=0;const putChest=(i,deep)=>{if(!SOLIDG[g[i]]&&!objs[i]){objs[i]={t:'bchest',w:id,loot:'exp',v:deep?3+Math.floor(rnd()*5):Math.floor(rnd()*4)};made++;return true}
  for(const j of nb4(i))if(!SOLIDG[g[j]]&&!objs[j]&&land[j]){objs[j]={t:'bchest',w:id,loot:'exp',v:deep?3+Math.floor(rnd()*5):Math.floor(rnd()*4)};made++;return true}return false};
 for(const c of chests)putChest(c.i,c.deep);
 for(let t=0;t<4000&&made<wantC;t++){const i=landT[Math.floor(rnd()*landT.length)];if(cd[i]<3)continue;putChest(i,cd[i]>14)}
 // a waystone at the heart of each new biome area, named by direction
 const wayn={};let wk=0;for(const s0 of seeds){let i=s0.i;if(SOLIDG[g[i]]||reg[i]!==s0.r){const c=nb4(i).find(j=>!SOLIDG[g[j]]&&reg[j]===s0.r);if(c===undefined)continue;i=c}
  const x=i%W,y=(i/W)|0;const dir=(y<LH?'':y>H*.66?'Far South ':'South ')+(x<LW?'':x>W*.66?'Far East':'East');const nmR=WORLDS[id]&&WORLDS[id].regn?WORLDS[id].regn[s0.r]:'Outpost';
  wk++;const r=100*Math.ceil(wk/ 1)+s0.r;if(objs[i]&&!OBJ[objs[i].t].built)objs[i]=null;for(const j of nb4(i))if(objs[j]&&OBJ[objs[j].t]&&OBJ[objs[j].t].solid)objs[j]=null;
  objs[i]={t:'waystone',r,nm:nmR+' ('+(dir.trim()||'Outer')+')'};wayn[r]=objs[i].nm}
 // count land for exploration
 let landN=0;for(let i=0;i<N;i++)if(reg[i]&&!SOLIDG[g[i]])landN++;
 return Object.assign(w0,{g,reg,objs,floors,explored:new Uint8Array(N),poi:Object.assign(poi,{wayn}),land:landN,legLand:w0.land,expanded:1})}

// run the original generators at their original size, then expand
const XLEG={};function xWrapGen(fn,id){XLEG[id]=fn;return function(...a){const w0=W,h0=H;W=LW;H=LH;let w;try{w=fn(...a)}finally{W=w0;H=h0}return expandWorld(w,id||w.id)}}
gen=xWrapGen(gen,'island');genIce=xWrapGen(genIce,'ice');
for(const id of ['ember','wilds','sky','magic'])if(WORLDS[id]&&typeof WORLDS[id].gen==='function')WORLDS[id].gen=xWrapGen(WORLDS[id].gen,id);
// waystones: the extra ones in the new land keep their own names
function wayName(r,w){w=w||world;r=+r;if(r<100)return WD().regn[r];return (w.poi.wayn&&w.poi.wayn[r])||WD().regn[r%100]+' Outpost'}
{const _ew=ensureWaystones;ensureWaystones=function(w){_ew(w);const N2=W*H;w.poi.wayn=w.poi.wayn||{};for(let i=0;i<N2;i++){const o=w.objs[i];if(o&&o.t==='waystone'&&o.r>=100){w.poi.ways[o.r]=i;if(o.nm)w.poi.wayn[o.r]=o.nm}}}}
useWaystone=function(o){const L=waysOf(world.id);if(!L.includes(o.r)){L.push(o.r);o.on=1;SFX.discover();emit(p.x*16,(p.y-1.5)*16,'crystal',16);toast('Waystone attuned: '+wayName(o.r)+'. Fast travel from any waystone.','gold');addXP(15)}openPanel('map')};
{const _tw=travelWay;travelWay=function(r){const i=(world.poi.ways||{})[r];if(i===undefined||!atWaystone())return;closePanel();SFX.portal();fadeTo(()=>{p.x=i%W+.5;p.y=((i/W)|0)+1.8;if(blocked(p.x,p.y))p.y+=1;ents=ents.filter(e=>ENTD[e.t].boss);parts=[];populate(true);reveal();scanEnv();cam.x=-9999;toast('You arrive at the '+wayName(r)+' waystone.')},'')}}
// treasure in the new lands: gold, this world's own materials and sometimes a treasure map or an Enchanted Book
const EXP_LOOT={island:['crystal','ingot','rope','coconut','gold','iron'],ice:['lichen','fur','icrystal','ivory','frostore'],ember:['bamboo','herb','obsidian','magmite','emberpetal','pearl'],wilds:['stardew','moonwood','spore','fairydust','prism','runestone','skyore','cloudsilk'],
 sky:['skyore','cloudsilk','stardew','crystal'],magic:['mcrystal','moonstone','stardew','fairydust','crystal']};
{const _bc=biomeChest;biomeChest=function(o,t){if(o.loot!=='exp')return _bc(o,t);if(o.open)return;o.open=1;s.stats.chest++;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'gold',16);
 const v=o.v||0,L=(EXP_LOOT[o.w]||EXP_LOOT.island).filter(id=>ITEMS[id]),G2=(id,n,k2)=>later(()=>gain(id,n,t.x,t.y-.6*k2),.3*k2);
 G2('coins',40+v*15,0);if(L.length){G2(L[v%L.length],2+v%3,1);G2(L[(v+2)%L.length],1+(v>3?2:0),2)}if(v>=5&&ITEMS.tmap&&hash(t.x,t.y,v)<.3)G2('tmap',1,3);toast('Treasure!','gold')}}

// map: zoom, and the waystones of the new lands
let MAPZ=0;
function extraWaysHTML(here){const P2=world.poi,ways=waysOf(world.id),ex=Object.keys(P2.ways||{}).map(Number).filter(r=>r>=100);if(!ex.length)return '';const att=ex.filter(r=>ways.includes(r));
 return '<p class="stock" style="margin-top:10px"><b>Waystones in the new lands</b> · '+att.length+'/'+ex.length+' attuned</p>'+att.sort((a,b)=>a-b).map(r=>'<div class="brow"><i style="background:'+regColor(r%100)+'"></i><span>'+esc(wayName(r))+'</span><button class="btn sm" data-way="'+r+'"'+(here&&here!==r?'':' disabled')+'>'+(here===r?'Here':'Travel')+'</button></div>').join('')}
{const _dm=drawMap;drawMap=function(){_dm();if(!MAPZ)return;const sc=$('mapScroll');if(!sc)return;sc.scrollLeft=Math.max(0,p.x/W*sc.scrollWidth-sc.clientWidth/2);sc.scrollTop=Math.max(0,p.y/H*sc.scrollHeight-sc.clientHeight/2)}}
$('pBody').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mapz]');if(!b)return;MAPZ=MAPZ?0:1;renderPanel()});
{const _pb=placeBuild;placeBuild=function(...a){const r=_pb.apply(this,a);objsDirty();return r}}
{const _ma=mpApplyObj;mpApplyObj=function(...a){const r=_ma.apply(this,a);objsDirty();return r}}
