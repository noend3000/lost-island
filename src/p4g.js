/* ===== Stone Golem automatic storage =====
   Master Storage Chest (input) -> Stone Golem walks -> Storage Boxes labelled with one exact item.
   Labels store the item's internal id (ITEMS key); the player picks it by its exact item name.
   Multiplayer: chests, the golem and labelled boxes carry the owner's uid ("ow"). The owner can let
   other players use a chest: the list lives at rooms/<id>/acl/<world>/<tile> and only the owner can
   change it. Every change to a chest's contents is a server transaction on that chest's latest copy,
   so two players (or a player and a golem) can never take the same items twice.
   A golem move is a two-step hand-off with a receipt: the Master Chest records what is being carried
   ("gc"), the box records the receipt ("gx"), then the Master Chest clears it. A disconnect at any
   point is finished safely the next time, without duplicating or losing items. */
const GOLEM_R=20,GOLEM_SPD=2.2,MCH_SLOTS=16;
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
/* Matching always uses the internal item id (ITEMS key). Names are only for people: a typed name
   is normalised (case, spaces, invisible characters) and looked up in the same ITEMS database
   that fills the item-name list. */
const normName=v=>String(v||'').normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
let _nameIdx=null,_nameIdxN=0;
function itemIdFromName(v){const n=Object.keys(ITEMS).length;if(!_nameIdx||_nameIdxN!==n){_nameIdx={};for(const id in ITEMS){const k=normName(ITEMS[id].n);if(!(k in _nameIdx))_nameIdx[k]=id}_nameIdxN=n}
 const k=normName(v);if(ITEMS[k])return k;return _nameIdx[k]||null}
const boxLabel=o=>{if(!o||!o.lb)return null;if(ITEMS[o.lb])return o.lb;return itemIdFromName(o.lb)}; // also reads a label saved as a name
function gBoxes(mi,ow){const out=[],mx=mi%W,my=(mi/W)|0;
 for(let y=Math.max(0,my-GOLEM_R);y<=Math.min(H-1,my+GOLEM_R);y++)for(let x=Math.max(0,mx-GOLEM_R);x<=Math.min(W-1,mx+GOLEM_R);x++){const i=I(x,y),o=world.objs[i];
  if(o&&o.t==='box'&&boxLabel(o)&&(!mp.active||o.ow===ow))out.push(i)}return out}
/* Smart priority for one exact item: boxes that already hold it come first, fullest first;
   empty labelled boxes are used only after all of those are full. */
function gPickBox(mi,ow,id){const c=gBoxes(mi,ow).filter(i=>boxLabel(world.objs[i])===id&&!gFull(world.objs[i],id));if(!c.length)return -1;
 c.sort((a,b)=>{const na=gCount(world.objs[a],id),nb=gCount(world.objs[b],id);if((na>0)!==(nb>0))return na>0?-1:1;return nb-na||a-b});return c[0]}
// every Storage Box with this label nearby, with why it can or can't be used (for the error log)
function gScan(mi,ow,id){const out=[],mx=mi%W,my=(mi/W)|0,R2=GOLEM_R+20;
 for(let y=Math.max(0,my-R2);y<=Math.min(H-1,my+R2);y++)for(let x=Math.max(0,mx-R2);x<=Math.min(W-1,mx+R2);x++){const i=I(x,y),o=world.objs[i];if(!o||o.t!=='box'||!o.lb)continue;const lid=boxLabel(o);if(lid!==id)continue;
  const far=Math.max(Math.abs(x-mx),Math.abs(y-my))>GOLEM_R,other=mp.active&&o.ow!==ow,free=gSpace(o,id);
  out.push({i,x,y,label:o.lb,lid,free,far,other,dist:Math.max(Math.abs(x-mx),Math.abs(y-my)),why:far?'too far from the Master Storage Chest ('+Math.max(Math.abs(x-mx),Math.abs(y-my))+' tiles, limit '+GOLEM_R+')':other?'belongs to '+(o.on||'another player'):free<=0?'full':'usable'})}return out}
// multiplayer: read the chests again from the server before deciding there is no chest or no space
async function gRefresh(mi){if(!mp.active||!mp.snapO)return;const mx=mi%W,my=(mi/W)|0,R2=GOLEM_R+2,list=[];
 for(let y=Math.max(0,my-R2);y<=Math.min(H-1,my+R2);y++)for(let x=Math.max(0,mx-R2);x<=Math.min(W-1,mx+R2);x++){const i=I(x,y),o=world.objs[i];if(o&&(o.t==='box'||o.t==='mchest'))list.push(i)}
 await Promise.all(list.map(i=>fbD.get(RR(mpWBase(world.id)+'obj/'+i)).then(sn=>{const v=sn.val();if(v==null)return;const o=v&&v!=='0'?JSON.parse(v):null;if(mpStr(world.objs[i])!==(o?v:'')){world.objs[i]=o;mp.snapO[i]=o?v:''}}).catch(e=>console.warn('refresh',e))))}
// ---- error log (kept on this device, newest first)
const GLOG_KEY='lostisland_golemlog';
function gLog(ai,e){try{const all=JSON.parse(localStorage.getItem(GLOG_KEY)||'{}'),k=(mp.active?mp.rid:'sp')+'/'+world.id+'/'+ai;e.t=Date.now();(all[k]=all[k]||[]).unshift(e);all[k]=all[k].slice(0,40);localStorage.setItem(GLOG_KEY,JSON.stringify(all))}catch(x){}}
function gLogGet(ai){try{return (JSON.parse(localStorage.getItem(GLOG_KEY)||'{}')[(mp.active?mp.rid:'sp')+'/'+world.id+'/'+ai])||[]}catch(x){return []}}
const gWait=ms=>new Promise(r=>setTimeout(r,ms));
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

