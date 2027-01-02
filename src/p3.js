
/* ================= WORLD GEN ================= */
const I=(x,y)=>y*W+x;
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
function bfs(src){const d=new Int16Array(W*H).fill(999),q=[];for(let i=0;i<W*H;i++)if(src(i)){d[i]=0;q.push(i)}for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(!inb(nx,ny))continue;const j=I(nx,ny);if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}}return d}
function gen(seed){
 const g=new Uint8Array(W*H),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null),floors=new Array(W*H).fill(null);
 const isW=i=>WATERG[g[i]]===1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x+.5-70)/62,dy=(y+.5-50)/46,d=Math.sqrt(dx*dx+dy*dy),h=1-d+(fbm(x*.07,y*.07,seed)-.5)*.55;g[I(x,y)]=(h>.08&&x>2&&y>2&&x<W-3&&y<H-3)?G.GRASS:G.DEEP}
 const oc=new Uint8Array(W*H),st=[0];oc[0]=1;
 while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(!inb(nx,ny))continue;const j=I(nx,ny);if(!oc[j]&&g[j]===G.DEEP){oc[j]=1;st.push(j)}}}
 for(let i=0;i<W*H;i++)if(g[i]===G.DEEP&&!oc[i])g[i]=G.GRASS;
 let dist=bfs(isW);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y);if(isW(i))continue;const sw=(y>78?4:2)+(hash(x,y,seed+5)<.35?1:0);if(dist[i]<=sw)g[i]=G.SAND;else if(x+(fbm(x*.1,y*.1,seed+9)-.5)*18>88)g[i]=G.JUNGLE}
 for(const [px,py,r] of [[46,62,3.2],[83,57,2.6],[34,75,2.2]])for(let y=py-4;y<=py+4;y++)for(let x=px-4;x<=px+4;x++){if((x+.5-px)**2+(y+.5-py)**2<r*r&&!isW(I(x,y)))g[I(x,y)]=G.WATER}
 // mountain
 const md=(x,y)=>((x+.5-70)/38)**2+((y+.5-16)/17)**2;
 for(let y=0;y<40;y++)for(let x=20;x<120;x++){const d=md(x,y),i=I(x,y);if(d<1&&!isW(i)){g[i]=(d>=.86&&!(Math.abs(x-70)<=1&&y>=24))?G.CLIFF:G.ROCK}}
 let passY=0;for(let y=24;y<40;y++){const d=md(70,y);if(d>=.86&&d<1)passY=y}
 // cave
 for(let y=4;y<=21;y++)for(let x=46;x<=78;x++)g[I(x,y)]=G.CWALL;
 for(let y=4;y<=21;y++)for(let x=46;x<=78;x++){if(((x+.5-58)/10)**2+((y+.5-13)/6)**2<1)g[I(x,y)]=G.CAVE;if(((x+.5-73)/3.2)**2+((y+.5-12)/2.4)**2<1)g[I(x,y)]=G.CAVE}
 g[I(68,12)]=G.CAVE;g[I(69,12)]=G.CAVE;for(let y=19;y<=21;y++)g[I(58,y)]=G.CAVE;
 for(let y=22;y<=23;y++)for(let x=57;x<=59;x++)if(g[I(x,y)]!==G.ROCK)g[I(x,y)]=G.ROCK;
 // temple
 for(let y=28;y<=44;y++)for(let x=98;x<=116;x++)g[I(x,y)]=G.TFLOOR;
 for(let y=30;y<=42;y++)for(let x=100;x<=114;x++)if(y===30||y===42||x===100||x===114)g[I(x,y)]=G.TWALL;
 for(let y=31;y<=35;y++)for(let x=104;x<=110;x++)if(y===31||y===35||x===104||x===110)g[I(x,y)]=G.TWALL;
 g[I(107,42)]=G.TFLOOR;g[I(107,35)]=G.TFLOOR;
 // lagoon
 const ld=(x,y)=>((x+.5-24)/10)**2+((y+.5-52)/9)**2;
 for(let y=40;y<=64;y++)for(let x=10;x<=38;x++){const d=ld(x,y);if(d<1)g[I(x,y)]=d>=.78?G.CLIFF:d<.42?G.LAGOON:G.SAND}
 g[I(33,52)]=G.SAND;for(let x=34;x<=37;x++)for(let y=51;y<=53;y++)if(SOLIDG[g[I(x,y)]])g[I(x,y)]=G.GRASS;
 // ruins plaza
 for(let y=59;y<=65;y++)for(let x=95;x<=101;x++)g[I(x,y)]=G.TFLOOR;
 // water depth
 const dl=bfs(i=>!WATERG[g[i]]);
 for(let i=0;i<W*H;i++)if(g[i]===G.DEEP||g[i]===G.WATER)g[i]=dl[i]<=2?G.WATER:G.DEEP;
 // regions
 const cen={};let land=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(x>=46&&x<=78&&y>=4&&y<=21&&(gg===G.CAVE||gg===G.CWALL))r=5;else if(ld(x,y)<1)r=7;else if(x>=98&&x<=116&&y>=28&&y<=44)r=6;else if(md(x,y)<1&&!WATERG[gg])r=4;else if(gg===G.SAND)r=1;else if(gg===G.GRASS)r=2;else if(gg===G.JUNGLE||gg===G.TFLOOR)r=3;
  reg[i]=r;if(r&&!SOLIDG[gg]){land++;const c=cen[r]||(cen[r]=[0,0,0]);c[0]+=x;c[1]+=y;c[2]++}}
 // scatter
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i],r=hash(x,y,seed+77),v=Math.floor(hash(x,y,seed+78)*6),rg=reg[i];let t=null;
  if(gg===G.SAND){if(rg===7){if(r<.07)t='cpalm';else if(r<.14)t='flower'}else if(r<.025)t='palm';else if(r<.045)t='cpalm';else if(r<.056)t='driftwood';else if(r<.07)t='pebble'}
  else if(gg===G.GRASS){if(r<.085)t='tree';else if(r<.105)t='palm';else if(r<.135)t='bush';else if(r<.2)t='tallgrass';else if(r<.23)t='fern';else if(r<.27)t='flower';else if(r<.29)t='pebble';else if(r<.305)t='rock'}
  else if(gg===G.JUNGLE){if(r<.17)t='jtree';else if(r<.25)t='fern';else if(r<.3)t='tallgrass';else if(r<.335)t='bush';else if(r<.39)t='flower';else if(r<.4)t='rock'}
  else if(gg===G.ROCK){if(r<.06)t='rock';else if(r<.085)t='iron';else if(r<.12)t='pebble';else if(r<.126)t='gold'}
  else if(gg===G.CAVE){if(r<.05)t='iron';else if(r<.075)t='gold';else if(r<.1)t='crystal';else if(r<.13)t='pebble'}
  if(t){const o={t,v};if(t==='cpalm')o.c=2;if(t==='bush')o.b=1;objs[i]=o}}
 const put=(x,y,o)=>{objs[I(x,y)]=o};
 const clear=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 // pass
 clear(70,passY,2);for(let y=passY-3;y<passY+5;y++)for(let x=69;x<=71;x++)if(inb(x,y)&&g[I(x,y)]!==G.CLIFF)objs[I(x,y)]=null;
 for(let x=69;x<=71;x++)put(x,passY,{t:'boulder',pass:1});
 poi.pass=[70,passY];
 const nx=73,ny=passY+3;if(SOLIDG[g[I(nx,ny)]])g[I(nx,ny)]=G.GRASS;put(nx,ny,{t:'note',n:7});
 // cave entrance + contents
 for(let y=17;y<=23;y++)objs[I(58,y)]=null;put(58,21,{t:'boulder',cave:1});poi.cave=[58,21];
 clear(58,9,3);
 poi.levers=[];[[54,9],[58,8],[62,9]].forEach(([x,y],k)=>{g[I(x,y)]=G.CAVE;put(x,y,{t:'lever',k,on:false});poi.levers.push(I(x,y))});
 put(58,10,{t:'cchest'});poi.cchest=I(58,10);
 clear(52,14,1);put(52,14,{t:'note',n:3});
 put(50,13,{t:'crystal'});put(65,15,{t:'crystal'});
 for(let x=67;x<=70;x++)objs[I(x,12)]=null;
 put(68,12,{t:'crack'});clear(73,12,2);put(74,12,{t:'chest',loot:'idol'});put(72,11,{t:'crystal'});put(75,13,{t:'crystal'});put(72,13,{t:'note',n:4});
 // temple
 for(let y=28;y<=44;y++)for(let x=98;x<=116;x++)objs[I(x,y)]=null;
 put(107,42,{t:'tdoor'});put(107,35,{t:'vault'});poi.vault=I(107,35);put(107,33,{t:'altar'});
 poi.glyphs=[];[103,105,109,111].forEach((x,k)=>{put(x,38,{t:'glyph',k,v:(k+1)%4});poi.glyphs.push(I(x,38))});
 put(107,37,{t:'mural'});
 for(const [x,y] of [[101,31],[113,31],[101,41],[113,41],[106,44],[108,44]])put(x,y,{t:'brazier'});
 put(102,36,{t:'statue'});put(112,36,{t:'statue'});put(98,28,{t:'pillar'});put(116,28,{t:'pillar'});put(98,44,{t:'pillar'});put(116,44,{t:'pillar'});
 poi.temple=[107,43];
 // ruins
 for(let y=59;y<=65;y++)for(let x=95;x<=101;x++)objs[I(x,y)]=null;
 put(98,62,{t:'ruin'});for(const [x,y] of [[96,60],[100,60],[96,64],[100,64]])put(x,y,{t:'pillar'});poi.ruins=[98,62];
 // lagoon
 put(33,52,{t:'gate'});poi.gate=[33,52];for(let x=34;x<=36;x++)for(let y=51;y<=53;y++)objs[I(x,y)]=null;
 for(let x=30;x<=32;x++)for(let y=51;y<=53;y++)objs[I(x,y)]=null;
 put(24,45,{t:'gchest'});objs[I(24,46)]=null;put(26,59,{t:'note',n:6});put(17,55,{t:'crystal'});put(30,56,{t:'crystal'});poi.lagoon=[24,52];
 // spawn & wreck
 let sy=H-1;while(sy>0&&WATERG[g[I(70,sy)]])sy--;
 const spawn={x:70.5,y:sy-1.5};
 clear(70,sy-2,3);
 put(73,sy-1,{t:'wreck'});objs[I(74,sy-1)]=null;poi.wreck=[73,sy-1];
 const near=(cx,cy,t,o)=>{for(let r=1;r<9;r++)for(let k=0;k<20;k++){const x=cx+Math.round(Math.cos(k*1.3+r)*r),y=cy+Math.round(Math.sin(k*1.3+r)*r);if(inb(x,y)&&!SOLIDG[g[I(x,y)]]&&!objs[I(x,y)]&&g[I(x,y)]===t){objs[I(x,y)]=o;return [x,y]}}return null};
 near(66,sy-3,G.SAND,{t:'cpalm',c:2,v:1});near(74,sy-4,G.SAND,{t:'cpalm',c:2,v:0});
 near(68,sy-8,G.GRASS,{t:'bush',b:1});near(72,sy-9,G.GRASS,{t:'bush',b:1});near(70,sy-6,G.SAND,{t:'driftwood'});near(66,sy-6,G.SAND,{t:'pebble'});
 // X mark
 let xm=null;for(let r=0;r<20&&!xm;r++)for(let k=0;k<32&&!xm;k++){const x=112+Math.round(Math.cos(k/5)*r),y=80+Math.round(Math.sin(k/5)*r*.7);if(inb(x,y)&&g[I(x,y)]===G.SAND&&inb(x,y-2)&&!SOLIDG[g[I(x,y-2)]]&&!SOLIDG[g[I(x-2,y-2)]]&&!SOLIDG[g[I(x+2,y-2)]])xm=[x,y]}
 if(xm){clear(xm[0],xm[1],2);put(xm[0],xm[1],{t:'xmark'});for(const dx of [-2,0,2])put(xm[0]+dx,xm[1]-2,{t:'palm',v:0});poi.xmark=xm}
 for(const k in cen){const c=cen[k];cen[k]=[c[0]/c[2],c[1]/c[2]]}
 return {id:'island',seed,g,reg,objs,floors,explored:new Uint8Array(W*H),spawn,poi,cen,land};
}

