
// ================= MAGIC ISLAND · multiplayer =================
// The unlock is personal and permanent: /magic/{your UID} = {lv, t}. The database rules let you create
// only your OWN record, only once (no overwrite, no delete), and only with a level of 100 or more.
// Presence, roster, saved position and world edits in 'magic' are refused without that record,
// so another player's unlock, the shared Verdara story or a changed browser variable never opens it.
// Limitation (stated honestly): the level itself is calculated by the game in your browser. Without a
// trusted server (for example Cloud Functions on the Blaze plan) the database cannot recompute XP.
mp.magicOk=false;mp.magicErr=null;mp.magicRec=null;
async function mpMagicRead(){mp.magicErr=null;if(!acct.user)return false;
 try{const sn=await withTimeout(fbD.get(RR('magic/'+acct.user.uid)),10000,'reading your Magic Island unlock');mp.magicRec=sn.exists()?sn.val():null;return !!mp.magicRec}
 catch(e){console.warn('magic read',e);mp.magicErr='Couldn\'t check your Magic Island unlock ('+((e&&(e.code||e.message))||'error')+'). If you are the game owner, publish the latest database.rules.json.';return false}}
let magicClaiming=null;
// the one personal rule, used by the portal, the Worlds panel and travel: your own signed-in character's level
function magicEligible(){return !!(mp.active&&acct.user&&s&&(Math.floor(s.lvl||0))>=MAGIC_LVL)}
function magicLockMsg(){if(!magicEligible())return 'Magic Island is locked. Reach Level '+MAGIC_LVL+' yourself to unlock it (you are Level '+(s?s.lvl:1)+').';
 return mp.magicErr||('Your character is Level '+s.lvl+', so Magic Island is yours, but the unlock could not be saved to the server yet. Check your connection and try again.')}
let magicRetryAt=0;
function mpMagicClaim(manual){if(magicClaiming)return magicClaiming;if(!mp.active||mp.magicOk||!magicEligible())return Promise.resolve(mp.magicOk);
 if(manual)mp.magicErr=null;
 magicClaiming=(async()=>{const uid=acct.user.uid;
  try{await withTimeout(fbD.set(RR('magic/'+uid),{lv:Math.floor(s.lvl),t:TSV()}),10000,'recording your Magic Island unlock');mp.magicOk=true;mp.magicErr=null;
   banner('Magic Island unlocked','MAGIC ISLAND — UNLOCKED','You reached Level '+MAGIC_LVL+'. This unlock is yours forever, on every server.');SFX.discover();mpSys('✨ You unlocked Magic Island.')}
  catch(e){const ok=await mpMagicRead(); // already recorded earlier (records can't be overwritten)
   if(ok){mp.magicOk=true;mp.magicErr=null}else{magicRetryAt=Date.now()+20000;mp.magicErr='The database refused your Magic Island unlock ('+((e&&(e.code||e.message))||'error')+'). If you are the game owner, publish the latest database.rules.json.'}}
  finally{magicClaiming=null;if(!$('panel').hidden&&panelTab==='worlds')renderPanel()}
  return mp.magicOk})();
 return magicClaiming}
function magicStatusHTML(){if(!mp.active)return '';if(mp.magicOk)return '<p class="stock">Unlocked for your account'+(mp.magicRec&&mp.magicRec.t?' on '+new Date(mp.magicRec.t).toLocaleDateString():'')+'. It stays open on every server, even if your level changes.</p>';
 if(magicEligible())return '<p class="stock"'+(mp.magicErr?' style="color:var(--coral)"':'')+'>'+esc(mp.magicErr?magicLockMsg():'Your Level '+s.lvl+' unlocks it. Saving your unlock to the server…')+'</p>';
 return mp.magicErr?'<p class="stock" style="color:var(--coral)">'+esc(mp.magicErr)+'</p>':''}