// ---- golem tile saving (only its owner ever writes it)
function gCommit(list){if(!mp.active||!mp.snapO)return Promise.resolve(true);const up={};
 for(const i of list){const g=world.objs[i];if(g&&g.t==='golem'&&gMine(g)){g.ss=G_SESS;g.hb=Date.now()}}
 for(const i of list){const str=mpStr(world.objs[i]);if(str.length>1000){toast('Too much to store in one object.','bad');return Promise.resolve(false)}mp.snapO[i]=str;up['obj/'+i]=str||'0'}
 return fbD.update(RR(mpWBase(world.id).replace(/\/$/,'')),up).then(()=>true).catch(e=>{console.warn('golem sync',e);toast('The golem\'s work could not be saved to the server.','bad');return false})}
/* ---- chest transactions. fn edits a copy of the chest (in multiplayer: the server's latest copy)
   and returns false to cancel or '0' to remove it. Resolves to the new chest, or null if nothing changed. */
let chestBusy=0;
function objTxn(i,fn){objTxn.err=null;
 if(!mp.active||!mp.snapO){const o=world.objs[i];if(!o)return Promise.resolve(null);const r=fn(o);if(r===false)return Promise.resolve(null);if(r==='0'){world.objs[i]=null;return Promise.resolve({})}return Promise.resolve(o)}
 chestBusy++;
 return fbD.runTransaction(RR(mpWBase(world.id)+'obj/'+i),cur=>{const base=cur==null?mpStr(world.objs[i]):cur;if(!base||base==='0')return;let o;try{o=JSON.parse(base)}catch(e){return}
   const r=fn(o);if(r===false)return;if(r==='0')return '0';const str=mpStr(o);if(str.length>1000)return;return str},{applyLocally:false})
  .then(res=>{if(!res.committed)return null;const v=res.snapshot.val(),old=world.objs[i],o=v&&v!=='0'?JSON.parse(v):null;world.objs[i]=o;mp.snapO[i]=o?v:'';if(storageObj&&storageObj===old)storageObj=o;return o||{}})
  .catch(e=>{console.warn('chest',e);objTxn.err=String(e&&(e.code||e.message)||'error');if(objTxn.quiet)return null;toast(/PERMISSION/i.test(String(e&&(e.code||e.message)))?'You don\'t have access to that chest.':'That chest change could not be saved. Try again.','bad');return null})
  .finally(()=>{chestBusy--})}
function gAddItems(its,id,n,d,e){const mx=maxStack(id);let left=n;if(mx>1)for(const z of its)if(z&&z.id===id&&z.n<mx&&left){const a=Math.min(mx-z.n,left);z.n+=a;left-=a}
 while(left>0){const j=its.findIndex(z=>!z);if(j<0)break;const a=mx>1?Math.min(mx,left):1;its[j]={id,n:a};if(mx===1&&d!==undefined)its[j].d=d;if(mx===1&&e)its[j].e=e;left-=a}return n-left}
function gTakeItems(its,id,n){let left=n;for(let k=its.length-1;k>=0&&left>0;k--){const q=its[k];if(!q||q.id!==id||q.e)continue;const a=Math.min(q.n,left);q.n-=a;left-=a;if(!q.n)its[k]=null}return n-left}
const gTx=()=>Math.random().toString(36).slice(2,10);
// step 1: take one load out of the Master Chest and record it there as "being carried"
async function gPickup(mi,id,bi){const tx=gTx();let got=0,dd;
 const m=await objTxn(mi,o=>{got=0;dd=undefined;if(o.t!=='mchest'||o.gc)return false;const its=gItems(o),b=world.objs[bi];const want=Math.min(gItems(o).reduce((a,q)=>a+(q&&q.id===id&&!q.e?q.n:0),0),b?gSpace(b,id):0,maxStack(id));if(want<=0)return false;
  if(maxStack(id)===1){const k=its.findIndex(q=>q&&q.id===id&&!q.e);dd=its[k].d;its[k]=null;got=1}else got=gTakeItems(its,id,want);o.gc={id,n:got,to:bi,tx};if(dd!==undefined)o.gc.d=dd});
 return m&&got?{id,n:got,to:bi,tx,d:dd}:null}
// step 3: clear the record; anything the box could not take goes back into the Master Chest
async function gFinish(mi,c,put){let ok=0;await objTxn(mi,o=>{ok=0;if(!o.gc||o.gc.tx!==c.tx)return false;const left=c.n-put;
  if(left>0){const back=gAddItems(gItems(o),c.id,left,c.d);if(back<left){o.gc=Object.assign({},o.gc,{n:left-back,to:-1,tx:gTx()});return}}delete o.gc;ok=1});
 const m=world.objs[mi];return !(m&&m.gc)}
// step 2: put the load into the box with a receipt, so doing it twice never stores it twice
async function gDeposit(mi,c,res){let put=0,why='';
 for(let a=0;a<4;a++){objTxn.quiet=1;await objTxn(c.to,o=>{put=0;if(o.gx===c.tx){put=o.gp|0;why='already stored (receipt found)';return false}if(o.t!=='box'){why='the chest is gone';return false}
   if(boxLabel(o)!==c.id){why='the chest label changed to '+(o.lb||'nothing');return false}put=gAddItems(gItems(o),c.id,c.n,c.d);why=put<c.n?'chest filled up ('+put+' of '+c.n+' fit)':'';o.gx=c.tx;o.gp=put});objTxn.quiet=0;
  if(!objTxn.err)break;why='network problem: '+objTxn.err+' (retry '+(a+1)+')';await gWait(700*(a+1))}
 if(objTxn.err){if(res)res.why='could not reach the server ('+objTxn.err+'); the load stays recorded in the Master Storage Chest and is finished later';return -1}
 const b=world.objs[c.to];if(b&&b.gx===c.tx)put=b.gp|0;
 await gFinish(mi,c,put);if(res)res.why=why;return put}
