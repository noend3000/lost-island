
/* ================= MAGIC ISLAND (6th world) =================
   Unlocks PERSONALLY at character Level 100. It is NOT opened by the shared Verdara story.
   Single player: your own single-player character must reach Level 100 (kept as s.flags.magic).
   Multiplayer: the database keeps a permanent record at /magic/{your UID}; the database refuses
   presence, travel and world edits in Magic Island without it (see database.rules.json). */
Object.assign(G,{MAGICG:45,STARV:46,ARCW:47,MLAKE:48,MBRIDGE:49});
// tile tables (index = tile id): solid, water, wall, blending priority
[[45,0,0,0,3],[46,1,0,0,0],[47,1,0,1,9],[48,1,1,0,0],[49,0,0,0,1]].forEach(([g,so,wa,wl,pr])=>{SOLIDG[g]=so;WATERG[g]=wa;WALLG[g]=wl;PRI[g]=pr});
Object.assign(GCOL,{45:['#2c6a78','#245a68','#6fe8dc'],46:['#130e2c','#1b1540','#ffffff'],48:['#34339a','#4d4ccc','#262578'],49:['#6e5490','#54406f','#c8a8ff']});
WPAL[47]=['#4a3a7a','#2e2454','#221a40','#9a80e0'];
{const _pt=pattern;pattern=function(g,v){if(g<45)return _pt(g,v);return spr('g'+g+'_'+v,16,16,c=>{const C=GCOL[g];R(c,0,0,16,16,C[0]);const H2=(k,m)=>Math.floor(hash(k,v,g*7+m)*16);
 if(g===46){for(let k=0;k<5;k++)R(c,H2(k,1),H2(k,2),1,1,k%2?'#bfc8ff':'#ffffff');if(v===1){R(c,7,4,1,3,'#ffffff');R(c,6,5,3,1,'#ffffff')}if(v===3){R(c,3,11,1,1,'#ffd0ff');R(c,12,2,1,1,'#9ff0ff')}for(let k=0;k<3;k++)R(c,H2(k,5),H2(k,6),2,1,C[1]);return}
 if(g===48){for(let k=0;k<6;k++)R(c,H2(k,1),H2(k,2),3,1,C[1]);if(v<2)R(c,H2(9,3),H2(9,4),1,1,'#bfe8ff');if(v===2)R(c,5,9,2,1,'#ffb0f0');return}
 if(g===49){for(let y=0;y<16;y+=4){R(c,0,y,16,3,v%2?'#7a5e9e':C[0]);R(c,0,y+3,16,1,C[1])}R(c,0,0,1,16,'#3a2a50');R(c,15,0,1,16,'#3a2a50');if(v<2){R(c,1,3,1,1,'#c8a8ff');R(c,14,11,1,1,'#9ff0ff')}return}
 for(let k=0;k<20;k++){const x=H2(k,1),y=H2(k,2);R(c,x,y,1,2,k%3?C[1]:'#3f8a8a')}
 if(v<3){R(c,H2(5,3),H2(5,4),1,1,C[2]);R(c,H2(6,3),H2(6,4),1,1,v===1?'#ffb0f0':'#c8a0ff')}})}}
// underside of floating land over the starry sky, glowing crystals in the rock
{const _pg=paintGround;paintGround=function(w,c,x0,y0,x1,y1){_pg(w,c,x0,y0,x1,y1);if(w.id!=='magic')return;const g=w.g,gt=(x,y)=>inb(x,y)?g[I(x,y)]:46;
 for(let y=Math.max(1,y0);y<=y1;y++)for(let x=x0;x<=x1;x++){if(g[I(x,y)]!==46)continue;const up=gt(x,y-1);if(up===46||WATERG[up]||up===49)continue;const X=x*16,Y=y*16;
  for(let k=0;k<16;k++){const dep=5+Math.floor(hash(x*16+k,y,13)*7);R(c,X+k,Y,1,dep,k%4?'#3a2a5a':'#2a1e44')}
  if(hash(x,y,21)<.35){R(c,X+4+((hash(x,y,22)*6)|0),Y+4,2,3,'#c890ff');R(c,X+4+((hash(x,y,22)*6)|0),Y+4,1,1,'#ffffff')}if(hash(x,y,23)<.2)R(c,X+10,Y+6,1,5,'#5fe0c8')}}}
const MREGN=['Starry Sky','Glowing Forest','Giant Mushroom Grove','Fairy Gardens','Enchanted Lake','Crystal Caves','Wizard Towers','Hidden Ruins','Floating Isles'];
const MREGD=['','Trees that glow from the inside, starbloom flowers and moonlit foxes.','Mushrooms as tall as houses, glowing caps and spores.','Fairy rings, glimmering flowers and fairy wolves.','A lake of liquid starlight fed by a magical waterfall.','Caves full of singing crystals. Golems guard the deep.','Ancient towers of the old wizards, watched by Spell Guardians.','Ruins hidden deep in the forest, with a sealed Star Seal.','Islands drifting among the stars, linked by floating bridges.'];

