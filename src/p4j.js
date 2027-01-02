/* ===== Farm animals: cows, pigs, chickens; pens, breeding, products =====
   Each animal is a saved world object ('fanimal') with an owner:
     sp species · nm name · b born (ms) · fed last fed (ms) · bc breeding cooldown until · pr next egg/milk
     hp health · gx,gy position · lv in love until · home tile = the object's own tile
   Only its owner's game moves it (other players see it walk to the shared position), the same way as the
   golems. Animals never leave the world: they wander near their home tile and fences and gates keep them
   in pens. Breeding, feeding and products change the animal with transactions. */
const ANIM_GROW=10*60000,ANIM_HUNGER=40*60000,ANIM_BREED=5*60000,ANIM_LOVE=30000,EGG_MS=6*60000,MILK_MS=5*60000,ANIM_HOME=10;
const FSP={
 cow:{n:'Cow',baby:'Calf',food:['wheat','ewheat','veg'],foodN:'Wheat',col:['#f4f0e8','#3a2e28'],w:14,h:11,spd:1.1,meat:3,hide:2},
 pig:{n:'Pig',baby:'Piglet',food:['carrot','potato','veg','turnip','ashroot'],foodN:'Carrots or Potatoes',col:['#f0a8a8','#d07a80'],w:12,h:9,spd:1.2,meat:3},
 chicken:{n:'Chicken',baby:'Chick',food:'seeds',foodN:'Seeds',col:['#fafaf2','#e84a3a'],w:8,h:8,spd:1.5,meat:1,feather:2}};
const fFood=(sp,id)=>FSP[sp].food==='seeds'?!!(ITEMS[id]&&(ITEMS[id].crop||id==='seeds')):FSP[sp].food.includes(id);
Object.assign(ITEMS,{
 calf:{n:'Calf',k:'place',place:'fanimal',asp:'cow',d:'A baby cow. Place it in your pen; it grows into a cow in about 10 minutes.'},
 piglet:{n:'Piglet',k:'place',place:'fanimal',asp:'pig',d:'A baby pig. Grows up in about 10 minutes.'},
 chick:{n:'Chick',k:'place',place:'fanimal',asp:'chicken',d:'A baby chicken. Grows up in about 10 minutes.'},
 milk:{n:'Milk',k:'food',food:[10,6,10],d:'Fresh from your cow.'},
 egg:{n:'Egg',k:'food',food:[6,2,4],d:'Laid by your chickens. Better cooked.'},
 cfeather:{n:'Chicken Feather',k:'res',d:'Soft feathers from your chickens.'},
 bucket:{n:'Bucket',k:'tool',tool:'bucket',tier:1,d:'Milk an adult cow with it.'},
 fence:{n:'Fence',k:'place',place:'fence',d:'Keeps animals in their pen.'},
 fgate:{n:'Fence Gate',k:'place',place:'fgate',d:'A gate in your fence. Press action to open or close it.'},
 ftrough:{n:'Feeding Trough',k:'place',place:'ftrough',d:'Fill it with animal food; hungry animals nearby eat from it.'},
 wtrough:{n:'Water Trough',k:'place',place:'wtrough',d:'Animals nearby stay healthy and make eggs and milk faster.'},
 nest:{n:'Chicken Nest',k:'place',place:'nest',d:'Chickens nearby lay their eggs here.'},
 ashelter:{n:'Animal Shelter',k:'place',place:'ashelter',d:'Animals nearby sleep here at night.'},
 omelette:{n:'Omelette',k:'food',food:[26,8,10],d:'Eggs, cooked.'},
 cheese:{n:'Cheese',k:'food',food:[20,6,8],d:'Made from milk.'},
 pancakes:{n:'Pancakes',k:'food',food:[34,8,16],d:'Flour, milk and eggs.'},
 cake:{n:'Cake',k:'food',food:[55,16,24],d:'A celebration cake.'}});
Object.assign(VALUE,{calf:70,piglet:50,chick:22,milk:6,egg:4,cfeather:3,bucket:14,fence:2,fgate:6,ftrough:14,wtrough:16,nest:8,ashelter:30,omelette:16,cheese:14,pancakes:22,cake:45});
Object.assign(OBJ,{fanimal:{n:'Farm Animal',act:'Check'},fence:{n:'Fence',solid:1,built:1},fgate:{n:'Fence Gate',solid:1,built:1,act:'Open'},
 ftrough:{n:'Feeding Trough',solid:1,built:1,act:'Fill'},wtrough:{n:'Water Trough',solid:1,built:1},nest:{n:'Chicken Nest',built:1,act:'Collect eggs'},ashelter:{n:'Animal Shelter',solid:1,built:1}});