// a load left "in transit" (disconnect, paused golem picked up): finish it safely
async function gSettle(mi){const m=world.objs[mi];if(!m||!m.gc)return true;const c=m.gc,b=c.to>=0?world.objs[c.to]:null;
 if(b&&b.gx===c.tx)return gFinish(mi,c,b.gp|0);return gFinish(mi,c,0)}
// ---- the golem's work (runs on its owner's game only)
const GV={}; // anchor index -> live walking state {x,y,path,f,busy,goal}
function gAct(o,ai,t,list){o.act=t;return gCommit(list||[ai])}
const gMine=golemMine;
function gStart(ai){const o=world.objs[ai];if(!o||o.t!=='golem')return;const mi=gFindMaster(o,ai);
 if(mi<0){toast('Place a Master Storage Chest within '+GOLEM_R+' tiles of your golem first.','bad');return}
 for(const k in GV){const g=world.objs[k];if(+k!==ai&&g&&g.t==='golem'&&g.run&&g.mi===mi){toast('Another golem already organizes that Master Storage Chest.','bad');return}}
 o.mi=mi;o.run=1;o.pz=0;o.cy=null;o.dst=-1;o.pth=[];o.miss=[];gAct(o,ai,'Checking Master Storage Chest…');GV[ai]=GV[ai]||{};GV[ai].goal='master';GV[ai].path=null;SFX.click()}
function gPause(ai,on){const o=world.objs[ai];if(!o)return;const v=GV[ai]||{};o.pz=on?1:0;if(v.x!=null){o.gx=+v.x.toFixed(2);o.gy=+v.y.toFixed(2)}
 if(on)o.pth=[];gAct(o,ai,on?'Paused.':(o.act==='Paused.'?'Checking Master Storage Chest…':o.act));if(!on){v.path=null;v.goal=o.cy?'box':'master'}}
function gStandAt(o,v){o.gx=+v.x.toFixed(2);o.gy=+v.y.toFixed(2)}
function gStop(ai,v,t){const o=world.objs[ai];if(!o)return;o.run=0;o.cy=null;o.pth=[];gStandAt(o,v);gAct(o,ai,t)}
function gDepart(ai,o,v,ti,goal){const p2=gPath(v.x,v.y,ti);if(!p2){gStop(ai,v,'I can\'t reach that chest. Clear a path for me.');toast(o.nm+' can\'t reach a chest. Clear a path.','bad');return}
 v.path=p2.map(([x,y])=>[x+.5,y+.75]);v.goal=goal;o.pth=p2;gStandAt(o,v);gCommit([ai])}
function gChestNo(o,id,bi){return gBoxes(o.mi,o.ow).filter(i=>boxLabel(world.objs[i])===id).sort((a,b)=>a-b).indexOf(bi)+1}
async function gAtMaster(ai,v,depth=0){let o=world.objs[ai];if(!o||depth>3)return;const mi=o.mi,m=world.objs[mi];
 if(!m||m.t!=='mchest'){gStop(ai,v,'My Master Storage Chest is gone.');return}
 if(m.gc){const c=Object.assign({},m.gc),b=c.to>=0?world.objs[c.to]:null; // an unfinished load from before
  if(b&&b.gx===c.tx){await gFinish(mi,c,b.gp|0);return gAtMaster(ai,v,depth+1)}
  let bi=(b&&b.t==='box'&&boxLabel(b)===c.id&&(!mp.active||b.ow===o.ow)&&gSpace(b,c.id)>0)?c.to:gPickBox(mi,o.ow,c.id);
  if(bi<0){const done=await gFinish(mi,c,0);if(!done){gStop(ai,v,'The Master Storage Chest is full: I can\'t put back '+c.n+' '+ITEMS[c.id].n+'.');return}return gAtMaster(ai,v,depth+1)}
  if(bi!==c.to){const tx=gTx();const ok=await objTxn(mi,q=>{if(!q.gc||q.gc.tx!==c.tx)return false;q.gc.to=bi;q.gc.tx=tx});if(!ok)return gAtMaster(ai,v,depth+1);c.to=bi;c.tx=tx}
  o=world.objs[ai];o.cy=c;o.dst=bi;o.act='Taking '+ITEMS[c.id].n+' to Storage… (filling '+ITEMS[c.id].n+' Chest '+gChestNo(o,c.id,bi)+')';gDepart(ai,o,v,bi,'box');return}
 const ids=[...new Set(gItems(m).filter(q=>q&&!q.e).map(q=>q.id))];
 if(!ids.length){const done=o.done,ench=gItems(m).some(q=>q&&q.e);o.done=0;gStop(ai,v,(done?'Organizing Complete!':'Master Storage Chest Empty.')+(ench?' Enchanted items stay in the Master Chest.':''));if(done)toast(o.nm+': Organizing Complete!','good');return}
 let refreshed=false;
 for(const id of ids){let bi=gPickBox(mi,o.ow,id);
  if(bi<0&&mp.active&&!refreshed){await gRefresh(mi);refreshed=true;o=world.objs[ai];if(!o)return;bi=gPickBox(mi,o.ow,id)} // never report from an old copy
  const scan=gScan(mi,o.ow,id),ch=scan.map(q=>({at:q.x+','+q.y,label:q.label,lid:q.lid,free:q.free,why:q.why}));
  if(bi<0){const usable=scan.filter(q=>!q.far&&!q.other),reason=!scan.length?'no Storage Box is labelled '+ITEMS[id].n+' (id '+id+')':!usable.length?'every '+ITEMS[id].n+' chest is unusable: '+scan.map(q=>q.why).join('; '):'all '+usable.length+' matching chest(s) are full';
   gLog(ai,{item:ITEMS[id].n,id,chests:ch,found:false,result:'not moved',why:reason});
   if(!(o.miss||[]).includes(id)){o.miss=(o.miss||[]).concat(id).slice(-20);toast(!scan.length?'No chest found for '+ITEMS[id].n+'.':!usable.length?ITEMS[id].n+': '+scan[0].why+'.':'All '+ITEMS[id].n+' chests are full.','bad')}continue}
  let c=null,tries=0,why='';
  while(!c&&tries<4){tries++;objTxn.quiet=1;c=await gPickup(mi,id,bi);objTxn.quiet=0;if(c)break;
   if(objTxn.err){why='network problem: '+objTxn.err;await gWait(700*tries);continue}
   // cancelled on purpose: someone changed a chest meanwhile; look again at fresh copies
   if(mp.active)await gRefresh(mi);o=world.objs[ai];if(!o)return;const m2=world.objs[mi];if(m2&&m2.gc){why='an earlier load is still being finished';break}
   if(!m2||!gCount(m2,id)){why='the items were taken out of the Master Storage Chest meanwhile';break}bi=gPickBox(mi,o.ow,id);if(bi<0){why='the chest filled up meanwhile';break}}
  gLog(ai,{item:ITEMS[id].n,id,chests:ch,found:true,to:bi>=0?(bi%W)+','+((bi/W)|0):'',free:bi>=0&&world.objs[bi]?gSpace(world.objs[bi],id):0,result:c?'picked up '+c.n:'not moved',why:c?'':why||'unknown',tries});
  if(!c){if(why.startsWith('network')||why.startsWith('an earlier')){gStop(ai,v,'Couldn\'t move '+ITEMS[id].n+': '+why+'. I\'ll try again when you start me.');return}continue}
  o=world.objs[ai];if(!o)return;
  o.cy=c;o.dst=bi;o.act='Taking '+ITEMS[id].n+' to Storage… (filling '+ITEMS[id].n+' Chest '+gChestNo(o,id,bi)+')';gDepart(ai,o,v,bi,'box');return}
 // everything left has no chest with space
 const bx=gBoxes(mi,o.ow),full=ids.filter(id=>bx.some(i=>boxLabel(world.objs[i])===id)),none=ids.filter(id=>!full.includes(id));const done=o.done;o.done=0;
 gStop(ai,v,(done?'Organizing Complete! ':'')+[none.length?'No Matching Chest Found for: '+none.map(id=>ITEMS[id].n).join(', ')+'.':'',full.length?'Chest Full: no space left for '+full.map(id=>ITEMS[id].n).join(', ')+'.':''].filter(Boolean).join(' '))}