function genMagic(seed){const g=new Uint8Array(W*H).fill(G.STARV),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null);
 const E=(cx,cy,rx,ry)=>(x,y)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;
 const main=E(60,54,44,33);
 for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const d=main(x,y)+(fbm(x*.09,y*.09,seed)-.5)*.55;if(d<1)g[I(x,y)]=G.MAGICG}
 const isles=[[118,42,7,5],[127,64,8,7],[115,86,6,5],[124,20,5,4],[10,24,4,3]];
 isles.forEach(([cx,cy,rx,ry],k)=>{for(let y=cy-ry-2;y<=cy+ry+2;y++)for(let x=cx-rx-2;x<=cx+rx+2;x++){if(!inb(x,y)||x<2||y<2||x>W-3||y>H-3)continue;if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1+(fbm(x*.2,y*.2,seed+30+k)-.5)*.5)g[I(x,y)]=G.MAGICG}});
 const grove=E(30,62,13,11),garden=E(44,79,15,8),lake=E(64,61,10,6),lakeR=E(64,60,15,10),ruin=E(88,74,10,7),towers=(x,y)=>x>=48&&x<=86&&y>=20&&y<=36,cav=(x,y)=>x>=18&&x<=44&&y>=26&&y<=46;
 const land=i=>g[i]!==G.STARV;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y);if(!land(i))continue;
  if(grove(x,y)<1)g[i]=G.MOSS;if(garden(x,y)<1)g[i]=G.FLOWERG;if(ruin(x,y)<1)g[i]=fbm(x*.25,y*.25,seed+9)>.5?G.RUINF:G.MAGICG;if(lake(x,y)+(fbm(x*.3,y*.3,seed+5)-.5)*.3<1)g[i]=G.MLAKE}
 // crystal caves (north-west): solid crystal walls with a hollow inside and a door to the south
 for(let y=26;y<=46;y++)for(let x=18;x<=44;x++)g[I(x,y)]=G.CRYW;
 for(let y=26;y<=46;y++)for(let x=18;x<=44;x++){if(((x+.5-31)/10.5)**2+((y+.5-36)/7.2)**2<1)g[I(x,y)]=G.CRYF;if(((x+.5-40)/2.6)**2+((y+.5-31)/2.4)**2<1)g[I(x,y)]=G.CRYF;if(((x+.5-22)/2.4)**2+((y+.5-31)/2.2)**2<1)g[I(x,y)]=G.CRYF}
 for(const x of [38,39])g[I(x,31)]=G.CRYF;for(const x of [23,24])g[I(x,31)]=G.CRYF;for(let y=31;y<=34;y++){g[I(39,y)]=G.CRYF;g[I(23,y)]=G.CRYF}
 for(let y=43;y<=48;y++)for(const x of [30,31,32])g[I(x,y)]=G.CRYF;for(const x of [30,31,32])if(g[I(x,49)]===G.STARV)g[I(x,49)]=G.MAGICG;
 // magical waterfall: a cliff north of the lake with falls pouring into it, and a grotto behind them
 for(let x=55;x<=73;x++)for(let y=49;y<=51;y++)g[I(x,y)]=G.CLIFF;for(let y=49;y<=54;y++)for(const x of [63,64,65])g[I(x,y)]=G.FALLS;
 for(let y=46;y<=48;y++)for(let x=61;x<=67;x++)g[I(x,y)]=G.CLIFF;for(let y=47;y<=48;y++)for(const x of [63,64,65])g[I(x,y)]=G.CRYF;
 for(let y=52;y<=55;y++)for(let x=56;x<=72;x++)if(g[I(x,y)]!==G.FALLS&&lake(x,y)<1.5)g[I(x,y)]=G.MLAKE;
 // wizard towers courtyard (north)
 for(let y=20;y<=36;y++)for(let x=48;x<=86;x++){const i=I(x,y);if(!land(i))continue;if(fbm(x*.3,y*.3,seed+44)>.42)g[i]=G.RUINF}
 for(let x=48;x<=86;x++){if(land(I(x,20)))g[I(x,20)]=G.ARCW}for(let y=20;y<=36;y++){if(land(I(48,y)))g[I(48,y)]=G.ARCW;if(land(I(86,y)))g[I(86,y)]=G.ARCW}
 for(let x=48;x<=86;x++)if(x<64||x>69)g[I(x,36)]=land(I(x,36))?G.ARCW:g[I(x,36)];
 for(let y=21;y<=35;y++)for(let x=49;x<=85;x++)if(land(I(x,y))&&g[I(x,y)]===G.STARV)g[I(x,y)]=G.MAGICG;
 for(let y=37;y<=40;y++)for(const x of [64,65,66,67,68,69])if(g[I(x,y)]!==G.MLAKE)g[I(x,y)]=G.RUINF;
 // floating bridges to the isles
 const br=(x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);for(const [ax,ay] of [[0,0],[1,0],[0,1]])if(inb(x+ax,y+ay)&&g[I(x+ax,y+ay)]===G.STARV)g[I(x+ax,y+ay)]=G.MBRIDGE}};
 br(98,48,112,43);br(102,62,120,64);br(98,74,110,84);br(118,37,123,24);br(126,57,122,48);br(14,26,24,40);
 // regions
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(gg===G.STARV)r=0;else if(cav(x,y)&&(gg===G.CRYF||gg===G.CRYW))r=5;else if(gg===G.MBRIDGE||x>=106||(x<=16&&y<=30))r=8;else if(towers(x,y))r=6;else if(ruin(x,y)<1.25)r=7;else if(lakeR(x,y)<1||(x>=55&&x<=73&&y>=46&&y<=56))r=4;else if(garden(x,y)<1.15)r=3;else if(grove(x,y)<1.15)r=2;else r=1;reg[i]=r}
 const inTow=([tx,ty],x,y)=>Math.abs(x-tx)<=2&&y>=ty-2&&y<=ty+1;
 scatterBy(g,reg,objs,seed,(gg,r,x,y)=>{
  if(r===6)return gg===G.MAGICG?[['glowplant',.03],['flower',.03]]:null;
  if(gg===G.MAGICG&&r===8)return [['ewoodt',.05],['glowplant',.06],['moonnode',.03],['mcrystal',.02],['moonbush',.02],['starnode',.004]];
  if(gg===G.MAGICG&&r===4)return [['glowplant',.06],['ewoodt',.03],['moonbush',.02],['tallgrass',.03]];
  if(gg===G.MAGICG&&r===7)return [['ewoodt',.16],['glowplant',.03],['bones',.01]];
  if(gg===G.MAGICG)return [['ewoodt',.09],['glowplant',.05],['moonbush',.015],['flower',.035],['tallgrass',.03],['fern',.03],['pebble',.01]];
  if(gg===G.MOSS)return [['gshroom',.13],['mushroom',.07],['glowplant',.02]];
  if(gg===G.FLOWERG)return [['glowflower',.07],['nectarbloom',.03],['moonbush',.03],['flower',.08]];
  if(gg===G.CRYF&&r===5)return [['mcrystal',.05],['moonnode',.035],['crystal',.02],['pebble',.02]];
  if(gg===G.RUINF&&r===7)return [['runeslab',.035],['bones',.01]];
  return null});
 const put=(x,y,o)=>{objs[I(x,y)]=o},clr=(cx,cy,rr)=>{for(let y=cy-rr;y<=cy+rr;y++)for(let x=cx-rr;x<=cx+rr;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 // towers, archmage, shop, lanterns
 poi.towers=[[58,29],[76,27]];for(const [tx,ty] of poi.towers){clr(tx,ty,3);for(let y=ty-2;y<=ty+1;y++)for(let x=tx-2;x<=tx+2;x++)g[I(x,y)]=G.RUINF;put(tx,ty,{t:'wtower',v:tx>60?1:0})}
 for(let y=22;y<=35;y++)for(let x=49;x<=85;x++){const o=objs[I(x,y)];if(o&&poi.towers.some(t=>inTow(t,x,y))&&o.t!=='wtower')objs[I(x,y)]=null}
 clr(66,32,2);put(66,31,{t:'npc',who:'lumen'});clr(70,24,1);put(70,24,{t:'merchant',shop:'magic'});poi.lumen=[66,31];
 for(const [x,y] of [[52,24],[82,24],[52,33],[82,33],[63,36],[70,36],[60,40],[73,40]])if(g[I(x,y)]!==G.ARCW&&g[I(x,y)]!==G.MLAKE){clr(x,y,0);put(x,y,{t:'alamp'})}
 // hidden ruins with the Star Seal
 clr(88,74,3);for(let y=71;y<=77;y++)for(let x=84;x<=92;x++)g[I(x,y)]=G.RUINF;for(const [x0,y0,x1,y1] of [[84,71,86,71],[90,71,92,71],[84,77,85,77],[91,77,92,77],[84,72,84,73],[92,75,92,76]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[I(x,y)]=G.RUINW;
 put(88,74,{t:'starseal',n:0});poi.ruins=[88,74];put(86,75,{t:'note',n:20});
 for(const [x,y,v] of [[85,73,0],[91,73,1],[85,76,2],[91,76,3],[87,72,1],[89,76,2]])put(x,y,{t:'runeslab',v});
 // crystal caves, grotto behind the falls, fairy rings
 poi.caverns=[31,36];put(36,38,{t:'bchest',w:'magic',loot:'cave'});
 clr(64,47,1);put(64,47,{t:'bchest',w:'magic',loot:'falls'});put(63,47,{t:'note',n:21});poi.falls=[64,52];
 const rA=placeNear(g,reg,objs,40,79,{t:'fairyring',to:[0,0]},3),rB=placeNear(g,reg,objs,30,58,{t:'fairyring',to:[0,0]},2);
 if(rA&&rB){objs[I(rA[0],rA[1])].to=[rB[0],rB[1]+1];objs[I(rB[0],rB[1])].to=[rA[0],rA[1]+1];poi.rings=[rA,rB]}
 // portal and spawn (south shore of the forest)
 let sy=H-4;while(sy>40&&(g[I(62,sy)]===G.STARV||g[I(62,sy)]===G.MLAKE))sy--;sy-=3;for(let y=sy-3;y<=sy+3;y++)for(let x=58;x<=66;x++)if(g[I(x,y)]!==G.STARV)g[I(x,y)]=G.MAGICG;clr(62,sy,4);
 put(62,sy-2,{t:'portal'});objs[I(62,sy-1)]=null;poi.portal=[62,sy-2];const spawn={x:62.5,y:sy+1.5};put(60,sy-2,{t:'alamp'});put(64,sy-2,{t:'alamp'});put(66,sy+1,{t:'note',n:19});
 // dragon nest arena on the great isle
 clr(127,64,4);poi.nest=[127,64];poi.arenas=[{b:'edragon',r:[122,60,132,68],at:[127.5,63.5]}];put(129,61,{t:'bchest',w:'magic',loot:'nest'});
 for(const [x,y,r] of [[50,62,1],[100,54,1],[118,42,8],[115,86,8],[124,20,8],[10,24,8],[46,84,3],[28,66,2]])placeNear(g,reg,objs,x,y,{t:'bchest',w:'magic',loot:'tr',v:r},r,1);
 poi.digs=[];
 return finishWorld('magic',seed,g,reg,objs,spawn,poi)}

/* ---------- objects ---------- */
Object.assign(OBJ,{
 ewoodt:{n:'Enchanted Tree',solid:1,hp:9,tool:'axe',hand:1,act:'Chop',drops:[['ewood',2,3],['fairydust',0,1]],xp:40,re:2600,stump:1,fx:'crystal',light:[1.8,'#9ff0ff']},
 glowplant:{n:'Starbloom',hp:1,hand:1,act:'Pick',drops:[['fairydust',0,1],['moonberry',0,1]],xp:12,re:1400,fx:'heart',light:[1.3,'#c8a0ff']},
 moonbush:{n:'Moonberry Bush',hp:1,hand:1,act:'Pick',drops:[['moonberry',1,2]],xp:10,re:1500,fx:'leaf',light:[1,'#dfe8ff']},
 mcrystal:{n:'Magic Crystal Cluster',solid:1,hp:12,tool:'pick',tier:3,act:'Mine',drops:[['mcrystal',1,2]],xp:120,re:7000,fx:'crystal',light:[2.4,'#ff9cf0']},
 moonnode:{n:'Moonstone Vein',solid:1,hp:12,tool:'pick',tier:3,act:'Mine',drops:[['moonstone',1,1],['stone',0,1]],xp:140,re:8000,fx:'crystal',light:[1.5,'#e8eeff']},
 runeslab:{n:'Ancient Rune Stone',solid:1,hp:10,tool:'pick',tier:2,act:'Chisel',drops:[['arune',1,1]],xp:160,re:9000,fx:'stone',light:[1.4,'#7fd0ff']},
 alamp:{n:'Arcane Lantern',solid:1,light:[3.2,'#c8a0ff']},
 wtower:{n:'Wizard Tower',solid:1,light:[3,'#ffd890']},
 starseal:{n:'Star Seal',act:'Activate',flat:1,light:[2,'#9ff0ff']},
 mportal:{n:'Magic Portal',solid:1,act:'Enter',light:[3,'#c58cff']},
});
const magicPortalOn=()=>{try{return WORLDS.magic.unlocked()}catch(e){return false}};
Object.assign(SP,{
 ewoodt:o=>['ewt'+(o.v%2),32,42,c=>{const cn=o.v%2?['#5a3aa0','#8a6ae0','#d0b8ff']:['#1f7a8a','#3fb8c0','#a8fff4'];R(c,14,20,4,22,'#4a3a6a');R(c,14,20,1,22,'#2a1e44');R(c,9,30,5,2,'#4a3a6a');R(c,18,27,5,2,'#4a3a6a');D(c,16,14,10,cn[0]);D(c,10,12,6,cn[1]);D(c,22,11,6,cn[1]);D(c,16,7,6,cn[2]);for(const [x,y] of [[9,14],[16,5],[23,13],[13,18],[20,19],[17,11]]){R(c,x,y,1,1,'#ffffff')}R(c,15,24,2,2,'#9ff0ff')}],
 glowplant:o=>['gpl'+(o.v%2),16,16,c=>{R(c,7,7,1,9,'#3f8a7a');R(c,5,10,2,1,'#5fc0a0');R(c,9,12,2,1,'#5fc0a0');const col=o.v%2?'#ffb0f0':'#c8a0ff';for(const [x,y] of [[7,3],[3,6],[11,5]]){R(c,x,y-1,1,3,col);R(c,x-1,y,3,1,col);R(c,x,y,1,1,'#ffffff')}}],
 moonbush:()=>['mbsh',16,14,c=>{D(c,8,8,6,'#2f6a78');D(c,5,7,3,'#3a8090');D(c,11,6,3,'#3a8090');for(const [x,y] of [[4,6],[8,4],[11,8],[6,10],[10,11]]){R(c,x,y,2,2,'#dfe8ff');R(c,x,y,1,1,'#ffffff')}}],
 mcrystal:o=>['mcr'+(o.v%2),16,22,c=>{EL(c,8,19,6,3,'#3a2a5a');const cr=(x,h,w,col)=>{R(c,x,20-h,w,h,col);R(c,x,20-h,1,h,'#ffffff');R(c,x+1,19-h,Math.max(1,w-2),1,col)};const a=o.v%2?'#ff9cf0':'#c890ff',b=o.v%2?'#9ff0ff':'#ff9cf0';cr(2,10,3,a);cr(6,16,4,b);cr(10,12,3,a);cr(13,7,2,b)}],
 moonnode:()=>['mnn',16,14,c=>{EL(c,8,9,7,5,'#2a2440');EL(c,8,8,7,5,'#4a4468');for(const [x,y] of [[4,7],[9,5],[11,9],[6,10]]){D(c,x+1,y+1,1,'#e8eeff');R(c,x,y,1,1,'#ffffff')}}],
 runeslab:o=>['rsl'+(o.v%3),16,20,c=>{R(c,3,4,10,16,'#7a7a90');R(c,3,4,10,2,'#9a9ab0');R(c,2,18,12,2,'#5a5a70');glyphSym(c,o.v%4,8,11);R(c,5,7,1,1,'#7fd0ff');R(c,10,15,1,1,'#7fd0ff')}],
 alamp:()=>['alamp',16,28,c=>{R(c,7,10,2,16,'#3a2e5a');R(c,5,25,6,3,'#2a2048');R(c,6,9,4,1,'#c8a0ff');D(c,8,5,4,'#c8a0ff');D(c,8,5,2,'#ffffff');R(c,3,5,1,1,'#ffd0ff');R(c,12,3,1,1,'#9ff0ff')}],
 wtower:o=>['wtw'+o.v,48,96,c=>{const roof=o.v?['#3a6ab0','#5a90e0']:['#6a3aa0','#9a6ae0'];R(c,10,30,28,66,'#5a5280');R(c,10,30,4,66,'#7a72a8');R(c,34,30,4,66,'#3a3460');for(let y=36;y<96;y+=8)R(c,10,y,28,1,'#463e6a');
  for(let y=0;y<30;y++){const hw=Math.round(y*.62)+2;R(c,24-hw,y,hw*2,1,y%3?roof[0]:roof[1])}R(c,23,0,2,4,'#ffd24a');R(c,6,30,36,3,'#463e6a');
  for(const [x,y] of [[20,40],[26,40],[16,58],[30,58],[22,74]]){R(c,x,y,4,6,'#ffd890');R(c,x,y,4,1,'#fff4c0')}R(c,19,84,10,12,'#241c3a');R(c,19,84,10,2,'#8a70d0');R(c,14,90,2,2,'#c8a0ff');R(c,32,88,2,2,'#c8a0ff')}],
 starseal:o=>['sseal'+(o.n||0)+(s&&s.flags&&s.flags.starseal?1:0),32,20,c=>{const lit=s&&s.flags&&s.flags.starseal;EL(c,16,11,15,8,'#4a4468');EL(c,16,10,13,7,lit?'#9ff0ff':'#2a2440');for(let k=0;k<5;k++){const a=-1.57+k*1.2566;R(c,16+Math.cos(a)*9|0,10+Math.sin(a)*5|0,2,2,lit?'#ffffff':'#7a72a8')}
  for(let k=0;k<4;k++){const on=lit||k<(o.n||0);const [x,y]=[[6,10],[26,10],[16,3],[16,17]][k];D(c,x,y,2,on?'#7fd0ff':'#1a1630');if(on)R(c,x,y,1,1,'#ffffff')}D(c,16,10,3,lit?'#ffffff':'#c8a0ff')}],
 mportal:()=>{const on=magicPortalOn();return ['mport'+(on?1:0),32,40,c=>{R(c,3,6,5,34,'#3a2e5a');R(c,24,6,5,34,'#3a2e5a');for(let y=0;y<8;y++){const hw=13-Math.round(y*.4);R(c,16-hw,y,hw*2,2,'#4a3a78')}R(c,3,6,26,2,'#8a70d0');
  if(on){R(c,8,8,16,32,'#7a3ac8');for(let k=0;k<6;k++){D(c,16,22,10-k*1.6,k%2?'#c890ff':'#5a2aa0')}D(c,16,22,2,'#ffffff');for(const [x,y] of [[10,12],[21,15],[12,32],[20,30]])R(c,x,y,1,1,'#ffffff')}else{R(c,8,8,16,32,'#1a1630');for(const [x,y] of [[11,14],[20,20],[14,30]])R(c,x,y,2,1,'#4a3a78');R(c,12,20,8,6,'#5a4a28');R(c,13,17,6,4,'#5a4a28');R(c,14,18,4,3,'#1a1630')}
  for(const [x,y] of [[5,12],[26,18],[5,26],[26,32]])R(c,x,y,1,2,on?'#ffd0ff':'#6a5a90')}]},
});
{const _bc=SP.bchest;SP.bchest=o=>o.w==='magic'?['bchmagic'+(o.open?1:0),16,16,c=>chestDraw(c,o.open,'#3a2a6a','#7a5ac8','#9ff0ff')]:_bc(o)}
{const _cs=SP.crack;SP.crack=o=>o.w==='magic'?SP.crack2(o):_cs(o)}
Object.assign(NPCN,{lumen:'Archmage Lumen'});Object.assign(NPCP,{lumen:['#f2c9a0','#f4f4ff','#3a3a9a','#ffd24a'],magic:['#e8b48a','#2a1e44','#6a3aa0','#9ff0ff']});

/* ---------- items ---------- */
Object.assign(ITEMS,{
 mcrystal:{n:'Magic Crystal',k:'res',d:'A crystal that hums with raw magic.'},
 moonstone:{n:'Moonstone',k:'res',d:'A pale stone that glows like the moon.'},
 arune:{n:'Ancient Rune',k:'res',d:'A rune-carved stone from the old wizards.'},
 ewood:{n:'Enchanted Wood',k:'res',d:'Wood that glows faintly from within.'},
 moonberry:{n:'Moonberry',k:'food',food:[16,14,10],d:'Silver berries. Moonlight foxes and enchanted deer love them.'},
 mpie:{n:'Moonberry Pie',k:'food',food:[55,60,45],d:'A warm pie that sparkles when you cut it.'},
 elixir:{n:'Starlight Elixir',k:'food',food:[10,220,80],d:'Restores a lot of health and energy.'},
 apick:{n:'Arcane Pickaxe',k:'tool',tool:'pick',tier:4,d:'Mines anything, very fast.'},
 aaxe:{n:'Enchanted Axe',k:'tool',tool:'axe',tier:4,d:'Fells any tree in a few swings.'},
 cblade:{n:'Crystal Blade',k:'eq',slot:'weapon',atk:72,d:'Attack +72.'},
 mstaff:{n:'Moonstone Staff',k:'eq',slot:'weapon',atk:60,d:'Attack +60.'},
 ahood:{n:'Arcane Hood',k:'eq',slot:'head',def:12,dur:420,set:'arcane',d:'Defense +12.'},
 arobe:{n:'Arcane Robe',k:'eq',slot:'chest',def:16,dur:460,set:'arcane',d:'Defense +16.'},
 aleggings:{n:'Arcane Leggings',k:'eq',slot:'legs',def:11,dur:420,set:'arcane',d:'Defense +11.'},
 aboots:{n:'Arcane Boots',k:'eq',slot:'feet',def:8,dur:400,set:'arcane',d:'Defense +8.'},
 flantern:{n:'Fairy Lantern',k:'eq',slot:'light',light:11,d:'A lantern with a fairy inside. Very bright.'},
 ramulet:{n:'Rune Amulet',k:'eq',slot:'charm',hp:60,atk:10,d:'Max health +60, attack +10.'},
 mwings:{n:'Moonlight Wings',k:'eq',slot:'charm',spd:1.35,rare:1,d:'Rare. Move 35% faster.'},
});
for(const id of ['ahood','arobe','aleggings','aboots'])ITEMS[id].cool=ITEMS[id].cool||0;
SETS.arcane={n:'Arcane Mantle',d:'+10 defense and fast health regeneration',def:10};
for(const id of ['mcrystal','moonstone','arune','ewood','moonberry'])ITEMS[id].biome=1;
Object.assign(VALUE,{mcrystal:90,moonstone:120,arune:150,ewood:30,moonberry:12,mpie:60,elixir:80});
RECIPES.push(
 {id:'mpie',cat:'Cooking',req:{moonberry:4},st:'fire',lvl:100},
 {id:'elixir',cat:'Cooking',req:{moonberry:2,fairydust:2,mcrystal:1},st:'fire',lvl:100},
 {id:'apick',cat:'Tools',req:{ewood:3,mcrystal:4,moonstone:2},st:'smelter',lvl:100},
 {id:'aaxe',cat:'Tools',req:{ewood:4,mcrystal:3,moonstone:1},st:'smelter',lvl:100},
 {id:'cblade',cat:'Gear',req:{mcrystal:6,moonstone:3,ewood:2},st:'smelter',lvl:100},
 {id:'mstaff',cat:'Gear',req:{ewood:5,moonstone:2,fairydust:3},lvl:100},
 {id:'ahood',cat:'Armor',req:{ewood:3,fairydust:4,moonstone:1},lvl:100},
 {id:'arobe',cat:'Armor',req:{ewood:5,fairydust:6,moonstone:2,arune:1},lvl:100},
 {id:'aleggings',cat:'Armor',req:{ewood:4,fairydust:4,moonstone:1},lvl:100},
 {id:'aboots',cat:'Armor',req:{ewood:3,fairydust:3,moonstone:1},lvl:100},
 {id:'flantern',cat:'Gear',req:{fairydust:6,mcrystal:2,ingot:1},st:'smelter',lvl:100},
 {id:'ramulet',cat:'Gear',req:{arune:4,moonstone:2,mcrystal:1},st:'smelter',lvl:100},
);
SHOPS.magic={n:'Arcane Emporium',d:'Rare magical goods from the wizard towers.',col:'#6a3aa0',core:[['moonberry',20],['elixir',160],['ewood',60],['fairydust',45],['tmap',140]],rot:[['flantern',1400],['mstaff',1800],['ahood',1300],['aboots',1200],['mcrystal',220],['moonstone',300],['mwings',4000]],buys:['mcrystal','moonstone','arune','ewood','moonberry','fairydust','prism','starmetal','crystal']};
{const wing=(c,a,b)=>{EL(c,4,7,3,5,a);EL(c,12,7,3,5,b);R(c,7,4,2,9,'#f4f4ff');R(c,3,6,1,1,'#ffffff')};
Object.assign(ICON,{
 mcrystal:c=>{gemIc('#c070e0','#ffd0ff')(c);R(c,10,9,1,1,'#9ff0ff')},moonstone:c=>{D(c,8,9,5,'#c8d0f0');D(c,7,8,3,'#f4f8ff');R(c,6,6,2,1,'#ffffff');R(c,10,12,2,1,'#9aa8d8')},
 arune:c=>{R(c,3,2,10,12,'#7a7a90');R(c,3,2,10,1,'#9a9ab0');R(c,3,13,10,1,'#5a5a70');R(c,7,4,1,8,'#7fd0ff');R(c,5,6,5,1,'#7fd0ff');R(c,9,9,1,3,'#7fd0ff')},
 ewood:woodIc('#6a4aa0','#b8a0ff','#9ff0ff'),moonberry:c=>{for(const [x,y] of [[6,9],[10,9],[8,6],[8,11]]){D(c,x,y,2,'#c8d0f0');R(c,x-1,y-1,1,1,'#ffffff')}R(c,7,2,2,3,'#3f8a7a')},
 mpie:c=>{EL(c,8,10,7,4,'#c08a4a');EL(c,8,9,6,3,'#e0b070');for(const x of [5,8,11])R(c,x,8,1,1,'#c8d0f0')},elixir:potionIc('#c8a0ff'),
 apick:c=>toolDraw(c,'#6a4ab0','#d0b0ff','pick'),aaxe:c=>toolDraw(c,'#3a8a9a','#9ff0ff','axe'),
 cblade:c=>bladeIcon(c,'#e0b0ff','#ffffff','#7a3aa0'),mstaff:c=>{for(let t=0;t<11;t++)R(c,3+t,14-t,2,1,'#5a4a7a');D(c,13,3,3,'#e8eeff');R(c,12,2,1,1,'#ffffff')},
 ahood:c=>armorIcon(c,'head',['#4a3a9a','#8a70e0','#2a2060']),arobe:c=>armorIcon(c,'chest',['#4a3a9a','#8a70e0','#ffd24a']),aleggings:c=>armorIcon(c,'legs',['#4a3a9a','#8a70e0','#2a2060']),aboots:c=>armorIcon(c,'feet',['#3a2e7a','#7a60d0','#1e1640']),
 flantern:c=>{R(c,6,1,4,1,'#6b6b78');R(c,5,3,6,10,'#4a3a78');R(c,6,4,4,8,'#ffd0ff');D(c,8,8,2,'#ffffff');R(c,4,13,8,2,'#3a2e5a')},ramulet:charmIc('#7fd0ff','#3a3a9a'),mwings:c=>wing(c,'#dfe8ff','#c8a0ff'),
})}

/* ---------- creatures ---------- */
Object.assign(ENTD,{
 mfairy:{n0:10,on:[G.FLOWERG,G.MAGICG],regs:[3,1,4],amb:1,flutter:1,glow:'#c8a0ff',draw:{k:'glow',c:['#c8a0ff']}},
 mray:Object.assign({},ENTD.skyray,{n0:3}),
 mfox:{n:'Moonlight Fox',hp:99,on:[G.MAGICG,G.FLOWERG],regs:[1,3,4],n0:3,spd:1.6,friend:'moonberry',tame:'fox',light:[1.6,'#dfe8ff'],draw:{k:'quad',c:['#dfe6ff','#ffffff','#8a9ad8'],s:.8,fox:1}},
 edeer:{n:'Enchanted Deer',hp:99,on:[G.MAGICG],regs:[1,4,8],n0:3,spd:1.4,friend:'moonberry',tame:'deer',light:[1.4,'#9ff0e0'],draw:{k:'quad',c:['#8fd8c8','#e8fff8','#3a8a7a'],s:1.15,ant:1,glowAnt:1}},
 fwolf:{n:'Fairy Wolf',hp:99,on:[G.FLOWERG,G.MAGICG],regs:[3,2],n0:3,spd:1.5,friend:'fairydust',tame:'wolf',light:[1.2,'#ffb0f0'],draw:{k:'quad',c:['#c8a8e8','#fff0ff','#7a5aa8'],s:1.05,wings:1}},
 sguard:{n:'Spell Guardian',hp:320,on:[G.RUINF,G.MAGICG],regs:[6,7],n0:3,nightAdd:1,spd:1.2,hostile:1,aggro:5.5,chase:3,dmg:55,cd:1.3,reach:1.3,drops:[['arune',0,1],['fairydust',0,2]],xp:420,stat:'sguard',light:[2,'#c8a0ff'],draw:{k:'imp',c:['#3a3a9a','#c8a0ff'],wing:1}},
 mgolem:{n:'Magical Golem',hp:700,on:[G.CRYF,G.RUINF,G.MAGICG],regs:[5,7],n0:3,spd:.7,hostile:1,aggro:4.5,chase:1.9,dmg:75,cd:1.8,drops:[['moonstone',1,2],['mcrystal',0,1]],xp:650,stat:'mgolem',size:.4,light:[1.8,'#9ff0ff'],draw:{k:'golem',c:['#5a5a9a','#9ff0ff']}},
 cdragon:{n:'Crystal Dragon',hp:520,on:[G.MAGICG,G.CRYF,G.MBRIDGE],regs:[8,5],n0:3,spd:1.5,hostile:1,aggro:6,chase:3.2,dmg:65,cd:1.4,drops:[['mcrystal',1,2],['moonstone',0,1]],xp:800,stat:'cdragon',size:.3,light:[2,'#ff9cf0'],draw:{k:'dragon',c:['#c070e0','#ffd0ff','#7a3aa0'],s:1}},
 edragon:{n:'Elder Crystal Dragon',hp:9000,on:[G.MAGICG],regs:[8],spd:1.3,hostile:1,aggro:99,chase:2.2,dmg:110,cd:1.5,xp:25000,size:1.1,boss:1,light:[5,'#ff9cf0'],projN:14,projSpd:5,projCol:'#ff9cf0',summon:'cdragon',draw:{k:'dragon',c:['#9a4ad0','#ffd0ff','#5a2a80'],s:2.3,crown:1}},
});
BOSSD.edragon={flag:'edragon',need:()=>!!s.flags.starseal,intro:'The Elder Crystal Dragon unfolds its wings among the stars!',win:()=>{gain('coins',5000);later(()=>gain('mcrystal',8),.3);later(()=>gain('mwings',1),.6);later(()=>gain('moonstone',5),.9);banner('Victory','Elder Crystal Dragon defeated','Magic Island is at peace. The stars shine brighter.')}};
{const _dg=drawGeneric;drawGeneric=function(c,e,dd,x,y,f,hu){
 if(dd.k==='dragon'){const P=dd.c,s2=dd.s||1,dr=e.dir||1,fl=Math.floor(e.anim*5)%2,h=Math.round((6+Math.sin(e.anim*2)*2)*s2),Wb=hu?'#ffffff':P[0],S=v=>Math.round(v*s2);
  EL(c,x,y,S(10),S(2.5),'rgba(0,0,0,.25)');const by=y-h-S(6);
  const wy=fl?by-S(9):by-S(3);for(const sd of [-1,1]){for(let t=0;t<S(12);t++){R(c,x+sd*(S(2)+t),wy+Math.round(t*(fl?.55:.2)),1,S(6)-Math.round(t*.35),t%3?P[1]:P[2])}}
  for(let t=0;t<S(9);t++)R(c,x-dr*(S(5)+t),by+S(2)+Math.round(Math.sin(e.anim*3+t*.6)*S(1)),S(2),S(2),t%2?P[2]:Wb);
  EL(c,x,by+S(2),S(7),S(4),Wb);R(c,x-S(5),by+S(1),S(10),1,P[1]);for(const lx of [-4,2])R(c,x+S(lx),by+S(5),S(2),S(4)+(e.mv?fl:0),P[2]);
  const hx=x+dr*S(8);R(c,x+dr*S(4)-(dr<0?S(3):0),by-S(3),S(3),S(5),Wb);R(c,hx-S(3),by-S(6),S(6),S(4),Wb);R(c,hx+dr*S(2)-(dr<0?S(1):0),by-S(5),S(1),S(1),'#ffffff');R(c,hx-S(2),by-S(8),S(1),S(2),P[1]);R(c,hx+S(1),by-S(8),S(1),S(2),P[1]);
  for(let t=0;t<3;t++)R(c,x-S(3)+t*S(3),by-S(2),S(1),S(2),P[1]);
  if(dd.crown){R(c,hx-S(2),by-S(10),S(4),S(1),'#ffd24a');for(const t of [-2,0,2])R(c,hx+S(t)-(t>0?1:0),by-S(12),1,S(2),'#ffd24a')}return}
 if(dd.k==='quad'&&dd.fox){const s2=dd.s||1,dr=e.dir||1,bw=Math.round(7*s2),by=y-Math.round(7*s2);for(let t=0;t<6;t++)R(c,x-dr*(bw+1+t),by-2-Math.round(t*.6),3,3,t>3?'#ffffff':dd.c[0])}
 _dg(c,e,dd,x,y,f,hu);
 if(dd.k==='quad'&&dd.wings){const by=y-Math.round(7*(dd.s||1))-4,fl=Math.floor(e.anim*6)%2;c.globalAlpha=.7;R(c,x-6,by-(fl?4:2),5,3,'#ffd0ff');R(c,x+1,by-(fl?4:2),5,3,'#d0f0ff');c.globalAlpha=1}
 if(dd.glowAnt){const hx=x+(e.dir||1)*Math.round(8*(dd.s||1));R(c,hx-3,y-Math.round(7*(dd.s||1))-11,1,1,'#ffffff');R(c,hx+2,y-Math.round(7*(dd.s||1))-11,1,1,'#ffffff')}}}

/* ---------- world definition ---------- */
WORLDS.magic={n:'Magic Island',sub:'Realm of Wonders',d:'Floating islands, glowing forests, crystal caves, wizard towers and enchanted lakes under a sky full of stars.',regn:MREGN,regd:MREGD,darkRegs:[5],dim:{1:.26,2:.34,3:.16,4:.22,6:.24,7:.38,8:.24},noBuild:[5,6],
 ents:['mfairy','mray','mfox','edeer','fwolf','sguard','mgolem','cdragon'],cold:0,unlocked:()=>magicUnlockedSP(),col:'#c58cff',gen:genMagic,personal:1,
 fx:[null,'mote','spore','sparkle','glint','glint','wisp','dust','sparkle'],tint:[null,'rgba(40,60,160,.10)','rgba(120,60,200,.10)','rgba(255,150,220,.07)','rgba(80,80,220,.08)','rgba(60,20,120,.12)','rgba(90,60,180,.10)','rgba(40,30,80,.14)','rgba(120,100,255,.08)'],scale:[262,330,370,392,494,587,659]};
const MAGIC_LVL=100;
// single player: your own single-player character must reach Level 100 once; the unlock is then kept forever in your save
function magicUnlockedSP(){if(!s)return false;if(s.lvl>=MAGIC_LVL&&!(s.flags&&s.flags.magic)){s.flags.magic=1}return !!(s.flags&&s.flags.magic)}

/* ---------- story & quests ---------- */
Object.assign(NOTES,{
 19:{t:'Welcome to Magic Island',b:"Carved into the portal stone:\n\n\"Only those who have grown strong walk among the stars. Seek the Archmage in the wizard towers to the north.\""},
 20:{t:'Star Seal Inscription',b:"Four Ancient Runes sleep in the stones of these ruins. Set them in the Star Seal and the Elder Crystal Dragon will wake on the great floating isle to the east."},
 21:{t:'Behind the Falls',b:"Someone left this note in the grotto:\n\n\"The falls hide the wizards' secret stash. Starlight Elixir saved me from the golems in the Crystal Caves.\""},
 22:{t:"Archmage Lumen's Words",b:"\"The old wizards bound this island to the stars. Creatures here are kind to those who are kind to them: foxes and deer love moonberries, and fairy wolves love fairy dust. Feed one three times and it will follow you anywhere.\""},
});
QUESTS_W.magic=[
 {t:'Beyond the Stars',d:'Magic Island floats among the stars. Find whoever still lives in the wizard towers to the north.',o:[['Explore the Glowing Forest',()=>wr('magic',1)],['Speak with Archmage Lumen',()=>!!s.flags.lumen],['Chop Enchanted Wood',()=>[s.stats.ewood||0,6]]],xp:4000,rw:{coins:600,moonberry:4}},
 {t:'Crystal Song',d:'The Crystal Caves to the north-west sing with magic. Bring back crystals and moonstones.',o:[['Explore the Crystal Caves',()=>wr('magic',5)],['Mine Magic Crystals',()=>[s.stats.mcrystal||0,5]],['Mine Moonstones',()=>[s.stats.moonstone||0,3]]],xp:5000,rw:{coins:800,elixir:2}},
 {t:'Bonds of Light',d:'Lumen says the creatures of the island befriend the kind. Visit the Fairy Gardens and tame a companion.',o:[['Visit the Fairy Gardens',()=>wr('magic',3)],['Tame a magical creature',()=>zooHas(k=>ZSP[k].w==='magic')],['Gather Starbloom fairy dust',()=>[s.stats.fairydust||0,6]]],xp:5000,rw:{coins:900}},
 {t:'The Rune Seal',d:'Hidden ruins lie deep in the forest to the south-east. Wake the Star Seal with four Ancient Runes.',o:[['Find the Hidden Ruins',()=>wr('magic',7)],['Chisel Ancient Runes',()=>[s.stats.arune||0,4]],['Activate the Star Seal',()=>!!s.flags.starseal]],xp:6000,rw:{coins:1200}},
 {t:'The Elder Crystal Dragon',d:'The Star Seal has woken the Elder Crystal Dragon on the great floating isle to the east.',o:[['Reach the Floating Isles',()=>wr('magic',8)],['Defeat the Elder Crystal Dragon',()=>!!s.flags.edragon]],xp:12000,rw:{coins:3000}}];
SIDES.push(
 {id:'golems',w:'magic',t:'Golem Breaker',d:'Magical Golems guard the Crystal Caves. Defeat 3.',o:[['Defeat Magical Golems',()=>[s.stats.mgolem||0,3]]],xp:2500,after:1,rw:{coins:700}},
 {id:'guards',w:'magic',t:'Spell Breaker',d:'Spell Guardians patrol the wizard towers. Defeat 4.',o:[['Defeat Spell Guardians',()=>[s.stats.sguard||0,4]]],xp:2500,after:0,rw:{ramulet:1}},
 {id:'cdrag',w:'magic',t:'Crystal Hunter',d:'Crystal Dragons roost on the Floating Isles. Defeat 2.',o:[['Defeat Crystal Dragons',()=>[s.stats.cdragon||0,2]]],xp:3000,after:2,rw:{coins:1000}},
);
ACH.push(
 ['magic','Starwalker','Visit Magic Island',()=>(s.wregs.magic||[]).length>0],
 ['tamer','Beast Friend','Tame a creature',()=>zooCount()>0],
 ['edragon','Dragonslayer','Defeat the Elder Crystal Dragon',()=>!!s.flags.edragon],
);

/* ---------- magic objects: interaction ---------- */
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'){const o=t.o;
  if(o.t==='starseal')return s.flags.starseal?'Star Seal (awake)':'Set Ancient Runes in the Star Seal ('+invCount('arune')+'/4)';
  if(o.t==='mportal')return magicPortalOn()?'Enter the Magic Portal':mp.active&&magicEligible()?'Magic Portal (try again: your unlock is not saved yet)':'Magic Portal (sealed · reach Level 100)';
  if(o.t==='npc'&&o.who==='lumen')return 'Talk to Archmage Lumen';
  if(o.t==='portal'&&world.id==='magic')return 'Use the portal'}
 if(t&&t.kind==='ent'&&t.e.pet)return 'Pet your '+ENTD[t.e.t].n;
 if(t&&t.kind==='ent'&&ENTD[t.e.t].tame)return invCount(ENTD[t.e.t].friend)?'Befriend the '+ENTD[t.e.t].n.toLowerCase()+' ('+(t.e.tm||0)+'/3)':ENTD[t.e.t].n+' (loves '+ITEMS[ENTD[t.e.t].friend].n.toLowerCase()+')';
 return _pf(t)}}
{const _ia=interact;interact=function(t){const o=t.o;
 if(o.t==='starseal'){p.cd=.4;if(s.flags.starseal){toast('The Star Seal glows. The Elder Crystal Dragon waits on the great floating isle to the east.');return}
  const need=4-(o.n||0),have=invCount('arune'),use=Math.min(need,have);if(use<1){toast('The seal has '+(o.n||0)+' of 4 runes. Chisel Ancient Runes from the rune stones in these ruins.');SFX.error();return}
  invRemove('arune',use);o.n=(o.n||0)+use;SFX.puzzle();emit((t.x+.5)*16,(t.y+.3)*16,'crystal',12);
  if(o.n>=4){s.flags.starseal=1;later(()=>{SFX.unlock();shake=.7;emit((t.x+.5)*16,(t.y+.3)*16,'crystal',40);banner('The Star Seal awakens','A dragon stirs','The Elder Crystal Dragon has woken on the great floating isle to the east.');addXP(800)},.4)}else toast('Rune '+o.n+' of 4 set in the Star Seal.');uiDirty();return}
 if(o.t==='mportal'){p.cd=.4;magicPortalUse();return}
 if(o.t==='portal'&&world.id==='magic'){p.cd=.4;SFX.portal();openPanel('worlds');return}
 return _ia(t)}}
{const _nt=npcTalk2;npcTalk2=function(o){if(o.who!=='lumen')return _nt(o);const first=!s.flags.lumen;s.flags.lumen=1;if(first)addXP(300);
 const L=['"Welcome, star-walker. Few reach Level 100. Fewer still find their way here."','"Chop the glowing trees for Enchanted Wood and mine the Crystal Caves. My apprentice at the Arcane Emporium trades in magic goods."','"Be kind to the creatures here. Feed a fox, a deer or a fairy wolf three times and it will follow you."','"The Hidden Ruins are south-east, behind the thickest trees. Four Ancient Runes wake the Star Seal."','"The Elder Crystal Dragon is awake. Bring your best armor and a few Starlight Elixirs."','"The stars sing your name now. Thank you, friend."'];
 const qi=s.wq.magic||0;dlg({title:'Archmage Lumen',body:'<p>'+L[s.flags.edragon?5:s.flags.starseal?4:Math.min(3,qi)]+'</p>',buttons:[{label:'Thank you',primary:1},{label:'Read his advice',fn:()=>readNote(22)},{label:'Trade',fn:()=>openShop('magic')}]})}}
{const _bc=biomeChest;biomeChest=function(o,t){if(o.w!=='magic')return _bc(o,t);if(o.open)return;o.open=1;s.stats.chest++;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'crystal',20);const G2=(id,n,k2)=>later(()=>gain(id,n,t.x,t.y-.6*k2),.3*k2);
 if(o.loot==='falls'){G2('coins',900,0);G2('elixir',3,1);G2('flantern',1,2)}else if(o.loot==='cave'){G2('coins',600,0);G2('mcrystal',3,1);G2('apick',1,2)}else if(o.loot==='nest'){G2('coins',1500,0);G2('moonstone',4,1);G2('cblade',1,2)}
 else{const P=['mcrystal','moonstone','ewood','moonberry','fairydust','arune'],v=o.v||0;G2('coins',300+v*40,0);G2(P[v%P.length],2+v%2,1);G2(P[(v+2)%P.length],2,2)}}}
{const _sd=storyDoneW;storyDoneW=function(id){if(id!=='magic')return _sd(id);dlg({title:'The stars are calm',body:'<div class="paper"><p>The Elder Crystal Dragon is defeated and Magic Island is at peace.\n\nKeep exploring: tame companions, forge arcane gear and hunt crystal dragons on the floating isles.</p></div>',buttons:[{label:'Keep playing',primary:1}]})}}
{const _ss=sideAvail;sideAvail=function(sq){if(sq.w==='magic')return WORLDS.magic.unlocked()&&regListW('magic').length>0&&(s.wq.magic||0)>=sq.after&&(!sq.need||sq.need());return _ss(sq)}}

