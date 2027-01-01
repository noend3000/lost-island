/* ===== Iron Golem Spawner and patrol =====
   A placed Iron Golem Spawner keeps exactly one Iron Golem. Everything about that golem lives on the
   spawner object (saved with the world; in multiplayer the owner-protected world object):
     st  'off' (spawner disabled or just placed) | 'alive' | 'dead'
     gen  which golem this is (goes up by one at every respawn)
     hp, gx, gy  health and position;  rt  when a fallen golem comes back (ms);  en  spawner enabled
   Only its owner's game moves and fights with the golem (like animal companions); other players see it
   walk from the saved position. Spawning, death and respawning are transactions on the spawner, so one
   spawner can never have two golems, even with two tabs open or during slow synchronisation. */
const IG_R=25,IG_HP=420,IG_ATK=34,IG_CD=1.25,IG_SPD=1.9,IG_RESPAWN=30000,IG_SEE=9;
ITEMS.igspawn={n:'Iron Golem Spawner',k:'place',place:'igspawn',rare:1,d:'Creates one Iron Golem that guards 25 blocks around the spawner. When it falls, a new one is built 30 seconds later.'};
VALUE.igspawn=220;
OBJ.igspawn={n:'Iron Golem Spawner',solid:1,built:1,act:'Manage'};
RECIPES.push({id:'igspawn',cat:'Building',req:{ingot:24,stone:40,crystal:5,rope:3},st:'smelter',lvl:10});
SP.igspawn=o=>['igs'+(o.en===0?0:1)+(o.st==='dead'?1:0),16,18,c=>{R(c,1,15,14,3,'rgba(0,0,0,.25)');R(c,2,4,12,12,'#5d6470');R(c,2,4,12,1,'#8a93a3');R(c,2,15,12,1,'#3c424c');
 R(c,1,7,1,6,'#454b55');R(c,14,7,1,6,'#454b55');R(c,4,1,8,3,'#6f7785');R(c,5,0,6,1,'#9aa3b3');for(const [x,y] of [[3,5],[12,5],[3,14],[12,14]])R(c,x,y,1,1,'#b8c0cc');
 const on=o.en!==0,core=!on?'#3a3f48':o.st==='dead'?'#ff8a4a':'#ffd45e';R(c,5,7,6,6,'#2a2f37');R(c,6,8,4,4,core);R(c,7,9,2,2,on?'#fff6c8':'#50565f');
 R(c,4,13,8,1,'#7b8493');R(c,6,1,1,2,'#2a2f37');R(c,9,1,1,2,'#2a2f37')}];
function igSprite(f,atk,hurt){return spr('igol'+f+(atk?1:0)+(hurt?1:0),24,28,c=>{const b=f===1?1:f===2?-1:0,body=hurt?'#e8d2cc':'#9aa1ab',dark=hurt?'#c9aaa2':'#737a85',lite=hurt?'#fff':'#c3c9d1';
 R(c,5,25,14,3,'rgba(0,0,0,.28)');
 R(c,7,19+Math.max(0,b),4,6-Math.max(0,b),dark);R(c,13,19+Math.max(0,-b),4,6-Math.max(0,-b),dark); // heavy legs
 R(c,5,9,14,11,body);R(c,5,9,14,1,lite);R(c,6,13,12,1,dark);R(c,8,15,8,1,dark);R(c,9,10,2,2,'#6b8f4e');R(c,15,16,2,2,'#6b8f4e'); // big iron body, a little moss
 if(atk){R(c,1,2,4,9,dark);R(c,19,2,4,9,dark);R(c,1,1,4,2,lite);R(c,19,1,4,2,lite)} // arms raised to smash
 else{R(c,1,10+b,4,11,dark);R(c,19,10-b,4,11,dark);R(c,1,19+b,4,3,'#5f6670');R(c,19,19-b,4,3,'#5f6670')} // long strong arms
 R(c,7,1,10,8,body);R(c,7,1,10,1,lite);R(c,11,5,2,4,dark); // head and nose
 R(c,8,3,2,2,'#ffdf6b');R(c,14,3,2,2,'#ffdf6b');R(c,8,3,1,1,'#fff7cf');R(c,14,3,1,1,'#fff7cf'); // glowing eyes
 R(c,9,7,6,1,'#5f6670')})}
