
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
function mpMagicClaim(){if(magicClaiming)return magicClaiming;if(!mp.active||mp.magicOk||!acct.user||s.lvl<MAGIC_LVL)return Promise.resolve(mp.magicOk);
 magicClaiming=(async()=>{const uid=acct.user.uid;
  try{await withTimeout(fbD.set(RR('magic/'+uid),{lv:Math.min(999,s.lvl|0),t:TSV()}),10000,'recording your Magic Island unlock');mp.magicOk=true;mp.magicErr=null;
   banner('Magic Island unlocked','MAGIC ISLAND — UNLOCKED','You reached Level '+MAGIC_LVL+'. This unlock is yours forever, on every server.');SFX.discover();mpSys('✨ You unlocked Magic Island.')}
  catch(e){const ok=await mpMagicRead(); // already recorded earlier (records can't be overwritten)
   if(ok){mp.magicOk=true;mp.magicErr=null}else mp.magicErr='The database refused your Magic Island unlock ('+((e&&(e.code||e.message))||'error')+'). If you are the game owner, publish the latest database.rules.json.'}
  finally{magicClaiming=null;if(!$('panel').hidden&&panelTab==='worlds')renderPanel()}
  return mp.magicOk})();
 return magicClaiming}
function magicStatusHTML(){if(!mp.active)return '';if(mp.magicOk)return '<p class="stock">Unlocked for your account'+(mp.magicRec&&mp.magicRec.t?' on '+new Date(mp.magicRec.t).toLocaleDateString():'')+'. It stays open on every server, even if your level changes.</p>';
 return mp.magicErr?'<p class="stock" style="color:var(--coral)">'+esc(mp.magicErr)+'</p>':''}
// reaching Level 100 while playing online records the unlock straight away
setInterval(()=>{if(mp.active&&mp.onlineReady&&!mp.magicOk&&!mp.magicErr&&s&&s.lvl>=MAGIC_LVL)mpMagicClaim()},1500);
{const _lv=mpLeave;mpLeave=async function(...a){const r=await _lv.apply(this,a);mp.magicOk=false;mp.magicRec=null;mp.magicErr=null;return r}}
// other players' companions follow them around
{const _do=mpDrawOther;mpDrawOther=function(c,o){if(o&&!o.bag&&o.pt&&PETS[o.pt]&&o.x!=null){const k=PETS[o.pt].e,d=ENTD[k];let e=o.petE;if(!e||e.t!==k){e=o.petE=mkEnt(k,o.x-1,o.y+.3)}
  const dx=o.x-e.x,dy=o.y-e.y,dist=Math.hypot(dx,dy);e.anim+=1/60;if(dist>12){e.x=o.x-1;e.y=o.y+.3}else if(dist>1.8){e.x+=dx/dist*Math.min(.1,dist*.03);e.y+=dy/dist*Math.min(.1,dist*.03);e.mv=1;e.dir=dx<0?-1:1}else e.mv=0;
  try{drawGeneric(c,e,d.draw,Math.round(e.x*16),Math.round(e.y*16),Math.floor(e.anim*8)%2,false)}catch(err){}}
 _do(c,o)}}
Object.assign(window.__LImpApi||{},{magicRead:()=>mpMagicRead(),magicClaim:()=>mpMagicClaim(),magicState:()=>({ok:mp.magicOk,err:mp.magicErr,rec:mp.magicRec})});
Object.assign(window.__LI,{addXP:n=>addXP(n),magicUnlockedSP:()=>magicUnlockedSP(),magicPortalUse:()=>magicPortalUse(),feed:e=>feedFriend(e),mkEnt:(t,x,y)=>mkEnt(t,x,y),WORLDS,ENTD,renderPanel:()=>renderPanel(),regionAt:(x,y)=>regionAt(x,y)});
Object.defineProperty(window.__LI,'petE',{get(){return petE}});
