/* ===== Stone Golem automatic storage =====
   Master Storage Chest (input) -> Stone Golem walks -> Storage Boxes labelled with one exact item.
   Labels store the item's internal id (ITEMS key); the player picks it by its exact item name.
   Every deposit is one transfer: Master Chest and target box change together (in multiplayer
   with a single atomic multi-path update), so a disconnect can never duplicate or lose items.
   In multiplayer the golem, its Master Chest and labelled boxes carry the owner's uid ("ow");
   the database rules only let that uid change them. */
const GOLEM_R=14,GOLEM_SPD=2.2,MCH_SLOTS=16;
Object.assign(ITEMS,{
 mchest:{n:'Master Storage Chest',k:'place',place:'mchest',d:'Holds 16 stacks of unsorted items. A Stone Golem carries them into Storage Boxes labelled with each exact item name.'},
 golem:{n:'Stone Golem',k:'place',place:'golem',rare:1,d:'A friendly stone helper. Place it near your Master Storage Chest, then talk to it to start organizing.'}});
Object.assign(VALUE,{mchest:40,golem:150});
Object.assign(OBJ,{mchest:{n:'Master Storage Chest',solid:1,built:1,act:'Open'},golem:{n:'Stone Golem',built:1,act:'Talk to'}});
RECIPES.push({id:'mchest',cat:'Building',req:{wood:20,stone:15,ingot:4,crystal:1},lvl:4},
 {id:'golem',cat:'Building',req:{stone:40,ingot:10,crystal:3,rope:2},st:'smelter',lvl:6});
SP.mchest=o=>['mch'+(o.open?1:0),16,16,c=>{chestDraw(c,o.open,'#454a5e','#6a7290','#6ff0ff');R(c,6,9,4,3,'#2a2e3c');R(c,7,10,2,1,'#9ff8ff');R(c,2,8,1,1,'#9ff8ff');R(c,13,8,1,1,'#9ff8ff')}];
function golemSprite(f,carry){return spr('golem'+f+(carry?1:0),16,19,c=>{const b=f===1?1:0;
 R(c,4,17,8,2,'rgba(0,0,0,.25)');R(c,4,13+b,3,4-b,'#6d6a64');R(c,9,13-b,3,4+b,'#6d6a64'); // legs
 R(c,3,6,10,8,'#8c8880');R(c,3,6,10,1,'#a8a49b');R(c,4,12,8,2,'#77736c');R(c,5,9,2,2,'#77736c');R(c,10,8,1,3,'#77736c'); // body
 if(carry){R(c,1,7,2,4,'#7a766f');R(c,13,7,2,4,'#7a766f');R(c,2,5,12,2,'#7a766f')}else{R(c,1,8+b,2,5,'#7a766f');R(c,13,8-b,2,5,'#7a766f')} // arms
 R(c,4,1,8,6,'#9a968d');R(c,4,1,8,1,'#b5b1a7');R(c,5,3,2,2,'#7ff6ff');R(c,9,3,2,2,'#7ff6ff');R(c,6,6,4,1,'#5e5b55'); // head, glowing eyes, smile
 R(c,7,8,2,2,'#5fe0ff')})}
ICON.golem=c=>{c.drawImage(golemSprite(0,0),0,-2)};
ICON.mchest=c=>{c.drawImage(objSprite({t:'mchest'}),0,0)};
const golemMine=o=>!mp.active||!o.ow||(acct.user&&o.ow===acct.user.uid);
const gItems=o=>o.items||(o.items=Array(o.t==='mchest'?MCH_SLOTS:12).fill(null));
const gCount=(o,id)=>gItems(o).reduce((a,q)=>a+(q&&q.id===id?q.n:0),0);
function gSpace(o,id){const mx=maxStack(id);let f=0;for(const q of gItems(o))if(!q)f+=mx;else if(q.id===id&&mx>1)f+=mx-q.n;return f}
const gFull=(o,id)=>gSpace(o,id)<=0;
// ---- the storage room: boxes with an exact label near this Master Chest, owned by the same player
function gBoxes(mi,ow){const out=[],mx=mi%W,my=(mi/W)|0;
 for(let y=Math.max(0,my-GOLEM_R);y<=Math.min(H-1,my+GOLEM_R);y++)for(let x=Math.max(0,mx-GOLEM_R);x<=Math.min(W-1,mx+GOLEM_R);x++){const i=I(x,y),o=world.objs[i];
  if(o&&o.t==='box'&&o.lb&&ITEMS[o.lb]&&(!mp.active||o.ow===ow))out.push(i)}return out}