// reaching Level 100 while playing online records the unlock straight away
setInterval(()=>{if(mp.active&&!mp.joining&&!mp.leaving&&!mp.magicOk&&magicEligible()&&Date.now()>=magicRetryAt)mpMagicClaim()},1500); // also players who were above Level 100 before; retried every 20 s after an error
{const _lv=mpLeave;mpLeave=async function(...a){const r=await _lv.apply(this,a);mp.magicOk=false;mp.magicRec=null;mp.magicErr=null;magicRetryAt=0;return r}}
// other players' companions follow them around (drawing only: they can't be fed, tamed or attacked by anyone else)
function zDrawRemote(c,o){const k=o.pt,d=ENTD[k];if(!d||!ZSP[k])return;let e=o.petE;if(!e||e.t!==k){e=o.petE=mkEnt(k,o.x-1,o.y+.3);e.anim=0;e.remote=1}
 const dx=o.x-e.x,dy=o.y-e.y,dist=Math.hypot(dx,dy);e.anim+=1/60;if(dist>12){e.x=o.x-1;e.y=o.y+.3}else if(dist>1.8){const sp=Math.min(.12,dist*.035);e.x+=dx/dist*sp;e.y+=dy/dist*sp;e.mv=1;e.dir=dx<0?-1:1}else e.mv=0;
 const x=Math.round(e.x*16),y=Math.round(e.y*16),r=o.pr|0,l=o.pl||1,fly=ZROLE[ZSP[k].role].fly?.25:0;zRing(c,x,y,r,l);
 const oy=e.y;e.y-=fly;try{zDrawPetBody(c,e,()=>drawEnt(c,e),(d.boss?.55:1)*(1+Math.min(l,50)*.005))}catch(err){}e.y=oy;
 if(o.pn)zTag(c,x,y-fly*16,o.pn,l,r,null)}
{const _do=mpDrawOther;mpDrawOther=function(c,o){if(o&&!o.bag&&o.pt&&o.x!=null&&o.w===world.id)zDrawRemote(c,o);_do(c,o)}}

// ================= Animal collection in multiplayer =================
// /zoo/{uid}/{species}/{slot}: slots are 0-9, so the database itself refuses an 11th animal of a species.
// The rules let only you write your own collection, and a slot that holds one animal can't be overwritten with another.
// Honest limitation: an animal's level, XP and rarity are calculated in your browser, like the rest of the character.
const ZOOMP={ready:false,uid:null,loadErr:null};
zooMpReady=function(){return !mp.active||ZOOMP.ready};
function zRec(a){const r={id:String(a.id).slice(0,24),n:String(a.n).slice(0,16),r:Math.max(0,Math.min(5,a.r|0)),l:Math.max(1,Math.min(50,a.l|0)),x:Math.max(0,Math.min(9999999,Math.round(a.x||0))),b:Math.max(0,Math.round(a.b||0))};if(a.d>Date.now())r.d=Math.round(a.d);return r}
const zPath=(sp,slot)=>'zoo/'+acct.user.uid+'/'+sp+'/'+slot;
async function zooMpLoad(){ZOOMP.ready=false;ZOOMP.loadErr=null;if(!mp.active||!acct.user)return;const uid=acct.user.uid;
 try{const sn=await withTimeout(fbD.get(RR('zoo/'+uid)),12000,'reading your animal collection');const v=sn.val()||{},list=[];
  for(const sp in v){if(!ZSP[sp])continue;for(const sl in v[sp]){const r=v[sp][sl];if(r&&r.id)list.push({id:r.id,sp,n:r.n||'Buddy',r:r.r|0,l:r.l||1,x:r.x||0,b:r.b||0,d:r.d||0,slot:+sl})}}
  const z=zoo(),known=new Set(list.map(a=>a.id));let moved=0,over=0;
  // animals kept only in this character's save (for example from before this update) move into free slots; never more than 10 per species
  for(const a of z.list){if(known.has(a.id)||!ZSP[a.sp])continue;const used=new Set(list.filter(x=>x.sp===a.sp).map(x=>x.slot));let slot=-1;for(let k=0;k<ZOO_MAX;k++)if(!used.has(k)){slot=k;break}
   if(slot<0){over++;continue}a.slot=slot;try{await fbD.set(RR(zPath(a.sp,slot)),zRec(a));list.push(a);moved++}catch(e){over++}}
  const act=z.active;z.list=list;z.active=list.some(a=>a.id===act)?act:null;ZOOMP.ready=true;ZOOMP.uid=uid;zooDespawn();
  if(over)toast(over+' animal'+(over>1?'s':'')+' could not be added: you already have 10 of that species on your account.','bad');
  zooPresSync();saveGame();if(panelTab==='zoo'&&!$('panel').hidden)renderPanel()}
 catch(e){console.warn('zoo load',e);ZOOMP.loadErr=e;toast('Couldn\'t load your animal collection ('+((e&&(e.code||e.message))||'error')+'). If you are the game owner, publish the latest database.rules.json.','bad');setTimeout(()=>{if(mp.active&&!ZOOMP.ready)zooMpLoad()},20000)}}
