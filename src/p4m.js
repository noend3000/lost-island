/* ===== Item icons: farming, crops, seeds, farm food, baby animals, garden tools =====
   Every icon is drawn as 16x16 pixel art into a canvas (same system as all other items: ICON[id] → icon(id)
   → iconURL(id)), so there are no image files to load or break on GitHub Pages. Any menu that shows an item
   uses iconURL(id), so the picture is identical in the bag, chests, crafting, shops, farm and enchanting. */
const PX=(c,x,y,col)=>R(c,x,y,1,1,col);
function LN(c,x0,y0,x1,y1,col){const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){PX(c,x0,y0,col);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
const handle=(c,x0,y0,x1,y1,dark='#5e3e22',lite='#8a5a2b')=>{LN(c,x0,y0,x1,y1,lite);LN(c,x0+1,y0,x1+1,y1,dark)};
function bowl(c,soup,top){EL(c,8,11,6,3,'#8a5a34');R(c,3,10,10,1,'#a8743c');EL(c,8,9,5,2,soup);if(top)top(c);R(c,5,14,6,1,'#5e3a1a')}
function sparkle(c,x,y,col='#fff'){PX(c,x,y,col);PX(c,x-1,y,col+'a0');PX(c,x+1,y,col+'a0');PX(c,x,y-1,col+'a0');PX(c,x,y+1,col+'a0')}
function leafy(c,x,y,a,b){R(c,x,y,2,1,a);R(c,x+1,y-1,2,1,b);R(c,x-1,y+1,2,1,b)}
// ---- harvested crops
const CROP_ICON={
 wheat:(c,a='#d9b64a',b='#f0d678',k='#a88428')=>{for(const x of [4,6,8,10,12]){LN(c,x,15,8+((x-8)>>1),8,'#b8962e');}for(const [x,y] of [[5,2],[7,1],[9,1],[11,2],[8,4]]){R(c,x,y,2,5,a);R(c,x,y,1,4,b);PX(c,x+1,y+1,k);PX(c,x+1,y+3,k)}R(c,6,10,5,2,'#8a5a2b');R(c,6,10,5,1,'#b07a40')},
 ewheat:c=>{CROP_ICON.wheat(c,'#b48cf0','#e2d2ff','#7a58c0');sparkle(c,13,4,'#ffffff');sparkle(c,3,6,'#e2d2ff')},
 corn:c=>{EL(c,8,8,3,6,'#e0b830');for(let y=3;y<14;y+=2)for(let x=6;x<11;x+=2)PX(c,x,y,'#ffe27a');R(c,6,3,1,10,'#f6d95a');LN(c,4,14,6,5,'#5f9e3a');LN(c,12,14,10,5,'#5f9e3a');LN(c,5,15,7,7,'#7fc04a');LN(c,11,15,9,7,'#7fc04a');R(c,7,0,2,2,'#c8a05a')},
 carrot:c=>{for(let t=0;t<10;t++){const w=Math.max(1,4-Math.floor(t/3));R(c,4+t-(w>>1),5+t-(w>>1),w,w,t%3===1?'#d06a1e':'#f08a2e')}R(c,5,5,2,1,'#ffb060');LN(c,3,4,1,1,'#4fa040');LN(c,4,3,4,0,'#59b04a');LN(c,5,4,7,1,'#4fa040');PX(c,8,9,'#b0501a');PX(c,10,11,'#b0501a')},
 potato:c=>{EL(c,8,9,6,5,'#a87d48');EL(c,7,8,5,4,'#c9a36a');R(c,5,6,3,1,'#e0c08a');for(const [x,y] of [[5,9],[9,7],[11,11],[7,12]])PX(c,x,y,'#6e4e28')},
 tomato:c=>{D(c,8,9,6,'#c02e24');D(c,8,9,5,'#e8483a');R(c,5,6,2,2,'#ff9a8a');R(c,7,3,2,2,'#3f8e3a');R(c,5,4,6,1,'#4f9e45');PX(c,4,5,'#4f9e45');PX(c,11,5,'#4f9e45');PX(c,8,1,'#2f6e2a');PX(c,8,2,'#2f6e2a')},
 onion:c=>{D(c,8,10,5,'#d8c090');EL(c,8,9,4,4,'#f0e0bc');R(c,8,5,1,9,'#c8a870');R(c,6,7,1,6,'#e0c898');R(c,10,7,1,6,'#e0c898');R(c,7,3,2,3,'#f0e0bc');LN(c,8,2,6,0,'#7fbf5a');LN(c,8,2,10,0,'#5f9f4a');R(c,7,15,3,1,'#a8906a')},
 cabbage:c=>{D(c,8,9,6,'#5f9e3a');D(c,8,9,5,'#8fcf5e');D(c,8,9,3,'#b6e288');LN(c,8,5,8,13,'#6fae4a');LN(c,5,7,8,10,'#6fae4a');LN(c,11,7,8,10,'#6fae4a');R(c,2,8,2,3,'#4f8e32');R(c,12,8,2,3,'#4f8e32')},
 lettuce:c=>{for(let x=2;x<14;x++){const h=(x%2)?1:0;R(c,x,5+h,1,9-h,'#a4d860')}R(c,3,4,1,2,'#c8ec80');R(c,6,3,1,2,'#c8ec80');R(c,9,3,1,2,'#c8ec80');R(c,12,4,1,2,'#c8ec80');EL(c,8,10,5,4,'#8fca5a');LN(c,8,6,8,14,'#e8f8c0');LN(c,5,8,8,12,'#d8f0a0');LN(c,11,8,8,12,'#d8f0a0');R(c,4,14,8,1,'#6fa040')},
 melon:c=>{for(let y=0;y<8;y++){const w=Math.round(Math.sqrt(64-y*y));R(c,8-w,6+y,w*2,1,'#2f7e35')}for(let y=0;y<7;y++){const w=Math.round(Math.sqrt(49-y*y));R(c,8-w,6+y,w*2,1,'#e8f0c0')}for(let y=0;y<6;y++){const w=Math.round(Math.sqrt(36-y*y));R(c,8-w,6+y,w*2,1,'#e84a5a')}R(c,2,6,12,1,'#ff7a86');for(const [x,y] of [[5,8],[8,9],[11,8],[7,11],[10,11]])PX(c,x,y,'#2a1a1a')},
 pumpkin:c=>{EL(c,8,10,7,5,'#c8601a');EL(c,8,10,6,4,'#f08a2e');for(const x of [5,8,11])R(c,x,6,1,9,'#d06a1e');R(c,4,8,2,1,'#ffb060');R(c,7,3,2,3,'#5a7a2a');LN(c,9,4,12,2,'#5a9e45')},
 strawberry:c=>{for(let y=0;y<10;y++){const w=Math.max(1,Math.round(5-y*.5));R(c,8-w,5+y,w*2,1,y<2?'#ff6a7a':'#f0425a')}R(c,5,6,2,1,'#ffb0b8');for(const [x,y] of [[6,8],[9,7],[8,10],[10,10],[6,11],[8,13]])PX(c,x,y,'#ffe07a');R(c,4,4,8,2,'#3f8e3a');PX(c,3,5,'#3f8e3a');PX(c,12,5,'#3f8e3a');R(c,7,1,2,3,'#2f6e2a')},
 blueberry:c=>{for(const [x,y,r] of [[5,10,3],[11,10,3],[8,6,3]]){D(c,x,y,r,'#3a52c0');D(c,x,y,r-1,'#4a6ae8');PX(c,x-1,y-1,'#a8b8ff');R(c,x,y-r,1,1,'#22307a')}LN(c,8,3,11,1,'#3f8e4a');R(c,11,0,3,2,'#5fae5a')},
 grape:(c,a='#8a4ac8',b='#b07ae8',l='#5a9e45')=>{for(const [x,y] of [[5,5],[8,5],[11,5],[6,8],[10,8],[8,8],[7,11],[9,11],[8,14]]){D(c,x,y,2,a);PX(c,x-1,y-1,b)}R(c,8,1,1,3,'#6b4a2a');R(c,9,1,4,2,l);PX(c,13,2,l)},
 skygrape:c=>CROP_ICON.grape(c,'#5aa0e8','#c8e8ff','#6fb0d0'),
 pineapple:c=>{EL(c,8,10,5,5,'#c8901a');EL(c,8,10,4,4,'#f0c23a');for(let y=6;y<15;y+=2)for(let x=4;x<13;x+=2)PX(c,x+(y%4?1:0),y,'#a87010');for(const [x0,x1] of [[8,8],[6,4],[10,12],[7,5],[9,11]])LN(c,8,5,x1,x0===x1?0:1,'#3f8e4a');R(c,7,3,2,3,'#4fae4a')},
 sugarcane:c=>{for(const x of [4,8,12]){R(c,x-1,1,2,15,'#a8d070');R(c,x-1,1,1,15,'#c8e890');for(const y of [4,8,12])R(c,x-1,y,2,1,'#6f9a40')}LN(c,4,3,2,0,'#7fb14a');LN(c,12,5,14,2,'#7fb14a')},
 cotton:c=>{R(c,7,11,2,5,'#7a5a3a');LN(c,4,12,7,11,'#6f9e55');LN(c,12,12,9,11,'#6f9e55');for(const [x,y,r] of [[5,7,3],[11,7,3],[8,5,3],[8,9,3]])D(c,x,y,r,'#e8e8e0');for(const [x,y,r] of [[5,6,2],[11,6,2],[8,4,2],[8,8,2]])D(c,x,y,r,'#ffffff')},
 coffee:c=>{for(const [x,y] of [[5,6],[10,10]]){EL(c,x,y,4,3,'#5a2a16');EL(c,x,y-1,3,2,'#7a3a22');LN(c,x-2,y,x+2,y-1,'#2a120a');PX(c,x-2,y-2,'#a8644a')}},
 cocoa:c=>{EL(c,8,8,4,7,'#8a5a2a');EL(c,8,8,3,6,'#b07a3a');for(const x of [6,8,10])R(c,x,3,1,11,'#8a5a2a');R(c,6,3,1,4,'#d8a060');R(c,7,0,2,2,'#4f9e45')},
 mherb:(c,a='#9a6af0',b='#c8a8ff',g='#5fd0a0')=>{LN(c,8,15,8,4,'#4f8e6a');for(const [x,y,s] of [[5,11,-1],[11,10,1],[5,7,-1],[11,6,1],[8,3,0]]){EL(c,x,y,2,1,a);PX(c,x-s,y-1,b)}sparkle(c,13,2,g);PX(c,3,4,g)},
 frostherb:c=>{CROP_ICON.mherb(c,'#6fc8f0','#d8f4ff','#ffffff');PX(c,4,13,'#ffffff');PX(c,12,13,'#e8faff')},
 eherb:c=>{CROP_ICON.mherb(c,'#3fd0a0','#a8ffe0','#fff6a0');sparkle(c,3,9,'#fff6a0')},
 moonherb:c=>{CROP_ICON.mherb(c,'#b8c4f0','#ffffff','#e8ecff');D(c,12,13,2,'#f4f0c0');c.clearRect(13,11,2,3);PX(c,12,12,'#ffffff')},
 banana:c=>{for(let k=0;k<3;k++){for(let t=0;t<10;t++){const x=3+t+k,y=4+Math.round(Math.sin(t/9*Math.PI)*-3)+k*3+t*0.3;R(c,x,Math.round(y)+4,2,2,k===1?'#f4e04a':'#e8c830')}}R(c,12,4,2,3,'#6b4a2a');PX(c,3,8,'#4a3a1a')},
 snowberry:c=>{for(const [x,y] of [[5,9],[9,8],[7,12],[11,12],[8,5]]){D(c,x,y,2,'#c8e0f0');PX(c,x,y,'#ffffff');PX(c,x-1,y-1,'#ffffff')}LN(c,3,3,8,5,'#5a8e8a');R(c,2,1,3,3,'#6fb0a0')},
 fairyberry:c=>{for(const [x,y] of [[5,9],[10,9],[8,6],[7,12]]){D(c,x,y,2,'#d060b8');PX(c,x,y,'#f8a8e8');PX(c,x-1,y-1,'#ffd8f4')}LN(c,8,4,11,1,'#5fb07a');sparkle(c,13,6,'#fff0ff');sparkle(c,3,4,'#ffd8f4')},
 cloudberry:c=>{for(const [x,y] of [[5,9],[10,9],[8,6],[8,12]]){D(c,x,y,3,'#f0c870');D(c,x,y,2,'#fff0b8');PX(c,x-1,y-1,'#ffffff')}R(c,7,1,3,2,'#8ab0c0')},
 turnip:c=>{D(c,8,10,5,'#c8a0d8');EL(c,8,11,4,3,'#f4ecf8');R(c,4,8,8,2,'#a070c0');LN(c,8,15,8,14,'#c8a0d8');LN(c,8,5,5,1,'#6fb0a0');LN(c,8,5,11,1,'#6fb0a0');LN(c,8,5,8,0,'#4f9080');PX(c,6,10,'#ffffff')},
 firepepper:c=>{for(let t=0;t<10;t++){const x=4+t,y=6+Math.round(Math.sin(t/9*Math.PI)*3);R(c,x,y,2,Math.max(1,3-(t>>2)),t>7?'#ffb030':'#e8281a')}R(c,5,6,3,1,'#ff8a6a');R(c,3,5,2,2,'#6f7a3a');LN(c,3,5,2,2,'#4f5a2a');PX(c,14,10,'#ffe060');PX(c,15,9,'#ffb030')},
 ashroot:c=>{LN(c,8,2,8,14,'#4a3e38');LN(c,9,2,9,12,'#6a5a52');LN(c,8,7,4,12,'#6a5a52');LN(c,9,8,13,13,'#6a5a52');LN(c,8,10,6,15,'#4a3e38');R(c,7,1,4,2,'#8a6a4a');PX(c,5,11,'#ff7a3a');PX(c,11,11,'#ff7a3a')},
 mflower:(c,a='#ff9ae0',b='#ffd8f4',k='#ffe060')=>{LN(c,8,15,8,8,'#4f9e5a');R(c,9,11,3,1,'#5fb07a');R(c,4,12,3,1,'#5fb07a');for(const [x,y] of [[8,3],[5,6],[11,6],[6,9],[10,9]])D(c,x,y,2,a);D(c,8,6,2,k);PX(c,7,5,'#fff');PX(c,5,5,b);PX(c,11,5,b)},
 skylily:c=>{LN(c,8,15,8,8,'#6fa0c0');for(let y=0;y<6;y++){R(c,5+(y>>1),2+y,6-y,1,'#c8e0ff')}R(c,4,2,2,3,'#e8f4ff');R(c,10,2,2,3,'#e8f4ff');R(c,7,1,2,2,'#ffffff');PX(c,8,6,'#ffe07a');R(c,9,11,3,1,'#7fb0d0')},
 mmush:c=>{R(c,6,9,4,6,'#e8d0ff');R(c,6,9,1,6,'#fff');EL(c,8,7,6,4,'#8a3ac0');EL(c,8,6,6,3,'#c86af0');for(const [x,y] of [[5,5],[9,4],[11,7],[7,7]])R(c,x,y,2,1,'#f4e0ff');sparkle(c,13,2,'#f4e0ff')},
 arcfruit:c=>{D(c,8,9,6,'#3a2aa0');D(c,8,9,5,'#6a4af0');LN(c,5,9,11,9,'#8ae8ff');LN(c,8,6,8,12,'#8ae8ff');R(c,5,6,2,2,'#b8a8ff');R(c,7,2,2,2,'#5a3a2a');R(c,9,1,4,2,'#4f7ac8');sparkle(c,13,13,'#8ae8ff')}};
for(const id in CROP_ICON)if(CROPS[id]&&ITEMS[CROPS[id].prod]&&!ICON[CROPS[id].prod])ICON[CROPS[id].prod]=CROP_ICON[id];
// ---- seed packets: every crop gets its own packet (paper colour by region, the crop drawn on it, its seeds below)
const PACK_COL={Basic:'#e8dcc0',Fruit:'#f4d8c8',Special:'#dcd4f0',Verdara:'#d8ecc8',Cryolune:'#d4ecf8',Ignivar:'#f4ccb8',Faevelia:'#f4d4ec',Aetherion:'#e4ecf8','Magic Island':'#dcccf4'};
function seedPacket(c,id){const C=CROPS[id],pap=PACK_COL[C.cat]||'#e8dcc0';
 R(c,2,1,12,14,'#00000030');R(c,2,1,12,13,pap);R(c,2,1,12,2,C.c[0]);R(c,2,3,12,1,'#00000030');R(c,13,1,1,13,'#00000020');for(let x=2;x<14;x+=2)PX(c,x,1,'#ffffff80');
 const src=spr('cropico_'+id,16,16,x=>CROP_ICON[id](x));c.imageSmoothingEnabled=false;c.drawImage(src,3,4,10,10);
 R(c,2,14,12,1,'#8a7a5a');for(const x of [4,7,10])R(c,x,12,2,1,C.c[1]==='#f4f4ee'?'#c8b890':C.c[0])}
for(const id in CROPS){const sd=CROPS[id].seed;if(sd&&ITEMS[sd]&&!ICON[sd]&&CROP_ICON[id])ICON[sd]=c=>seedPacket(c,id)}
// ---- garden tools (Garden Shears and Garden Trowel are new tools, see below)
Object.assign(ICON,{
 hoe:c=>{handle(c,2,15,10,7);R(c,8,3,7,2,'#8c8c96');R(c,8,3,7,1,'#c9c9d1');R(c,12,5,3,5,'#8c8c96');R(c,14,5,1,5,'#6e6e78');R(c,12,9,3,1,'#c9c9d1');R(c,9,5,2,2,'#5e3e22')},
 ihoe:c=>{handle(c,2,15,10,7,'#4a2e18','#6b4626');R(c,8,3,7,2,'#c4ccd6');R(c,8,3,7,1,'#ffffff');R(c,12,5,3,5,'#c4ccd6');R(c,14,5,1,5,'#8a94a0');R(c,12,9,3,1,'#ffffff');R(c,9,5,2,2,'#e0b13a')},
 wcan:(c,a='#4f9e45',b='#7fc46a',d='#2f6e2a')=>{R(c,3,6,8,8,a);R(c,3,6,8,1,b);R(c,3,6,1,8,b);R(c,3,13,8,1,d);LN(c,11,10,14,5,a);LN(c,11,11,14,6,d);R(c,13,4,3,2,b);R(c,4,3,6,1,d);R(c,4,3,1,4,d);R(c,9,3,1,4,d);PX(c,15,8,'#8ad0ff');PX(c,14,10,'#8ad0ff');PX(c,15,12,'#5ab0f0')},
 iwcan:c=>ICON.wcan(c,'#8a98a8','#d0dae4','#5a6470'),
 sickle:c=>{R(c,3,11,2,5,'#8a5a2b');R(c,4,11,1,5,'#5e3e22');R(c,2,10,4,1,'#c9b36a');for(let a=0;a<=14;a++){const t=Math.PI*(.15+a/14*.95),x=9+Math.round(Math.cos(t)*6),y=8-Math.round(Math.sin(t)*6);R(c,x,y,2,1,'#c9c9d1');PX(c,x,y+1,'#8c8c96')}R(c,4,9,2,2,'#c9c9d1')},
 shears:c=>{LN(c,4,12,12,2,'#c9c9d1');LN(c,5,12,13,3,'#8c8c96');LN(c,12,12,4,2,'#e0e4ea');LN(c,11,12,3,3,'#9ca4ae');D(c,4,13,2,'#d8403a');D(c,12,13,2,'#d8403a');R(c,4,13,1,1,'#7a1a18');R(c,12,13,1,1,'#7a1a18');R(c,7,7,2,2,'#f0d060')},
 trowel:c=>{handle(c,2,15,7,10);R(c,6,8,3,2,'#6e6e78');for(let y=0;y<7;y++)R(c,8+Math.floor(y/2),7-y,5-y>0?5-Math.floor(y*.7):1,1,'#c9c9d1');LN(c,8,7,13,2,'#8c8c96');PX(c,12,2,'#ffffff')},
 // baby animals: small bodies, big heads, so they never look like the grown-up animals
 calf:c=>{R(c,3,12,1,3,'#3a2a22');R(c,9,12,1,3,'#3a2a22');R(c,5,12,1,3,'#3a2a22');R(c,11,12,1,2,'#3a2a22');EL(c,7,10,5,3,'#f4f0e8');R(c,4,8,3,3,'#5a4030');R(c,8,10,2,2,'#5a4030');R(c,10,4,5,6,'#f4f0e8');R(c,10,4,2,3,'#5a4030');R(c,13,8,3,2,'#f0b0a8');PX(c,12,6,'#1a1a1a');R(c,9,3,2,2,'#f4f0e8');R(c,14,3,2,1,'#d8d0c0');PX(c,2,9,'#5a4030')},
 piglet:c=>{EL(c,7,10,5,3,'#f0a0a8');EL(c,7,9,4,2,'#ffc0c8');R(c,4,12,1,3,'#d87880');R(c,9,12,1,3,'#d87880');D(c,12,8,3,'#f0a0a8');R(c,14,8,2,2,'#e07888');PX(c,14,8,'#a04858');PX(c,12,7,'#2a1a1a');R(c,10,4,2,2,'#e07888');PX(c,1,8,'#e07888');PX(c,2,7,'#e07888');PX(c,1,6,'#e07888')},
 chick:c=>{D(c,8,10,4,'#f4d040');D(c,8,9,3,'#ffe878');D(c,10,6,3,'#f4d040');D(c,10,5,2,'#ffe878');PX(c,11,5,'#1a1a1a');R(c,13,6,2,1,'#f08a2e');R(c,6,9,3,2,'#e8b830');R(c,7,14,1,2,'#f08a2e');R(c,9,14,1,2,'#f08a2e');PX(c,10,2,'#ffe878')},
 sap_cpalm:c=>{const f=ICON.sap_palm;if(f)f(c);D(c,5,8,2,'#5e3a1a');D(c,5,8,1,'#8b5a2b');D(c,11,8,2,'#5e3a1a');D(c,11,8,1,'#8b5a2b');PX(c,4,7,'#a8743c');PX(c,10,7,'#a8743c')},
 // farm food and goods
 flour:c=>{R(c,4,5,8,10,'#e8e0d0');R(c,4,5,8,1,'#ffffff');R(c,3,6,1,8,'#d8d0c0');R(c,12,6,1,8,'#c8c0b0');R(c,5,3,6,2,'#d8d0c0');R(c,6,2,4,1,'#b8a880');LN(c,8,13,8,8,'#c8a040');PX(c,7,9,'#d9b64a');PX(c,9,9,'#d9b64a');PX(c,7,11,'#d9b64a');PX(c,9,11,'#d9b64a')},
 sugar:c=>{for(const [x,y] of [[3,9],[8,9],[5,4]]){R(c,x,y,5,5,'#e8ecf0');R(c,x,y,5,1,'#ffffff');R(c,x,y,1,5,'#ffffff');R(c,x+4,y+1,1,4,'#b8c0c8');R(c,x+1,y+4,4,1,'#c8d0d8')}},
 cloth:c=>{R(c,2,6,12,7,'#e0d4b8');R(c,2,6,12,2,'#f4ecd8');R(c,2,12,12,1,'#b8a888');for(let x=3;x<14;x+=3)R(c,x,8,1,4,'#c8bc9c');D(c,13,9,3,'#d8c8a8');D(c,13,9,1,'#a89878')},
 fbread:c=>{EL(c,8,10,7,4,'#a8642a');EL(c,8,9,6,3,'#d8944a');for(const x of [4,7,10])LN(c,x,8,x+2,11,'#f0c080');R(c,4,7,4,1,'#f0c080');PX(c,8,4,'#d9b64a');LN(c,8,5,8,6,'#b8962e')},
 csoup:c=>bowl(c,'#d87a3a',c=>{R(c,5,8,2,1,'#f0a040');R(c,9,9,2,1,'#6fd06a');R(c,7,10,2,1,'#ffd070');R(c,6,3,1,3,'#ffffff90');R(c,10,2,1,3,'#ffffff90')}),
 salad:c=>bowl(c,'#8fca5a',c=>{D(c,6,7,2,'#a4d860');D(c,10,7,2,'#7fb84a');R(c,8,6,2,2,'#e8483a');R(c,5,8,2,1,'#f08a2e');PX(c,11,8,'#e8483a')}),
 rcorn:c=>{LN(c,2,15,6,8,'#d8c080');LN(c,3,15,7,9,'#b8a060');LN(c,14,15,10,8,'#d8c080');LN(c,13,15,9,9,'#b8a060');EL(c,8,7,4,6,'#b87a20');for(let y=2;y<13;y+=2)for(let x=5;x<12;x+=2)PX(c,x,y,'#f4c850');for(const [x,y] of [[5,4],[7,4],[9,8],[11,8],[5,10],[7,10],[9,2],[11,6]])PX(c,x,y,'#6a3010');R(c,5,2,1,8,'#ffe080');R(c,11,12,2,1,'#ffffff90');R(c,12,0,1,3,'#ffffff90');R(c,3,1,1,3,'#ffffff70')},
 bpotato:c=>{EL(c,8,10,7,4,'#8a6a3a');EL(c,8,9,6,3,'#c9a36a');EL(c,8,8,3,2,'#f8f0d8');R(c,7,7,3,2,'#ffe070');PX(c,8,6,'#ffffff');R(c,2,13,12,1,'#c8c8d0')},
 ppie:c=>{EL(c,8,10,7,4,'#a8742a');EL(c,8,9,6,3,'#f08a2e');for(const x of [4,8,12])LN(c,x,6,x,12,'#e8b870');for(const y of [8,10])R(c,2,y,12,1,'#e8b870');R(c,2,13,12,1,'#d8a860')},
 fsalad:c=>bowl(c,'#f4e0c0',c=>{R(c,5,7,2,2,'#f0425a');R(c,8,7,2,2,'#4a6ae8');R(c,10,8,2,1,'#f4e04a');R(c,6,9,2,1,'#8a4ac8');PX(c,9,9,'#7fc04a')}),
 jam:c=>{R(c,4,6,8,9,'#c0283a');R(c,4,6,2,8,'#e8506a');R(c,4,14,8,1,'#8a1a2a');R(c,3,5,10,2,'#e8e8f0');R(c,3,4,10,1,'#d8d8e0');for(let x=3;x<13;x+=2)PX(c,x,6,'#d04040');R(c,6,9,4,3,'#f4ecd8');PX(c,7,10,'#c0283a');PX(c,8,10,'#c0283a')},
 choco:c=>{R(c,2,4,12,9,'#5a3018');for(let y=4;y<13;y+=3)for(let x=2;x<14;x+=4){R(c,x,y,4,3,'#7a4422');R(c,x,y,4,1,'#9a5a30');R(c,x+3,y,1,3,'#4a2410')}R(c,9,9,5,5,'#d8403a');R(c,9,9,5,1,'#f0705a');LN(c,9,13,13,9,'#ffd24a')},
 coffeecup:c=>{R(c,3,6,8,8,'#f4f0e8');R(c,3,6,8,2,'#6a3a22');R(c,3,13,8,1,'#c8c0b0');R(c,11,8,3,1,'#f4f0e8');R(c,13,8,1,4,'#f4f0e8');R(c,11,11,3,1,'#f4f0e8');R(c,5,2,1,3,'#ffffff90');R(c,8,1,1,3,'#ffffff90');R(c,2,14,10,1,'#a8a0a0')},
 tonic:c=>{R(c,6,1,4,2,'#8a5a2b');R(c,7,3,2,2,'#d8f0e0');EL(c,8,10,5,5,'#c8e8d8');EL(c,8,11,4,3,'#4fc07a');R(c,6,8,1,3,'#a8ffc8');LN(c,8,12,10,9,'#2f8e4a');PX(c,11,9,'#2f8e4a')},
 frosttea:c=>{R(c,3,6,9,8,'#d8ecf8');R(c,3,6,9,2,'#8fd0f0');R(c,12,8,2,4,'#d8ecf8');R(c,4,6,2,2,'#ffffff');R(c,8,5,2,2,'#e8f8ff');R(c,3,13,9,1,'#a0c0d0');PX(c,6,3,'#ffffff');PX(c,9,2,'#e8f8ff')},
 pepperstew:c=>bowl(c,'#c83a1a',c=>{R(c,5,8,3,1,'#ff6a3a');R(c,9,9,2,1,'#6f7a3a');PX(c,10,8,'#ffd24a');R(c,6,3,1,3,'#ff8a5a90');R(c,9,2,1,3,'#ffffff90')}),
 fairytart:c=>{EL(c,8,11,6,3,'#c8904a');R(c,2,10,12,1,'#e8b870');EL(c,8,9,5,2,'#f8d8f0');for(const [x,y] of [[5,8],[8,8],[11,8],[7,9],[10,9]])PX(c,x,y,'#d060b8');sparkle(c,12,4,'#fff0ff');sparkle(c,4,5,'#ffd8f4')},
 moonbread:c=>{for(let t=0;t<12;t++){const a=Math.PI*(.2+t/11*1.2),x=8+Math.round(Math.cos(a)*5),y=8+Math.round(Math.sin(a)*5);R(c,x-1,y-1,3,3,'#e8dcb0')}for(let t=0;t<12;t++){const a=Math.PI*(.2+t/11*1.2),x=8+Math.round(Math.cos(a)*5),y=8+Math.round(Math.sin(a)*5);PX(c,x,y-1,'#fff8e0')}PX(c,6,12,'#c8b480');PX(c,4,9,'#c8b480');sparkle(c,12,3,'#f4f0c0')},
 omelette:c=>{EL(c,8,11,7,3,'#e8e8f0');EL(c,8,10,6,2,'#c8c8d4');EL(c,8,9,5,3,'#f4c830');EL(c,8,8,4,2,'#ffe070');LN(c,4,10,12,10,'#d8a820');PX(c,7,7,'#6fd06a');PX(c,10,8,'#e8483a')},
 cheese:c=>{for(let y=0;y<8;y++)R(c,3,6+y,11-Math.round(y*.2),1,'#f0c840');for(let x=0;x<11;x++)R(c,3+x,5-Math.round(x*.35),1,1+Math.round(x*.35),'#ffe070');R(c,3,13,11,1,'#c89a20');for(const [x,y] of [[6,8],[10,10],[5,11],[11,7]])R(c,x,y,2,2,'#d8a820')},
 pancakes:c=>{for(const y of [12,10,8,6]){EL(c,8,y,6,1,'#c8843a');R(c,2,y-1,12,1,'#e8b060')}R(c,6,4,4,2,'#fff0b0');R(c,6,4,4,1,'#ffffff');LN(c,4,6,4,10,'#a8501a');LN(c,12,6,12,9,'#a8501a');R(c,5,5,6,1,'#c8641a')},
 cake:c=>{R(c,3,7,10,7,'#f4e0c8');R(c,3,10,10,1,'#e8507a');R(c,3,7,10,2,'#ffffff');for(let x=3;x<13;x+=3)R(c,x,9,2,1,'#ffffff');R(c,3,13,10,1,'#c8a888');D(c,8,5,2,'#e8304e');PX(c,7,4,'#ff9aac');R(c,8,2,1,2,'#4fb556');R(c,2,14,12,1,'#c8c8d0')}});
// ---- Garden Shears and Garden Trowel (new tools). They use the same item, recipe and enchanting systems as the other tools.
Object.assign(ITEMS,{shears:{n:'Garden Shears',k:'tool',tool:'shears',tier:1,d:'Carried: cutting tall grass, ferns, reeds, herbs and bushes gives 1 extra fiber and twice the chance of wild seeds.'},
 trowel:{n:'Garden Trowel',k:'tool',tool:'trowel',tier:1,d:'Carried: each seed you plant has a 20% chance not to be used up.'}});
Object.assign(VALUE,{shears:18,trowel:12});
RECIPES.push({id:'shears',cat:'Farming',req:{ingot:2,wood:1},lvl:4},{id:'trowel',cat:'Farming',req:{ingot:1,wood:1},lvl:3});
const SMALL_PLANTS=new Set(['tallgrass','reeds','fern','ffern','bush','fbush','moonbush','herbp','glowplant']);
{const _g=gather;gather=function(t){const o=t&&t.o,tp=o&&o.t;const r=_g(t);
 if(tp&&SMALL_PLANTS.has(tp)&&bestTier('shears')&&world.objs[t.i]!==o){later(()=>gain('fiber',1,t.x,t.y-.3),.2);
  if(Math.random()<.12){const L=WILD_SEEDS[world.id]||WILD_SEEDS.island;later(()=>gain(L[Math.floor(Math.random()*L.length)],1,t.x,t.y-.7),.45)}}return r}}

// grown-up farm animals (used in the Farm tab and the animal menu) and the two panel tabs that had no picture
Object.assign(ICON,{
 _cow:c=>{for(const x of [3,5,10,12])R(c,x,11,1,4,'#3a2a22');R(c,2,5,11,7,'#f4f0e8');R(c,2,5,11,1,'#ffffff');R(c,4,6,3,3,'#2a2a2a');R(c,9,8,3,3,'#2a2a2a');R(c,11,3,4,6,'#f4f0e8');R(c,13,7,3,2,'#f0b0a8');PX(c,13,5,'#1a1a1a');R(c,11,2,1,1,'#d8d0b0');R(c,14,2,1,1,'#d8d0b0');PX(c,1,6,'#3a2a22');PX(c,1,7,'#3a2a22');R(c,6,11,2,2,'#f0b0a8')},
 _pig:c=>{EL(c,7,9,6,4,'#e890a0');EL(c,7,8,5,3,'#ffb0c0');for(const x of [3,6,9,11])R(c,x,12,1,3,'#c86878');R(c,12,6,3,5,'#e890a0');R(c,14,7,2,3,'#d06878');PX(c,15,8,'#8a3848');PX(c,13,6,'#2a1a1a');R(c,11,4,2,2,'#d06878');PX(c,1,7,'#d06878');PX(c,0,6,'#d06878');PX(c,1,5,'#d06878')},
 _chicken:c=>{EL(c,7,10,5,4,'#f4f0e8');EL(c,6,9,4,3,'#ffffff');R(c,4,9,4,2,'#d8d0c0');R(c,10,3,3,6,'#ffffff');R(c,10,1,3,2,'#e8303a');PX(c,11,4,'#1a1a1a');R(c,13,5,2,1,'#f0a030');R(c,11,7,2,2,'#e8303a');R(c,6,14,1,2,'#f0a030');R(c,9,14,1,2,'#f0a030');R(c,1,6,2,3,'#e8e0d0')},
 _paw:c=>{EL(c,8,11,4,3,'#c89a6a');for(const [x,y] of [[3,6],[6,3],[10,3],[13,6]])D(c,x,y,2,'#c89a6a');R(c,6,9,4,1,'#e8c090')},
 _farm:c=>{CROP_ICON.wheat(c)}});
const ANIM_ICON={cow:['_cow','calf'],pig:['_pig','piglet'],chicken:['_chicken','chick']};
const aIcon=o=>{const a=ANIM_ICON[o&&o.sp];return a?iconURL(a[typeof aBaby==='function'&&aBaby(o)?1:0]):''};
const icoCss=document.createElement('style');icoCss.textContent='.ficon{width:18px;height:18px;image-rendering:pixelated;vertical-align:middle;margin-right:3px}.ficon.big{width:40px;height:40px;float:left;margin:0 8px 4px 0}';document.head.appendChild(icoCss);
// ---- safety net: an item that somehow has no picture gets a clear pouch icon in its own colour (the icon check in
//      the tests reports any item that ends up here, so none should)
const ICON_FALLBACK=new Set(),ICON_CHECKED=new Set();
{const _ic=icon;icon=function(id){const cv=_ic(id);if(ICON_CHECKED.has(id))return cv;ICON_CHECKED.add(id);try{const d=cv.getContext('2d').getImageData(0,0,16,16).data;let n=0;for(let k=3;k<d.length;k+=4)if(d[k])n++;
 if(!n&&ITEMS[id]){ICON_FALLBACK.add(id);const x=cv.getContext('2d');let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const col='hsl('+(h%360)+',55%,55%)';
  R(x,4,6,8,8,col);R(x,5,4,6,2,col);R(x,6,3,4,1,'#8a5a2b');R(x,4,6,1,8,'#ffffff60');R(x,11,7,1,7,'#00000040');R(x,6,9,4,3,'#ffffff90')}}catch(e){}return cv}}