async function gAtBox(ai,v){let o=world.objs[ai];const c=o&&o.cy;if(!c){v.goal='master';v.path=null;return}
 const res={},put=await gDeposit(o.mi,c,res);o=world.objs[ai];if(!o)return;const bx=world.objs[c.to];
 gLog(ai,{item:ITEMS[c.id].n,id:c.id,chests:[{at:(c.to%W)+','+((c.to/W)|0),label:bx&&bx.lb,lid:boxLabel(bx),free:bx?gSpace(bx,c.id):0}],found:true,result:put<0?'not stored yet':'stored '+put+' of '+c.n,why:res.why||''});
 if(put<0){gStop(ai,v,'Network problem: '+res.why+'.');return}o.cy=null;o.dst=-1;o.done=1;emit(v.x*16,(v.y-.8)*16,'dust',6);SFX.pick();
 const b=world.objs[c.to];o.act=put<=0?'Chest Full. Searching for Another Chest…':(b&&gFull(b,c.id)?'Chest Full. Searching for Another Chest…':'Sorting '+ITEMS[c.id].n+'… ('+put+' stored)');
 gStandAt(o,v);o.pth=[];gCommit([ai]);v.goal='master';v.path=null}
const G_SESS=Math.random().toString(36).slice(2,10);
function golemTick(dt){if(!world||mode!=='play')return;
 for(let ai=0;ai<world.objs.length;ai++){const o=world.objs[ai];if(!o||o.t!=='golem')continue;
  let v=GV[ai];if(!v)v=GV[ai]={x:o.gx??(ai%W+.5),y:o.gy??((ai/W|0)+.75),path:null,f:0};
  if(!o.nm)o.nm='Stone Golem';
  const mine=gMine(o);
  if(!mine||!o.run||o.pz){ // other players (and idle golems) walk along the shared path toward the saved spot
   const tgt=o.pth&&o.pth.length&&!mine?o.pth.map(([x,y])=>[x+.5,y+.75]):[[o.gx??v.x,o.gy??v.y]];const sig=JSON.stringify(tgt);
   if(!v.rp||v.rpSig!==sig){v.rp=(tgt.length===1&&v.rp&&v.rp.length?v.rp.concat(tgt):tgt.slice());v.rpSig=sig}
   if(o.pz&&mine){v.moving=0;continue}
   gStep(v,v.rp,dt);continue}
  if(mp.active&&o.ss&&o.ss!==G_SESS&&Date.now()-(o.hb||0)<30000){v.moving=0;continue} // running on your other device
  if(v.busy)continue;
  if(!v.path){if(v.goal==='box'&&o.cy&&o.dst>=0){gDepart(ai,o,v,o.dst,'box');continue}
   const m=world.objs[o.mi];if(!m||m.t!=='mchest'){gStop(ai,v,'My Master Storage Chest is gone.');continue}
   o.cy=null;gDepart(ai,o,v,o.mi,'master');continue}
  if(gStep(v,v.path,dt)){v.path=null;v.busy=1;const goal=v.goal;
   later(()=>{const g=world.objs[ai];if(!g||g.t!=='golem'||!g.run||g.pz){v.busy=0;return}
    (goal==='box'?gAtBox(ai,v):gAtMaster(ai,v)).catch(e=>console.warn('golem',e)).finally(()=>{v.busy=0})},.45)}}}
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
// ---- who may use a chest: its owner, plus players the owner allowed (multiplayer)
const ACL={key:null,unsub:null,map:{}};
const aclWk=()=>(!mp.meta||world.id===mp.meta.world)?'home':world.id;
const aclBase=()=>'rooms/'+mp.rid+'/acl/'+aclWk();
setInterval(()=>{const k=mp.active&&world&&mp.rid?mp.rid+'/'+aclWk():null;if(k===ACL.key)return;if(ACL.unsub){try{ACL.unsub()}catch(e){}ACL.unsub=null}ACL.map={};ACL.key=k;if(!k)return;
 try{ACL.unsub=fbD.onValue(RR(aclBase()),sn=>{ACL.map=sn.val()||{};if(!$('panel').hidden&&panelTab==='storage')renderPanel()},e=>console.warn('chest access',e))}catch(e){console.warn(e)}},800);