RECIPES.push({id:'bucket',cat:'Farming',req:{ingot:2},st:'smelter',lvl:2},{id:'fence',cat:'Farming',req:{wood:2},lvl:1,n:2},{id:'fgate',cat:'Farming',req:{wood:4},lvl:1},
 {id:'ftrough',cat:'Farming',req:{wood:6},lvl:2},{id:'wtrough',cat:'Farming',req:{wood:4,stone:4},lvl:2},{id:'nest',cat:'Farming',req:{wood:2,leaves:6},lvl:2},{id:'ashelter',cat:'Farming',req:{wood:12,leaves:6},lvl:3},
 {id:'omelette',cat:'Cooking',req:{egg:2},st:'fire',lvl:1},{id:'cheese',cat:'Cooking',req:{milk:2},st:'fire',lvl:2},{id:'pancakes',cat:'Cooking',req:{flour:1,milk:1,egg:1},st:'fire',lvl:2},{id:'cake',cat:'Cooking',req:{flour:2,milk:1,egg:1,sugar:1},st:'fire',lvl:3});
SHOPS.general.core.push(['chick',24],['piglet',55],['calf',75],['bucket',18],['fence',3]);
// ---- looks
function animSprite(sp,baby,f,eat){const S=FSP[sp];return spr('fa'+sp+(baby?1:0)+f+(eat?1:0),18,16,c=>{const [a,b]=S.col,sc=baby?.6:1,leg=f===1?1:0;
 const W2=Math.round(S.w*sc),H2=Math.round(S.h*sc),x0=9-Math.round(W2/2),y0=14-H2;
 R(c,x0+1,14,W2-1,2,'rgba(0,0,0,.2)');
 if(sp==='chicken'){EL(c,9,y0+H2/2+1,Math.round(4*sc)+1,Math.round(3*sc)+1,a);R(c,8-leg,14-1,1,2,'#e8a83a');R(c,10+leg,14-1,1,2,'#e8a83a');
  const hx=eat?12:11,hy=eat?y0+H2-3:y0;EL(c,hx,hy+1,Math.round(2*sc)+1,Math.round(2*sc)+1,a);R(c,hx+Math.round(2*sc)+1,hy+1,2,1,'#f0b83a');R(c,hx,hy-1,2,1,baby?a:b);R(c,hx+1,hy,1,1,'#222');if(baby){R(c,x0,y0,W2,H2,'rgba(255,230,90,.55)')}return}
 R(c,x0,y0+2,W2,H2-4,a);R(c,x0+1,y0+1,W2-2,1,a);
 if(sp==='cow'){R(c,x0+2,y0+3,3,3,b);R(c,x0+W2-6,y0+4,3,2,b)}
 R(c,x0+1,y0+H2-3+leg,2,3-leg,b);R(c,x0+W2-3,y0+H2-3+(1-leg),2,2+leg,b);if(!baby){R(c,x0+3,y0+H2-3,2,3,b);R(c,x0+W2-5,y0+H2-3,2,3,b)}
 const hx=x0+W2-2,hy=eat?y0+H2-5:y0;R(c,hx,hy,Math.round(5*sc)+1,Math.round(5*sc)+1,a);R(c,hx+Math.round(3*sc),hy+2,1,1,'#222');
 if(sp==='pig'){R(c,hx+Math.round(4*sc),hy+Math.round(3*sc),2,2,b)}else{R(c,hx+Math.round(4*sc),hy+Math.round(3*sc),2,2,'#f0c0b0');R(c,hx,hy-1,1,1,'#c9c0a8');R(c,hx+3,hy-1,1,1,'#c9c0a8')}})}
