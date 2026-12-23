
/* ================= NEW WORLD GENERATORS ================= */
function baseWorld(seed,cx,cy,rx,ry,landG,seaG,maxX){const g=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,d=Math.sqrt(dx*dx+dy*dy),h=1-d+(fbm(x*.07,y*.07,seed)-.5)*.5;g[I(x,y)]=(h>.07&&x>2&&y>2&&x<W-3&&y<H-3&&(!maxX||x<maxX))?landG:seaG}
 const oc=new Uint8Array(W*H),st=[0];oc[0]=1;
 while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(!inb(nx,ny))continue;const j=I(nx,ny);if(!oc[j]&&g[j]===seaG){oc[j]=1;st.push(j)}}}
 for(let i=0;i<W*H;i++)if(g[i]===seaG&&!oc[i])g[i]=landG;return g}
function finishWorld(id,seed,g,reg,objs,spawn,poi){const cen={};let land=0;
 for(let i=0;i<W*H;i++){const r=reg[i];if(r&&!SOLIDG[g[i]]){land++;const c=cen[r]||(cen[r]=[0,0,0]);c[0]+=i%W;c[1]+=(i/W)|0;c[2]++}}
 for(const k in cen){const c=cen[k];cen[k]=[c[0]/c[2],c[1]/c[2]]}
 return {id,seed,g,reg,objs,floors:new Array(W*H).fill(null),explored:new Uint8Array(W*H),spawn,poi,cen,land}}