/* ---------- the Magic Portal next to Verdara's Ancient Portal ---------- */
function ensureMagicPortal(w){if(w.id!=='island'||!w.poi.portal)return;for(let i=0;i<W*H;i++)if(w.objs[i]&&w.objs[i].t==='mportal'){w.poi.mportal=[i%W,(i/W)|0];return}
 const [px,py]=w.poi.portal,free=(x,y)=>inb(x,y)&&!SOLIDG[w.g[I(x,y)]]&&(!w.objs[I(x,y)]||['_re','flower','tallgrass','pebble','fern','stump','driftwood'].includes(w.objs[I(x,y)].t));
 for(const [dx,dy] of [[3,0],[-3,0],[3,1],[-3,1],[4,0],[-4,0],[2,-2],[-2,-2],[0,-3],[4,2],[-4,2]]){const x=px+dx,y=py+dy;if(free(x,y)&&free(x,y+1)){w.objs[I(x,y)]={t:'mportal'};w.objs[I(x,y+1)]=null;w.poi.mportal=[x,y];return}}}
{const _ew=ensureWorld;ensureWorld=function(w){_ew(w);ensureMagicPortal(w)}}
{const _ap=atPortal;atPortal=function(){if(_ap())return true;const pt=world&&world.poi&&world.poi.mportal;return !!pt&&Math.hypot(pt[0]+.5-p.x,pt[1]+1-p.y)<2.6}}
function magicPortalUse(){if(world.id==='magic'){openPanel('worlds');return}
 if(mp.active){mpTravel('magic');return} // multiplayer: same rule and server record as travel from the Worlds panel
 if(!magicPortalOn()){toast('The Magic Portal is sealed. Reach Level '+MAGIC_LVL+' yourself to open it (you are Level '+s.lvl+').','bad');SFX.error();openPanel('worlds');return}
 if(mp.active)mpTravel('magic');else travel('magic')}
{const _tr=travel;travel=function(id){const first=id==='magic'&&!s.flags.arr_magic&&WORLDS.magic.unlocked()&&atPortal()&&id!==world.id;_tr(id);if(first){s.flags.arr_magic=1;later(()=>dlg({title:'Magic Island',body:'<div class="paper"><p>You step out under a sky full of stars. Trees glow from the inside, crystals hum in the distance and wizard towers rise to the north.\n\nArchmage Lumen in the towers knows this place. Be kind to the creatures here: some of them will become your companions.</p></div>',buttons:[{label:'Explore',primary:1}]}),1.2)}}}

/* companions: see p4e.js (taming and the Animal Collection) */
// level 100 reached: tell the player (multiplayer records it in the database, see p9.js)
let magicToldLvl=false;
setInterval(()=>{if(!s||mode!=='play')return;if(s.lvl>=MAGIC_LVL&&!magicToldLvl){magicToldLvl=true;if(!mp.active&&!s.flags.magicTold){s.flags.magicTold=1;s.flags.magic=1;banner('Magic Island unlocked','MAGIC ISLAND — UNLOCKED','You reached Level '+MAGIC_LVL+'. The Magic Portal beside the Ancient Portal is open to you.');SFX.discover();saveGame()}}if(s.lvl<MAGIC_LVL)magicToldLvl=false},1000);
