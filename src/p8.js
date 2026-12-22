
// ================= MULTIPLAYER (Firebase Realtime Database) =================
// Real players only: every remote character on screen is another signed-in account connected to the same server.
const MPURL=ACFG&&ACFG.databaseURL;
const mp={on:!!(acct.on&&MPURL),db:null,rid:null,meta:null,active:false,leaving:false,others:{},unsub:[],conn:true,off:0,
 lastSend:0,lastBeat:0,lastSent:'',lastDiff:0,lastPos:0,lastChar:0,snapO:null,snapF:null,chat:[],muted:{},trades:{},tradeId:null,name:null,view:'create',mode:'mp',created:null,mgRid:null};
let fbD=null;
const MPW=['island','ice','ember','wilds'];
const MP_STALE=120000;
const mpNow=()=>Date.now()+mp.off;
// ref(db) is the database root. Firebase rejects ref(db,'') because child() only accepts non-empty paths.
const RR=pth=>pth?fbD.ref(mp.db,pth):fbD.ref(mp.db);
const TSV=()=>fbD.serverTimestamp();
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const genCode=()=>{let c='';for(let i=0;i<4;i++)c+=CODE_CH[Math.floor(Math.random()*CODE_CH.length)];return 'ISLAND-'+c};
const normCode=t=>{t=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(t.startsWith('ISLAND'))t=t.slice(6);return 'ISLAND-'+t.slice(0,4)};
const isLiveOnline=v=>v&&typeof v.t==='number'&&mpNow()-v.t<MP_STALE;
const countOnline=obj=>{let n=0;for(const k in obj||{})if(isLiveOnline(obj[k]))n++;return n};
const MPERR={'mp/off':'Multiplayer isn\'t switched on for this copy of the game yet.','mp/login':'Log in to play online.','mp/nocode':'No server uses that code. Check it and try again.',
 'mp/closed':'That server is closed right now. Only its owner can reopen it.','mp/banned':'You can\'t join this server.','mp/full':'That server is full right now. Try again later.',
 'mp/noprofile':'Your account has no player profile yet. Log out and log in again, then try once more.','mp/load':'Couldn\'t connect to the multiplayer service. Check your internet connection.',
 'PERMISSION_DENIED':'The server refused this request. (Site owner: check that database.rules.json is published in Realtime Database.)','permission_denied':'The server refused this request. (Site owner: check that database.rules.json is published in Realtime Database.)'};
const mpErr=e=>{const perm=e&&(/permission/i.test(e.code||'')||/permission/i.test(e.message||''));if(perm)return 'The server refused '+(e.step||'this request')+'. (Site owner: check that the latest database.rules.json is published in Realtime Database.)';return MPERR[e&&e.code]||((e&&e.message)||'Something went wrong. Please try again.')};
const step=(pr,label)=>pr.catch(e=>{try{e.step=label}catch(_){}throw e});

async function mpLib(){if(fbD&&mp.db)return;if(!acct.app)throw {code:'mp/load'};
 try{fbD=await import(FBB+'firebase-database.js')}catch(e){console.error(e);throw {code:'mp/load'}}
 mp.db=fbD.getDatabase(acct.app,MPURL);
 fbD.onValue(RR('.info/serverTimeOffset'),sn=>{mp.off=sn.val()||0});
 fbD.onValue(RR('.info/connected'),sn=>{const was=mp.conn;mp.conn=!!sn.val();if(!mp.conn)mp.onlineReady=false;mpConnUI();if(mp.conn&&mp.active&&!was)mpOnlineSet()})}
async function mpReady(){if(!acct.on||!MPURL)throw {code:'mp/off'};if(!acct.user)throw {code:'mp/login'};await mpLib();await mpIdentity()}
// Player names come from the Firestore account registry (usernames/{name} -> uid, profiles/{uid}.username),
// which is unique and enforced by firestore.rules. Every name shown in multiplayer is looked up there by UID,
// so a player can never appear under someone else's username, and stale realtime-database records can't block anyone.
const VN={},VNP={};
function vnameGet(uid){if(!uid)return Promise.resolve(null);if(acct.user&&uid===acct.user.uid&&mp.name)return Promise.resolve(mp.name);if(uid in VN)return Promise.resolve(VN[uid]);
 if(!VNP[uid])VNP[uid]=fbF.getDoc(dref('profiles',uid)).then(d=>{VN[uid]=(d.exists()&&d.data().username)||null;return VN[uid]}).catch(e=>{console.warn('name lookup',e);delete VNP[uid];return null});return VNP[uid]}
function vname(uid,hint){if(acct.user&&uid===acct.user.uid)return mp.name;if(VN[uid])return VN[uid];if(!(uid in VN)){vnameGet(uid);return hint||'Player'}return (hint||'Player')+'?'}
async function mpIdentity(){if(mp.name)return;const uid=acct.user.uid;let name=acct.profile&&acct.profile.username;
 try{const d=await fbF.getDoc(dref('profiles',uid));if(d.exists()&&d.data().username)name=d.data().username}catch(e){console.warn(e)}
 if(!name)throw {code:'mp/noprofile'};mp.name=name;VN[uid]=name}
// ---------- multiplayer character (separate from the single-player save) ----------
const mpCharKey=()=>'lost-island-mp-v1:'+acct.user.uid;
function mpCharPack(){const o=JSON.parse(JSON.stringify(s));o.worlds={};o.pos={};o.spawns={};delete o.wid;o.savedAt=Date.now();return o}
function mpSaveChar(push){if(!mp.active||!s)return;const o=mpCharPack();const raw=JSON.stringify(o);writeKey(mpCharKey(),raw);mp.lastChar=Date.now();
 if(push&&fbF&&fDb)fbF.setDoc(dref('mpchars',acct.user.uid),{data:raw,savedAt:o.savedAt,updatedAt:fbF.serverTimestamp()}).catch(e=>console.warn('mp char cloud save',e))}
async function mpLoadChar(){let loc=parseSave(readKey(mpCharKey())),cl=null;
 try{const d=await fbF.getDoc(dref('mpchars',acct.user.uid));if(d.exists())cl=parseSave(d.data().data)}catch(e){console.warn(e)}
 if(cl&&(!loc||(cl.savedAt||0)>(loc.savedAt||0)))loc=cl;return loc}
function mpStartApp(){const sv=parseSave(readKey(SAVE_BASE+':'+acct.user.uid))||parseSave(readKey(SAVE_BASE));return (sv&&sv.app)||DEF_APP}

// ---------- create / join ----------
async function mpCreate(o){await mpReady();const uid=acct.user.uid;
 for(let tries=0;tries<6;tries++){const code=genCode();const ex=await fbD.get(RR('codes/'+code));if(ex.exists())continue;
  const rid=fbD.push(RR('rooms')).key;
  const meta={name:o.name,code,owner:uid,ownerName:mp.name,world:o.world,seed:Math.floor(Math.random()*1e9),max:o.max,pub:!!o.pub,kind:o.kind||'private',status:'open',created:TSV()};
  const up={['rooms/'+rid+'/meta']:meta,['rooms/'+rid+'/members/'+uid]:{n:mp.name,j:TSV()},['codes/'+code]:rid,['users/'+uid+'/rooms/'+rid]:{n:o.name,c:code,t:TSV()}};
  if(meta.pub||meta.kind==='everyone')up['lobby/'+rid]={name:o.name,world:o.world,max:o.max,kind:meta.kind,ownerName:mp.name,owner:uid};
  try{await step(fbD.update(RR(''),up),'creating the server');return {rid,code}}catch(e){if(tries>=5||/permission/i.test((e.code||'')+(e.message||'')))throw e}}
 throw {message:'Couldn\'t create a unique invitation code. Please try again.'}}