function chestUse(o,i){if(!mp.active||!o||!o.ow)return true;const me=acct.user&&acct.user.uid;if(o.ow===me)return true;if(i==null)i=world.objs.indexOf(o);const a=ACL.map[i];return !!(a&&a.ow===o.ow&&a.a&&a.a[me])}
const isChest=o=>o&&(o.t==='box'||o.t==='mchest');
function aclAllow(uid,idx){const me=acct.user.uid,up={};for(const i of idx){up[i+'/ow']=me;up[i+'/a/'+uid]=true}
 return fbD.update(RR(aclBase()),up).then(()=>{toast(vname(uid)+' can now use '+(idx.length>1?idx.length+' of your chests':'this chest')+'.','good');return true}).catch(e=>{console.warn(e);toast('The server refused the change ('+((e&&(e.code||e.message))||'error')+'). If you are the game owner, publish the latest database.rules.json.','bad');return false})}
function aclRemove(uid,i){return fbD.remove(RR(aclBase()+'/'+i+'/a/'+uid)).then(()=>toast(vname(uid)+' can no longer use this chest.','good')).catch(e=>toast('The server refused the change.','bad'))}
let chestIdx=-1; // tile of the chest open in the panel (its object is replaced when another player changes it)
function chestNow(){if(storageObj&&isChest(storageObj)&&chestIdx>=0){const o=world.objs[chestIdx];if(o&&o.t===storageObj.t){storageObj=o;return o}}return storageObj}
// ---- ownership, placing, picking up
{const _pb=placeBuild;placeBuild=function(){const b=build,id=b&&b.id,pl=id&&ITEMS[id]&&ITEMS[id].place;const bt=pl?buildTarget():null;const was=bt?world.objs[I(bt.x,bt.y)]:null;_pb();
 if(!['box','mchest','golem'].includes(pl)||!inb(bt.x,bt.y))return;const i=I(bt.x,bt.y);if(!world.objs[i]||world.objs[i]===was||world.objs[i].t!==pl)return;const o=world.objs[i];
 if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||'';fbD.remove(RR(aclBase()+'/'+i)).catch(()=>{})} // a fresh chest starts private
 if(o.t==='mchest'){o.items=Array(MCH_SLOTS).fill(null);toast('Master Storage Chest placed. Put unsorted items in it, then talk to your Stone Golem.','good')}
 if(o.t==='golem'){o.nm='Stone Golem';o.gx=(i%W)+.5;o.gy=((i/W)|0)+.75;o.mi=-1;o.run=0;o.act='Waiting for orders.';GV[i]={x:o.gx,y:o.gy,f:0};const m=gFindMaster(o,i);if(m>=0)o.mi=m;
  banner('Stone Golem','Ready to organize',m>=0?'Talk to it and choose Start Organizing.':'Place a Master Storage Chest within '+GOLEM_R+' tiles, then talk to it.')}
 if(mp.active)gCommit([i])}}
{const _ew=ensureWorld;ensureWorld=function(...a){const r=_ew(...a);for(const k in GV)delete GV[k];return r}}
{const _pu=pickUp;pickUp=function(){const t=target;if(t&&t.kind==='obj'&&t.o&&['box','mchest','golem'].includes(t.o.t)){const o=t.o,i=t.i;
  if(!gMine(o)){toast('This belongs to '+(o.on||'another player')+'.','bad');return}
  if(o.t==='golem'){if(o.run&&!o.pz){toast('Pause your golem before picking it up.','bad');return}
   const mi=o.mi;if(mi>=0&&world.objs[mi]&&world.objs[mi].gc){gSettle(mi).then(()=>toast('Your golem put its load back first. Pick it up again.','good'));return}delete GV[i]}
  if(isChest(o)&&mp.active){ // removing a chest is a transaction too, so items another player just stored are never lost
   if(chestBusy)return;if((o.items||[]).some(Boolean)||o.gc){toast('Empty it first.','bad');return}
   objTxn(i,q=>{if((q.items||[]).some(Boolean)||q.gc)return false;return '0'}).then(r=>{if(!r){toast('Someone just put something in it. Empty it first.','bad');return}
    fbD.remove(RR(aclBase()+'/'+i)).catch(()=>{});invAdd(o.t,1);SFX.pick();toast('Picked up '+ITEMS[o.t].n+'. Place it again from your bag.');uiDirty()});return}}
 _pu()}}
{const _ia=interact;interact=function(t){const o=t&&t.o;
 if(t&&t.kind==='obj'&&o&&o.t==='golem'&&!gMine(o)){toast('This Stone Golem belongs to '+(o.on||'another player')+'.','bad');SFX.error();return}
 if(t&&t.kind==='obj'&&isChest(o)&&!chestUse(o,t.i)){toast('This '+OBJ[o.t].n+' belongs to '+(o.on||'another player')+'. Ask them to let you use it.','bad');SFX.error();return}
 if(t&&t.kind==='obj'&&isChest(o))chestIdx=t.i;
 if(t&&t.kind==='obj'&&o&&o.t==='mchest'){gItems(o);if(o.gc&&gMine(o)){const busy=Object.keys(GV).some(k=>{const g=world.objs[k];return g&&g.t==='golem'&&g.mi===t.i&&g.run})||null;if(!busy)gSettle(t.i)}openStorage(o,'Master Storage Chest');return}
 if(t&&t.kind==='obj'&&o&&o.t==='golem'){golemMenu(t.i);return}
 return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'&&t.o){const o=t.o;
 if(o.t==='golem'&&!gMine(o))return 'Stone Golem ('+(o.on||'another player')+'\'s)';
 if(isChest(o)&&!chestUse(o,t.i))return OBJ[o.t].n+' ('+(o.on||'another player')+'\'s)';
 if(o.t==='golem')return 'Talk to '+(o.nm||'Stone Golem')+' · '+(o.pz?'Paused':o.run?'Working':'Idle');
 if(o.t==='box'&&o.lb&&ITEMS[o.lb])return 'Open '+ITEMS[o.lb].n+' box ('+gCount(o,o.lb)+')'+(gMine(o)?'':' · shared');
 if(isChest(o)&&!gMine(o))return 'Open '+OBJ[o.t].n+' · shared by '+(o.on||'its owner')}
 return _pf(t)}}