/* Smart priority for one exact item: boxes that already hold it come first, fullest first;
   empty labelled boxes are used only after all of those are full. */
function gPickBox(mi,ow,id){const c=gBoxes(mi,ow).filter(i=>world.objs[i].lb===id&&!gFull(world.objs[i],id));if(!c.length)return -1;
 c.sort((a,b)=>{const na=gCount(world.objs[a],id),nb=gCount(world.objs[b],id);if((na>0)!==(nb>0))return na>0?-1:1;return nb-na||a-b});return c[0]}
function gFindMaster(o,ai){if(o.mi>=0){const m=world.objs[o.mi];if(m&&m.t==='mchest'&&(!mp.active||m.ow===o.ow))return o.mi}
 let best=-1,bd=1e9;const ax=o.gx??(ai%W),ay=o.gy??((ai/W)|0);
 for(let y=Math.max(0,Math.floor(ay)-GOLEM_R);y<=Math.min(H-1,Math.floor(ay)+GOLEM_R);y++)for(let x=Math.max(0,Math.floor(ax)-GOLEM_R);x<=Math.min(W-1,Math.floor(ax)+GOLEM_R);x++){const m=world.objs[I(x,y)];
  if(m&&m.t==='mchest'&&(!mp.active||m.ow===o.ow)){const d=Math.hypot(x-ax,y-ay);if(d<bd){bd=d;best=I(x,y)}}}return best}
// ---- walking: a real path over walkable tiles, never a jump
const gWalk=(x,y)=>inb(x,y)&&!solidAt(x,y)&&!WATERG[world.g[I(x,y)]];
function gPath(fx,fy,ti){const tx=ti%W,ty=(ti/W)|0,goal=new Set();for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]])if(gWalk(tx+dx,ty+dy))goal.add(I(tx+dx,ty+dy));
 const s0=I(Math.floor(fx),Math.floor(fy));if(!goal.size)return null;if(goal.has(s0))return [];const prev=new Map([[s0,-1]]),q=[s0];
 while(q.length){const c=q.shift();if(goal.has(c)){const out=[];let k=c;while(k!==s0){out.push([k%W,(k/W)|0]);k=prev.get(k)}return out.reverse().slice(-60)}
  const cx=c%W,cy=(c/W)|0;if(Math.abs(cx-tx)>GOLEM_R+4||Math.abs(cy-ty)>GOLEM_R+4)continue;
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const nx=cx+dx,ny=cy+dy,n=I(nx,ny);if(!prev.has(n)&&gWalk(nx,ny)){prev.set(n,c);q.push(n)}}}
 return null}
// ---- saving: SP saves with the world; MP writes the changed tiles together in one atomic update
function gCommit(list){if(!mp.active||!mp.snapO)return Promise.resolve(true);const up={};
 for(const i of list){const str=mpStr(world.objs[i]);if(str.length>1000){toast('Too much to store in one object.','bad');return Promise.resolve(false)}mp.snapO[i]=str;up['obj/'+i]=str||'0'}
 return fbD.update(RR(mpWBase(world.id).replace(/\/$/,'')),up).then(()=>true).catch(e=>{console.warn('golem sync',e);toast('The golem\'s work could not be saved to the server.','bad');return false})}
// ---- the golem's work (runs on its owner's game only)
const GV={}; // anchor index -> live walking state {x,y,path,f,busy,goal}
function gAct(o,ai,t,list){o.act=t;return gCommit(list||[ai])}
function gStart(ai){const o=world.objs[ai];if(!o||o.t!=='golem')return;const mi=gFindMaster(o,ai);
 if(mi<0){toast('Place a Master Storage Chest within '+GOLEM_R+' tiles of your golem first.','bad');return}
 for(const k in GV){const g=world.objs[k];if(+k!==ai&&g&&g.t==='golem'&&g.run&&g.mi===mi){toast('Another golem already organizes that Master Storage Chest.','bad');return}}
 o.mi=mi;o.run=1;o.pz=0;o.cy=null;o.dst=-1;o.pth=[];o.miss=[];gAct(o,ai,'Checking Master Storage Chest…');GV[ai]=GV[ai]||{};GV[ai].goal='master';GV[ai].path=null;SFX.click()}