SP.fence=o=>['fen',16,16,c=>{R(c,0,6,16,2,'#8a6238');R(c,0,10,16,2,'#8a6238');R(c,6,3,4,11,'#a07040');R(c,6,3,4,1,'#c08a52');R(c,6,14,4,1,'rgba(0,0,0,.2)')}];
SP.fgate=o=>['fgt'+(o.op?1:0),16,16,c=>{R(c,0,3,3,11,'#a07040');R(c,13,3,3,11,'#a07040');if(o.op){R(c,1,6,2,6,'#8a6238');R(c,13,6,2,6,'#8a6238')}else{R(c,3,6,10,2,'#8a6238');R(c,3,10,10,2,'#8a6238');R(c,7,6,2,6,'#8a6238')}}];
SP.ftrough=o=>['ftr'+((o.items||[]).some(Boolean)?1:0),16,16,c=>{R(c,1,7,14,6,'#8a6238');R(c,1,7,14,1,'#b08048');R(c,2,8,12,3,'#5e3e22');if((o.items||[]).some(Boolean)){R(c,3,8,10,2,'#d9b64a');R(c,5,7,2,1,'#f0d678')}R(c,2,13,2,2,'#6a4a2a');R(c,12,13,2,2,'#6a4a2a')}];
SP.wtrough=o=>['wtr',16,16,c=>{R(c,1,7,14,6,'#7a7f88');R(c,1,7,14,1,'#a8adb6');R(c,2,8,12,3,'#3f7fd0');R(c,3,8,4,1,'#8ac0ff');R(c,2,13,2,2,'#5a5f68');R(c,12,13,2,2,'#5a5f68')}];
SP.nest=o=>{const n=(o.items||[]).reduce((a,q)=>a+(q?q.n:0),0);return ['nst'+Math.min(3,n),16,16,c=>{EL(c,8,11,6,3,'#b08a4a');EL(c,8,10,4,2,'#8a6a3a');for(let k=0;k<Math.min(3,n);k++)EL(c,6+k*2,9,1,2,'#fff4e0')}]};
SP.ashelter=o=>['ash',16,16,c=>{R(c,1,6,14,9,'#8a6238');R(c,0,4,16,3,'#c0a060');R(c,2,2,12,2,'#d4b470');R(c,5,9,6,6,'#3a2a1a')}];
ICON.calf=c=>c.drawImage(animSprite('cow',1,0,0),-1,0);ICON.piglet=c=>c.drawImage(animSprite('pig',1,0,0),-1,0);ICON.chick=c=>c.drawImage(animSprite('chicken',1,0,0),-1,0);
ICON.milk=c=>{R(c,5,3,6,11,'#f4f4f0');R(c,5,3,6,2,'#6ab0ff');R(c,6,1,4,2,'#d0d0d0')};ICON.egg=c=>{EL(c,8,9,4,5,'#fff4e0');R(c,6,6,2,2,'#fff')};ICON.cfeather=c=>{R(c,7,2,2,12,'#e8e8e0');R(c,5,4,2,7,'#fafaf2');R(c,9,4,2,7,'#fafaf2')};
ICON.bucket=c=>{R(c,3,5,10,9,'#8a8f98');R(c,3,5,10,2,'#b8bdc6');R(c,2,2,12,1,'#5a5f68')};
// gates: an open gate lets players and animals through
{const _sa=solidAt;solidAt=function(tx,ty){if(inb(tx,ty)){const i=I(tx,ty),o=world.objs[i];if(o&&o.t==='fgate'&&o.op)return !!SOLIDG[world.g[i]]}return _sa(tx,ty)}}
// ---- helpers
const aBaby=o=>Date.now()-(o.b||0)<ANIM_GROW;
const aGrow=o=>Math.min(1,(Date.now()-(o.b||0))/ANIM_GROW);
const aHunger=o=>Math.max(0,Math.min(100,100-(Date.now()-(o.fed||0))/ANIM_HUNGER*100));
const aName=o=>o.nm||(aBaby(o)?FSP[o.sp].baby:FSP[o.sp].n);
const aWalk=(x,y)=>inb(x,y)&&!solidAt(x,y)&&!WATERG[world.g[I(x,y)]];
function aNear(i,r,type){const x=i%W,y=(i/W)|0,out=[];const me=world.objs[i]&&world.objs[i].ow;for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){if(!inb(xx,yy))continue;const k=I(xx,yy),o=world.objs[k];if(o&&o.t===type&&(!mp.active||o.ow===me))out.push(k)}return out}
function aPath(home,fx,fy,tx,ty){const hx=home%W,hy=(home/W)|0,ok=(x,y)=>Math.abs(x-hx)<=ANIM_HOME&&Math.abs(y-hy)<=ANIM_HOME&&aWalk(x,y);const s0=I(Math.floor(fx),Math.floor(fy)),g=I(tx,ty);if(!ok(tx,ty))return null;if(s0===g)return [];
 const prev=new Map([[s0,-1]]),q=[s0];let n=0;while(q.length&&n++<900){const c=q.shift();if(c===g){const out=[];let k=c;while(k!==s0){out.push([k%W+.5,((k/W)|0)+.7]);k=prev.get(k)}return out.reverse()}const cx=c%W,cy=(c/W)|0;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const nx=cx+dx,ny=cy+dy,k=I(nx,ny);if(!prev.has(k)&&ok(nx,ny)){prev.set(k,c);q.push(k)}}}return null}