// ---- golem control menu
function golemMenu(ai){const o=world.objs[ai];if(!o)return;const m=o.mi>=0?world.objs[o.mi]:null;
 const st=o.pz?'Paused':o.run?'Working':'Idle';const carry=o.cy&&ITEMS[o.cy.id]?' · carrying '+o.cy.n+' '+esc(ITEMS[o.cy.id].n):'';
 const boxes=(o.mi>=0?gBoxes(o.mi,o.ow):[]);const lbs=[...new Set(boxes.map(i=>boxLabel(world.objs[i])))];
 const body='<p><b>'+esc(o.nm||'Stone Golem')+'</b> · '+st+carry+'</p><p class="stock">'+esc(o.act||'Waiting for orders.')+'</p>'+
  '<p>Master Storage Chest: '+(m&&m.t==='mchest'?'linked ('+gItems(m).filter(Boolean).reduce((a,q)=>a+q.n,0)+' items waiting)':'none within '+GOLEM_R+' tiles')+'<br>Labelled Storage Boxes nearby: '+boxes.length+(lbs.length?' ('+lbs.map(id=>esc(ITEMS[id].n)).join(', ')+')':'')+'</p>';
 const b=[];if(!o.run)b.push({label:'Start Organizing',primary:1,fn:()=>gStart(ai)});
 else if(o.pz)b.push({label:'Resume Organizing',primary:1,fn:()=>gPause(ai,0)});else b.push({label:'Pause Organizing',fn:()=>gPause(ai,1)});
 b.push({label:'Check Sorting Status',fn:()=>golemStatus(ai)},{label:'View Error Log',fn:()=>golemLog(ai)},{label:'View Unsorted Items',fn:()=>golemUnsorted(ai)},{label:'Rename Golem',fn:()=>golemRename(ai)},{label:'Close'});
 dlg({title:'Stone Golem',body,buttons:b})}
function golemStatus(ai){const o=world.objs[ai];if(!o)return;const mi=o.mi>=0?o.mi:gFindMaster(o,ai);const rows=[];
 if(mi>=0){const per={};for(const i of gBoxes(mi,o.ow)){const b=world.objs[i];{const k=boxLabel(b);(per[k]=per[k]||[]).push(i)}}
  for(const id in per){per[id].sort((a,c)=>a-c);rows.push('<li><b>'+esc(ITEMS[id].n)+'</b>: '+per[id].map((i,k)=>'Chest '+(k+1)+' '+gCount(world.objs[i],id)+'/'+(gCount(world.objs[i],id)+gSpace(world.objs[i],id))).join(' · ')+'</li>')}}
 dlg({title:esc(o.nm||'Stone Golem')+' — status',body:'<p class="stock">'+esc(o.act||'Waiting for orders.')+'</p>'+(rows.length?'<ul>'+rows.join('')+'</ul>':'<p>No labelled Storage Boxes near the Master Storage Chest yet. Open a Storage Box and give it an item label.</p>'),buttons:[{label:'Back',fn:()=>golemMenu(ai)}]})}
function golemUnsorted(ai){const o=world.objs[ai];if(!o)return;const mi=o.mi>=0?o.mi:gFindMaster(o,ai),m=mi>=0?world.objs[mi]:null;
 if(!m||m.t!=='mchest'){dlg({title:'Unsorted items',body:'<p>No Master Storage Chest is linked.</p>',buttons:[{label:'Back',fn:()=>golemMenu(ai)}]});return}
 const tot={};for(const q of gItems(m))if(q)tot[q.id]=(tot[q.id]||0)+q.n;
 const rows=Object.keys(tot).map(id=>{const bi=gPickBox(mi,o.ow,id),any=gBoxes(mi,o.ow).some(i=>boxLabel(world.objs[i])===id);
  return '<li>'+tot[id]+' × <b>'+esc(ITEMS[id].n)+'</b> — '+(bi>=0?'has a chest':any?'all '+esc(ITEMS[id].n)+' chests are full':'no chest found for '+esc(ITEMS[id].n))+'</li>'});
 dlg({title:'Unsorted items',body:rows.length?'<ul>'+rows.join('')+'</ul>':'<p>Master Storage Chest Empty.</p>',buttons:[{label:'Back',fn:()=>golemMenu(ai)}]})}