function gPause(ai,on){const o=world.objs[ai];if(!o)return;const v=GV[ai]||{};o.pz=on?1:0;if(v.x!=null){o.gx=+v.x.toFixed(2);o.gy=+v.y.toFixed(2)}
 if(on)o.pth=[];gAct(o,ai,on?'Paused.':(o.act==='Paused.'?'Checking Master Storage Chest…':o.act));if(!on){v.path=null;v.goal=o.cy?'box':'master'}}
function gStandAt(o,v){o.gx=+v.x.toFixed(2);o.gy=+v.y.toFixed(2)}
function gDepart(ai,o,v,ti,goal){const p2=gPath(v.x,v.y,ti);if(!p2){o.run=0;o.cy=null;gAct(o,ai,'I can\'t reach that chest. Clear a path for me.');toast(o.nm+' can\'t reach a chest. Clear a path.','bad');return}
 v.path=p2.map(([x,y])=>[x+.5,y+.75]);v.goal=goal;o.pth=p2;gStandAt(o,v);gCommit([ai])}
function gAtMaster(ai,o,v){const m=world.objs[o.mi];if(!m||m.t!=='mchest'){o.run=0;gAct(o,ai,'My Master Storage Chest is gone.');return}
 const ids=[...new Set(gItems(m).filter(Boolean).map(q=>q.id))];
 if(!ids.length){o.run=0;o.cy=null;o.pth=[];gStandAt(o,v);gAct(o,ai,o.done?'Organizing Complete!':'Master Storage Chest Empty.');if(o.done)toast(o.nm+': Organizing Complete!','good');o.done=0;return}
 for(const id of ids){const bi=gPickBox(o.mi,o.ow,id);
  if(bi<0){if(!(o.miss||[]).includes(id)){o.miss=(o.miss||[]).concat(id).slice(-20);const any=gBoxes(o.mi,o.ow).some(i=>world.objs[i].lb===id);toast(any?'All '+ITEMS[id].n+' chests are full.':'No chest found for '+ITEMS[id].n+'.','bad')}continue}
  const n=Math.min(gCount(m,id),gSpace(world.objs[bi],id),maxStack(id));if(n<=0)continue;
  o.cy={id,n};o.dst=bi;const k=gBoxes(o.mi,o.ow).filter(i=>world.objs[i].lb===id).sort((a,b)=>a-b).indexOf(bi)+1;
  o.act='Taking '+ITEMS[id].n+' to Storage… (filling '+ITEMS[id].n+' Chest '+k+')';gDepart(ai,o,v,bi,'box');return}
 // everything left has no chest with space
 o.run=0;o.cy=null;o.pth=[];gStandAt(o,v);const bx=gBoxes(o.mi,o.ow),full=ids.filter(id=>bx.some(i=>world.objs[i].lb===id)),none=ids.filter(id=>!full.includes(id));
 gAct(o,ai,(o.done?'Organizing Complete! ':'')+[none.length?'No Matching Chest Found for: '+none.map(id=>ITEMS[id].n).join(', ')+'.':'',full.length?'Chest Full: no space left for '+full.map(id=>ITEMS[id].n).join(', ')+'.':''].filter(Boolean).join(' '));o.done=0}
function gAtBox(ai,o,v){const bi=o.dst,m=world.objs[o.mi],b=world.objs[bi],c=o.cy;o.cy=null;
 if(!c||!m||m.t!=='mchest'||!b||b.t!=='box'||b.lb!==c.id){o.dst=-1;gAct(o,ai,'Checking Master Storage Chest…');v.goal='master';v.path=null;return}
 // the transfer itself: take from the Master Chest and put into this box in the same step
 let n=Math.min(c.n,gCount(m,c.id),gSpace(b,c.id));const before=n,mx=maxStack(c.id);
 const mI=gItems(m),bI=gItems(b);
 for(let k=mI.length-1;k>=0&&n>0;k--){const q=mI[k];if(!q||q.id!==c.id)continue;
  while(q.n>0&&n>0){let put=0;const dst=mx>1?bI.find(z=>z&&z.id===c.id&&z.n<mx):null;
   if(dst){put=Math.min(mx-dst.n,q.n,n);dst.n+=put}else{const j=bI.findIndex(z=>!z);if(j<0)break;put=mx>1?Math.min(mx,q.n,n):1;bI[j]=Object.assign({},q,{n:put})}
   q.n-=put;n-=put}
  if(q.n<=0)mI[k]=null;if(n>0&&!bI.some(z=>!z)&&!(mx>1&&bI.some(z=>z&&z.id===c.id&&z.n<mx)))break}
 const moved=before-n;o.done=1;o.dst=-1;emit(v.x*16,(v.y-.8)*16,'dust',6);SFX.pick();
 o.act=gFull(b,c.id)?'Chest Full. Searching for Another Chest…':'Sorting '+ITEMS[c.id].n+'… ('+moved+' stored)';gStandAt(o,v);o.pth=[];
 gCommit([ai,o.mi,bi]); // golem, Master Chest and box are saved together
 v.goal='master';v.path=null;v.lastBox=null}