async function mpJoinCode(code){await mpReady();code=normCode(code);if(!/^ISLAND-[A-Z0-9]{4}$/.test(code))throw {code:'mp/nocode'};
 const sn=await fbD.get(RR('codes/'+code));if(!sn.exists())throw {code:'mp/nocode'};return mpJoin(sn.val())}
async function mpJoin(rid){await mpReady();const uid=acct.user.uid;
 const ms=await fbD.get(RR('rooms/'+rid+'/meta'));if(!ms.exists())throw {code:'mp/nocode'};const meta=ms.val();
 const isOwner=meta.owner===uid;if(meta.status!=='open'&&!isOwner)throw {code:'mp/closed'};
 const bn=await fbD.get(RR('rooms/'+rid+'/bans/'+uid));if(bn.exists())throw {code:'mp/banned'};
 const up={['rooms/'+rid+'/members/'+uid]:{n:mp.name,j:TSV()},['users/'+uid+'/rooms/'+rid]:{n:meta.name,c:meta.code,t:TSV()}};
 if(isOwner&&meta.status!=='open'){up['rooms/'+rid+'/meta/status']='open';meta.status='open'}
 await step(fbD.update(RR(''),up),'joining the server');
 const on=(await step(fbD.get(RR('rooms/'+rid+'/online')),'reading who is online')).val()||{};delete on[uid];
 if(countOnline(on)>=meta.max)throw {code:'mp/full'};
 await mpEnter(rid,meta)}
async function mpEveryone(){await mpReady();
 const rooms=await mpListLobby('everyone');let pick=null;
 for(const r of rooms)if(r.count<r.max&&(!pick||r.count>pick.count))pick=r;
 if(!pick){const n=rooms.length+1;const r=await mpCreate({name:'World for Everyone #'+n,world:'island',max:20,pub:true,kind:'everyone'});return mpJoin(r.rid)}
 return mpJoin(pick.rid)}
async function mpListLobby(kind){const q=fbD.query(RR('lobby'),fbD.orderByChild('kind'),fbD.equalTo(kind));const ls=(await fbD.get(q)).val()||{};
 const out=[];await Promise.all(Object.keys(ls).map(async rid=>{const L=ls[rid];let count=0;try{count=countOnline((await fbD.get(RR('rooms/'+rid+'/online'))).val())}catch(e){}
  if(L.owner)await vnameGet(L.owner);out.push({rid,name:L.name,world:L.world,max:L.max,kind:L.kind,ownerName:L.owner?vname(L.owner,L.ownerName):L.ownerName,count})}));
 out.sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));return out}

// ---------- entering a shared world ----------
async function mpEnter(rid,meta){
 if(mode==='play'&&!mp.active)saveGame(); // keep the single-player island safe first
 closeMP();showLoading('Joining '+meta.name,25);
 try{const base='rooms/'+rid+'/';
  const [oS,fS,pS,ch]=await Promise.all([fbD.get(RR(base+'obj')),fbD.get(RR(base+'flr')),fbD.get(RR(base+'pos/'+acct.user.uid)),mpLoadChar()]);setLoad(60);
  mp.rid=rid;mp.meta=meta;mp.onlineReady=false;mp.others={};mp.chat=[];mp.trades={};mp.tradeId=null;mp.leaving=false;
  wcache={};const blank=freshState({seed:meta.seed,spawn:{x:0,y:0}},mp.name,mpStartApp());
  s=ch?migrate(ch):blank;for(const k in blank)if(s[k]===undefined)s[k]=blank[k];for(const k in blank.stats)if(s.stats[k]===undefined)s.stats[k]=blank.stats[k];
  s.name=mp.name;s.seed=meta.seed;s.worlds={};s.pos={};s.spawns={};s.wid=meta.world;
  mp.active=true;
  world=getWorld(meta.world);world.used=1;
  const ov=oS.val()||{},fv=fS.val()||{};
  for(const k in ov)mpApplyObj(k,ov[k],true);for(const k in fv){const i=+k;if(i>=0&&i<W*H)world.floors[i]=fv[k]?'floor':null}
  mp.snapO=world.objs.map(mpStr);mp.snapF=Array.from(world.floors,f=>f?1:0);
  p=s.p;const ps=pS.val();const sp=ps&&!solidAt(Math.floor(ps.x),Math.floor(ps.y))?ps:world.spawn;p.x=sp.x;p.y=sp.y;if(blocked(p.x,p.y)){p.x=world.spawn.x;p.y=world.spawn.y}
  p.cd=0;p.act=0;p.inv=1.5;if(p.hp<=0)p.hp=Math.round(maxHp()*.6);
  mpSyncTime();beginPlay();setLoad(100);hideLoading();
  mpSubscribe();await mpOnlineSet();mpHudShow(true);mpSys('You joined '+meta.name+'. Invitation code: '+meta.code);
  if(meta.kind!=='everyone'&&meta.owner===acct.user.uid&&!mp.welcomed){mp.welcomed=1;toast('Share code '+meta.code+' so friends can join.','good')}
 }catch(e){console.error(e);mp.active=false;mp.rid=null;hideLoading();mpCleanup();if(mode!=='play'){$('menu').hidden=false;refreshMenu()}dlg({title:'Couldn\'t join',body:'<p>'+esc(mpErr(e))+'</p>',buttons:[{label:'OK',primary:1}]})}}
function mpSubscribe(){const base='rooms/'+mp.rid+'/',uid=acct.user.uid,L=(fn,...a)=>mp.unsub.push(fn(...a,er=>console.warn('mp listen',er)));
 L(fbD.onChildAdded,RR(base+'online'),sn=>mpOther(sn.key,sn.val()));
 L(fbD.onChildChanged,RR(base+'online'),sn=>mpOther(sn.key,sn.val()));
 L(fbD.onChildRemoved,RR(base+'online'),sn=>{const o=mp.others[sn.key];if(o&&sn.key!==uid)mpSys(o.n+' left the server.');delete mp.others[sn.key];mpCountUI()});
 L(fbD.onChildAdded,RR(base+'obj'),sn=>mpApplyObj(sn.key,sn.val()));
 L(fbD.onChildChanged,RR(base+'obj'),sn=>mpApplyObj(sn.key,sn.val()));
 L(fbD.onChildAdded,RR(base+'flr'),sn=>mpApplyFlr(sn.key,sn.val()));
 L(fbD.onChildChanged,RR(base+'flr'),sn=>mpApplyFlr(sn.key,sn.val()));
 L(fbD.onChildAdded,fbD.query(RR(base+'chat'),fbD.limitToLast(30)),sn=>mpChatIn(sn.val()));
 L(fbD.onValue,RR(base+'meta'),sn=>{const m=sn.val();if(!mp.active)return;if(!m){mpKicked('This server was deleted by its owner.');return}
  const oldOwner=mp.meta.owner;mp.meta=m;mpBarUI();if(m.status!=='open'&&m.owner!==uid){mpKicked('The owner closed this server. Your character and the world are saved.');return}
  if(oldOwner!==m.owner)vnameGet(m.owner).then(n=>mpSys((m.owner===uid?'You are':(n||m.ownerName)+' is')+' now the server owner.'));if(!$('mpPlayers').hidden)mpPlayersUI()});
 L(fbD.onValue,RR(base+'members/'+uid),sn=>{if(mp.active&&!mp.leaving&&!sn.exists()){mp.onlineReady=false;fbD.get(RR(base+'bans/'+uid)).then(b=>mpKicked(b.exists()?'You were banned from this server by its owner.':'You were removed from this server by its owner.')).catch(()=>mpKicked('You were removed from this server by its owner.'))}});
 L(fbD.onValue,RR(base+'bans/'+uid),sn=>{if(mp.active&&sn.exists())mpKicked('You were banned from this server by its owner.')});
 L(fbD.onChildAdded,RR(base+'trades'),sn=>mpTradeIn(sn.key,sn.val()));
 L(fbD.onChildChanged,RR(base+'trades'),sn=>mpTradeIn(sn.key,sn.val()))}