ICON.igspawn=c=>{c.drawImage(objSprite({t:'igspawn',en:1,st:'alive'}),0,-1)};
// ---- helpers
const igHome=i=>({x:(i%W)+.5,y:((i/W)|0)+.6});
const igWalk=(x,y)=>inb(x,y)&&!solidAt(x,y)&&!WATERG[world.g[I(x,y)]];
function igSpawnSpot(i){const sx=i%W,sy=(i/W)|0;for(const [dx,dy] of [[0,1],[1,1],[-1,1],[1,0],[-1,0],[0,-1],[0,2],[2,0],[-2,0]])if(igWalk(sx+dx,sy+dy))return {x:sx+dx+.5,y:sy+dy+.75};return {x:sx+.5,y:sy+1.75}}
function igPath(i,fx,fy,tx,ty){const sx=i%W,sy=(i/W)|0,B=IG_R+3,ok=(x,y)=>Math.abs(x-sx)<=B&&Math.abs(y-sy)<=B&&igWalk(x,y);
 const s0=I(Math.floor(fx),Math.floor(fy)),goal=I(tx,ty);if(!ok(tx,ty))return null;if(s0===goal)return [];const prev=new Map([[s0,-1]]),q=[s0];let n=0;
 while(q.length&&n++<6000){const c=q.shift();if(c===goal){const out=[];let k=c;while(k!==s0){out.push([k%W+.5,((k/W)|0)+.6]);k=prev.get(k)}return out.reverse()}
  const cx=c%W,cy=(c/W)|0;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const nx=cx+dx,ny=cy+dy,k=I(nx,ny);if(!prev.has(k)&&ok(nx,ny)){prev.set(k,c);q.push(k)}}}return null}
const IGL={}; // owner's live golems by spawner tile
const IGV={}; // what other players (and idle views) show
const IG_SESS=Math.random().toString(36).slice(2,10);
let igThreat=null;
{const _hp=hurtPlayer;hurtPlayer=function(d,e){if(e&&e.t&&!e.pet)igThreat={e,t:T};return _hp(d,e)}}
{const _at=attack;attack=function(e){if(e&&!e.pet)igThreat={e,t:T};return _at(e)}}
function igMine(o){return golemMine(o)}
function igSync(i,force){const o=world.objs[i],L=IGL[i];if(!o||!L)return;const now=Date.now();
 const moved=Math.hypot((o.gx||0)-L.x,(o.gy||0)-L.y)>.25,hpc=Math.round(o.hp||0)!==Math.round(L.hp);
 if(!force&&!(moved||hpc||L.atkNew)&&now-(L.lastSync||0)<8000)return;if(!force&&now-(L.lastSync||0)<900)return;
 o.gx=+L.x.toFixed(2);o.gy=+L.y.toFixed(2);o.hp=Math.max(0,Math.round(L.hp));if(L.atkNew){o.at=(o.at|0)+1;L.atkNew=0}o.ss=IG_SESS;o.hb=now;L.lastSync=now;
 if(mp.active)gCommit([i])}