/* ===== ground render ===== */
const GCOL={0:['#137cb0','#1b8bbf','#0f6ea2'],1:['#2cc1d6','#4fd6e4','#22aec8'],2:['#f2d98b','#e3c46d','#fcebb3'],3:['#5cbf4a','#4aa63c','#7bd35e'],4:['#2f8a3e','#226f36','#43a650'],5:['#9a8f80','#82776a','#b4a998'],7:['#3b3340','#2c2631','#4c4352'],9:['#b9ae8c','#9c9270','#d0c6a4'],11:['#43dcd0','#78f0e4','#2fc8bf'],12:['#eef4fa','#d9e6f2','#ffffff'],13:['#a9dcef','#c9ecf8','#8fcde6'],15:['#4a5a78','#3a4866','#5c6d8c'],17:['#c8dceb','#a9c3d8','#e4f0f8'],19:['#9fe2f0','#c8f4fb','#7cd0e6'],20:['#2d6f9a','#3a82ad','#255f86'],21:['#cdb79a','#b89f80','#e0ceb4'],22:['#c9d2dc','#b0bac6','#e6ecf2']};
const PRI=[0,0,1,2,3,2,9,2,9,2,9,0,2,1,9,2,9,2,9,3,0,2,2];
function pattern0(g,v){return spr('g'+g+'_'+v,16,16,c=>{const C=GCOL[g];R(c,0,0,16,16,C[0]);
 if(g===9||g===17){R(c,0,7,16,1,C[1]);R(c,0,15,16,1,C[1]);R(c,(v%2)*8+3,0,1,7,C[1]);R(c,(v%2)*8+11,8,1,7,C[1]);R(c,0,0,16,1,C[2]);if(v===2&&g===9){R(c,2,10,3,2,'#6f9a4a');R(c,12,3,2,2,'#6f9a4a')}if(g===17&&v===1)R(c,3,3,2,1,'#ffffff');return}
 for(let k=0;k<22;k++){const x=Math.floor(hash(k,v,g*7)*16),y=Math.floor(hash(v,k,g*13)*16),col=k%3?C[1]:C[2];
  if(g===3||g===4)R(c,x,y,1,2,col);else if(g===0||g===1||g===11||g===20){if(k<6)R(c,x,y,3,1,C[2])}else R(c,x,y,1,1,col)}
 if(g===13){R(c,2+v*3,3,1,6,'#e8faff');R(c,3+v*3,8,4,1,'#e8faff')}if(g===19&&v<2)R(c,1,4+v*6,14,1,'#e8faff');if(g===3&&v===3){R(c,4,5,1,1,'#fff6a0');R(c,11,11,1,1,'#ffb0d0')}})}