const AL={},AV={}; // owner's live animals / what others see, by home tile
const A_SESS=Math.random().toString(36).slice(2,10);
function aSync(i,force){const o=world.objs[i],L=AL[i];if(!o||!L)return;const now=Date.now();const moved=Math.hypot((o.gx??0)-L.x,(o.gy??0)-L.y)>.3;
 if(!force&&(!moved||now-(L.ls||0)<4000)&&now-(L.ls||0)<15000)return;o.gx=+L.x.toFixed(2);o.gy=+L.y.toFixed(2);o.ss=A_SESS;o.hb=now;L.ls=now;if(mp.active)gCommit([i])}
function aEdit(i,fn){return objTxn(i,q=>{if(q.t!=='fanimal')return false;return fn(q)})}
// ---- owner's animals: wander in the pen, eat, sleep, breed, lay eggs
function aBrain(i,o,L,dt){const now=Date.now();L.mv=0;L.eat=Math.max(0,(L.eat||0)-dt);
 if(T>(L.hT||0)){L.hT=T+2;const hu=aHunger(o);if(hu<=0&&(o.hp??100)>30){o.hp=Math.max(30,(o.hp??100)-2);L.dirty=1}else if(hu>30&&(o.hp??100)<100){o.hp=Math.min(100,(o.hp??100)+(aNear(i,8,'wtrough').length?3:1));L.dirty=1}
  // hungry animals eat from a feeding trough nearby
  if(hu<50){for(const k of aNear(i,8,'ftrough')){const tr=world.objs[k];const q=(tr.items||[]).find(z=>z&&fFood(o.sp,z.id));if(!q)continue;const id=q.id;
    objTxn(k,t2=>{const z=(t2.items||[]).find(w=>w&&w.id===id&&w.n>0);if(!z)return false;z.n--;if(!z.n)t2.items[t2.items.indexOf(z)]=null}).then(r=>{if(r)aEdit(i,a=>{a.fed=Date.now()}).then(()=>{if(AL[i])AL[i].eat=1.5})});break}}
  // eggs
  if(o.sp==='chicken'&&!aBaby(o)&&hu>20&&now>=(o.pr||0)&&!L.laying){L.laying=1;const fast=aNear(i,8,'wtrough').length?.7:1;
   aEdit(i,a=>{if(Date.now()<(a.pr||0))return false;a.pr=Date.now()+EGG_MS*fast}).then(r=>{L.laying=0;if(!r)return;const nests=aNear(i,7,'nest');const fx=L.x,fy=L.y;const extra=Math.random()<.25;
    const toGround=()=>{dropGround('egg',1,fx,fy);if(extra)dropGround('cfeather',1,fx,fy)};
    if(nests.length)objTxn(nests[0],nn=>{nn.items=nn.items||Array(4).fill(null);while(nn.items.length<4)nn.items.push(null);if(gAddItems(nn.items,'egg',1)<1)return false;if(extra)gAddItems(nn.items,'cfeather',1)}).then(rr=>{if(!rr)toGround()});else toGround();emit(fx*16,(fy-.3)*16,'spark',3)})}}
 // breeding: two adults of the same kind in love walk together and have a baby
 if((o.lv||0)>now&&!aBaby(o)&&now>=(o.bc||0)){let mate=null,md=5;for(const k in AL){if(+k===i)continue;const m=world.objs[k],ML=AL[k];if(!m||m.t!=='fanimal'||m.sp!==o.sp||aBaby(m)||!((m.lv||0)>now)||now<(m.bc||0)||m.ow!==o.ow)continue;const d=Math.hypot(ML.x-L.x,ML.y-L.y);if(d<md){md=d;mate=+k}}
  if(mate!=null){const ML=AL[mate];if(md>1.3){aMove(L,ML.x,ML.y,dt,FSP[o.sp].spd);return}if(i<mate&&!L.breeding)aBreed(i,mate);return}}
 // night: go to a shelter and sleep
 if(night()){const sh=aNear(i,10,'ashelter');if(sh.length){const sx=sh[0]%W,sy=(sh[0]/W)|0;if(Math.hypot(L.x-(sx+.5),L.y-(sy+1.7))>1.2){if(!L.path||L.pg!=='sh'){L.path=aPath(i,L.x,L.y,sx,sy+1)||null;L.pg='sh'}if(L.path&&aFollow(L,dt,FSP[o.sp].spd))L.path=null;return}L.sleep=1;return}}
 L.sleep=0;
 if(L.wait>0){L.wait-=dt;if(Math.random()<dt*.3)L.eat=1.2;if(Math.random()<dt*.4)L.dir=-(L.dir||1);return}
 if(!L.path){let pth=null;for(let k=0;k<8&&!pth;k++){const tx=Math.floor(L.x+(Math.random()*8-4)),ty=Math.floor(L.y+(Math.random()*8-4));pth=aPath(i,L.x,L.y,tx,ty)}L.path=pth&&pth.slice(0,10);L.pg='w';if(!L.path){L.wait=2;return}}
 if(aFollow(L,dt,FSP[o.sp].spd*(aBaby(o)?1.2:1))){L.path=null;L.wait=2+Math.random()*5;aSync(i,false)}}