function golemTick(dt){if(!world||mode!=='play')return;
 for(let ai=0;ai<world.objs.length;ai++){const o=world.objs[ai];if(!o||o.t!=='golem')continue;
  let v=GV[ai];if(!v)v=GV[ai]={x:o.gx??(ai%W+.5),y:o.gy??((ai/W|0)+.75),path:null,f:0};
  if(!o.nm)o.nm='Stone Golem';
  const mine=golemMine(o);
  if(!mine||!o.run||o.pz){ // remote viewers (and idle golems) walk along the shared path toward the saved spot
   const tgt=o.pth&&o.pth.length&&!mine?o.pth.map(([x,y])=>[x+.5,y+.75]):[[o.gx??v.x,o.gy??v.y]];
   if(!v.rp||v.rpSig!==JSON.stringify(tgt)){v.rp=tgt.slice();v.rpSig=JSON.stringify(tgt)}
   if(o.pz&&mine){v.moving=0;continue}
   gStep(v,v.rp,dt);continue}
  // owner simulation
  if(v.busy)continue;
  if(!v.path){if(v.goal==='box'&&o.cy&&o.dst>=0){gDepart(ai,o,v,o.dst,'box');continue}
   const m=world.objs[o.mi];if(!m||m.t!=='mchest'){o.run=0;gAct(o,ai,'My Master Storage Chest is gone.');continue}
   if(o.cy){o.cy=null}gDepart(ai,o,v,o.mi,'master');continue}
  if(gStep(v,v.path,dt)){v.path=null;v.busy=1;const goal=v.goal;
   later(()=>{v.busy=0;const g=world.objs[ai];if(!g||g.t!=='golem'||!g.run||g.pz)return;if(goal==='box')gAtBox(ai,g,v);else gAtMaster(ai,g,v)},.45)}}}
function gStep(v,path,dt){if(!path||!path.length){v.moving=0;return true}const [tx,ty]=path[0],dx=tx-v.x,dy=ty-v.y,d=Math.hypot(dx,dy),st=GOLEM_SPD*dt;
 v.moving=1;v.f+=dt;if(Math.abs(dx)>Math.abs(dy))v.dir=dx>0?3:2;else v.dir=dy>0?0:1;
 if(d<=st){v.x=tx;v.y=ty;path.shift();return !path.length}v.x+=dx/d*st;v.y+=dy/d*st;if(Math.random()<dt*2)emit(v.x*16,v.y*16,'dust',1);return false}
{const _u=update;update=function(dt){_u(dt);try{golemTick(dt)}catch(e){console.warn('golem',e)}}}
function golemDraw(c,ai){const o=world.objs[ai],v=GV[ai];if(!o||!v)return;const f=v.moving?(Math.floor(v.f*6)%2?1:2):0,bob=v.moving?0:Math.round(Math.sin(T*2+ai)*.6);
 const sp=golemSprite(f,o.cy&&golemMine(o)||(o.pth&&o.pth.length&&!golemMine(o)&&o.cy));c.drawImage(sp,Math.round(v.x*16-8),Math.round(v.y*16-18)+bob);
 const cy=o.cy;if(cy&&ITEMS[cy.id]){c.drawImage(icon(cy.id),Math.round(v.x*16-5),Math.round(v.y*16-27)+bob,10,10)}
 if(!o.run&&!v.moving&&Math.sin(T*1.3+ai)>.95)emit(v.x*16,(v.y-1.1)*16,'crystal',1)}