function placeNear(g,reg,objs,cx,cy,o,rg,needBelow){for(let r=0;r<16;r++)for(let k=0;k<28;k++){const x=Math.round(cx+Math.cos(k*.9+r)*r),y=Math.round(cy+Math.sin(k*.9+r)*r);if(!inb(x,y)||!inb(x,y+1))continue;const i=I(x,y);if(SOLIDG[g[i]]||objs[i]||(rg&&reg[i]!==rg))continue;if(needBelow&&(SOLIDG[g[I(x,y+1)]]||(objs[I(x,y+1)]&&OBJ[objs[I(x,y+1)].t].solid)))continue;objs[i]=o;return [x,y]}return null}
function scatterBy(g,reg,objs,seed,table){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y);if(objs[i])continue;const tb=table(g[i],reg[i],x,y);if(!tb)continue;const r=hash(x,y,seed+77);let acc=0;for(const [t,p] of tb){acc+=p;if(r<acc){const o={t,v:Math.floor(hash(x,y,seed+78)*6)};if(t==='cpalm')o.c=2;if(t==='bush')o.b=1;objs[i]=o;break}}}}
/* ---------- EMBER ISLES ---------- */
function genEmber(seed){const g=baseWorld(seed,70,50,62,44,G.GRASS,G.DEEP),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null);
 const isW=i=>WATERG[g[i]]===1,dist=bfs(isW);
 for(let i=0;i<W*H;i++)if(!isW(i)&&dist[i]<=2+(hash(i%W,i/W|0,seed+5)<.3?1:0))g[i]=G.SAND;
 const E=(cx,cy,rx,ry)=>(x,y)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;
 const bam=E(32,58,20,17),sw=E(100,74,22,13),val=E(32,22,17,12),vol=E(100,22,20,16),fire=E(122,48,14,12),cave=(x,y)=>x>=78&&x<=100&&y>=6&&y<=30;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y);
  if(bam(x,y)<1&&!isW(i))g[i]=G.BAMBOO;
  if(sw(x,y)<1){g[i]=fbm(x*.18,y*.18,seed+11)>.6?G.SWAMPW:G.MUD}
  if(fire(x,y)<1){g[i]=G.ASH;if(Math.abs(fbm(x*.09,y*.09,seed+13)-.5)<.025)g[i]=G.LAVA}
  if(vol(x,y)<1){g[i]=vol(x,y)<.05?G.LAVA:G.ASH}}
 for(let t=3;t<17;t++){const x=100+t,y=22+Math.round(Math.sin(t/3)*2);if(inb(x,y)&&vol(x,y)<.85)g[I(x,y)]=G.LAVA}
 // valley + grotto
 for(let y=0;y<36;y++)for(let x=10;x<56;x++){const d=val(x,y),i=I(x,y);if(d<1)g[i]=(d>=.8&&!(Math.abs(x-32)<=1&&y>=28))?G.CLIFF:G.GRASS}
 for(let y=1;y<=9;y++)for(let x=28;x<=44;x++)g[I(x,y)]=G.CWALL;
 for(let y=1;y<=9;y++)for(let x=28;x<=44;x++)if(((x+.5-36)/5)**2+((y+.5-5)/2.6)**2<1)g[I(x,y)]=G.CAVE;
 for(let y=7;y<=12;y++)for(const x of [36,37])g[I(x,y)]=G.FALLS;
 for(let y=12;y<=18;y++)for(let x=26;x<=34;x++)if((x+.5-30)**2+(y+.5-15)**2<7)g[I(x,y)]=G.WATER;
 for(let y=28;y<=34;y++)for(let x=31;x<=33;x++)if(g[I(x,y)]!==G.WATER)g[I(x,y)]=G.GRASS;
 // lava caves
 for(let y=6;y<=30;y++)for(let x=78;x<=100;x++)g[I(x,y)]=G.BASALT;
 const carve=(cx,cy,rx,ry)=>{for(let y=6;y<=30;y++)for(let x=78;x<=100;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1)g[I(x,y)]=G.MAGMA};
 carve(88,22,6.5,4.2);carve(88,11,6,3.6);carve(98,20,2.4,2.2);
 for(let y=14;y<=18;y++)g[I(88,y)]=G.MAGMA;for(let y=26;y<=30;y++)g[I(88,y)]=G.MAGMA;for(let x=94;x<=96;x++)g[I(x,20)]=G.MAGMA;
 for(const [x,y] of [[84,21],[85,22],[91,23],[84,10],[92,12]])g[I(x,y)]=G.LAVA;
 for(let y=31;y<=33;y++)for(let x=87;x<=89;x++)if(SOLIDG[g[I(x,y)]])g[I(x,y)]=G.ASH;
 // village clearing
 for(let y=55;y<=66;y++)for(let x=24;x<=38;x++){const i=I(x,y);if(isW(i))continue;g[i]=(y===61||x===31)?G.VFLOOR:G.BAMBOO}
 // regions
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(cave(x,y)&&(gg===G.MAGMA||gg===G.BASALT||(gg===G.LAVA&&x<100&&y<30&&vol(x,y)>.05)))r=7;else if(val(x,y)<1||(x>=28&&x<=44&&y<=9))r=4;else if(vol(x,y)<1)r=5;else if(fire(x,y)<1)r=6;else if(sw(x,y)<1)r=3;else if(bam(x,y)<1&&!isW(i))r=2;else if(!isW(i))r=1;reg[i]=r}
 scatterBy(g,reg,objs,seed,(gg,r)=>{
  if(gg===G.SAND)return [['palm',.03],['cpalm',.03],['driftwood',.012],['pebble',.012]];
  if(gg===G.GRASS&&r===4)return [['tree',.06],['fern',.06],['flower',.08],['orchidp',.01],['tallgrass',.05]];
  if(gg===G.GRASS)return [['palm',.05],['cpalm',.02],['bush',.03],['tallgrass',.06],['flower',.05],['fern',.03],['pebble',.02],['rock',.012],['tree',.03]];
  if(gg===G.BAMBOO&&r===2)return [['bamboo',.22],['bshootp',.04],['tallgrass',.03],['rock',.01]];
  if(gg===G.MUD)return [['mangrove',.08],['herbp',.05],['reeds',.06]];
  if(gg===G.ASH&&r===5)return [['obsnode',.04],['sulfur',.03],['charred',.04],['vent',.015],['rock',.02],['pebble',.02]];
  if(gg===G.ASH&&r===6)return [['firebloom',.05],['magnode',.03],['vent',.02],['charred',.02],['obsnode',.02]];
  if(gg===G.MAGMA)return [['magnode',.05],['obsnode',.02]];return null});
 const put=(x,y,o)=>{objs[I(x,y)]=o},clr=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 // village
 for(let y=55;y<=66;y++)for(let x=24;x<=38;x++)objs[I(x,y)]=null;
 for(const [x,y,v] of [[26,57,0],[36,57,1],[26,65,1],[36,65,0]])put(x,y,{t:'bhut',v});
 put(29,59,{t:'npc',who:'kai'});put(34,59,{t:'merchant',shop:'ember'});put(31,63,{t:'vfire'});put(27,62,{t:'note',n:13});put(37,62,{t:'bchest',w:'ember',loot:'village'});poi.village=[31,61];
 // valley & grotto
 for(let y=26;y<=35;y++)for(let x=30;x<=34;x++)objs[I(x,y)]=null;clr(36,5,4);for(let y=6;y<=13;y++)for(const x of [35,36,37,38])objs[I(x,y)]=null;
 put(34,4,{t:'bchest',w:'ember',loot:'ekey'});put(38,5,{t:'note',n:14});put(39,4,{t:'orchidp'});poi.valley=[32,26];poi.falls=[36,10];
 for(const [x,y] of [[27,17],[33,13],[34,17],[26,14]])if(!SOLIDG[g[I(x,y)]])put(x,y,{t:'clam'});
 // lava caves
 for(let y=6;y<=30;y++)for(let x=78;x<=100;x++)if(g[I(x,y)]!==G.MAGMA)objs[I(x,y)]=null;
 for(let y=14;y<=30;y++)objs[I(88,y)]=null;clr(88,11,3);
 put(88,16,{t:'mgate'});put(95,20,{t:'crack',w:'ember'});put(98,20,{t:'bchest',w:'ember',loot:'mheart'});put(99,19,{t:'opalnode'});poi.cave=[88,30];poi.arenas=[{b:'titan',r:[83,8,93,14],at:[88.5,11.5]}];
 // spawn
 let sy=H-1;while(sy>0&&WATERG[g[I(70,sy)]])sy--;const spawn={x:70.5,y:sy-2.5};clr(70,sy-3,3);put(72,sy-5,{t:'portal'});objs[I(72,sy-4)]=null;poi.portal=[72,sy-5];
 // treasure & digs
 for(const [x,y,r,l] of [[58,40,1,'tr'],[40,70,2,'tr'],[104,78,3,'tr'],[110,30,5,'tr'],[124,52,6,'tr'],[46,30,4,'tr']])placeNear(g,reg,objs,x,y,{t:'bchest',w:'ember',loot:l,v:r},r,1);
 poi.digs=[];for(const [x,y,r] of [[64,60,1],[22,48,2],[94,68,3],[118,40,6]]){const p2=placeNear(g,reg,objs,x,y,{t:'buried',k:poi.digs.length,w:'ember'},r);if(p2)poi.digs.push(p2)}
 return finishWorld('ember',seed,g,reg,objs,spawn,poi)}