zooMpClaim=async function(a){const z=zoo(),used=new Set(z.list.filter(x=>x.sp===a.sp).map(x=>x.slot));let slot=-1;for(let k=0;k<ZOO_MAX;k++)if(!used.has(k)){slot=k;break}
 if(slot<0){toast('You have reached the maximum of 10 animals for this species.','bad');return false}a.slot=slot;
 try{await withTimeout(fbD.set(RR(zPath(a.sp,slot)),zRec(a)),10000,'saving your new animal');return true}
 catch(e){await zooMpLoad();const n=zooCount(a.sp);toast(n>=ZOO_MAX?'You have reached the maximum of 10 animals for this species.':'The server refused the new animal ('+((e&&(e.code||e.message))||'error')+'). Try again.','bad');return false}};
zooMpRelease=async function(a){if(a.slot==null)return true;try{await withTimeout(fbD.remove(RR(zPath(a.sp,a.slot))),10000,'releasing the animal');return true}catch(e){toast('The server refused to release '+a.n+'. Try again.','bad');return false}};
zooMpSave=function(a){if(!mp.active||!ZOOMP.ready||a.slot==null||!acct.user)return;fbD.set(RR(zPath(a.sp,a.slot)),zRec(a)).catch(e=>console.warn('zoo save',e))};
zooPresSync=function(){if(!mp.active||!mp.onlineReady||!acct.user)return;fbD.update(RR('rooms/'+mp.rid+'/online/'+acct.user.uid),Object.assign(zooPres(),{t:TSV()})).catch(()=>{})};
{const _su=mpSubscribe;mpSubscribe=function(...a){const r=_su.apply(this,a);zooMpLoad();return r}}
{const _lv2=mpLeave;mpLeave=async function(...a){ZOOMP.ready=false;zooDespawn();const r=await _lv2.apply(this,a);zooDespawn();return r}}
Object.assign(window.__LImpApi||{},{magicRead:()=>mpMagicRead(),magicClaim:()=>mpMagicClaim(),magicState:()=>({ok:mp.magicOk,err:mp.magicErr,rec:mp.magicRec})});
Object.assign(window.__LI,{addXP:n=>addXP(n),magicUnlockedSP:()=>magicUnlockedSP(),magicPortalUse:()=>magicPortalUse(),feed:e=>feedFriend(e),mkEnt:(t,x,y)=>mkEnt(t,x,y),WORLDS,ENTD,renderPanel:()=>renderPanel(),regionAt:(x,y)=>regionAt(x,y)});
Object.defineProperty(window.__LI,'zooE',{get(){return zooE}});Object.assign(window.__LI,{zoo:()=>zoo(),zooTame:e=>zooTame(e),zooSelect:id=>zooSelect(id),zooRelease:id=>zooRelease(id),zooFeed:id=>zooFeed(id),ZSP,zStats:a=>zStats(a),zooMpState:()=>({ready:ZOOMP.ready,err:ZOOMP.loadErr&&String(ZOOMP.loadErr.code||ZOOMP.loadErr)}),zooMpLoad:()=>zooMpLoad(),attack:e=>attack(e),hurtPlayer:(d,e)=>hurtPlayer(d,e)});
Object.assign(window.__LI,{RECIPES,ITEMS,canPlace:(i,x,y)=>canPlace(i,x,y),startBuild:i=>startBuild(i),placeBuild:()=>placeBuild(),exitBuild:()=>exitBuild(),invCount:i=>invCount(i),invRemove:(i,n)=>invRemove(i,n),TREES,GV:()=>GV,pickUp:()=>pickUp(),SOLIDG,WATERG,IGL:()=>IGL,IGV:()=>IGV,mkEnt:(t,x,y)=>mkEnt(t,x,y),ENTD,igMenu:i=>igMenu(i),igSpawn:(i,r)=>igSpawn(i,r),CROPS,FSP,AL:()=>AL,AV:()=>AV,cropStage2:o=>cropStage2(o),cropPct:o=>cropPct(o),objSprite:o=>objSprite(o),doAction:()=>doAction(),FARM});