// golems are drawn where they walk, sorted with players and creatures
function golemList(list,x0,x1,y0,y1){if(mode!=='play'||!world)return;for(const k in GV){const o=world.objs[k],v=GV[k];if(!o||o.t!=='golem'){delete GV[k];continue}if(v.x>x0-2&&v.x<x1+2&&v.y>y0-2&&v.y<y1+3)list.push([v.y,4,+k])}}
// the golem's own tile is invisible; you talk to the golem where it stands
{const _ct=computeTarget;computeTarget=function(){const hid=[];for(const k in GV){const o=world.objs[k];if(o&&o.t==='golem'){hid.push([+k,o]);world.objs[k]=null}}
 let r;try{r=_ct()}finally{for(const [k,o] of hid)world.objs[k]=o}
 if(r&&r.kind==='ent')return r;const d=DIRS[p.dir],fx=p.x+d[0]*.6,fy=p.y-.2+d[1]*.6;let best=null,bd=1.15;
 for(const [k,o] of hid){const v=GV[k];const dd=Math.hypot(v.x-fx,v.y-.4-fy);if(dd<bd){bd=dd;best={kind:'obj',x:k%W,y:(k/W)|0,i:k,o}}}
 return best||r}}
// ---- ownership, placing, picking up
{const _pb=placeBuild;placeBuild=function(){const b=build,id=b&&b.id,pl=id&&ITEMS[id]&&ITEMS[id].place;const bt=pl?buildTarget():null;const was=bt?world.objs[I(bt.x,bt.y)]:null;_pb();
 if(!['box','mchest','golem'].includes(pl)||!inb(bt.x,bt.y))return;const i=I(bt.x,bt.y);if(!world.objs[i]||world.objs[i]===was||world.objs[i].t!==pl)return;const o=world.objs[i];

 if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}
 if(o.t==='mchest'){o.items=Array(MCH_SLOTS).fill(null);toast('Master Storage Chest placed. Put unsorted items in it, then talk to your Stone Golem.','good')}
 if(o.t==='golem'){o.nm='Stone Golem';o.gx=(i%W)+.5;o.gy=((i/W)|0)+.75;o.mi=-1;o.run=0;o.act='Waiting for orders.';GV[i]={x:o.gx,y:o.gy,f:0};const m=gFindMaster(o,i);if(m>=0)o.mi=m;
  banner('Stone Golem','Ready to organize',m>=0?'Talk to it and choose Start Organizing.':'Place a Master Storage Chest within '+GOLEM_R+' tiles, then talk to it.')}
 if(mp.active)gCommit([i])}}
// mark existing ones so a placement is recognised as new
{const _ew=ensureWorld;ensureWorld=function(...a){const r=_ew(...a);for(const k in GV)delete GV[k];return r}}
{const _pu=pickUp;pickUp=function(){const t=target;if(t&&t.kind==='obj'&&t.o&&['box','mchest','golem'].includes(t.o.t)){
  if(!golemMine(t.o)){toast('This belongs to '+(t.o.on||'another player')+'.','bad');return}
  if(t.o.t==='golem'&&t.o.run&&!t.o.pz){toast('Pause your golem before picking it up.','bad');return}
  if(t.o.t==='golem'){delete GV[t.i]}}
 _pu()}}
{const _ia=interact;interact=function(t){const o=t&&t.o;
 if(t&&t.kind==='obj'&&o&&(o.t==='box'||o.t==='mchest'||o.t==='golem')&&!golemMine(o)){toast('This '+OBJ[o.t].n+' belongs to '+(o.on||'another player')+'.','bad');SFX.error();return}
 if(t&&t.kind==='obj'&&o&&o.t==='mchest'){gItems(o);openStorage(o,'Master Storage Chest');return}
 if(t&&t.kind==='obj'&&o&&o.t==='golem'){golemMenu(t.i);return}
 return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'&&t.o){const o=t.o;
 if((o.t==='box'||o.t==='mchest'||o.t==='golem')&&!golemMine(o))return OBJ[o.t].n+' ('+(o.on||'another player')+'\'s)';
 if(o.t==='golem')return 'Talk to '+(o.nm||'Stone Golem')+' · '+(o.pz?'Paused':o.run?'Working':'Idle');
 if(o.t==='box'&&o.lb&&ITEMS[o.lb])return 'Open '+ITEMS[o.lb].n+' box ('+gCount(o,o.lb)+')'}
 return _pf(t)}}