const mpPresence=()=>({n:mp.name,x:+p.x.toFixed(2),y:+p.y.toFixed(2),d:p.dir|0,m:0,a:JSON.stringify(s.app).slice(0,160),e:[s.eq.head,s.eq.chest,s.eq.legs,s.eq.feet].map(v=>v||'').join(','),h:(Math.max(0,Math.round(p.hp))||0),t:TSV()});
async function mpOnlineSet(){if(!mp.active)return;mp.onlineReady=false;const r=RR('rooms/'+mp.rid+'/online/'+acct.user.uid);
 try{await fbD.onDisconnect(r).remove();await fbD.set(r,mpPresence());mp.lastBeat=Date.now();mp.onlineReady=true}catch(e){console.warn('presence',e)}}

// ---------- world sync ----------
const mpStr=o=>o?JSON.stringify(o,(k,v)=>k==='sh'?undefined:v):'';
function mpApplyObj(k,v,init){const i=+k;if(!(i>=0&&i<W*H)||typeof v!=='string')return;let o=null;if(v!=='0'){try{o=JSON.parse(v)}catch(e){return}}
 world.objs[i]=o;if(!init&&mp.snapO)mp.snapO[i]=o?mpStr(o):'';if(!init&&target&&target.i===i)target=null}
function mpApplyFlr(k,v){const i=+k;if(!(i>=0&&i<W*H))return;world.floors[i]=v?'floor':null;if(mp.snapF)mp.snapF[i]=v?1:0}
function mpDiff(cx,cy,r){if(!mp.active||!mp.snapO||!mp.conn)return;const up={};let n=0;
 for(let y=Math.max(0,Math.floor(cy)-r);y<=Math.min(H-1,Math.floor(cy)+r);y++)for(let x=Math.max(0,Math.floor(cx)-r);x<=Math.min(W-1,Math.floor(cx)+r);x++){const i=I(x,y);
  const str=mpStr(world.objs[i]);if(str!==mp.snapO[i]){mp.snapO[i]=str;if(str.length<=1000){up['obj/'+i]=str||'0';n++}}
  const f=world.floors[i]?1:0;if(f!==mp.snapF[i]){mp.snapF[i]=f;up['flr/'+i]=f;n++}}
 if(n)fbD.update(RR('rooms/'+mp.rid),up).catch(e=>{console.warn('world sync',e);toast('A change could not be shared with the server.','bad')})}
// first player to open a chest gets the loot: claim it atomically on the server before opening locally
const CLAIM={chest:1,gchest:1,bchest:1,ichest:1,cchest:1,relic:1,buried:1};
function mpNeedsClaim(o){if(!o||!CLAIM[o.t])return false;if(o.t==='relic')return true;if(o.t==='buried')return (o.hp??3)-(bestTier('pick')?2:1)<=0;if(o.open)return false;if(o.t==='cchest'&&!s.flags.levers)return false;return true}
async function mpClaim(t){const i=t.i,o=t.o,remove=o.t==='relic'||o.t==='buried';
 const res=await fbD.runTransaction(RR('rooms/'+mp.rid+'/obj/'+i),cur=>{if(cur==='0')return;if(cur){try{const c=JSON.parse(cur);if(c.t!==o.t||c.open)return}catch(e){return}}
  return remove?'0':mpStr(Object.assign({},o,{open:1}))},{applyLocally:false});
 return res.committed}

// ---------- remote players ----------
function mpOther(uid,v){if(!v||uid===acct.user.uid)return;let o=mp.others[uid];const isNew=!o;
 if(!o)o=mp.others[uid]={x:v.x,y:v.y,anim:0,app:DEF_APP,arm:{}};
 o.n=vname(uid,v.n);o.tx=v.x;o.ty=v.y;o.d=v.d|0;o.m=v.m;o.t=v.t;o.h=v.h;
 if(v.a!==o.ra){o.ra=v.a;try{o.app=Object.assign({},DEF_APP,JSON.parse(v.a))}catch(e){}}
 if(v.e!==o.re){o.re=v.e;const e=String(v.e||'').split(',');o.arm={head:e[0]||null,chest:e[1]||null,legs:e[2]||null,feet:e[3]||null}}
 vnameGet(uid).then(n=>{const q=mp.others[uid];if(q)q.n=n||((v.n||'Player')+'?');if(isNew&&isLiveOnline(v))mpSys((q?q.n:n||'A player')+' joined the server.');if(!$('mpPlayers').hidden)mpPlayersUI()});mpCountUI()}
function mpList(list,x0,x1,y0,y1){if(!mp.active||mode!=='play')return;for(const u in mp.others){const o=mp.others[u];if(!isLiveOnline(o))continue;if(o.x>x0-2&&o.x<x1+2&&o.y>y0-2&&o.y<y1+3)list.push([o.y,3,o])}}
function mpDrawOther(c,o){const moving=Math.hypot(o.tx-o.x,o.ty-o.y)>.02||o.m;const sp=charSprite(o.app,o.d,moving?Math.floor(o.anim)%4:0,o.arm),x=Math.round(o.x*16),y=Math.round(o.y*16);
 EL(c,x,y,5,2,'rgba(0,0,0,.25)');c.drawImage(sp,x-sp.width/2,y-sp.height+1);nameTag(c,x,y-27,o.n)}
function mpTick(dt){if(!mp.active||mp.leaving)return;const now=Date.now();mpSyncTime();
 for(const u in mp.others){const o=mp.others[u];const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);if(d>6){o.x=o.tx;o.y=o.ty}else{const k=Math.min(1,dt*12);o.x+=dx*k;o.y+=dy*k}if(d>.02||o.m)o.anim+=dt*8}
 const moving=Math.hypot(p.x-(mp.px??p.x),p.y-(mp.py??p.y))>1e-4;mp.px=p.x;mp.py=p.y;if(!mp.conn)return;
 const sig=p.x.toFixed(2)+','+p.y.toFixed(2)+','+p.dir;
 if(mp.onlineReady&&((sig!==mp.lastSent&&now-mp.lastSend>110)||now-mp.lastBeat>20000)){mp.lastSent=sig;mp.lastSend=now;mp.lastBeat=now;
  fbD.update(RR('rooms/'+mp.rid+'/online/'+acct.user.uid),{x:+p.x.toFixed(2),y:+p.y.toFixed(2),d:p.dir|0,m:moving?1:0,h:(Math.max(0,Math.round(p.hp))||0),t:TSV()}).catch(e=>console.warn('move',e))}
 if(now-mp.lastDiff>700){mp.lastDiff=now;mpDiff(p.x,p.y,7)}
 if(now-mp.lastPos>15000){mp.lastPos=now;fbD.set(RR('rooms/'+mp.rid+'/pos/'+acct.user.uid),{x:+p.x.toFixed(2),y:+p.y.toFixed(2)}).catch(()=>{})}
 if(now-mp.lastChar>60000)mpSaveChar(true);
 if(Math.floor(now/1000)!==mp.lastCountSec){mp.lastCountSec=Math.floor(now/1000);mpCountUI()}}
