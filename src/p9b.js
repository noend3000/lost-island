/* ===== hidden command box (Ctrl + Shift + Q) =====
   Exactly two commands: LEVELUP100 and GET1000COINS. No button or menu opens this box.
   Works in single player, private multiplayer and World for Everyone, in every world:
   it changes only this player's own character, then saves it the normal way. */
const CHEAT_MAX_LV=999; // the multiplayer database rules accept levels 1-999
const cheatBox=(()=>{const w=document.createElement('div');w.id='cheatBox';w.hidden=true;
 w.innerHTML='<input id="cheatIn" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Command">';
 const st=document.createElement('style');st.textContent='#cheatBox{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:9000;background:rgba(6,30,36,.94);border:2px solid var(--sand,#e8d49a);border-radius:10px;padding:6px;box-shadow:0 6px 20px rgba(0,0,0,.45)}#cheatBox[hidden]{display:none}#cheatIn{width:210px;background:#0c2a30;color:#fff;border:0;border-radius:6px;padding:7px 10px;font:700 15px Nunito,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;outline:none}';
 document.head.appendChild(st);document.body.appendChild(w);return w})();
const cheatIn=$('cheatIn');
function cheatOpen(){if(mode!=='play'||!s)return;keys={};actHeld=false;cheatIn.value='';cheatBox.hidden=false;setTimeout(()=>cheatIn.focus(),0)}
function cheatClose(){cheatBox.hidden=true;cheatIn.blur();keys={};actHeld=false}
function cheatSave(){ // the game's own save paths
 if(mp.active){mpSaveChar(true);mpSendLv();return}
 saveGame();if(acct.user)pushCloud(true)}
function cheatLevel(){const l0=s.lvl;if(l0>=CHEAT_MAX_LV){toast('You are already at the maximum level ('+CHEAT_MAX_LV+').','bad');return false}
 const l1=Math.min(CHEAT_MAX_LV,l0+100);s.lvl=l1;s.xp=Math.max(0,Math.min(s.xp|0,xpNeed(l1)-1));
 p.hp=maxHp();p.energy=maxEn(); // the normal level-up refill; max health and energy follow the level
 const un=RECIPES.filter(r=>r.lvl>l0&&r.lvl<=l1).map(r=>ITEMS[r.id].n);
 banner('Level up','Level '+l0+' → '+l1,(un.length?'New recipes: '+un.join(', ')+'. ':'')+'Max health and energy increased.');SFX.lvl();emit(p.x*16,(p.y-.6)*16,'gold',18);
 uiDirty();cheatSave();toast('+'+(l1-l0)+' levels · now Level '+l1+(l1-l0<100?' (maximum)':''),'good');return true}
function cheatCoins(){s.coins=(s.coins|0)+1000;SFX.coin();floatText((p.x-.5+.5)*16,(p.y-1.4+.1)*16,'+1000 gold','#ffd24a');uiDirty();cheatSave();
 toast('+1,000 coins'+(royalCoins()?' (your royal coins stay unlimited)':' · now '+s.coins.toLocaleString()),'good');return true}
function cheatRun(raw){const c=String(raw||'').trim().toUpperCase();
 if(c==='LEVELUP100')return cheatLevel();
 if(c==='GET1000COINS')return cheatCoins();
 if(c)toast('Unknown command.','bad');return false}
cheatIn.addEventListener('keydown',e=>{e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();cheatClose();return}
 if(e.key==='Enter'){e.preventDefault();if(e.repeat||e.isComposing)return; // one press = one run
  if(cheatBox.hidden)return;const v=cheatIn.value;cheatIn.value='';cheatClose();if(mode==='play'&&s)cheatRun(v)}});
cheatIn.addEventListener('keyup',e=>e.stopPropagation());
cheatIn.addEventListener('blur',()=>{if(!cheatBox.hidden)setTimeout(()=>{if(document.activeElement!==cheatIn)cheatClose()},0)});
addEventListener('keydown',e=>{if(e.code!=='KeyQ'||!e.ctrlKey||!e.shiftKey||e.altKey||e.metaKey)return;
 e.preventDefault();e.stopImmediatePropagation(); // keeps Q (Quests) from opening
 if(e.repeat)return;if(!cheatBox.hidden){cheatClose();return}cheatOpen()},true);