function golemRename(ai){const o=world.objs[ai];if(!o)return;
 dlg({title:'Rename golem',body:'<p>Names can be 1 to 16 letters, numbers or spaces.</p><input id="golemName" class="inp" maxlength="16" value="'+esc(o.nm||'Stone Golem')+'" style="width:100%;font-size:18px;padding:8px">',buttons:[{label:'Cancel',fn:()=>golemMenu(ai)},{label:'Save name',primary:1,fn:()=>{
  const v=(($('golemName')||{}).value||'').trim().replace(/\s+/g,' ');if(!/^[A-Za-z0-9 ]{1,16}$/.test(v)){toast('Use 1 to 16 letters, numbers or spaces.','bad');return}o.nm=v;gCommit([ai]);toast('Your golem is now called '+v+'.','good');golemMenu(ai)}}]});
 setTimeout(()=>{const i=$('golemName');if(i){i.focus();i.select()}},50)}
// ---- exact item-name labels on Storage Boxes, and the sharing card
function labelFromName(v){return itemIdFromName(v)}
function accessCard(o){if(!mp.active||!o||!o.ow)return '';const i=gIdx(o),me=acct.user&&acct.user.uid;
 if(o.ow!==me)return '<div class="card" style="margin-bottom:8px"><p class="stock" style="margin:0">Shared with you by '+esc(o.on||vname(o.ow))+'. You can take and store items.</p></div>';
 const a=(ACL.map[i]&&ACL.map[i].ow===me&&ACL.map[i].a)||{},who=Object.keys(a);
 const online=Object.keys(mp.others||{}).filter(u=>u!==me&&!a[u]&&(mp.roster?mp.roster[u]!==undefined||mp.others[u]:1));
 return '<div class="card" style="margin-bottom:8px"><h3>Who can use this chest</h3><p style="color:var(--mute);font-size:13px;margin:0 0 6px">'+(who.length?'You, and:':'Only you. Allow players on this server to take and store items here.')+'</p>'+
  (who.length?'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">'+who.map(u=>'<span class="stock" style="display:inline-flex;gap:6px;align-items:center">'+esc(vname(u))+' <button class="btn sm coral" data-acrm="'+esc(u)+'">Remove</button></span>').join('')+'</div>':'')+
  (online.length?'<div style="display:flex;gap:6px;flex-wrap:wrap"><select id="acSel" class="inp" style="flex:1;min-width:140px;padding:7px">'+online.map(u=>'<option value="'+esc(u)+'">'+esc(vname(u,(mp.others[u]||{}).n))+'</option>').join('')+'</select><button class="btn sm" data-acadd="1">Allow</button><button class="btn sm alt" data-acall="1">Allow on all my chests here</button></div>':'<p style="color:var(--mute);font-size:13px;margin:0">Players appear here while they are on this server.</p>')+'</div>'}
{const _rs=renderStorage;renderStorage=function(){const o=chestNow();let h=_rs();if(!o)return h;
 const acc=accessCard(o);
 if(o.t==='mchest'){const c=o.gc&&ITEMS[o.gc.id]?'<p class="stock">Your golem is carrying '+o.gc.n+' '+esc(ITEMS[o.gc.id].n)+' from here.</p>':'';
  return acc+'<p class="stock">Put unsorted items here. The owner\'s Stone Golem carries each one to a Storage Box labelled with its exact item name.</p>'+c+h}
 if(o.t!=='box')return h;
 if(!document.getElementById('itemNames')){const dl=document.createElement('datalist');dl.id='itemNames';dl.innerHTML=Object.values(ITEMS).map(it=>it.n).filter((n,i,a)=>a.indexOf(n)===i).sort().map(n=>'<option value="'+esc(n)+'">').join('');document.body.appendChild(dl)}
 const lb=o.lb&&ITEMS[o.lb]?ITEMS[o.lb].n:'';
 if(!gMine(o))return acc+(lb?'<p class="stock">Labelled: '+esc(lb)+'</p>':'')+h;
 return acc+'<div class="card" style="margin-bottom:8px"><h3>Item label'+(lb?': '+esc(lb):'')+'</h3><p style="color:var(--mute);font-size:13px;margin:0 0 6px">A labelled box takes one exact item. Your Stone Golem fills it from the Master Storage Chest.</p>'+
  '<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="boxLabel" class="inp" list="itemNames" maxlength="40" placeholder="Exact item name, e.g. Wood" value="'+esc(lb)+'" style="flex:1;min-width:150px;padding:7px"><button class="btn sm" data-blabel="1">'+(lb?'Rename label':'Save label')+'</button>'+(lb?'<button class="btn sm coral" data-blabel="0">Remove label</button>':'')+'</div></div>'+h}}