// everyone on a server shares one clock: game time comes from the server's creation time
function mpSyncTime(){if(!mp.meta)return;const t=420+Math.max(0,(mpNow()-(mp.meta.created||mpNow()))/1000*3);s.time=t;s.day=dayNum()}

// ---------- leaving ----------
function mpCleanup(){for(const u of mp.unsub){try{u()}catch(e){}}mp.unsub=[];mp.others={};mp.snapO=null;mp.snapF=null;mpHudShow(false);
 ['mpPlayers','mpTrade'].forEach(id=>$(id).hidden=true)}
const _tmMP=toMenu;
async function mpLeave(msg){if(!mp.active)return;mp.leaving=true;const rid=mp.rid,uid=acct.user.uid;
 mpSaveChar(true);
 try{if(mp.conn){await Promise.race([Promise.all([msg?Promise.resolve():fbD.set(RR('rooms/'+rid+'/pos/'+uid),{x:+p.x.toFixed(2),y:+p.y.toFixed(2)}).catch(()=>{}),fbD.remove(RR('rooms/'+rid+'/online/'+uid)).catch(()=>{}),fbD.onDisconnect(RR('rooms/'+rid+'/online/'+uid)).cancel().catch(()=>{})]),new Promise(r=>setTimeout(r,2500))])}}catch(e){}
 mpCleanup();_tmMP();spOpen(false);mp.active=false;mp.rid=null;mp.meta=null;wcache={};mp.leaving=false;
 if(msg)dlg({title:'Left the server',body:'<p>'+esc(msg)+'</p>',buttons:[{label:'OK',primary:1}]})}
function mpKicked(msg){if(!mp.active||mp.leaving)return;mpLeave(msg)}

// ---------- hooks into the existing game ----------
{const _sv=saveGame;saveGame=function(){if(mp.active){mpSaveChar(false);return}_sv()}}
toMenu=function(){if(mp.active){mpLeave();return}_tmMP();spOpen(false)};
$('psMenu').onclick=()=>toMenu();
{const _da=doAction;doAction=function(){_da();if(mp.active){const t=target;mpDiff(t?t.x:p.x,t?t.y:p.y,2)}}}
{const _pb=placeBuild;placeBuild=function(){_pb();if(mp.active)mpDiff(p.x,p.y,4)}}
{const _pu=pickUp;pickUp=function(){_pu();if(mp.active)mpDiff(p.x,p.y,4)};$('tX').onclick=()=>pickUp()}
{const _ia=interact;interact=function(t){if(!mp.active||!mpNeedsClaim(t.o))return _ia(t);
  p.cd=.6;mpClaim(t).then(ok=>{if(!mp.active)return;if(ok){world.objs[t.i]=t.o;_ia(t);mpDiff(t.x,t.y,1)}else toast('Another player got there first.','bad')}).catch(e=>{console.warn(e);toast('Couldn\'t reach the server. Try again.','bad')})}}
{const _tr=travel;travel=function(id){if(mp.active){toast('Portal travel is off on multiplayer servers. Each server is one shared world.');return}return _tr(id)}}
{const _ts=trySleep;trySleep=function(t){if(mp.active){toast('Time is shared on this server, so you can\'t sleep through the night. Rest a moment instead.');p.energy=Math.min(100,p.energy+25);return}return _ts(t)}}
{const _up=update;update=function(dt){_up(dt);if(mp.active&&mode==='play')mpTick(dt)}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&mp.active)mpSaveChar(true)});
addEventListener('beforeunload',()=>{if(mp.active){mpSaveChar(false);try{fbD.set(RR('rooms/'+mp.rid+'/pos/'+acct.user.uid),{x:+p.x.toFixed(2),y:+p.y.toFixed(2)})}catch(e){}}});

{const _ps=$('psSave').onclick;$('psSave').onclick=e=>{if(mp.active){mpSaveChar(true);$('pause').hidden=true;toast('Character saved. The shared world saves automatically.','good');return}return _ps(e)}}
// ---------- chat ----------
function mpSys(t){mpLogAdd({sys:1,m:t,t:Date.now()})}
function mpChatIn(v){if(!v||typeof v.m!=='string')return;mp.chatQ=(mp.chatQ||Promise.resolve()).then(()=>vnameGet(v.u)).then(n=>{if(!mp.active||mp.muted[v.u])return;mpLogAdd({n:n||((v.n||'Player')+'?'),m:v.m,t:v.t,u:v.u})})}
function mpLogAdd(e){mp.chat.push(e);if(mp.chat.length>60)mp.chat.shift();const L=$('mpLog');const d=document.createElement('div');d.className='cm'+(e.sys?' sys':'');
 if(e.sys)d.textContent=e.m;else{const b=document.createElement('b');b.textContent=e.n+': ';d.append(b,document.createTextNode(e.m))}
 L.append(d);while(L.children.length>8)L.firstChild.remove();setTimeout(()=>d.classList.add('fade'),9000)}
function mpChatOpen(){if(!mp.active)return;$('mpChatForm').hidden=false;$('mpLog').classList.add('open');keys={};setTimeout(()=>$('mpChatIn').focus(),20)}
function mpChatClose(){$('mpChatForm').hidden=true;$('mpLog').classList.remove('open');$('mpChatIn').blur()}
async function mpChatSend(){const m=$('mpChatIn').value.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,200);if(!m){mpChatClose();return}
 const k=fbD.push(RR('rooms/'+mp.rid+'/chat')).key,uid=acct.user.uid;
 $('mpChatIn').value='';mpChatClose();
 try{await fbD.update(RR('rooms/'+mp.rid),{['chat/'+k]:{u:uid,n:mp.name,m,t:TSV()},['rl/'+uid]:TSV()})}
 catch(e){if(!$('mpChatIn').value)$('mpChatIn').value=m;toast(/permission/i.test(e.message||'')?'Slow down a little before sending another message.':'Message not sent. Check your connection.','bad')}}
$('mpChatForm').addEventListener('submit',e=>{e.preventDefault();mpChatSend()});
$('mpChatIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')mpChatClose()});
$('mpChatBtn').onclick=()=>{if($('mpChatForm').hidden)mpChatOpen();else mpChatClose()};
addEventListener('keydown',e=>{if(!mp.active||mode!=='play'||e.target.tagName==='INPUT')return;if(e.code==='KeyT'&&$('panel').hidden&&$('dialog').hidden&&$('pause').hidden){e.preventDefault();e.stopPropagation();mpChatOpen()}},true);