const WPAL={14:['#dfe9f3','#9fb3c8','#8197ad','#ffffff'],16:['#2a3550','#46567a','#36445f','#3e4c6a'],18:['#bcd6ea','#8fb2cf','#6f93b2','#e8f4ff'],6:['#8b7d6b','#6b5f52','#574c41','#a3957f'],8:['#2b2430','#463a4e','#352b3c','#3e3546'],10:['#a89b74','#8a7e5c','#6f6448','#c2b68e']};
function paintGround(w,c,x0,y0,x1,y1){
 const g=w.g;
 const gt=(x,y)=>inb(x,y)?g[I(x,y)]:0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=g[I(x,y)],X=x*16,Y=y*16,v=Math.floor(hash(x,y,w.seed+3)*4);
  if(WALLG[t]){const P=WPAL[t];const below=!WALLG[gt(x,y+1)];
   if(below){R(c,X,Y,16,6,P[0]);R(c,X,Y,16,1,P[3]);R(c,X,Y+6,16,10,P[1]);const o=Math.floor(hash(x,y,9)*4);for(let xx=1+o;xx<16;xx+=5)R(c,X+xx,Y+7,1,9,P[2]);if(t===10){R(c,X,Y+10,16,1,P[2])}R(c,X,Y+15,16,1,P[2])}
   else{R(c,X,Y,16,16,P[0]);for(let k=0;k<8;k++)R(c,X+Math.floor(hash(x+k,y,4)*15),Y+Math.floor(hash(x,y+k,5)*15),2,1,k%2?P[3]:P[2])}
   if(t===10&&hash(x,y,11)<.3)R(c,X+2,Y+12,4,3,'#5a8a3e');if(t===36&&hash(x,y,14)<.35){R(c,X+4,Y+(below?8:5),2,4,'#d0b0ff');R(c,X+4,Y+(below?8:5),1,1,'#ffffff')}if(t===42&&below&&hash(x,y,15)<.3)R(c,X+6,Y+8,4,5,'#9fd0ff');if(t===38&&hash(x,y,16)<.3)R(c,X+1,Y+11,5,4,'#6f9a4a');if(t===30&&below&&hash(x,y,17)<.25)R(c,X+5,Y+12,3,1,'#ff6a2a');if(t===14&&!below&&hash(x,y,12)<.4)R(c,X+3,Y+4,6,2,'#ffffff');
   continue}
  c.drawImage(pattern(t,v),X,Y);
  if(t===39){const up=gt(x,y-1);if(up!==39&&up!==40&&!WALLG[up]&&!WATERG[up]&&up!==0){for(let k=0;k<16;k++){const dep=4+Math.floor(hash(x*16+k,y,13)*7);R(c,X+k,Y,1,dep,k%4?'#6b5a4a':'#4a3e32')}R(c,X+3,Y+5,1,6,'#4fa04a');R(c,X+11,Y+4,1,8,'#3f8f3a')}else if(up===40){for(let k=0;k<16;k++)R(c,X+k,Y,1,2+Math.floor(hash(x*16+k,y,13)*4),'#dfe8f4')}continue}
  if(t===27||t===44){if(t===27)for(let d=0;d<4;d++){const [ax,ay]=DIRS[d],n=gt(x+ax,y+ay);if(n===27)continue;if(ay===1)R(c,X,Y+14,16,2,'#3a2420');else if(ay===-1)R(c,X,Y,16,2,'#3a2420');else if(ax===1)R(c,X+14,Y,2,16,'#3a2420');else R(c,X,Y,2,16,'#3a2420')}continue}
  // fringes from higher-priority neighbours
  for(let d=0;d<4;d++){const [ax,ay]=DIRS[d],n=gt(x+ax,y+ay);if(WALLG[n]||PRI[n]<=PRI[t]||WATERG[n])continue;const col=GCOL[n]?GCOL[n][0]:'#888',col2=GCOL[n]?GCOL[n][1]:'#666';
   for(let k=0;k<16;k++){const dep=1+Math.floor(hash(x*16+k,y+d,7)*3);if(ay===1)R(c,X+k,Y+16-dep,1,dep,k%5?col:col2);else if(ay===-1)R(c,X+k,Y,1,dep,k%5?col:col2);else if(ax===1)R(c,X+16-dep,Y+k,dep,1,col);else R(c,X,Y+k,dep,1,col)}}
  if(WATERG[t]){let m=0;for(let d=0;d<4;d++){const [ax,ay]=DIRS[d],n=gt(x+ax,y+ay);if(!WATERG[n])m|=1<<d}w.shore[I(x,y)]=m;
   if(m){const lc=t===0?'#3fb6d4':t===20?'#8fc8e6':t===25?'#5a7a4a':'#7fe6ee';if(m&1)R(c,X,Y+13,16,3,lc);if(m&8)R(c,X,Y,16,3,lc);if(m&2)R(c,X,Y,3,16,lc);if(m&4)R(c,X+13,Y,3,16,lc)}}
  if(WALLG[gt(x,y-1)])R(c,X,Y,16,4,'rgba(0,0,0,.28)');
 }
}
// The ground is painted in 32x32-tile chunks only around the camera (a whole 443x316 world would be a
// 7088x5056 picture, too big for iPads and phones). Far chunks are dropped and repainted when needed.
const GCH=32;
function buildGround(w){w.shore=new Uint8Array(W*H);const g=w.g;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),t=g[i];if(!WATERG[t]||WALLG[t])continue;let m=0;for(let d=0;d<4;d++){const [ax,ay]=DIRS[d],nx=x+ax,ny=y+ay;if(!WATERG[inb(nx,ny)?g[I(nx,ny)]:0])m|=1<<d}w.shore[i]=m}
 w.gc={chunks:new Map(),tick:0}}