/* ---------- ENCHANTED WILDS ---------- */
function genWilds(seed){const g=baseWorld(seed,58,60,50,36,G.ENCH,G.VOID,104),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null);
 const E=(cx,cy,rx,ry)=>(x,y)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;
 const mush=E(24,66,15,14),fair=E(58,88,17,8),shad=E(86,70,14,14),ruin=E(58,34,13,9),cav=(x,y)=>x>=10&&x<=40&&y>=24&&y<=47;
 const land=i=>g[i]!==G.VOID;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y);
  if(mush(x,y)<1&&land(i))g[i]=G.MOSS;if(fair(x,y)<1&&land(i))g[i]=G.FLOWERG;if(shad(x,y)<1&&land(i))g[i]=G.SHADOW;
  if(ruin(x,y)<1)g[i]=fbm(x*.2,y*.2,seed+21)>.45?G.RUINF:G.ENCH}
 for(let y=26;y<=32;y++)for(let x=54;x<=62;x++)g[I(x,y)]=(y===26||y===32||x===54||x===62)?G.RUINW:G.RUINF;g[I(58,32)]=G.RUINF;
 for(const [x0,y0,x1,y1] of [[46,30,46,35],[68,31,68,36],[50,40,53,40],[63,41,66,41]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[I(x,y)]=G.RUINW;
 for(let y=33;y<=40;y++)for(let x=50;x<=66;x++)if(g[I(x,y)]===G.RUINW&&!(x===50||x===53||x===63||x===66))g[I(x,y)]=G.RUINF;
 // crystal caverns
 for(let y=24;y<=47;y++)for(let x=10;x<=40;x++)g[I(x,y)]=G.CRYW;
 for(let y=24;y<=47;y++)for(let x=10;x<=40;x++){if(((x+.5-25)/11)**2+((y+.5-36)/7)**2<1)g[I(x,y)]=G.CRYF;if(((x+.5-36)/2.6)**2+((y+.5-31)/2)**2<1)g[I(x,y)]=G.CRYF}
 for(let y=43;y<=47;y++)g[I(25,y)]=G.CRYF;for(const x of [31,32,33])g[I(x,31)]=G.CRYF;
 for(let y=48;y<=50;y++)for(let x=24;x<=26;x++)if(g[I(x,y)]===G.VOID||g[I(x,y)]===G.CRYW)g[I(x,y)]=G.ENCH;
 // floating islands & cloud kingdom
 const isl=[[116,46,5],[112,30,5],[126,22,4]];
 for(const [cx,cy,r] of isl)for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++)if(inb(x,y)&&(x+.5-cx)**2+(y+.5-cy)**2<r*r+hash(x,y,seed)*3)g[I(x,y)]=G.SKYG;
 for(let y=2;y<=14;y++)for(let x=106;x<=136;x++)if(((x+.5-121)/16)**2+((y+.5-8)/7.5)**2<1)g[I(x,y)]=G.CLOUD;
 for(let y=3;y<=12;y++)for(let x=114;x<=130;x++)if(y===3||y===12||x===114||x===130)g[I(x,y)]=G.CASTLEW;g[I(122,12)]=G.CLOUD;g[I(121,12)]=G.CLOUD;
 const br=(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(g[I(x,y)]===G.VOID)g[I(x,y)]=G.CLOUD};
 br(94,46,112,47);br(112,35,113,42);br(116,29,126,30);br(125,17,126,29);br(121,13,122,18);br(121,18,126,18);
 // regions
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(cav(x,y)&&(gg===G.CRYF||gg===G.CRYW))r=5;else if(gg===G.VOID)r=0;else if(x>=104&&y<=15&&(gg===G.CLOUD||gg===G.CASTLEW))r=8;else if(gg===G.SKYG||(gg===G.CLOUD&&x>=94))r=7;else if(ruin(x,y)<1||(x>=54&&x<=62&&y>=26&&y<=32))r=6;else if(shad(x,y)<1)r=4;else if(fair(x,y)<1)r=3;else if(mush(x,y)<1)r=2;else r=1;reg[i]=r}
 scatterBy(g,reg,objs,seed,(gg,r,x,y)=>{
  if(gg===G.ENCH)return [['moonwoodt',.1],['glowmoss',.04],['flower',.05],['fern',.04],['tallgrass',.04],['bush',.02],['pebble',.02],['rock',.01]];
  if(gg===G.MOSS)return [['gshroom',.1],['mushroom',.06],['fern',.03]];
  if(gg===G.FLOWERG)return [['glowflower',.07],['nectarbloom',.04],['flower',.1],['bush',.02]];
  if(gg===G.SHADOW&&shad(x,y)>.08)return [['shadetree',.14],['mushroom',.02],['bones',.01]];
  if(gg===G.CRYF)return [['prismnode',.05],['crystal',.03],['pebble',.03]];
  if(gg===G.RUINF)return [['pillar',.03],['runenode',.03],['statue',.008],['pebble',.02]];
  if(gg===G.SKYG)return [['skyorenode',.05],['flower',.04],['tallgrass',.05],['tree',.03]];
  if(gg===G.CLOUD&&r===8)return [['cloudsilkp',.05],['starnode',.006]];return null});
 const put=(x,y,o)=>{objs[I(x,y)]=o},clr=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 // ruins vault
 for(let y=26;y<=40;y++)for(let x=50;x<=66;x++)objs[I(x,y)]=null;
 put(58,32,{t:'rvault'});poi.vault=I(58,32);put(58,28,{t:'bchest',w:'wilds',loot:'vault'});put(56,29,{t:'runenode'});
 poi.runes=[];[[52,36],[55,37],[61,37],[64,36]].forEach(([x,y],k)=>{put(x,y,{t:'rpillar',k,v:k});poi.runes.push(I(x,y))});put(58,38,{t:'note',n:16});poi.ruins=[58,34];
 // caverns
 for(let y=43;y<=50;y++)objs[I(25,y)]=null;for(const x of [30,31,32,33,34])objs[I(x,31)]=null;put(32,31,{t:'crack',w:'wilds'});clr(36,31,2);put(37,31,{t:'bchest',w:'wilds',loot:'gcrown'});put(35,30,{t:'prismnode'});poi.caverns=[25,47];
 // shadow lair
 clr(86,70,4);poi.braz=[];for(const [x,y] of [[81,70],[91,70],[86,65]]){clr(x,y,0);put(x,y,{t:'mbrazier',lit:0});poi.braz.push(I(x,y))}put(86,74,{t:'bones'});poi.lair=[86,70];poi.arenas=[{b:'sking',r:[82,66,90,74],at:[86.5,69.5]},{b:'roc',r:[116,42,121,50],at:[119,46.5]}];
 // mushroom village & rings
 clr(24,70,1);clr(58,86,1);put(24,70,{t:'fairyring',to:[58,85]});put(58,86,{t:'fairyring',to:[24,69]});poi.rings=[[24,70],[58,86]];
 put(22,64,{t:'npc',who:'oak'});clr(22,65,0);put(25,62,{t:'note',n:15});
 // cloud kingdom
 for(let y=4;y<=11;y++)for(let x=115;x<=129;x++)objs[I(x,y)]=null;for(let y=12;y<=17;y++)for(const x of [121,122])objs[I(x,y)]=null;
 put(122,6,{t:'npc',who:'aurelia'});put(117,8,{t:'merchant',shop:'sky'});put(119,5,{t:'cbanner'});put(125,5,{t:'cbanner'});put(122,9,{t:'cfountain'});put(127,8,{t:'bchest',w:'wilds',loot:'cloud'});put(116,10,{t:'note',n:17});poi.cloud=[122,10];
 clr(119,46,2);
 // spawn
 let sy=H-1;while(sy>0&&g[I(58,sy)]===G.VOID)sy--;const spawn={x:58.5,y:sy-2.5};clr(58,sy-3,3);put(60,sy-5,{t:'portal'});objs[I(60,sy-4)]=null;poi.portal=[60,sy-5];
 for(const [x,y,r] of [[40,58,1],[30,72,2],[70,90,3],[92,74,4],[110,32,7],[96,62,4]])placeNear(g,reg,objs,x,y,{t:'bchest',w:'wilds',loot:'tr',v:r},r,1);
 poi.digs=[];for(const [x,y,r] of [[48,70,1],[18,74,2],[66,90,3],[126,24,7]]){const p2=placeNear(g,reg,objs,x,y,{t:'buried',k:poi.digs.length,w:'wilds'},r);if(p2)poi.digs.push(p2)}
 return finishWorld('wilds',seed,g,reg,objs,spawn,poi)}