// ---- golem control menu
function golemMenu(ai){const o=world.objs[ai];if(!o)return;const m=o.mi>=0?world.objs[o.mi]:null;
 const st=o.pz?'Paused':o.run?'Working':'Idle';const carry=o.cy&&ITEMS[o.cy.id]?' · carrying '+o.cy.n+' '+esc(ITEMS[o.cy.id].n):'';
 const boxes=(o.mi>=0?gBoxes(o.mi,o.ow):[]);const lbs=[...new Set(boxes.map(i=>world.objs[i].lb))];
 const body='<p><b>'+esc(o.nm||'Stone Golem')+'</b> · '+st+carry+'</p><p class="stock">'+esc(o.act||'Waiting for orders.')+'</p>'+
  '<p>Master Storage Chest: '+(m&&m.t==='mchest'?'linked ('+gItems(m).filter(Boolean).reduce((a,q)=>a+q.n,0)+' items waiting)':'none within '+GOLEM_R+' tiles')+'<br>Labelled Storage Boxes nearby: '+boxes.length+(lbs.length?' ('+lbs.map(id=>esc(ITEMS[id].n)).join(', ')+')':'')+'</p>';
 const b=[];if(!o.run)b.push({label:'Start Organizing',primary:1,fn:()=>gStart(ai)});
 else if(o.pz)b.push({label:'Resume Organizing',primary:1,fn:()=>gPause(ai,0)});else b.push({label:'Pause Organizing',fn:()=>gPause(ai,1)});
 b.push({label:'Check Sorting Status',fn:()=>golemStatus(ai)},{label:'View Unsorted Items',fn:()=>golemUnsorted(ai)},{label:'Rename Golem',fn:()=>golemRename(ai)},{label:'Close'});
 dlg({title:'Stone Golem',body,buttons:b})}
function golemStatus(ai){const o=world.objs[ai];if(!o)return;const mi=o.mi>=0?o.mi:gFindMaster(o,ai);const rows=[];
 if(mi>=0){const per={};for(const i of gBoxes(mi,o.ow)){const b=world.objs[i];(per[b.lb]=per[b.lb]||[]).push(i)}
  for(const id in per){per[id].sort((a,c)=>a-c);rows.push('<li><b>'+esc(ITEMS[id].n)+'</b>: '+per[id].map((i,k)=>'Chest '+(k+1)+' '+gCount(world.objs[i],id)+'/'+(gCount(world.objs[i],id)+gSpace(world.objs[i],id))).join(' · ')+'</li>')}}
 dlg({title:esc(o.nm||'Stone Golem')+' — status',body:'<p class="stock">'+esc(o.act||'Waiting for orders.')+'</p>'+(rows.length?'<ul>'+rows.join('')+'</ul>':'<p>No labelled Storage Boxes near the Master Storage Chest yet. Open a Storage Box and give it an item label.</p>'),buttons:[{label:'Back',fn:()=>golemMenu(ai)}]})}
function golemUnsorted(ai){const o=world.objs[ai];if(!o)return;const mi=o.mi>=0?o.mi:gFindMaster(o,ai),m=mi>=0?world.objs[mi]:null;
 if(!m||m.t!=='mchest'){dlg({title:'Unsorted items',body:'<p>No Master Storage Chest is linked.</p>',buttons:[{label:'Back',fn:()=>golemMenu(ai)}]});return}
 const tot={};for(const q of gItems(m))if(q)tot[q.id]=(tot[q.id]||0)+q.n;
 const rows=Object.keys(tot).map(id=>{const bi=gPickBox(mi,o.ow,id),any=gBoxes(mi,o.ow).some(i=>world.objs[i].lb===id);
  return '<li>'+tot[id]+' × <b>'+esc(ITEMS[id].n)+'</b> — '+(bi>=0?'has a chest':any?'all '+esc(ITEMS[id].n)+' chests are full':'no chest found for '+esc(ITEMS[id].n))+'</li>'});
 dlg({title:'Unsorted items',body:rows.length?'<ul>'+rows.join('')+'</ul>':'<p>Master Storage Chest Empty.</p>',buttons:[{label:'Back',fn:()=>golemMenu(ai)}]})}