function groundChunk(w,cx,cy){const C=w.gc,key=cx+','+cy;let e=C.chunks.get(key);if(e){e.t=++C.tick;return e.cv}C.painted=1;
 const cv=mk(GCH*16+16,GCH*16+16),c=cv.getContext('2d');c.translate(-cx*GCH*16,-cy*GCH*16); // one extra tile of overlap hides seams at odd zoom levels
 paintGround(w,c,cx*GCH,cy*GCH,Math.min(W-1,cx*GCH+GCH),Math.min(H-1,cy*GCH+GCH));
 C.chunks.set(key,{cv,t:++C.tick});if(C.chunks.size>28){let old=null,ot=1e18;for(const [k2,v] of C.chunks)if(v.t<ot){ot=v.t;old=k2}C.chunks.delete(old)}return cv}
function drawGround(c,w,sx,sy,sw,sh){const cs=GCH*16,cx0=Math.floor(sx/cs),cy0=Math.floor(sy/cs),cx1=Math.floor((sx+sw-1)/cs),cy1=Math.floor((sy+sh-1)/cs);w.gc.painted=0;
 for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++)c.drawImage(groundChunk(w,cx,cy),cx*cs,cy*cs);
 // on a frame with no new chunk, paint one chunk just outside the view so walking on stays smooth
 if(!w.gc.painted){const mx=Math.ceil(W/GCH)-1,my=Math.ceil(H/GCH)-1;for(let cy=Math.max(0,cy0-1);cy<=Math.min(my,cy1+1);cy++)for(let cx=Math.max(0,cx0-1);cx<=Math.min(mx,cx1+1);cx++){if(!w.gc.chunks.has(cx+','+cy)){groundChunk(w,cx,cy);return}}}}