function aMove(L,tx,ty,dt,sp){const dx=tx-L.x,dy=ty-L.y,d=Math.hypot(dx,dy);if(d<.05)return true;const st=Math.min(d,sp*dt),mx=dx/d*st,my=dy/d*st;
 if(aWalk(Math.floor(L.x+mx),Math.floor(L.y)))L.x+=mx;if(aWalk(Math.floor(L.x),Math.floor(L.y+my)))L.y+=my;L.mv=1;L.an=(L.an||0)+dt;if(Math.abs(dx)>.02)L.dir=dx<0?-1:1;return d<=st+.01}
function aFollow(L,dt,sp){if(!L.path||!L.path.length)return true;const [tx,ty]=L.path[0];if(aMove(L,tx,ty,dt,sp)||Math.hypot(tx-L.x,ty-L.y)<.08)L.path.shift();return !L.path.length}
async function aBreed(i,j){const L=AL[i],M=AL[j];if(!L||!M)return;L.breeding=M.breeding=1;const now=Date.now(),o=world.objs[i];
 try{const a=await aEdit(i,q=>{if(!((q.lv||0)>Date.now())||Date.now()<(q.bc||0))return false;q.bc=Date.now()+Math.round(ANIM_BREED*encBreedMul());q.lv=0});if(!a)return;
  const b=await aEdit(j,q=>{if(!((q.lv||0)>Date.now())||Date.now()<(q.bc||0))return false;q.bc=Date.now()+Math.round(ANIM_BREED*encBreedMul());q.lv=0});
  if(!b){await aEdit(i,q=>{q.bc=0});return}
  // the baby: a new animal on a free tile next to the parents
  const cx=Math.floor((L.x+M.x)/2),cy=Math.floor((L.y+M.y)/2);let spot=-1;for(let r=0;r<=3&&spot<0;r++)for(let dy=-r;dy<=r&&spot<0;dy++)for(let dx=-r;dx<=r&&spot<0;dx++){const x=cx+dx,y=cy+dy;if(inb(x,y)&&aWalk(x,y)&&!world.objs[I(x,y)])spot=I(x,y)}
  if(spot<0){toast('No room for a baby here.','bad');return}
  const baby={t:'fanimal',sp:o.sp,b:Date.now(),fed:Date.now(),hp:100,gx:(L.x+M.x)/2,gy:(L.y+M.y)/2,bc:Date.now()+ANIM_GROW};if(mp.active){baby.ow=o.ow;baby.on=o.on||''}
  world.objs[spot]=baby;if(mp.active)gCommit([spot]);emit(baby.gx*16,(baby.gy-.6)*16,'heart',10);SFX.lvl&&SFX.lvl();
  toast('A baby '+FSP[o.sp].baby.toLowerCase()+' was born!','good');s.stats.bred=(s.stats.bred||0)+1;addXP(10)}
 finally{if(AL[i])AL[i].breeding=0;if(AL[j])AL[j].breeding=0}}
let aList=[],aScanT=0;
function aTick(dt){if(!world||mode!=='play')return;aScanT-=dt;if(aScanT<=0){aScanT=1;aList=[];for(let i=0;i<world.objs.length;i++){const o=world.objs[i];if(o&&o.t==='fanimal'&&FSP[o.sp])aList.push(i)}
  for(const k in AL)if(!world.objs[k]||world.objs[k].t!=='fanimal')delete AL[k];for(const k in AV)if(!world.objs[k]||world.objs[k].t!=='fanimal')delete AV[k]}
 const now=Date.now();
 for(const i of aList){const o=world.objs[i];if(!o||o.t!=='fanimal')continue;
  const other=mp.active&&o.ss&&o.ss!==A_SESS&&now-(o.hb||0)<25000;
  if(!gMine(o)||other){delete AL[i];aView(i,o,dt);continue}delete AV[i];
  let L=AL[i];if(!L){L=AL[i]={x:o.gx??(i%W)+.5,y:o.gy??((i/W)|0)+.7,wait:Math.random()*2,path:null,ls:now}}
  if((o.lv||0)>now&&Math.random()<dt*2)emit(L.x*16,(L.y-1)*16,'heart',1);
  aBrain(i,o,L,dt);if(L.dirty){L.dirty=0;aSync(i,true)}}}