function gIdx(o){if(o&&o===chestNow()&&chestIdx>=0)return chestIdx;return world.objs.indexOf(o)}
$('pBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!s||!storageObj)return;const d=b.dataset,o=chestNow(),i=gIdx(o);
 if(d.acadd!==undefined||d.acall!==undefined||d.acrm!==undefined){e.stopImmediatePropagation();if(!mp.active||!gMine(o)||i<0)return;
  if(d.acrm!==undefined){aclRemove(d.acrm,i);return}const u=($('acSel')||{}).value;if(!u)return;
  const idx=d.acall!==undefined?world.objs.map((q,k)=>isChest(q)&&q.ow===acct.user.uid?k:-1).filter(k=>k>=0):[i];aclAllow(u,idx);return}
 if(d.blabel===undefined)return;e.stopImmediatePropagation();if(i<0)return;
 if(!gMine(o)){toast('Only '+(o.on||'the owner')+' can label this box.','bad');return}
 if(d.blabel==='0'){objTxn(i,q=>{if(mp.active&&q.ow&&q.ow!==acct.user.uid)return false;delete q.lb}).then(r=>{if(r){toast('Label removed.','good');renderPanel()}});return}
 const v=($('boxLabel')||{}).value,id=labelFromName(v);if(!id){toast('No item is called "'+String(v||'').trim()+'". Pick a name from the list.','bad');return}
 // labelling works whatever is inside; in multiplayer it also claims a shared box from before ownership existed
 objTxn(i,q=>{if(mp.active){if(q.ow&&q.ow!==acct.user.uid)return false;if(!q.ow){q.ow=acct.user.uid;q.on=mp.name||''}}q.lb=id}).then(r=>{if(!r)return;
  const other=(r.items||[]).filter(q=>q&&q.id!==id).length;toast('Label set: '+ITEMS[id].n+'.'+(other?' The other items already inside stay; new items you add must be '+ITEMS[id].n+'.':''),'good');renderPanel()})},true);
/* ---- moving items in and out. Multiplayer: a server transaction on the chest's latest contents,
   and your bag changes only after the server accepted it (so nothing is taken or stored twice). */
function bagRoom(id){const mx=maxStack(id);let f=0;for(const q of s.inv)if(!q)f+=mx;else if(q.id===id&&mx>1)f+=mx-q.n;return f}
$('pBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!s||!storageObj)return;const o=chestNow(),d=b.dataset;
 if(d.st===undefined&&d.bs===undefined)return;
 if(isChest(o)&&!chestUse(o,gIdx(o))){e.stopImmediatePropagation();toast('This belongs to '+(o.on||'another player')+'.','bad');return}
 if(d.bs!==undefined&&o.t==='box'&&o.lb){const sl=s.inv[+d.bs];if(sl&&sl.id!==o.lb){e.stopImmediatePropagation();toast('This box is labelled '+ITEMS[o.lb].n+'. Put '+ITEMS[sl.id].n+' in the Master Storage Chest or another box.','bad');return}}
 if(!mp.active||!isChest(o))return; // single player: the normal storage code
 e.stopImmediatePropagation();if(chestBusy)return;const i=gIdx(o);if(i<0)return;
 if(d.st!==undefined){const k=+d.st,sl=(o.items||[])[k];if(!sl)return;const id=sl.id,dd=sl.d,ee=sl.e,room=bagRoom(id);if(room<=0){toast('Your bag is full.','bad');return}let got=0;
  objTxn(i,q=>{got=0;const z=(q.items||[])[k];if(!z||z.id!==id||(dd!==undefined&&z.d!==dd)||(z.e||'')!==(ee||''))return false;got=Math.min(z.n,room);z.n-=got;if(!z.n)q.items[k]=null}).then(r=>{if(r&&got){invAdd(id,got,dd,ee);SFX.click()}else if(!r)toast('Someone else just moved that. Try again.','bad');renderPanel();uiDirty()});return}
 const k=+d.bs,sl=s.inv[k];if(!sl)return;const id=sl.id,n=sl.n,dd=sl.d,ee=sl.e;let put=0;
 objTxn(i,q=>{put=0;if(q.t==='box'&&q.lb&&q.lb!==id)return false;put=gAddItems(gItems(q),id,n,dd,ee);if(!put)return false}).then(r=>{
  if(r&&put){const z=s.inv[k];if(z&&z.id===id&&(z.e||'')===(ee||'')){z.n-=put;if(z.n<=0)s.inv[k]=null}else invRemove(id,put);SFX.click()}else if(!r)toast('Storage is full.','bad');renderPanel();uiDirty()})},true);

function golemLog(ai){const L=gLogGet(ai),tm=t=>new Date(t).toLocaleTimeString();
 const rows=L.map(e=>'<li style="margin-bottom:6px"><b>'+tm(e.t)+' · '+esc(e.item)+'</b> <span style="color:var(--mute)">(id '+esc(e.id)+')</span><br>'+
  'Matching chest: '+(e.found?'found'+(e.to?' at '+esc(e.to):''):'<b style="color:var(--coral)">not found</b>')+(e.free!==undefined&&e.found?' · space '+e.free:'')+'<br>'+
  (e.chests&&e.chests.length?'Chests labelled for it: '+e.chests.map(q=>esc(q.at)+' label "'+esc(q.label)+'" (id '+esc(q.lid)+') space '+q.free+(q.why&&q.why!=='usable'?' — '+esc(q.why):'')).join('; ')+'<br>':'Chests labelled for it: none<br>')+
  'Result: '+esc(e.result)+(e.why?' — <span style="color:var(--coral)">'+esc(e.why)+'</span>':'')+(e.tries>1?' (after '+e.tries+' tries)':'')+'</li>').join('');
 dlg({title:'Stone Golem — error log',body:rows?'<ol style="padding-left:18px;max-height:52vh;overflow:auto">'+rows+'</ol>':'<p>No entries yet. Start organizing and every decision is recorded here.</p>',buttons:[{label:'Clear log',fn:()=>{try{const all=JSON.parse(localStorage.getItem(GLOG_KEY)||'{}');delete all[(mp.active?mp.rid:'sp')+'/'+world.id+'/'+ai];localStorage.setItem(GLOG_KEY,JSON.stringify(all))}catch(x){}golemMenu(ai)}},{label:'Back',fn:()=>golemMenu(ai)}]})}