// ---------- in-game HUD ----------
function mpHudShow(on){$('mpHud').hidden=!on;if(on){mpBarUI();mpCountUI();mpConnUI()}else{$('mpLog').innerHTML='';mpChatClose()}}
function mpBarUI(){if(!mp.meta)return;$('mpSrv').textContent=mp.meta.name;$('mpCode').textContent=mp.meta.kind==='everyone'?'Public':mp.meta.code;$('mpCode').title=mp.meta.kind==='everyone'?'Public world':'Copy invitation code'}
function mpOnlineList(){const out=[{uid:acct.user.uid,n:mp.name,me:1}];for(const u in mp.others)if(isLiveOnline(mp.others[u]))out.push({uid:u,n:mp.others[u].n});return out}
function mpCountUI(){if(!mp.active)return;$('mpCount').textContent=mpOnlineList().length}
function mpConnUI(){if(!mp.active)return;$('mpConn').hidden=mp.conn;$('mpDot').classList.toggle('bad',!mp.conn)}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Copied '+t,'good')}catch(e){dlg({title:'Invitation code',body:'<p class="bigcode"><span>'+esc(t)+'</span></p><p>Copy this code and send it to your friends.</p>',buttons:[{label:'OK',primary:1}]})}}
$('mpCode').onclick=()=>{if(mp.meta&&mp.meta.kind!=='everyone')copyText(mp.meta.code)};
$('mpCopy2').onclick=()=>{if(mp.meta)copyText(mp.meta.code)};
$('mpPlayersBtn').onclick=()=>{mpPlayersUI();$('mpPlayers').hidden=false};
$('mpPClose').onclick=()=>$('mpPlayers').hidden=true;
$('mpLeave').onclick=()=>{$('mpPlayers').hidden=true;mpLeave()};
$('mpManage').onclick=()=>{$('mpPlayers').hidden=true;openMP('manage',mp.rid)};
function mpPlayersUI(){const m=mp.meta,me=acct.user.uid,own=m.owner===me&&m.kind!=='everyone';
 $('mpPT').textContent=m.name;$('mpPInfo').textContent=(m.kind==='everyone'?'Public world':'Owner: '+vname(m.owner,m.ownerName))+' · '+mpOnlineList().length+' of '+m.max+' online'+(m.kind==='everyone'?'':' · Code '+m.code);
 $('mpManage').hidden=!own;$('mpCopy2').hidden=m.kind==='everyone';
 $('mpPList').innerHTML=mpOnlineList().map(u=>'<div class="srow"><div class="si"><b>'+esc(u.n)+(u.uid===m.owner&&m.kind!=='everyone'?' <span class="pill own">Owner</span>':'')+(u.me?' <span class="pill">You</span>':'')+'</b><small>Online now</small></div>'+
  (u.me?'':'<button class="btn sm" data-trade="'+u.uid+'">Trade</button><button class="btn alt sm" data-mute="'+u.uid+'">'+(mp.muted[u.uid]?'Unmute':'Mute')+'</button>'+(own?'<button class="btn alt sm" data-kick="'+u.uid+'">Remove</button><button class="btn coral sm" data-ban="'+u.uid+'">Ban</button>':''))+'</div>').join('')}
$('mpPList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.trade){$('mpPlayers').hidden=true;mpTradeStart(b.dataset.trade)}
 else if(b.dataset.mute){const u=b.dataset.mute;mp.muted[u]=!mp.muted[u];mpPlayersUI()}
 else if(b.dataset.kick)mpModerate(mp.rid,b.dataset.kick,false).then(mpPlayersUI);
 else if(b.dataset.ban)mpModerate(mp.rid,b.dataset.ban,true).then(mpPlayersUI)});
async function mpModerate(rid,uid,ban){const nm=(mp.others[uid]&&mp.others[uid].n)||(mp.mgMembers&&mp.mgMembers[uid]&&mp.mgMembers[uid].n)||'this player';
 const ok=await new Promise(r=>dlg({title:ban?'Ban '+nm+'?':'Remove '+nm+'?',body:'<p>'+(ban?esc(nm)+' will be removed and won\'t be able to join this server again unless you unban them.':esc(nm)+' will be removed from the server. They can rejoin with the invitation code.')+'</p>',buttons:[{label:ban?'Ban':'Remove',primary:1,fn:()=>r(1)},{label:'Cancel',fn:()=>r(0)}]}));if(!ok)return;
 const up={['members/'+uid]:null,['online/'+uid]:null};if(ban)up['bans/'+uid]=true;
 try{await fbD.update(RR('rooms/'+rid),up);toast(nm+(ban?' was banned.':' was removed.'),'good')}catch(e){toast(mpErr(e),'bad')}}

// ---------- trading ----------
// Both players choose items, both press Ready on the same offer, then each side hands over its own items.
const offerSig=o=>Object.keys(o||{}).sort().map(k=>k+':'+o[k]).join(',');
const tSig=t=>offerSig(t.ao)+'|'+offerSig(t.bo);
async function mpTradeStart(uid){const o=mp.others[uid];if(!o)return;const k=fbD.push(RR('rooms/'+mp.rid+'/trades')).key;
 try{await fbD.set(RR('rooms/'+mp.rid+'/trades/'+k),{a:acct.user.uid,an:mp.name,b:uid,bn:o.n,st:'ask',t:TSV()});mp.tradeId=k;toast('Trade request sent to '+o.n+'.')}catch(e){toast(mpErr(e),'bad')}}
function mpTradeIn(k,t){if(!t)return;const me=acct.user.uid;if(t.a!==me&&t.b!==me)return;const prev=mp.trades[k];mp.trades[k]=t;
 if(mpNow()-(t.t||0)>10*60000&&t.st!=='open')return;
 if(t.st==='ask'&&t.b===me&&!prev&&!mp.muted[t.a]){dlg({title:'Trade request',body:'<p><b>'+esc(vname(t.a,t.an))+'</b> wants to trade with you.</p>',buttons:[{label:'Open trade',primary:1,fn:()=>{fbD.set(RR('rooms/'+mp.rid+'/trades/'+k+'/st'),'open').catch(()=>{});mp.tradeId=k;mpTradeUI()}},{label:'Decline',fn:()=>fbD.set(RR('rooms/'+mp.rid+'/trades/'+k+'/st'),'cancel').catch(()=>{})}]});return}
 if(k!==mp.tradeId)return;
 if(t.st==='open'&&$('mpTrade').hidden&&t.a===me)mpTradeUI();
 if(t.st==='cancel'){if(!$('mpTrade').hidden||prev&&prev.st!=='cancel'){$('mpTrade').hidden=true;mp.tradeId=null;toast('The trade was cancelled.')}return}
 if(t.st==='open'){const sig=tSig(t);if(t.ar===sig&&t.br===sig&&t.a===me){fbD.runTransaction(RR('rooms/'+mp.rid+'/trades/'+k+'/st'),c=>c==='open'?'done':undefined).catch(()=>{})}}
 if(t.st==='done'){const mine=t.a===me?'a':'b',other=mine==='a'?'b':'a';if(!t[mine+'d']&&!mp['td'+k]){mp['td'+k]=1;
   for(const id in t[mine+'o']||{})invRemove(id,t[mine+'o'][id]);for(const id in t[other+'o']||{})if(ITEMS[id]){const left=invAdd(id,t[other+'o'][id]);if(left>0)toast('Your bag is full, so some items were dropped.','bad')}
   fbD.set(RR('rooms/'+mp.rid+'/trades/'+k+'/'+mine+'d'),true).catch(()=>{});saveGame();uiDirty();$('mpTrade').hidden=true;mp.tradeId=null;SFX.chest();toast('Trade complete!','good')}return}
 if(!$('mpTrade').hidden)mpTradeUI()}