function groundDirty(w,x,y){if(!w||!w.gc||!w.gc.chunks)return;const cx=Math.floor(x/GCH),cy=Math.floor(y/GCH);for(const [a2,b2] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){w.gc.chunks.delete((cx+a2)+','+(cy+b2))}}

/* ===== character sprite ===== */
function charSprite(a,dir,f,arm){arm=arm||{};const key='ch'+a.skin+a.hair+a.style+a.shirt+a.pants+'_'+dir+f+'_'+(arm.head||'')+(arm.chest||'')+(arm.legs||'')+(arm.feet||'');
 return spr(key,16,20,c=>{
  if(dir===1){c.translate(16,0);c.scale(-1,1)}
  const sk=SKIN[a.skin],hr=HAIR[a.hair],sh=SHIRT[a.shirt],pa=PANTS[a.pants],sd='#3a2a20',dk='rgba(0,0,0,.2)',ey='#2a1d16',bd='#d94f3a';
  const w=f===1?1:f===3?-1:0;
  if(dir===0||dir===3){
   R(c,5,14,3,w>0?4:5,pa);R(c,8,14,3,w<0?4:5,pa);R(c,5,w>0?18:19,3,1,sd);R(c,8,w<0?18:19,3,1,sd);
   R(c,5,9,6,5,sh);R(c,5,13,6,1,'#5a3a1e');R(c,5,9,6,1,dk);
   const la=w>0?1:0,ra=w<0?1:0;
   R(c,3,9+la,2,3,sh);R(c,3,12+la,2,1,sk);R(c,11,9+ra,2,3,sh);R(c,11,12+ra,2,1,sk);
   R(c,4,2,8,7,sk);
   if(dir===0){R(c,4,1,8,2,hr);R(c,4,3,1,2,hr);R(c,11,3,1,2,hr);R(c,5,3,2,1,hr);
    if(a.style===1){R(c,3,2,2,8,hr);R(c,11,2,2,8,hr)}
    if(a.style===2){R(c,4,2,8,2,bd);R(c,4,2,8,1,'#ff8a7a')}
    R(c,6,5,1,2,ey);R(c,9,5,1,2,ey);R(c,7,7,2,1,'#b0645a');R(c,5,7,1,1,'#f0a090');R(c,10,7,1,1,'#f0a090')}
   else{R(c,4,1,8,7,hr);if(a.style===1)R(c,4,1,8,10,hr);if(a.style===2){R(c,4,2,8,2,bd);R(c,7,4,2,3,bd)}}
  }else{
   if(w===0){R(c,6,14,4,5,pa);R(c,6,19,5,1,sd)}else{R(c,5,14,3,5,pa);R(c,9,14,3,4,pa);R(c,4,19,4,1,sd);R(c,9,18,4,1,sd)}
   R(c,6,9,5,5,sh);R(c,6,13,5,1,'#5a3a1e');
   R(c,5,2,7,7,sk);R(c,12,5,1,1,sk);R(c,4,1,7,2,hr);R(c,4,3,3,4,hr);
   if(a.style===1)R(c,3,2,4,8,hr);
   if(a.style===2){R(c,4,2,8,2,bd);R(c,3,3,2,3,bd)}
   R(c,10,5,1,2,ey);R(c,10,7,1,1,'#b0645a');
   R(c,8+w,9,2,3,sh);R(c,8+w,12,2,1,sk);
  }
  const P=k=>arm[k]&&APAL[AMAT[arm[k]]];let q;
  if(q=P('legs')){if(dir===1||dir===2){if(w===0)R(c,6,14,4,3,q[0]);else{R(c,5,14,3,3,q[0]);R(c,9,14,3,3,q[0])}}else{R(c,5,14,3,3,q[0]);R(c,8,14,3,3,q[0]);R(c,5,14,6,1,q[1])}}
  if(q=P('feet')){if(dir===1||dir===2){if(w===0)R(c,6,18,5,2,q[2]);else{R(c,4,18,4,2,q[2]);R(c,9,17,4,2,q[2])}}else{R(c,5,w>0?17:18,3,2,q[2]);R(c,8,w<0?17:18,3,2,q[2])}}
  if(q=P('chest')){if(dir===1||dir===2){R(c,6,9,5,4,q[0]);R(c,6,9,5,1,q[1]);R(c,8+w,9,2,2,q[2])}else{R(c,5,9,6,4,q[0]);R(c,5,9,6,1,q[1]);R(c,3,9,2,2,q[2]);R(c,11,9,2,2,q[2]);if(dir===0)R(c,7,10,2,3,q[2])}}
  if(q=P('head')){if(dir===1||dir===2){R(c,4,0,8,3,q[0]);R(c,4,0,8,1,q[1]);R(c,4,3,3,4,q[2])}else if(dir===0){R(c,4,0,8,3,q[0]);R(c,4,0,8,1,q[1]);R(c,3,2,1,5,q[2]);R(c,12,2,1,5,q[2])}else{R(c,4,0,8,7,q[0]);R(c,4,0,8,1,q[1])}if(AMAT[arm.head]==='crystal')R(c,7,0,2,1,'#ffffff')}
 })}

// where the special objects are: one scan of the world a second instead of one per system per frame
const OIDX={w:null,at:0,m:{}},OIDX_T=new Set(['golem','igspawn','fanimal','sapling','box','mchest']);
function objsOf(t){const now=performance.now();if(OIDX.w!==world||now-OIDX.at>1000){OIDX.w=world;OIDX.at=now;const m={};const A=world?world.objs:[];for(let i=0;i<A.length;i++){const o=A[i];if(o&&OIDX_T.has(o.t))(m[o.t]=m[o.t]||[]).push(i)}OIDX.m=m}return OIDX.m[t]||[]}
function objsDirty(){OIDX.at=Math.min(OIDX.at,performance.now()-800)}