// ---- life cycle (transactions on the spawner)
function igSetState(i,fn,why){const L=IGL[i]||{};if(L.txn)return Promise.resolve(null);(IGL[i]=L).txn=1;return objTxn(i,o=>{if(o.t!=='igspawn')return false;return fn(o)}).finally(()=>{const l=IGL[i];if(l)l.txn=0})}
function igSpawn(i,respawn){const sp=igSpawnSpot(i);return igSetState(i,o=>{if(o.en===0)return false;if(o.st==='alive')return false;if(respawn&&!(o.st==='dead'&&Date.now()>=(o.rt||0)))return false;
  o.st='alive';o.gen=(o.gen|0)+1;o.hp=IG_HP;o.gx=sp.x;o.gy=sp.y;o.rt=0;o.ss=IG_SESS;o.hb=Date.now()}).then(r=>{if(r&&r.st==='alive'){IGL[i]={x:r.gx,y:r.gy,hp:r.hp,gen:r.gen,anim:0,wait:1,path:null,lastSync:Date.now()};emit(r.gx*16,(r.gy-.8)*16,'spark',14);SFX.craft&&SFX.craft();if(respawn)toast('A new Iron Golem was built at your spawner.','good')}return r})}
function igDie(i){const L=IGL[i];if(!L||L.dying)return;L.dying=1;const gen=L.gen,x=L.x,y=L.y;emit(x*16,(y-.8)*16,'smoke',18);shake=Math.max(shake,.2);
 // mark it dead first; the respawn time is stored with it, so only one replacement can ever be built
 igSetState(i,o=>{if(o.st!=='alive'||(o.gen|0)!==gen)return false;o.st='dead';o.hp=0;o.rt=Date.now()+IG_RESPAWN;o.gx=+x.toFixed(2);o.gy=+y.toFixed(2)}).then(r=>{delete IGL[i];if(r)toast('Your Iron Golem fell. A new one will be built in '+IG_RESPAWN/1000+' seconds.','bad')})}
// ---- the owner's golem: patrol, defend, return
function igPickTarget(i,L){const h=igHome(i),inR=e=>Math.hypot(e.x-h.x,e.y-h.y)<=IG_R,live=e=>e&&ents.includes(e)&&!e.pet&&e.hp>0&&ENTD[e.t]&&ENTD[e.t].hostile&&!((e.calm||0)>T);
 if(L.tgt&&live(L.tgt)&&inR(L.tgt))return L.tgt;
 if(igThreat&&T-igThreat.t<8&&live(igThreat.e)&&inR(igThreat.e)&&Math.hypot(igThreat.e.x-L.x,igThreat.e.y-L.y)<IG_SEE*1.6)return igThreat.e;
 let best=null,bd=IG_SEE;for(const e of ents){if(!live(e)||!inR(e))continue;const d=Math.hypot(e.x-L.x,e.y-L.y);if(d<bd){bd=d;best=e}}return best}
function igHostilePlayer(i,L){if(!mp.active||typeof PVP==='undefined'||!PVP.lastHitBy||Date.now()-PVP.lastHitAt>8000)return null;const o=mp.others[PVP.lastHitBy];if(!o||o.w!==world.id||!(o.h>0)||o.bag)return null;
 const h=igHome(i);if(Math.hypot(o.x-h.x,o.y-h.y)>IG_R)return null;return o}
function igMove(L,tx,ty,dt,sp){const dx=tx-L.x,dy=ty-L.y,d=Math.hypot(dx,dy);if(d<.05)return true;const st=Math.min(d,sp*dt),mx=dx/d*st,my=dy/d*st;let moved=false;
 if(igWalk(Math.floor(L.x+mx),Math.floor(L.y)))L.x+=mx,moved=true;if(igWalk(Math.floor(L.x),Math.floor(L.y+my)))L.y+=my,moved=true;
 L.mv=1;L.anim+=dt;if(Math.abs(dx)>.02)L.dir=dx<0?-1:1;if(Math.random()<dt*1.5)emit(L.x*16,L.y*16,'dust',1);return moved&&d<=st+.01}