function mpTradeUI(){const t=mp.trades[mp.tradeId];if(!t)return;const me=acct.user.uid,mine=t.a===me?'a':'b',other=mine==='a'?'b':'a';const sig=tSig(t);
 const otherName=vname(mine==='a'?t.b:t.a,mine==='a'?t.bn:t.an);$('mpTT').textContent='Trade with '+otherName;$('tTheirT').textContent=otherName+' gives';
 const chip=(o,click)=>Object.keys(o||{}).map(id=>'<button class="titem" '+(click?'data-tk="'+id+'"':'disabled')+' title="'+esc(ITEMS[id]?ITEMS[id].n:id)+'"><img src="'+iconURL(id)+'" alt=""><span>'+o[id]+'</span></button>').join('')||'<span class="amute small">Nothing yet</span>';
 $('tMine').innerHTML=chip(t[mine+'o'],1);$('tTheirs').innerHTML=chip(t[other+'o'],0);
 const have={};for(const sl of s.inv)if(sl)have[sl.id]=(have[sl.id]||0)+sl.n;const off=t[mine+'o']||{};
 $('tBag').innerHTML=Object.keys(have).filter(id=>have[id]-(off[id]||0)>0).map(id=>'<button class="titem" data-add="'+id+'" title="'+esc(ITEMS[id].n)+'"><img src="'+iconURL(id)+'" alt=""><span>'+(have[id]-(off[id]||0))+'</span></button>').join('');
 const meR=t[mine+'r']===sig,thR=t[other+'r']===sig;
 $('tStat').textContent=t.st==='ask'?'Waiting for them to open the trade…':thR&&meR?'Completing trade…':thR?'They are ready. Press Ready to accept.':meR?'Waiting for them to press Ready…':'Choose items, then both press Ready.';
 $('tStat').classList.toggle('ok',thR);$('tReady').textContent=meR?'Not ready':'Ready';$('tReady').disabled=t.st!=='open';$('mpTrade').hidden=false}
function mpTradeSet(field,val){return fbD.set(RR('rooms/'+mp.rid+'/trades/'+mp.tradeId+'/'+field),val).catch(e=>toast(mpErr(e),'bad'))}
$('mpTrade').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!mp.tradeId)return;const t=mp.trades[mp.tradeId];if(!t)return;const mine=t.a===acct.user.uid?'a':'b';const off=Object.assign({},t[mine+'o']||{});
 if(b.dataset.add){if(t.st!=='open')return;off[b.dataset.add]=(off[b.dataset.add]||0)+1;if(off[b.dataset.add]>invCount(b.dataset.add))return;mpTradeSet(mine+'o',off)}
 else if(b.dataset.tk){off[b.dataset.tk]--;if(off[b.dataset.tk]<=0)delete off[b.dataset.tk];mpTradeSet(mine+'o',Object.keys(off).length?off:null)}
 else if(b.id==='tReady'){const sig=tSig(t);for(const id in t[mine+'o']||{})if(invCount(id)<t[mine+'o'][id]){toast('You no longer have enough '+ITEMS[id].n+'.','bad');return}mpTradeSet(mine+'r',t[mine+'r']===sig?'':sig)}
 else if(b.id==='tCancel'||b.id==='mpTClose'){mpTradeSet('st','cancel');$('mpTrade').hidden=true;mp.tradeId=null}});

// ---------- lobby screens ----------
const WCOL=id=>(WORLDS[id]&&WORLDS[id].col)||'#3fae5a',WNAME=id=>(WORLDS[id]&&WORLDS[id].n)||id;
function openMP(view,arg){$('mp').hidden=false;mp.mode=view==='everyone'?'everyone':'mp';$('mpTitle').textContent=view==='everyone'?'World for Everyone':'Multiplayer';
 $('mpTabs').hidden=view==='everyone'||view==='manage';
 if(!acct.on||!MPURL)return mpGate('Multiplayer isn\'t switched on yet','Online play needs the game\'s Realtime Database to be set up. (Site owner: add databaseURL to the Firebase config and publish database.rules.json. See README.md.)',[]);
 if(!acct.ready)return mpGate('Connecting…','Connecting to your account.',[]);
 if(!acct.user)return mpGate('Log in to play online','Multiplayer uses your account so other players see your username. Your single-player island stays as it is.',[['Log In',()=>{closeMP();openAcct();showAcct('login')}],['Create Account',()=>{closeMP();openAcct();showAcct('register')},1]]);
 mpView(view,arg)}
function mpGate(t,pTxt,btns){$('gateT').textContent=t;$('gateP').textContent=pTxt;const B=$('gateB');B.innerHTML='';for(const [l,fn,c] of btns){const b=document.createElement('button');b.className='btn'+(c?' coral':'');b.textContent=l;b.onclick=fn;B.append(b)}mpShowV('gate')}
function closeMP(){$('mp').hidden=true}
function mpShowV(v){mp.view=v;document.querySelectorAll('#mp .mpv').forEach(e=>e.classList.toggle('on',e.dataset.mv===v));document.querySelectorAll('#mpTabs .tab').forEach(t=>t.classList.toggle('on',t.dataset.mv===v||(v==='created'&&t.dataset.mv==='create')));
 document.querySelectorAll('#mp .aerr,#mp .aok').forEach(e=>e.textContent='')}
function mpBusy(t){$('mpBusy').textContent=t;mpShowV('busy')}
function mpView(v,arg){mpShowV(v);if(v==='create'){if(!$('cName').value)$('cName').value=(mp.name||(acct.profile&&acct.profile.username)||'My')+'\'s Island'}
 if(v==='join')setTimeout(()=>$('jCode').focus(),30);if(v==='mine')mpMine();if(v==='public')mpPublic();if(v==='everyone')mpEvList();if(v==='manage')mpManageUI(arg)}
function mpFail(v,e){mpShowV(v);const f=document.querySelector('#mp .mpv[data-mv='+v+'] .aerr');if(f)f.textContent=mpErr(e);else dlg({title:'Multiplayer',body:'<p>'+esc(mpErr(e))+'</p>',buttons:[{label:'OK',primary:1}]})}
function srvRow(r,btns){return '<div class="srow"><span class="sw" style="background:'+WCOL(r.world)+'"></span><div class="si"><b>'+esc(r.name)+(r.badges||'')+'</b><small>'+esc(WNAME(r.world))+(r.sub?' · '+r.sub:'')+'</small></div>'+btns+'</div>'}
async function mpMine(){const L=$('mineList');L.innerHTML='<div class="empty">Loading your servers…</div>';
 try{await mpReady();const uid=acct.user.uid;const idx=(await fbD.get(RR('users/'+uid+'/rooms'))).val()||{};const rows=[];
  await Promise.all(Object.keys(idx).map(async rid=>{let m=null,count=0,member=true;try{m=(await fbD.get(RR('rooms/'+rid+'/meta'))).val();if(m){await vnameGet(m.owner);m.ownerName=vname(m.owner,m.ownerName)}}catch(e){}if(!m){rows.push({rid,gone:1,name:idx[rid].n,t:idx[rid].t||0});return}
   try{count=countOnline((await fbD.get(RR('rooms/'+rid+'/online'))).val())}catch(e){member=false}rows.push({rid,m,count,member,t:idx[rid].t||0})}));
  rows.sort((a,b)=>b.t-a.t);
  L.innerHTML=rows.length?rows.map(r=>r.gone?'<div class="srow"><div class="si"><b>'+esc(r.name)+' <span class="pill off">Deleted</span></b><small>This server no longer exists.</small></div><button class="btn alt sm" data-forget="'+r.rid+'">Remove</button></div>':
   srvRow({name:r.m.name,world:r.m.world,badges:(r.m.owner===uid&&r.m.kind!=='everyone'?' <span class="pill own">Owner</span>':'')+(r.m.status==='open'?' <span class="pill on">'+r.count+'/'+r.m.max+' online</span>':' <span class="pill off">Closed</span>'),sub:(r.m.kind==='everyone'?'Public world':'Code '+r.m.code+' · Owner '+esc(r.m.ownerName))+(r.member?'':' · You were removed')},
    (r.m.status==='open'||r.m.owner===uid?'<button class="btn sm" data-join="'+r.rid+'">'+(r.m.status==='open'?'Join':'Reopen')+'</button>':'')+(r.m.owner===uid&&r.m.kind!=='everyone'?'<button class="btn alt sm" data-manage="'+r.rid+'">Settings</button>':'<button class="btn alt sm" data-forget="'+r.rid+'">Remove</button>'))).join(''):'<div class="empty">You haven\'t joined any servers yet. Create one, or join with a code.</div>'}
 catch(e){L.innerHTML='<div class="empty">'+esc(mpErr(e))+'</div>'}}