/* ---------- ensure: waystones & extras for existing worlds ---------- */
function ensureWaystones(w){const n=WORLDS[w.id].regn.length;const have={};for(let i=0;i<W*H;i++){const o=w.objs[i];if(o&&o.t==='waystone')have[o.r]=i}
 w.poi.ways={};for(let r=1;r<n;r++){if(have[r]!==undefined){w.poi.ways[r]=have[r];continue}const c=w.cen[r];if(!c)continue;
  const p2=placeNear(w.g,w.reg,w.objs,Math.round(c[0]),Math.round(c[1]),{t:'waystone',r},r,1);if(p2)w.poi.ways[r]=I(p2[0],p2[1])}}
function ensureIce(w){let f=0;for(let i=0;i<W*H;i++)if(w.objs[i]&&w.objs[i].t==='fossil')f++;
 if(!f){for(const [x,y] of [[92,80],[100,88],[114,86]])placeNear(w.g,w.reg,w.objs,x,y,{t:'fossil'},8);placeNear(w.g,w.reg,w.objs,96,84,{t:'note',n:18},8);placeNear(w.g,w.reg,w.objs,106,90,{t:'bchest',w:'ice',loot:'tr',v:8},8,1)}}
function ensureWorld(w){if(w.id==='island')ensureIsland(w);if(w.id==='ice')ensureIce(w);ensureWaystones(w)}