function igFollow(L,dt,sp){if(!L.path||!L.path.length)return true;const [tx,ty]=L.path[0];if(igMove(L,tx,ty,dt,sp)||Math.hypot(tx-L.x,ty-L.y)<.08)L.path.shift();return !L.path.length}
function igHit(i,L,e){const dmg=Math.round(IG_ATK*(.9+Math.random()*.2));e.hp-=dmg;e.hurt=.25;e.angry=8;e.kx=(e.x-L.x)*1.5;e.ky=(e.y-L.y)*1.5;floatText(e.x*16,(e.y-1.1)*16,'-'+dmg,'#ffd45e');
 emit(e.x*16,(e.y-.5)*16,'spark',8);shake=Math.max(shake,.12);SFX.hit&&SFX.hit();if(e.hp<=0){killEnt(e);L.tgt=null}else{const td=ENTD[e.t];if(T>(e.pcd||0)&&Math.hypot(e.x-L.x,e.y-L.y)<2.2){e.pcd=T+(td.cd||1.2)*1.4;igHurt(i,L,(td.dmg||5)*(td.boss?.8:1))}}}
function igHurt(i,L,d){const real=Math.max(1,Math.round(d*.7));L.hp-=real;L.hurt=.25;L.lastHurt=T;floatText(L.x*16,(L.y-1.8)*16,'-'+real,'#ff9a9a');if(L.hp<=0)igDie(i)}
async function igPvpHit(o){const me=acct.user.uid;try{await fbD.update(RR('rooms/'+mp.rid),{['hits/'+o.uid+'/'+me]:{d:40,t:TSV(),w:world.id},['acd/'+me]:TSV()});o.hitFx=.3;SFX.hit&&SFX.hit();floatText(o.x*16,(o.y-1.7)*16,'-40','#ffd45e')}
 catch(err){const prot=typeof protOf==='function'&&protOf(o.uid);floatText(o.x*16,(o.y-1.7)*16,prot?'Protected':'Blocked','#ffe58a')}}