async function mpPublic(){const L=$('pubList');L.innerHTML='<div class="empty">Loading public servers…</div>';
 try{await mpReady();const rows=await mpListLobby('private');
  L.innerHTML=rows.length?rows.map(r=>srvRow({...r,badges:' <span class="pill on">'+r.count+'/'+r.max+' online</span>',sub:'Owner '+esc(r.ownerName)},r.count>=r.max?'<button class="btn sm" disabled>Full</button>':'<button class="btn sm" data-join="'+r.rid+'">Join</button>')).join(''):'<div class="empty">No public servers right now. Create one and make it public!</div>'}
 catch(e){L.innerHTML='<div class="empty">'+esc(mpErr(e))+'</div>'}}
async function mpEvList(){const L=$('evList');L.innerHTML='<div class="empty">Loading public worlds…</div>';drawEvArt();
 try{await mpReady();const rows=await mpListLobby('everyone');const tot=rows.reduce((a,r)=>a+r.count,0);$('mEVsub').textContent=tot+' player'+(tot===1?'':'s')+' online now';
  L.innerHTML=rows.length?rows.map(r=>srvRow({...r,badges:' <span class="pill on">'+r.count+'/'+r.max+' online</span>',sub:'Public world'},r.count>=r.max?'<button class="btn sm" disabled>Full</button>':'<button class="btn sm" data-join="'+r.rid+'">Join</button>')).join(''):'<div class="empty">No public worlds are open yet. Press Play now to start the first one.</div>'}
 catch(e){L.innerHTML='<div class="empty">'+esc(mpErr(e))+'</div>'}}
async function mpManageUI(rid){mp.mgRid=rid;mpBusy('Loading server settings…');
 try{const m=(await fbD.get(RR('rooms/'+rid+'/meta'))).val();if(!m)throw {message:'This server no longer exists.'};mp.mgMeta=m;
  const [mem,bans]=await Promise.all([fbD.get(RR('rooms/'+rid+'/members')),fbD.get(RR('rooms/'+rid+'/bans'))]);mp.mgMembers=mem.val()||{};const bv=bans.val()||{};
  await Promise.all(Object.keys(mp.mgMembers).concat(Object.keys(bv)).map(u=>vnameGet(u)));for(const u in mp.mgMembers)mp.mgMembers[u].n=vname(u,mp.mgMembers[u].n);
  mpShowV('manage');$('mgCode').textContent=m.code;$('mgName').value=m.name;$('mgMax').value=m.max;$('mgPub').checked=!!m.pub;
  $('mgClose').textContent=m.status==='open'?'Save and close server':'Server is closed (join to reopen)';$('mgClose').disabled=m.status!=='open';
  const uid=acct.user.uid;
  $('mgMembers').innerHTML=Object.keys(mp.mgMembers).map(u=>'<div class="srow"><div class="si"><b>'+esc(mp.mgMembers[u].n)+(u===m.owner?' <span class="pill own">Owner</span>':'')+'</b></div>'+(u===uid?'':'<button class="btn alt sm" data-owner="'+u+'">Make owner</button><button class="btn alt sm" data-mkick="'+u+'">Remove</button><button class="btn coral sm" data-mban="'+u+'">Ban</button>')+'</div>').join('')||'<div class="empty">No members yet.</div>';
  $('mgBans').innerHTML=Object.keys(bv).map(u=>'<div class="srow"><div class="si"><b>'+esc(VN[u]||(mp.mgMembers[u]&&mp.mgMembers[u].n)||'Banned player')+'</b><small>'+esc(u)+'</small></div><button class="btn alt sm" data-unban="'+u+'">Unban</button></div>').join('')||'<div class="empty">Nobody is banned.</div>'}
 catch(e){mpFail('mine',e)}}
async function mpManageSave(){const rid=mp.mgRid,m=mp.mgMeta,name=$('mgName').value.trim().slice(0,32),max=+$('mgMax').value,pub=$('mgPub').checked;
 if(!name)return mpFailMsg('manage','Give your server a name.');
 const up={['rooms/'+rid+'/meta/name']:name,['rooms/'+rid+'/meta/max']:max,['rooms/'+rid+'/meta/pub']:pub,['users/'+acct.user.uid+'/rooms/'+rid+'/n']:name};
 up['lobby/'+rid]=pub?{name,world:m.world,max,kind:'private',ownerName:vname(m.owner,m.ownerName),owner:m.owner}:null;
 try{await fbD.update(RR(''),up);mp.mgMeta={...m,name,max,pub};document.querySelector('#mp .mpv[data-mv=manage] .aok').textContent='Saved.'}catch(e){mpFailMsg('manage',mpErr(e))}}
function mpFailMsg(v,msg){const f=document.querySelector('#mp .mpv[data-mv='+v+'] .aerr');if(f)f.textContent=msg}
$('mgSave').onclick=mpManageSave;$('mgBack').onclick=()=>mp.active?closeMP():mpView('mine');$('mgCopy').onclick=()=>copyText($('mgCode').textContent);
$('mgClose').onclick=async()=>{const ok=await new Promise(r=>dlg({title:'Close this server?',body:'<p>Everyone online will be sent back to the menu. The world is saved, and you can reopen it any time from My Servers.</p>',buttons:[{label:'Close server',primary:1,fn:()=>r(1)},{label:'Cancel',fn:()=>r(0)}]}));if(!ok)return;
 try{await fbD.update(RR(''),{['rooms/'+mp.mgRid+'/meta/status']:'closed',['lobby/'+mp.mgRid]:null});if(mp.active&&mp.rid===mp.mgRid){closeMP();mpLeave('Server closed. The world is saved.')}else mpManageUI(mp.mgRid)}catch(e){mpFailMsg('manage',mpErr(e))}};
$('mgDelete').onclick=async()=>{const m=mp.mgMeta;const ok=await new Promise(r=>dlg({title:'Delete '+m.name+'?',body:'<p>This permanently deletes the server and its shared world for everyone. Players keep their own characters. This can\'t be undone.</p>',buttons:[{label:'Delete forever',primary:1,fn:()=>r(1)},{label:'Cancel',fn:()=>r(0)}]}));if(!ok)return;
 const rid=mp.mgRid;try{if(mp.active&&mp.rid===rid){closeMP();await mpLeave()}await fbD.update(RR(''),{['rooms/'+rid]:null,['codes/'+m.code]:null,['lobby/'+rid]:null,['users/'+acct.user.uid+'/rooms/'+rid]:null});openMP('mine');toast('Server deleted.')}catch(e){mpFailMsg('manage',mpErr(e))}};