function aView(i,o,dt){let v=AV[i];if(!v)v=AV[i]={x:o.gx??(i%W)+.5,y:o.gy??((i/W)|0)+.7,an:0};const dx=(o.gx??v.x)-v.x,dy=(o.gy??v.y)-v.y,d=Math.hypot(dx,dy);v.mv=d>.05;
 if(v.mv){const st=Math.min(d,Math.max(1.2,d)*dt);v.x+=dx/d*st;v.y+=dy/d*st;v.an+=dt;if(Math.abs(dx)>.02)v.dir=dx<0?-1:1}else if(Math.random()<dt*.2)v.eat=1;v.eat=Math.max(0,(v.eat||0)-dt);
 if((o.lv||0)>Date.now()&&Math.random()<dt*2)emit(v.x*16,(v.y-1)*16,'heart',1)}
{const _u=update;update=function(dt){_u(dt);try{aTick(dt)}catch(e){console.warn('animals',e)}}}
// ---- drawing, targeting
function aListAdd(list,x0,x1,y0,y1){if(mode!=='play'||!world)return;for(const M of [AL,AV])for(const k in M){const v=M[k];if(v.x>x0-2&&v.x<x1+2&&v.y>y0-2&&v.y<y1+3)list.push([v.y,7,+k])}}
function aDraw(c,i){const v=AL[i]||AV[i],o=world.objs[i];if(!v||!o||!FSP[o.sp])return;const f=v.mv?(Math.floor((v.an||0)*6)%2):0,sp=animSprite(o.sp,aBaby(o),f,!v.mv&&v.eat>0);
 c.save();const px=Math.round(v.x*16),py=Math.round(v.y*16);if((v.dir||1)<0){c.translate(px,0);c.scale(-1,1);c.translate(-px,0)}c.drawImage(sp,px-9,py-15);c.restore();
 if(v.sleep&&Math.sin(T*2+i)>.3){R(c,px+5,py-16,3,1,'#fff');R(c,px+7,py-17,1,1,'#fff');R(c,px+5,py-18,3,1,'#fff')}}
{const _ct=computeTarget;computeTarget=function(){const hid=[];for(const M of [AL,AV])for(const k in M){const o=world.objs[k];if(o&&o.t==='fanimal'){hid.push([+k,o]);world.objs[k]=null}}
 let r;try{r=_ct()}finally{for(const [k,o] of hid)world.objs[k]=o}if(r&&r.kind==='ent')return r;const d=DIRS[p.dir],fx=p.x+d[0]*.6,fy=p.y-.2+d[1]*.6;let best=null,bd=1.1;
 for(const [k,o] of hid){const v=AL[k]||AV[k];if(!v)continue;const dd=Math.hypot(v.x-fx,v.y-.3-fy);if(dd<bd){bd=dd;best={kind:'obj',x:k%W,y:(k/W)|0,i:k,o}}}return best&&(!r||bd<.8)?best:r}}
// ---- placing a young animal
{const _pb=placeBuild;placeBuild=function(){const b=build,id=b&&b.id,it=id&&ITEMS[id];const isA=it&&it.place==='fanimal';const bt=isA||it&&['fence','fgate','ftrough','wtrough','nest','ashelter'].includes(it.place)?buildTarget():null;const was=bt?world.objs[I(bt.x,bt.y)]:null;_pb();
 if(!bt||!inb(bt.x,bt.y))return;const i=I(bt.x,bt.y),o=world.objs[i];if(!o||o===was)return;
 if(['fence','fgate','ftrough','wtrough','nest','ashelter'].includes(o.t)){if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}if(o.t==='ftrough')o.items=Array(4).fill(null);if(o.t==='nest')o.items=Array(4).fill(null);if(mp.active)gCommit([i]);return}
 if(o.t!=='fanimal')return;o.sp=it.asp;o.b=Date.now();o.fed=Date.now();o.hp=100;o.gx=bt.x+.5;o.gy=bt.y+.7;o.bc=Date.now()+ANIM_GROW;if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}
 AL[i]={x:o.gx,y:o.gy,wait:1,path:null,ls:Date.now()};toast('Your '+FSP[o.sp].baby.toLowerCase()+' is home. Feed it and keep it in a pen.','good');if(mp.active)gCommit([i])}}