function igBrain(i,o,L,dt){const h=igHome(i),dHome=Math.hypot(L.x-h.x,L.y-h.y);L.mv=0;if(L.atkA>0)L.atkA-=dt;if(L.hurt>0)L.hurt-=dt;
 // creatures next to the golem hit it too
 for(const e of ents){if(e.pet||!ENTD[e.t]||!ENTD[e.t].hostile||e.hp<=0)continue;if(Math.hypot(e.x-L.x,e.y-L.y)<1.15&&T>(e.gcd||0)&&(e.angry>0||e===L.tgt)){e.gcd=T+(ENTD[e.t].cd||1.2)*1.6;igHurt(i,L,ENTD[e.t].dmg||5);if(!IGL[i])return}}
 // outside its area (pushed, or the spawner moved): walk back to the spawner, nothing else
 if(dHome>IG_R){L.tgt=null;L.mode='return';if(!L.path||!L.path.length||L.pathGoal!=='home'){const sp=igSpawnSpot(i);L.path=igPath(i,L.x,L.y,Math.floor(sp.x),Math.floor(sp.y))||[[sp.x,sp.y]];L.pathGoal='home'}igFollow(L,dt,IG_SPD*1.2);return}
 if(L.mode==='return'&&dHome>IG_R-3){igFollow(L,dt,IG_SPD*1.2);if(!L.path||!L.path.length)L.mode='';return}
 L.mode='';
 const pl=igHostilePlayer(i,L);
 if(pl){const d=Math.hypot(pl.x-L.x,pl.y-L.y);if(d>1.3)igMove(L,pl.x,pl.y,dt,IG_SPD*1.15);else L.dir=pl.x<L.x?-1:1;
  if(d<1.8&&T>(L.acd||0)){L.acd=T+IG_CD*1.3;L.atkA=.35;L.atkNew=1;igPvpHit(pl)}L.path=null;return}
 const tgt=igPickTarget(i,L);L.tgt=tgt;
 if(tgt){const d=Math.hypot(tgt.x-L.x,tgt.y-L.y),reach=1.45+(ENTD[tgt.t].size||0);
  // chase only inside the area: never step past the boundary
  const nx=L.x+(tgt.x-L.x)*.2,ny=L.y+(tgt.y-L.y)*.2;if(d>reach-.2&&Math.hypot(nx-h.x,ny-h.y)<=IG_R){const x0=L.x,y0=L.y;igMove(L,tgt.x,tgt.y,dt,IG_SPD*1.3);if(Math.hypot(L.x-x0,L.y-y0)<.001){const p2=igPath(i,L.x,L.y,Math.floor(tgt.x),Math.floor(tgt.y));if(p2&&p2.length)igMove(L,p2[0][0],p2[0][1],dt,IG_SPD*1.3)}}
  else L.dir=tgt.x<L.x?-1:1;
  if(d<=reach&&T>(L.acd||0)){L.acd=T+IG_CD;L.atkA=.35;L.atkNew=1;later(()=>{if(IGL[i]===L&&ents.includes(tgt))igHit(i,L,tgt)},.15)}
  L.path=null;L.lastFight=T;return}
 // patrol: walk to a spot inside the area, stop and look around, pick another
 if(T-(L.lastFight||-99)>6&&L.hp<IG_HP)L.hp=Math.min(IG_HP,L.hp+IG_HP*.02*dt);
 if(L.wait>0){L.wait-=dt;if(Math.random()<dt*.8)L.dir=-(L.dir||1);return}
 if(!L.path||!L.path.length){let pth=null;for(let k=0;k<14&&!pth;k++){const wide=Math.random()<.3,a=Math.random()*Math.PI*2,r=wide?6+Math.random()*(IG_R-8):3+Math.random()*9,bx=wide||k>=10?h.x:L.x,by=wide||k>=10?h.y:L.y,tx=Math.floor(bx+Math.cos(a)*r),ty=Math.floor(by+Math.sin(a)*r); // short walks from where it stands
   if(Math.hypot(tx+.5-h.x,ty+.5-h.y)>IG_R-1)continue;pth=igPath(i,L.x,L.y,tx,ty);if(pth&&pth.length>40)pth=pth.slice(0,40)}
  L.path=pth;L.pathGoal='patrol';L.stuckT=0;L.stuckAt=[L.x,L.y];if(!pth){L.wait=1.5;return}}
 const done=igFollow(L,dt,IG_SPD);
 L.stuckT=(L.stuckT||0)+dt;if(L.stuckT>1.6){if(Math.hypot(L.x-L.stuckAt[0],L.y-L.stuckAt[1])<.15)L.path=null;L.stuckT=0;L.stuckAt=[L.x,L.y]} // never get stuck on a wall
 if(done){L.path=null;L.wait=1.2+Math.random()*2.8}}
let igList_=[],igScanT=0;
function igTick(dt){if(!world||mode!=='play')return;igScanT-=dt;if(igScanT<=0){igScanT=1;igList_=[];for(let i=0;i<world.objs.length;i++){const o=world.objs[i];if(o&&o.t==='igspawn')igList_.push(i)}
  for(const k in IGL)if(!world.objs[k]||world.objs[k].t!=='igspawn')delete IGL[k];for(const k in IGV)if(!world.objs[k]||world.objs[k].t!=='igspawn')delete IGV[k]}
 const now=Date.now();
 for(const i of igList_){const o=world.objs[i];if(!o||o.t!=='igspawn')continue;
  const other=mp.active&&o.ss&&o.ss!==IG_SESS&&now-(o.hb||0)<20000; // runs on the owner's other tab/device
  if(!igMine(o)||other||dead){delete IGL[i];igView(i,o,dt);continue}
  delete IGV[i];
  if(o.en===0){if(o.st==='alive'&&!(IGL[i]&&IGL[i].txn)){const L=IGL[i];if(L)emit(L.x*16,(L.y-.8)*16,'smoke',10);igSetState(i,q=>{if(q.st!=='alive')return false;q.st='off';q.hp=0}).then(()=>{delete IGL[i]})}continue}
  if(o.st==='off'||o.st==null){if(!(IGL[i]&&IGL[i].txn))igSpawn(i,false);continue}
  if(o.st==='dead'){if(now>=(o.rt||0)&&!(IGL[i]&&IGL[i].txn))igSpawn(i,true);continue}
  let L=IGL[i];
  if(!L||L.gen!==(o.gen|0)){if(L&&L.txn)continue;L=IGL[i]={x:o.gx??igSpawnSpot(i).x,y:o.gy??igSpawnSpot(i).y,hp:o.hp>0?o.hp:IG_HP,gen:o.gen|0,anim:0,wait:.5,path:null,lastSync:0}}
  if(L.dying||L.txn)continue;
  igBrain(i,o,L,dt);if(IGL[i]===L&&!L.dying)igSync(i)}}