$('mp').addEventListener('click',async e=>{const b=e.target.closest('button');if(e.target===$('mp')){closeMP();return}if(!b)return;
 if(b.dataset.mv&&b.classList.contains('tab'))return mpView(b.dataset.mv);
 if(b.dataset.refresh)return mpView(b.dataset.refresh);
 if(b.dataset.join){mpBusy('Joining…');try{await mpJoin(b.dataset.join)}catch(er){mpFail(mp.mode==='everyone'?'everyone':'mine',er)}return}
 if(b.dataset.manage)return mpView('manage',b.dataset.manage);
 if(b.dataset.forget){try{await mpReady();await fbD.update(RR(''),{['users/'+acct.user.uid+'/rooms/'+b.dataset.forget]:null,['rooms/'+b.dataset.forget+'/members/'+acct.user.uid]:null}).catch(()=>fbD.remove(RR('users/'+acct.user.uid+'/rooms/'+b.dataset.forget)))}catch(er){}return mpMine()}
 if(b.dataset.owner){const u=b.dataset.owner,nm=mp.mgMembers[u].n;const ok=await new Promise(r=>dlg({title:'Make '+nm+' the owner?',body:'<p>'+esc(nm)+' will control this server. You\'ll stay as a member.</p>',buttons:[{label:'Transfer ownership',primary:1,fn:()=>r(1)},{label:'Cancel',fn:()=>r(0)}]}));if(!ok)return;
  try{const up={['rooms/'+mp.mgRid+'/meta/owner']:u,['rooms/'+mp.mgRid+'/meta/ownerName']:nm};if(mp.mgMeta.pub){up['lobby/'+mp.mgRid+'/ownerName']=nm;up['lobby/'+mp.mgRid+'/owner']=u}await fbD.update(RR(''),up);toast(nm+' is now the owner.','good');openMP('mine')}catch(er){mpFailMsg('manage',mpErr(er))}return}
 if(b.dataset.mkick||b.dataset.mban){await mpModerate(mp.mgRid,b.dataset.mkick||b.dataset.mban,!!b.dataset.mban);return mpManageUI(mp.mgRid)}
 if(b.dataset.unban){try{await fbD.remove(RR('rooms/'+mp.mgRid+'/bans/'+b.dataset.unban));toast('Player unbanned.','good')}catch(er){toast(mpErr(er),'bad')}return mpManageUI(mp.mgRid)}});
$('mpClose').onclick=closeMP;
// create form
{const W2=$('cWorld');W2.innerHTML=MPW.map((id,k)=>'<button type="button" class="wopt'+(k?'':' on')+'" data-w="'+id+'"><i style="background:'+WCOL(id)+'"></i>'+esc(WNAME(id))+'</button>').join('');
 W2.onclick=e=>{const b=e.target.closest('.wopt');if(!b)return;W2.querySelectorAll('.wopt').forEach(x=>x.classList.toggle('on',x===b))};
 const opts=[2,3,4,5,6,8,10,12,16,20].map(n=>'<option value="'+n+'">'+n+' players</option>').join('');$('cMax').innerHTML=opts;$('mgMax').innerHTML=opts;$('cMax').value=8;
 $('cVis').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('cVis').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('cVisNote').textContent=b.dataset.v==='1'?'Listed under Public Servers so anyone can join.':'Only people with the code can join.'}}
document.querySelector('#mp form[data-mv=create]').addEventListener('submit',async e=>{e.preventDefault();const name=$('cName').value.trim().slice(0,32);if(!name)return mpFailMsg('create','Give your server a name.');
 const world=$('cWorld').querySelector('.on').dataset.w,max=+$('cMax').value,pub=$('cVis').querySelector('.on').dataset.v==='1';
 mpBusy('Creating your server…');try{const r=await mpCreate({name,world,max,pub});mp.created=r;$('crCode').textContent=r.code;$('crHint').textContent='Friends open Lost Island, choose Multiplayer → Join Server, and enter this code. You can find it again in My Servers.';mpShowV('created')}catch(er){mpFail('create',er)}});
$('crCopy').onclick=()=>copyText($('crCode').textContent);
$('crEnter').onclick=async()=>{mpBusy('Entering…');try{await mpJoin(mp.created.rid)}catch(er){mpFail('created',er)}};
$('jCode').addEventListener('input',()=>{let v=$('jCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.startsWith('ISLAND'))v=v.slice(6);else if('ISLAND'.startsWith(v))v='';$('jCode').value=v?'ISLAND-'+v.slice(0,4):'ISLAND-'.slice(0,$('jCode').value.length)});
document.querySelector('#mp form[data-mv=join]').addEventListener('submit',async e=>{e.preventDefault();const v=$('jCode').value.trim();if(!v)return mpFailMsg('join','Enter an invitation code.');mpBusy('Looking for that server…');try{await mpJoinCode(v)}catch(er){mpFail('join',er)}});
$('evPlay').onclick=async()=>{mpBusy('Finding a world with space…');try{await mpEveryone()}catch(er){mpFail('everyone',er)}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('mp').hidden&&$('dialog').hidden){closeMP();e.stopPropagation()}if(e.key==='Escape'&&mp.active){if(!$('mpPlayers').hidden){$('mpPlayers').hidden=true;e.stopPropagation()}}},true);

// ---------- home screen: three game modes ----------
function spOpen(on){$('mModes').hidden=on;$('mSP').hidden=!on;if(on)setTimeout(()=>$(!$('mContinue').disabled?'mContinue':'mNew').focus(),20)}
$('mSingle').onclick=()=>{auInit();spOpen(true)};$('mBack').onclick=()=>spOpen(false);
$('mMulti').onclick=()=>{auInit();openMP('create')};
$('mEveryone').onclick=()=>{auInit();openMP('everyone')};
function drawModeIcons(){const sv=readSave(),app=(sv&&sv.app)||DEF_APP;
 const put=(id,fn)=>{const c=$(id).getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,40,40);fn(c)};
 const ch=(c,a,x,y,sc)=>{try{const sp=charSprite(a,0,0,{});c.drawImage(sp,x,y,sp.width*sc,sp.height*sc)}catch(e){}};
 put('icSP',c=>{EL(c,20,34,16,4,'rgba(0,0,0,.2)');ch(c,app,11,-4,1.6)});
 put('icMP',c=>{ch(c,{...app,shirt:(app.shirt+3)%6,hair:(app.hair+2)%6},1,2,1.4);ch(c,app,15,4,1.4)});
 put('icEV',c=>{D(c,20,20,15,'#2cc1d6');EL(c,15,16,7,5,'#5cbf4a');EL(c,26,25,6,4,'#5cbf4a');EL(c,24,12,3,2,'#f2d98b');c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(20,20,15,0,Math.PI*2);c.stroke()})}
function drawEvArt(){const c=$('evArt').getContext('2d');c.fillStyle='#2cc1d6';c.fillRect(0,0,160,80);EL(c,80,56,64,16,'#f2d98b');EL(c,80,52,52,12,'#5cbf4a');
 const sv=readSave(),a=(sv&&sv.app)||DEF_APP;for(let k=0;k<4;k++){try{const sp=charSprite({...a,shirt:(a.shirt+k*2)%6,hair:(a.hair+k)%6,skin:(a.skin+k)%4},k%4,0,{});c.drawImage(sp,40+k*22,26+(k%2)*6)}catch(e){}}}
{const _rm=refreshMenu;refreshMenu=function(){_rm();try{drawModeIcons()}catch(e){}if(!$('mSP').hidden&&mode==='menu'){}const sv=readSave();$('mSPsub').textContent=sv?'Continue your island: day '+(Math.floor((sv.time||0)/1440)+1)+', level '+(sv.lvl||1):'Start your own island adventure'}}
try{drawModeIcons();refreshMenu()}catch(e){}
window.__LImp=mp;window.__LImpApi={mpCreate,mpJoin,mpJoinCode,mpEveryone,mpLeave,get fbD(){return fbD}};
}
</script>
</body>
</html>