// ---- interacting
function aMenu(i){const o=world.objs[i];if(!o||!FSP[o.sp])return;const S=FSP[o.sp],now=Date.now(),baby=aBaby(o),mine=gMine(o);
 const age=Math.floor((now-(o.b||now))/60000),bc=Math.max(0,Math.ceil(((o.bc||0)-now)/1000)),food=Object.keys(ITEMS).filter(id=>fFood(o.sp,id)&&invCount(id)>0);
 const body='<p><b>Name:</b> '+esc(aName(o))+'</p><p><b>Species:</b> '+S.n+(baby?' ('+S.baby.toLowerCase()+')':'')+'</p><p><b>Age:</b> '+(age<1?'under a minute':age+' min')+'</p>'+
  '<p><b>Growth:</b> '+(baby?Math.round(aGrow(o)*100)+'% — adult in about '+Math.ceil((ANIM_GROW-(now-o.b))/60000)+' min':'adult')+'</p>'+
  '<p><b>Breeding:</b> '+(baby?'when grown up':bc?'ready in '+(bc>90?Math.ceil(bc/60)+' min':bc+' s'):((o.lv||0)>now?'looking for a mate':'ready — feed it '+S.foodN))+'</p>'+
  '<p><b>Health:</b> '+Math.round(o.hp??100)+'/100 · <b>Hunger:</b> '+Math.round(aHunger(o))+'% full</p>'+
  (o.sp==='chicken'&&!baby?'<p><b>Next egg:</b> '+(now>=(o.pr||0)?'soon':'in '+Math.ceil(((o.pr||0)-now)/60000)+' min')+'</p>':'')+(o.sp==='cow'&&!baby?'<p><b>Milk:</b> '+(now>=(o.pr||0)?'ready (use a bucket)':'in '+Math.ceil(((o.pr||0)-now)/60000)+' min')+'</p>':'')+
  (mine?'':'<p class="stock">Belongs to '+esc(o.on||'another player')+'.</p>');
 const btn=[];if(food.length)btn.push({label:'Feed '+ITEMS[food[0]].n,primary:1,fn:()=>aFeed(i,food[0])});
 if(o.sp==='cow'&&!baby)btn.push({label:'Milk',fn:()=>aMilk(i)});
 if(mine)btn.push({label:'Rename',fn:()=>aRename(i)},{label:'Butcher…',fn:()=>aButcher(i)});btn.push({label:'Close'});
 dlg({title:aName(o),body:'<img class="ficon big" src="'+aIcon(o)+'" alt="">'+body,buttons:btn})}
function aFeed(i,id){if(invCount(id)<1)return;let love=false;
 aEdit(i,q=>{love=false;q.fed=Date.now()+encFeedMs();if(!aBaby(q)&&Date.now()>=(q.bc||0)){q.lv=Date.now()+ANIM_LOVE;love=true}}).then(r=>{if(!r)return;invRemove(id,1);SFX.pick();const L=AL[i]||AV[i];if(L)emit(L.x*16,(L.y-1)*16,love?'heart':'leaf',6);
  toast(love?aName(r)+' is in the mood. Feed another adult '+FSP[r.sp].n.toLowerCase()+' nearby.':aName(r)+' is fed.','good');if(AL[i])AL[i].eat=1.5;uiDirty()})}
function aMilk(i){if(!bestTier('bucket')){toast('You need a Bucket to milk a cow.','bad');return}let ok=false;
 aEdit(i,q=>{ok=false;if(aBaby(q)||Date.now()<(q.pr||0))return false;q.pr=Date.now()+MILK_MS*(aNear(i,8,'wtrough').length?.7:1);ok=true}).then(r=>{if(!r||!ok){toast('Not ready to milk yet.','bad');return}gainOrDrop('milk',1,i%W,(i/W)|0);SFX.splash&&SFX.splash()})}
function aRename(i){const o=world.objs[i];dlg({title:'Name your animal',body:'<input id="aName" class="inp" maxlength="14" value="'+esc(o.nm||'')+'" placeholder="'+esc(FSP[o.sp].n)+'" style="width:100%;font-size:18px;padding:8px">',buttons:[{label:'Cancel'},{label:'Save',primary:1,fn:()=>{
 const v=(($('aName')||{}).value||'').trim().replace(/\s+/g,' ');if(v&&!/^[A-Za-z0-9 ]{1,14}$/.test(v)){toast('Use up to 14 letters, numbers or spaces.','bad');return}aEdit(i,q=>{if(v)q.nm=v;else delete q.nm}).then(r=>{if(r)toast(v?'Named '+v+'.':'Name removed.','good')})}}]});setTimeout(()=>{const e=$('aName');if(e)e.focus()},50)}