// other players see the golem walk to where its owner's game last put it (never a jump unless it was just built)
function igView(i,o,dt){if(o.st!=='alive'||o.en===0){delete IGV[i];return}let v=IGV[i];if(!v||v.gen!==o.gen){v=IGV[i]={x:o.gx,y:o.gy,gen:o.gen,anim:0,at:o.at|0,hp:o.hp}}
 const dx=(o.gx??v.x)-v.x,dy=(o.gy??v.y)-v.y,d=Math.hypot(dx,dy);v.mv=d>.05;if(d>.05){const st=Math.min(d,Math.max(IG_SPD,d*1.2)*dt);v.x+=dx/d*st;v.y+=dy/d*st;v.anim+=dt;if(Math.abs(dx)>.02)v.dir=dx<0?-1:1}
 if((o.at|0)!==v.at){v.at=o.at|0;v.atkA=.35}if(v.atkA>0)v.atkA-=dt;if((o.hp|0)<(v.hp|0))v.hurt=.25;v.hp=o.hp;if(v.hurt>0)v.hurt-=dt}
{const _u=update;update=function(dt){_u(dt);try{igTick(dt)}catch(e){console.warn('iron golem',e)}}}
// ---- drawing (sorted with players, creatures and Stone Golems)
function igListAdd(list,x0,x1,y0,y1){if(mode!=='play'||!world)return;for(const k in IGL){const L=IGL[k];if(L.x>x0-2&&L.x<x1+2&&L.y>y0-2&&L.y<y1+3)list.push([L.y,5,+k])}for(const k in IGV){const v=IGV[k];if(v.x>x0-2&&v.x<x1+2&&v.y>y0-2&&v.y<y1+3)list.push([v.y,5,+k])}}
function igDraw(c,i){const L=IGL[i]||IGV[i],o=world.objs[i];if(!L||!o)return;const f=L.mv?(Math.floor(L.anim*4)%2?1:2):0,sp=igSprite(f,L.atkA>0,L.hurt>0);
 c.save();const px=Math.round(L.x*16),py=Math.round(L.y*16);if((L.dir||1)<0){c.translate(px,0);c.scale(-1,1);c.translate(-px,0)}c.drawImage(sp,px-12,py-26);c.restore();
 const hp=IGL[i]?L.hp:o.hp;if(hp<IG_HP){R(c,px-10,py-31,20,3,'#2a1a1a');R(c,px-10,py-31,Math.max(0,Math.round(20*hp/IG_HP)),3,hp>IG_HP*.35?'#8fd16a':'#ff6b5d')}}