// ===== Aetherion: floating meadows, cloud plains, starfall isles and the Royal Citadel =====
function genSky(seed){const g=new Uint8Array(W*H).fill(G.VOID),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null);
 const blob=(cx,cy,rx,ry,gg,n)=>{for(let y=Math.floor(cy-ry-2);y<=cy+ry+2;y++)for(let x=Math.floor(cx-rx-2);x<=cx+rx+2;x++){if(!inb(x,y)||x<3||y<3||x>W-4||y>H-4)continue;const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(d<1+(fbm(x*.15,y*.15,seed+n)-.5)*.6)g[I(x,y)]=gg}};
 const meadow=[46,66,24,16],plains=[96,56,22,13],cit=[64,20,22,11],isles=[[104,86,5],[124,70,4],[126,42,5],[18,30,5],[22,88,4]];
 blob(meadow[0],meadow[1],meadow[2],meadow[3],G.SKYG,1);blob(plains[0],plains[1],plains[2],plains[3],G.CLOUD,2);blob(cit[0],cit[1],cit[2],cit[3],G.CLOUD,3);
 isles.forEach(([x,y,r],k)=>blob(x,y,r,r*.8,G.SKYG,10+k));
 const br=(x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);for(const [ax,ay] of [[0,0],[1,0],[0,1]])if(inb(x+ax,y+ay)&&g[I(x+ax,y+ay)]===G.VOID)g[I(x+ax,y+ay)]=G.CLOUD}};
 br(68,62,76,58);br(60,52,62,30);br(100,68,104,82);br(116,58,122,68);br(114,50,122,44);br(28,58,20,34);br(30,76,24,84);
 // castle walls with a south gate
 for(let y=12;y<=27;y++)for(let x=52;x<=76;x++)if(y===12||y===27||x===52||x===76)g[I(x,y)]=G.CASTLEW;else g[I(x,y)]=G.CLOUD;
 for(const x of [63,64,65])g[I(x,27)]=G.CLOUD;for(let y=28;y<=31;y++)for(const x of [63,64,65])if(g[I(x,y)]===G.VOID)g[I(x,y)]=G.CLOUD;
 const inCit=(x,y)=>x>=52&&x<=76&&y>=12&&y<=27,isle=(x,y)=>isles.some(([cx,cy,r])=>(x-cx)**2+(y-cy)**2<(r+2)**2);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(gg===G.VOID)r=0;else if(inCit(x,y)||(((x+.5-cit[0])/cit[2])**2+((y+.5-cit[1])/cit[3])**2<1))r=4;else if(gg===G.SKYG&&isle(x,y))r=3;else if(gg===G.SKYG)r=2;else r=1;reg[i]=r}
 scatterBy(g,reg,objs,seed,(gg,r,x,y)=>{
  if(r===4&&gg===G.CLOUD&&!inCit(x,y))return [['cloudsilkp',.05]];
  if(r===2)return [['tree',.035],['flower',.07],['tallgrass',.07],['skyorenode',.03],['bush',.02],['pebble',.015]];
  if(r===3)return [['starnode',.03],['skyorenode',.05],['flower',.05],['crystal',.012]];
  if(r===1)return [['cloudsilkp',.05],['starnode',.004]];return null});
 const put=(x,y,o)=>{objs[I(x,y)]=o},clr=(cx,cy,rr)=>{for(let y=cy-rr;y<=cy+rr;y++)for(let x=cx-rr;x<=cx+rr;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 for(let y=13;y<=26;y++)for(let x=53;x<=75;x++)objs[I(x,y)]=null;for(let y=27;y<=32;y++)for(const x of [63,64,65])objs[I(x,y)]=null;
 put(58,16,{t:'cbanner'});put(70,16,{t:'cbanner'});put(64,20,{t:'cfountain'});put(56,23,{t:'merchant',shop:'sky'});put(72,14,{t:'bchest',w:'sky',loot:'cloud'});poi.citadel=[64,22];
 let sy=H-1;while(sy>0&&g[I(46,sy)]===G.VOID)sy--;const spawn={x:46.5,y:sy-2.5};clr(46,sy-3,3);put(48,sy-5,{t:'portal'});objs[I(48,sy-4)]=null;poi.portal=[48,sy-5];
 for(const [x,y,r] of [[34,62,2],[104,86,3],[126,42,3],[18,30,3],[100,52,1]])placeNear(g,reg,objs,x,y,{t:'bchest',w:'sky',loot:'tr',v:r},r,1);
 poi.digs=[];
 return finishWorld('sky',seed,g,reg,objs,spawn,poi)}