function aButcher(i){const o=world.objs[i],S=FSP[o.sp];dlg({title:'Butcher '+aName(o)+'?',body:'<p>This removes the animal for good and gives '+(aBaby(o)?'1 Raw Meat':S.meat+' Raw Meat'+(S.hide?', '+S.hide+' Boar Hide':'')+(S.feather?', '+S.feather+' Chicken Feathers':''))+'.</p>',buttons:[{label:'Keep it'},{label:'Butcher',fn:()=>{
 objTxn(i,q=>q.t==='fanimal'?'0':false).then(r=>{if(!r)return;const x=i%W,y=(i/W)|0;gainOrDrop('meat',aBaby(o)?1:S.meat,x,y);if(!aBaby(o)){if(S.hide)gainOrDrop('hide',S.hide,x,y);if(S.feather)gainOrDrop('cfeather',S.feather,x,y)}delete AL[i];delete AV[i]})}}]})}
{const _ia=interact;interact=function(t){const o=t&&t.o;
 if(t&&t.kind==='obj'&&o&&['fanimal','fgate','ftrough','nest'].includes(o.t)&&!chestUse(o,t.i)){toast('This belongs to '+(o.on||'another player')+'.','bad');SFX.error();return}
 if(t&&t.kind==='obj'&&o&&o.t==='fanimal'){if(o.sp==='cow'&&!aBaby(o)&&bestTier('bucket')&&Date.now()>=(o.pr||0)){aMilk(t.i);return}aMenu(t.i);return}
 if(t&&t.kind==='obj'&&o&&o.t==='fgate'){objTxn(t.i,q=>{q.op=q.op?0:1}).then(r=>{if(r)SFX.click()});p.cd=.3;return}
 if(t&&t.kind==='obj'&&o&&(o.t==='ftrough'||o.t==='nest')){o.items=o.items||Array(4).fill(null);chestIdx=t.i;openStorage(o,o.t==='nest'?'Chicken Nest':'Feeding Trough');return}
 return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'&&t.o){const o=t.o;
 if(o.t==='fanimal'&&FSP[o.sp]){if(!chestUse(o,t.i))return aName(o)+' ('+(o.on||'another player')+'\'s)';if(o.sp==='cow'&&!aBaby(o)&&bestTier('bucket')&&Date.now()>=(o.pr||0))return 'Milk '+aName(o);return 'Check '+aName(o)+(aBaby(o)?' ('+Math.round(aGrow(o)*100)+'% grown)':'')}
 if(o.t==='fgate')return (o.op?'Close':'Open')+' gate';if(o.t==='nest'){const n=(o.items||[]).reduce((a,q)=>a+(q?q.n:0),0);return n?'Collect '+n+' from the nest':'Chicken Nest (empty)'}if(o.t==='ftrough')return 'Fill Feeding Trough'}
 return _pf(t)}}
{const _pu=pickUp;pickUp=function(){const t=target;if(t&&t.kind==='obj'&&t.o&&t.o.t==='fanimal'){toast('Animals can\'t be picked up. Check it with action to feed, rename or butcher it.');return}
 if(t&&t.kind==='obj'&&t.o&&['fence','fgate','ftrough','wtrough','nest','ashelter'].includes(t.o.t)){const o=t.o;if(!gMine(o)){toast('This belongs to '+(o.on||'another player')+'.','bad');return}
  if((o.items||[]).some(Boolean)){toast('Empty it first.','bad');return}objTxn(t.i,()=> '0').then(r=>{if(r){invAdd(o.t,1);SFX.pick();toast('Picked up '+ITEMS[o.t].n+'.');uiDirty()}});return}_pu()}}
// ---- the animals card on the Farm tab
function renderAnimalsCard(){const mine=world.objs.reduce((a,o,i)=>o&&o.t==='fanimal'&&gMine(o)&&FSP[o.sp]?a.concat(i):a,[]);
 const rows=mine.slice(0,40).map(i=>{const o=world.objs[i];const bc=Math.max(0,Math.ceil(((o.bc||0)-Date.now())/60000));return '<li style="list-style:none;margin-left:-18px"><img class="ficon" src="'+aIcon(o)+'" alt="">'+esc(aName(o))+' — '+FSP[o.sp].n+(aBaby(o)?' (baby, '+Math.round(aGrow(o)*100)+'%)':'')+' · hunger '+Math.round(aHunger(o))+'% · health '+Math.round(o.hp??100)+(aBaby(o)?'':bc?' · breed in '+bc+' min':' · can breed')+'</li>'}).join('');
 return '<div class="card"><h3>Your animals here ('+mine.length+')</h3>'+(rows?'<ul style="margin:0;padding-left:18px;font-size:13px">'+rows+'</ul>':'<p>No farm animals yet. General stores sell chicks, piglets and calves.</p>')+
  '<p style="color:var(--mute);font-size:13px">Feed two adults of the same kind (cows: Wheat · pigs: Carrots or Potatoes · chickens: any Seeds) close together to get a baby. Breeding then rests for 5 minutes. Fences and gates keep them in; troughs, nests and shelters look after them.</p></div>'}