// ---- placing, managing, picking up
{const _pb=placeBuild;placeBuild=function(){const b=build,id=b&&b.id;const bt=id==='igspawn'?buildTarget():null;const was=bt?world.objs[I(bt.x,bt.y)]:null;_pb();
 if(id!=='igspawn'||!bt||!inb(bt.x,bt.y))return;const i=I(bt.x,bt.y),o=world.objs[i];if(!o||o===was||o.t!=='igspawn')return;
 if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}o.en=1;o.st='off';o.gen=0;o.hp=0;
 banner('Iron Golem Spawner','Guarding 25 blocks','Your Iron Golem is being built. Talk to the spawner to see its status.');if(mp.active)gCommit([i])}}
{const _ia=interact;interact=function(t){const o=t&&t.o;if(t&&t.kind==='obj'&&o&&o.t==='igspawn'){if(!igMine(o)){toast('This Iron Golem Spawner belongs to '+(o.on||'another player')+'.','bad');SFX.error();return}igMenu(t.i);return}return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'&&t.o&&t.o.t==='igspawn'){const o=t.o;if(!igMine(o))return 'Iron Golem Spawner ('+(o.on||'another player')+'\'s)';
  return 'Manage Iron Golem Spawner · '+(o.en===0?'Off':o.st==='alive'?'Golem on patrol':o.st==='dead'?'Rebuilding':'Starting')}return _pf(t)}}
{const _pu=pickUp;pickUp=function(){const t=target;if(t&&t.kind==='obj'&&t.o&&t.o.t==='igspawn'){const o=t.o,i=t.i;
  if(!igMine(o)){toast('This belongs to '+(o.on||'another player')+'.','bad');return}
  // removing the spawner stops respawning; its golem powers down where it stands
  objTxn(i,()=> '0').then(r=>{if(!r)return;const L=IGL[i];if(L)emit(L.x*16,(L.y-.8)*16,'smoke',16);delete IGL[i];delete IGV[i];invAdd('igspawn',1);SFX.pick();toast('Picked up the Iron Golem Spawner. Its golem powered down.');uiDirty()});return}
 _pu()}}
function igMenu(i){const o=world.objs[i];if(!o)return;const L=IGL[i],now=Date.now(),h=igHome(i);
 const st=o.en===0?'Spawner disabled (no golem)':o.st==='alive'?'On patrol'+(L&&L.tgt?' — fighting '+(ENTD[L.tgt.t].n||'a creature'):L&&L.mode==='return'?' — returning to the spawner':''):o.st==='dead'?'Fallen':'Being built';
 const hp=o.st==='alive'?Math.round(L?L.hp:o.hp||0):0,x=L?L.x:o.gx,y=L?L.y:o.gy;
 const resp=o.en===0?'Off':o.st==='dead'?'New golem in '+Math.max(0,Math.ceil(((o.rt||0)-now)/1000))+' s':o.st==='alive'?'Ready (30 s after it falls)':'Building now';
 const body='<p><b>Golem status:</b> '+st+'</p><p><b>Patrol radius:</b> '+IG_R+' blocks around the spawner</p>'+
  '<p><b>Health:</b> '+(o.st==='alive'?hp+' / '+IG_HP:'—')+'</p><p><b>Position:</b> '+(o.st==='alive'&&x!=null?Math.floor(x)+', '+Math.floor(y)+' ('+Math.round(Math.hypot(x-h.x,y-h.y))+' blocks from the spawner)':'—')+'</p>'+
  '<p><b>Respawn:</b> '+resp+'</p><p class="stock">It attacks hostile creatures inside its area and players who attack you there. It never attacks you or peaceful players.</p>';
 dlg({title:'Iron Golem Spawner',body,buttons:[{label:o.en===0?'Enable Spawner':'Disable Spawner',primary:o.en===0,fn:()=>{const on=o.en===0;objTxn(i,q=>{q.en=on?1:0;if(on&&q.st!=='alive'&&q.st!=='dead')q.st='off';if(!on&&q.st==='alive'){q.st='off';q.hp=0}}).then(r=>{if(r&&!on){const L=IGL[i];if(L&&L.x!=null)emit(L.x*16,(L.y-.8)*16,'smoke',10);delete IGL[i]}if(r)toast(on?'Spawner enabled. Building your Iron Golem.':'Spawner disabled. The golem powers down.','good');igMenu(i)})}},{label:'Refresh',fn:()=>igMenu(i)},{label:'Close'}]})}