function golemRename(ai){const o=world.objs[ai];if(!o)return;
 dlg({title:'Rename golem',body:'<p>Names can be 1 to 16 letters, numbers or spaces.</p><input id="golemName" class="inp" maxlength="16" value="'+esc(o.nm||'Stone Golem')+'" style="width:100%;font-size:18px;padding:8px">',buttons:[{label:'Cancel',fn:()=>golemMenu(ai)},{label:'Save name',primary:1,fn:()=>{
  const v=(($('golemName')||{}).value||'').trim().replace(/\s+/g,' ');if(!/^[A-Za-z0-9 ]{1,16}$/.test(v)){toast('Use 1 to 16 letters, numbers or spaces.','bad');return}o.nm=v;gCommit([ai]);toast('Your golem is now called '+v+'.','good');golemMenu(ai)}}]});
 setTimeout(()=>{const i=$('golemName');if(i){i.focus();i.select()}},50)}
// ---- exact item-name labels on Storage Boxes
const ITEM_NAME_ID={};for(const id in ITEMS){const k=ITEMS[id].n.toLowerCase();if(!(k in ITEM_NAME_ID))ITEM_NAME_ID[k]=id}
function labelFromName(v){v=String(v||'').trim().replace(/\s+/g,' ');return ITEM_NAME_ID[v.toLowerCase()]||null}
{const _rs=renderStorage;renderStorage=function(){const o=storageObj;let h=_rs();if(!o)return h;
 if(o.t==='mchest')return '<p class="stock">Put unsorted items here. Your Stone Golem carries each one to a Storage Box labelled with its exact item name.</p>'+h;
 if(o.t!=='box')return h;
 if(!document.getElementById('itemNames')){const dl=document.createElement('datalist');dl.id='itemNames';dl.innerHTML=Object.values(ITEMS).map(it=>it.n).filter((n,i,a)=>a.indexOf(n)===i).sort().map(n=>'<option value="'+esc(n)+'">').join('');document.body.appendChild(dl)}
 const lb=o.lb&&ITEMS[o.lb]?ITEMS[o.lb].n:'';
 return '<div class="card" style="margin-bottom:8px"><h3>Item label'+(lb?': '+esc(lb):'')+'</h3><p style="color:var(--mute);font-size:13px;margin:0 0 6px">A labelled box holds one exact item. Your Stone Golem fills it from the Master Storage Chest.</p>'+
  '<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="boxLabel" class="inp" list="itemNames" maxlength="40" placeholder="Exact item name, e.g. Wood" value="'+esc(lb)+'" style="flex:1;min-width:150px;padding:7px"><button class="btn sm" data-blabel="1">'+(lb?'Rename label':'Save label')+'</button>'+(lb?'<button class="btn sm coral" data-blabel="0">Remove label</button>':'')+'</div></div>'+h}}
$('pBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!s||!storageObj||b.dataset.blabel===undefined)return;e.stopImmediatePropagation();const o=storageObj;
 if(!golemMine(o)){toast('This box belongs to '+(o.on||'another player')+'.','bad');return}
 if(b.dataset.blabel==='0'){delete o.lb;toast('Label removed.','good');gCommitNear(o);renderPanel();return}
 const v=($('boxLabel')||{}).value,id=labelFromName(v);if(!id){toast('No item is called "'+String(v||'').trim()+'". Pick a name from the list.','bad');return}
 if(mp.active&&!o.ow){if(o.items&&o.items.some(Boolean)){toast('This shared box was placed before ownership existed. Empty it first to claim and label it.','bad');return}o.ow=acct.user.uid;o.on=mp.name||''}
 const other=(o.items||[]).filter(q=>q&&q.id!==id).length;o.lb=id;toast('Label set: '+ITEMS[id].n+(other?'. Move the other items out: this box should hold only '+ITEMS[id].n+'.':'.'),other?'bad':'good');gCommitNear(o);renderPanel()},true);
function gCommitNear(o){const i=world.objs.indexOf(o);if(i>=0)gCommit([i])}
// never mix item types in a labelled box, and keep others' boxes closed
$('pBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!s||!storageObj)return;const o=storageObj,d=b.dataset;
 if((d.st!==undefined||d.bs!==undefined)&&!golemMine(o)){e.stopImmediatePropagation();toast('This belongs to '+(o.on||'another player')+'.','bad');return}
 if(d.bs!==undefined&&o.t==='box'&&o.lb){const sl=s.inv[+d.bs];if(sl&&sl.id!==o.lb){e.stopImmediatePropagation();toast('This box is labelled '+ITEMS[o.lb].n+'. Put '+ITEMS[sl.id].n+' in the Master Storage Chest or another box.','bad')}}},true);
