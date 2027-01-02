
/* ================= GAME STATE ================= */
let world=null,s=null,p=null,ents=[],parts=[],floats=[],T=0,mode='menu',build=null,fishing=null,hover=null,target=null;
let keys={},joy={x:0,y:0},actHeld=false,runToggle=false,rainI=0,flash=0,shake=0,hurtFlash=0,dead=false,frozen=false;
const tm={rev:0,re:0,q:0,save:0,pop:0,env:0,pct:0};
const laters=[];
const env={fire:0,shelter:0,water:0,forest:0};
function later(fn,t){laters.push({fn,t})}
const SAVE_BASE='lost-island-save-v1',SET_KEY='lost-island-settings-v1';let SAVE_KEY=SAVE_BASE;
function freshState(w,name,app){return {v:2,seed:w.seed,name,app,time:420,day:1,
 p:{x:w.spawn.x,y:w.spawn.y,dir:3,hp:100,hunger:80,energy:100,anim:0,cd:0,act:0,inv:0,actTool:null},
 lvl:1,xp:0,inv:Array(24).fill(null),eq:{weapon:null,light:null,charm:null,head:null,chest:null,legs:null,feet:null},eqd:{},q:0,side:{},
 stats:{ate:0,coco:0,wood:0,stone:0,fish:0,cook:0,boar:0,placed:0,chest:0,cr:{},pl:{},sold:0,bought:0,smelt:0,swood:0,wolf:0,icefish:0,supply:0},flags:{expNotice:1},notes:[],arts:[],regs:[],ach:[],
 spawn:{x:w.spawn.x,y:w.spawn.y},spawns:{},weather:{k:'clear',until:900},play:0,expl:0,iexpl:0,
 coins:0,temp:100,heat:0,buffs:{},iq:0,iregs:[],relics:[],shops:{},worlds:{},wid:'island',pos:{},wregs:{},wq:{},wexpl:{},ways:{},tmaps:[]}}
const hour=()=>(s.time/60)%24;
const night=()=>{const h=hour();return h>=20||h<5};
const dayNum=()=>Math.floor(s.time/1440)+1;
const eqIt=k=>s.eq[k]?ITEMS[s.eq[k]]:null;
function setBonus(){const a=ARMOR_SLOTS.map(k=>s.eq[k]&&ITEMS[s.eq[k]].set);return a[0]&&a.every(x=>x===a[0])?a[0]:null}
let maxHp=()=>100+(s.lvl-1)*10+((eqIt('charm')||{}).hp||0);
let maxEn=()=>100+(s.lvl-1)*5;
function defense(){let d=0;for(const k of ARMOR_SLOTS){const it=eqIt(k);if(it)d+=it.def||0}const sb=setBonus();if(sb)d+=SETS[sb].def;return d}
function warmth(){let w=0;for(const k of ARMOR_SLOTS.concat('charm')){const it=eqIt(k);if(it)w+=it.warm||0}return w}
let attackP=()=>(s.eq.weapon?ITEMS[s.eq.weapon].atk:4)+((eqIt('charm')||{}).atk||0);
let lightR=()=>Math.max(s.eq.light?ITEMS[s.eq.light].light:0,setBonus()==='crystal'?3:0,(eqIt('head')||{}).glow||0);
let spdMul=()=>(eqIt('charm')||{}).spd||1;
const armorObj=()=>({head:s.eq.head,chest:s.eq.chest,legs:s.eq.legs,feet:s.eq.feet});
const xpNeed=l=>60+l*40;
function regionAt(x,y){const tx=Math.floor(x),ty=Math.floor(y);return inb(tx,ty)?world.reg[I(tx,ty)]:0}
const WD=()=>WORLDS[world.id||'island'];
const isDarkHere=()=>(WD().darkRegs||[WD().dark]).includes(regionAt(p.x,p.y));
const regListW=id=>id==='island'?s.regs:id==='ice'?s.iregs:(s.wregs[id]||(s.wregs[id]=[]));const regList=()=>regListW(world.id);
const spawnPt=()=>s.spawns[world.id]||(world.id==='island'?s.spawn:null)||world.spawn;
function setSpawn(x,y){s.spawns[world.id]={x,y};if(world.id==='island')s.spawn={x,y}}
const tierName=t=>t>2?'Frost':t>1?'Iron':'Stone';
const NPCN={maren:'Elder Maren',lia:'Hunter Lia'};
let mpStoryOpen=()=>false,mpPortalAwake=()=>true; // set by the multiplayer module
let royalCoins=()=>false; // true only for the signed-in Creator King or Queen (set by the multiplayer module)
const coinShow=()=>royalCoins()?'∞':s.coins.toLocaleString(),canPay=n=>royalCoins()||s.coins>=n;
const iceUnlocked=()=>s.q>=QUESTS.length||mpStoryOpen();
/* ===== inventory ===== */
function maxStack(id){const k=ITEMS[id].k;return (k==='tool'||(k==='eq'&&id!=='torch'))?1:99}
function invAdd(id,n,dur,en){let left=n;const mx=maxStack(id);
 for(const sl of s.inv)if(left>0&&sl&&sl.id===id&&sl.n<mx){const a=Math.min(mx-sl.n,left);sl.n+=a;left-=a}
 for(let i=0;i<s.inv.length&&left>0;i++)if(!s.inv[i]){const a=Math.min(mx,left);s.inv[i]={id,n:a};if(dur!==undefined)s.inv[i].d=dur;if(en&&mx===1)s.inv[i].e=en;left-=a}
 if(left>0)toast('Your bag is full!','bad');uiDirty();return n-left}
function addCoins(n,x,y){s.coins+=n;floatText(((x??p.x-.5)+.5)*16,((y??p.y-1.4)+.1)*16,'+'+n+' gold','#ffd24a');SFX.coin();uiDirty()}
function invCount(id){let n=0;for(const sl of s.inv)if(sl&&sl.id===id)n+=sl.n;return n}
function invRemove(id,n){for(let i=s.inv.length-1;i>=0&&n>0;i--){const sl=s.inv[i];if(sl&&sl.id===id){const a=Math.min(sl.n,n);sl.n-=a;n-=a;if(!sl.n)s.inv[i]=null}}uiDirty()}
function bestTier(kind){let t=0;for(const sl of s.inv)if(sl){const it=ITEMS[sl.id];if(it.tool===kind)t=Math.max(t,it.tier)}return t}
function bestToolId(kind){let b=null,t=0;for(const sl of s.inv)if(sl){const it=ITEMS[sl.id];if(it.tool===kind&&it.tier>t){t=it.tier;b=sl.id}}return b}
function gain(id,n,x,y){if(id==='coins'){addCoins(n,x,y);return n}const a=invAdd(id,n);if(a>0){floatText(((x??p.x-.5)+.5)*16,((y??p.y-1.4)+.1)*16,'+'+a+' '+ITEMS[id].n,id==='gold'?'#ffd24a':'#ffffff');floats[floats.length-1].ic=id}return a}
function addXP(n){s.xp+=n;let up=false;while(s.xp>=xpNeed(s.lvl)){s.xp-=xpNeed(s.lvl);s.lvl++;up=true}
 if(up){p.hp=maxHp();p.energy=maxEn();const un=RECIPES.filter(r=>r.lvl===s.lvl).map(r=>ITEMS[r.id].n);banner('Level up','Level '+s.lvl,(un.length?'New recipes: '+un.join(', ')+'. ':'')+'Max health and energy increased.');SFX.lvl();emit(p.x*16,(p.y-.6)*16,'gold',18)}uiDirty()}
function addArt(id){if(s.arts.includes(id))return;s.arts.push(id);banner('Artifact found',ITEMS[id].n,ITEMS[id].d);SFX.chest();addXP(40)}
function readNote(n){if(!s.notes.includes(n)){s.notes.push(n);addXP(10);toast('Added to your journal.','good')}const N=NOTES[n];dlg({title:N.t,body:'<div class="paper"><p>'+esc(N.b)+'</p></div>',buttons:[{label:'Close',primary:1}]})}

/* ===== feedback ===== */
function toast(msg,cls){const t=document.createElement('div');t.className='toast '+(cls||'');t.textContent=msg;const box=$('toasts');box.appendChild(t);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>t.remove(),3200)}
let bannerT=null;
function banner(small,title,text){const b=$('banner');b.innerHTML='<div class="bx"><small></small><h2></h2><p></p></div>';b.querySelector('small').textContent=small;b.querySelector('h2').textContent=title;b.querySelector('p').textContent=text||'';clearTimeout(bannerT);bannerT=setTimeout(()=>b.innerHTML='',3800)}
function floatText(x,y,text,col){floats.push({x,y,text,col,life:1.4})}
function emit(x,y,type,n){if(!settings.parts&&type!=='splash')n=Math.ceil(n/4);const C={wood:['#a0703f','#c9a070','#6b4626'],leaf:['#4fb556','#7ed86e','#2f7d32'],stone:['#9a9aa5','#c4c4cc','#6e6e78'],gold:['#ffd24a','#fff3a0','#e0a820'],crystal:['#6ff3ff','#b98cff','#e8ffff'],dust:['#e8d4a0','#d9c08a','#f3e6c0'],spark:['#ffb347','#ffd24a','#ff6a2a'],heart:['#ff6fa5','#ff9ac0'],splash:['#bff4ff','#ffffff','#6fd6ea'],smoke:['#cfcfcf','#a8a8a8']}[type]||['#fff'];
 for(let i=0;i<n;i++){const a=Math.random()*6.28,sp=type==='smoke'?8:type==='heart'?14:20+Math.random()*40;parts.push({x,y,z:type==='heart'||type==='smoke'||type==='spark'?6:2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.5,vz:type==='smoke'?14:type==='heart'||type==='spark'?24:30+Math.random()*40,life:0,max:type==='smoke'?1.6:.6+Math.random()*.5,col:C[i%C.length],sz:type==='heart'?2:1+(Math.random()<.4?1:0),g:type==='smoke'||type==='heart'||type==='spark'?-4:140,type})}
 if(parts.length>500)parts.splice(0,parts.length-500)}

/* ===== collision ===== */
function solidAt(tx,ty){if(!inb(tx,ty))return true;const i=I(tx,ty);if(SOLIDG[world.g[i]])return true;const o=world.objs[i];return !!(o&&OBJ[o.t]&&OBJ[o.t].solid)}
function blocked(x,y){return solidAt(Math.floor(x-.3),Math.floor(y-.35))||solidAt(Math.floor(x+.3),Math.floor(y-.35))||solidAt(Math.floor(x-.3),Math.floor(y-.02))||solidAt(Math.floor(x+.3),Math.floor(y-.02))}
function moveP(dx,dy){if(dx&&!blocked(p.x+dx,p.y))p.x+=dx;if(dy&&!blocked(p.x,p.y+dy))p.y+=dy}

/* ===== targeting ===== */
function computeTarget(){const d=DIRS[p.dir];let best=null,bd=99;
 for(const e of ents){const ed=ENTD[e.t];if(ed.amb)continue;const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy),reach=1.45+(ed.size||0);if(dd<reach&&dd<bd){const dot=(dx*d[0]+dy*d[1])/(dd||1);if(dot>.25||dd<.55+(ed.size||0)){best=e;bd=dd}}}
 if(best)return {kind:'ent',e:best};
 const tx=Math.floor(p.x+d[0]*.65),ty=Math.floor(p.y-.18+d[1]*.7);
 for(const [x,y] of [[tx,ty],[Math.floor(p.x),Math.floor(p.y-.1)]]){if(!inb(x,y))continue;const i=I(x,y),o=world.objs[i];if(o&&o.t==='buried'&&!buriedOn(o))continue;if(o&&o.t==='mbrazier'&&o.lit)continue;if(o&&OBJ[o.t]&&(OBJ[o.t].act||OBJ[o.t].built||OBJ[o.t].drops))return {kind:'obj',x,y,i,o}}
 if(inb(tx,ty)&&world.floors[I(tx,ty)])return {kind:'floor',x:tx,y:ty,i:I(tx,ty)};
 if(inb(tx,ty)&&WATERG[world.g[I(tx,ty)]])return {kind:'water',x:tx,y:ty};
 return null}
function promptFor(t){if(!t)return '';
 if(t.kind==='ent'){const e=t.e,d=ENTD[e.t];if(d.friend)return invCount(d.friend)?'Feed the '+d.n.toLowerCase()+' '+(d.friend==='fish'?'a fish':'a berry'):d.n+' (loves '+ITEMS[d.friend].n.toLowerCase()+')';return 'Attack '+d.n}
 if(t.kind==='water')return bestTier('rod')?(fishing?'Reel in':'Cast fishing line'):'';
 if(t.kind==='floor')return '';
 const o=t.o,d=OBJ[o.t];
 if(o.t==='cpalm')return o.c>0?'Shake Coconut Palm':'';
 if(o.t==='bush'||o.t==='fbush')return o.b>0?'Pick berries':'';
 if((o.t==='chest'||o.t==='gchest'||o.t==='cchest'||o.t==='ichest'||o.t==='bchest')&&o.open)return '';
 if(o.t==='wreck'&&o.looted)return '';
 if(o.t==='altar'&&o.taken)return '';
 if(o.t==='pedestal'&&o.lit)return '';
 if(o.t==='merchant')return 'Trade with '+SHOPS[o.shop].n;
 if(o.t==='npc')return 'Talk to '+NPCN[o.who];
 if(o.t==='portal')return (mp.active?mpPortalAwake():iceUnlocked())?'Use the Ancient Portal':'Ancient Portal (dormant)';
 if(o.t==='crop')return cropStage(o)>=3?'Harvest sweet potatoes':'Crop growing ('+Math.round(cropStage(o)/3*100)+'%)';
 if(d.tool==='pick'&&bestTier('pick')<(d.tier||1))return d.n+' · needs '+tierName(d.tier||1)+' Pickaxe';
 if(d.act)return d.act+' '+d.n;
 return ''}
/* ===== actions ===== */
function swingAnim(kind){p.act=.26;p.actTool=kind==='axe'?bestToolId('axe'):kind==='pick'?bestToolId('pick'):kind==='rod'?'rod':kind==='weapon'?s.eq.weapon:null;SFX.swing()}
function doAction(){if(p.cd>0||dead)return;
 if(build){placeBuild();p.cd=.2;return}
 if(fishing){reel();return}
 const t=target;
 if(t&&t.kind==='ent'){if(ENTD[t.e.t].friend){feedFriend(t.e);p.cd=.5}else attack(t.e);return}
 if(t&&t.kind==='obj'){interact(t);return}
 if(t&&t.kind==='water'){if(bestTier('rod'))startFish(t.x,t.y);else{toast('Craft a Fishing Rod to fish here.');p.cd=.6}return}
 swingAnim('weapon');p.cd=.35}
function interact(t){const o=t.o,d=OBJ[o.t],i=t.i;p.cd=.4;
 switch(o.t){
 case 'cpalm':if(o.c>0){swingAnim();gain('coconut',o.c,t.x,t.y);o.c=0;o.at=s.time+1440;emit((t.x+.5)*16,(t.y-.5)*16,'leaf',8);SFX.leaf();addXP(2)}return;
 case 'bush':case 'fbush':if(o.b>0){gain(o.t==='fbush'?'fberry':'berries',rnd(2,4),t.x,t.y);o.b=0;o.at=s.time+720;emit((t.x+.5)*16,(t.y+.5)*16,'leaf',6);SFX.pick();addXP(1)}return;
 case 'wreck':if(!o.looted){o.looted=1;gain('wood',6,t.x,t.y);later(()=>gain('fiber',3,t.x,t.y-.6),.3);later(()=>gain('leaves',4,t.x,t.y-1.2),.6);s.flags.wreck=1;addArt('compass');SFX.chest();emit((t.x+.5)*16,(t.y+.5)*16,'wood',14);later(()=>readNote(1),1.1)}return;
 case 'note':readNote(o.n);return;
 case 'ruin':if(!s.flags.ruins){s.flags.ruins=1;addArt('tablet')}later(()=>readNote(2),s.flags.ruins===1?.2:0);return;
 case 'mural':readNote(5);return;
 case 'lever':leverPull(o);return;
 case 'cchest':if(o.open)return;if(s.flags.levers){o.open=1;s.stats.chest++;s.flags.sunkey=1;addArt('sunkey');gain('coins',40,t.x,t.y);later(()=>gain('crystal',1,t.x,t.y-.6),.3);emit((t.x+.5)*16,(t.y+.3)*16,'gold',16)}else{toast('Sealed shut. Three levers in this chamber must control it.');SFX.error()}return;
 case 'chest':if(o.open)return;o.open=1;s.stats.chest++;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'gold',16);
  if(o.loot==='idol'){addArt('idol');gain('crystal',2,t.x,t.y);later(()=>gain('coins',60,t.x,t.y-.6),.3)}else if(o.loot==='ring'){s.flags.xdug=1;addArt('ring');gain('coins',80,t.x,t.y)}else{gain('coins',30,t.x,t.y)}return;
 case 'gchest':if(o.open)return;o.open=1;s.stats.chest++;s.flags.treasure=1;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'gold',30);addArt('mask');gain('coins',150,t.x,t.y);later(()=>gain('crystal',3,t.x,t.y-.6),.3);later(()=>readNote(6),1.4);return;
 case 'tdoor':if(s.arts.includes('sunkey')){world.objs[i]=null;s.flags.tdoor=1;SFX.unlock();shake=.6;emit((t.x+.5)*16,(t.y+.5)*16,'dust',24);toast('The Sun Key turns. The temple door grinds open!','gold');addXP(30)}else{toast('A sun-shaped keyhole is carved into the stone.');SFX.error()}return;
 case 'glyph':turnGlyph(o);return;
 case 'vault':toast('Sealed. Four guardian glyphs stand before it, waiting to be set.');return;
 case 'altar':if(!o.taken){o.taken=1;s.flags.amulet=1;invAdd('amulet',1);addArt('amulet');later(()=>toast('Equip the Moon Amulet from your bag for +30 max health.','good'),1.5)}return;
 case 'gate':if(s.arts.includes('amulet')){world.objs[i]=null;s.flags.gate=1;SFX.unlock();shake=.7;emit((t.x+.5)*16,(t.y+.5)*16,'crystal',30);toast('The amulet glows and the gate slides away into the cliff.','gold');addXP(40)}else{toast('A crescent-shaped hollow is carved into the gate.');SFX.error()}return;
 case 'waystone':useWaystone(o);return;
 case 'buried':digBuried(o,t);return;
 case 'bchest':biomeChest(o,t);return;
 case 'mgate':if(s.flags.ekey){world.objs[i]=null;s.flags.mgate=1;SFX.unlock();shake=.7;emit((t.x+.5)*16,(t.y+.5)*16,'spark',30);toast('The Ember Key melts into the lock. The Magma Gate opens…','gold');addXP(50)}else{toast('A gate of cooled magma. A key-shaped hollow glows faintly.');SFX.error()}return;
 case 'mbrazier':moonBrazier(o);return;
 case 'rpillar':runePillar(o);return;
 case 'rvault':toast('Sealed by four rune pillars. A tablet nearby explains the order.');return;
 case 'fairyring':fairyRing(o);return;
 case 'campfire':case 'pot':case 'vfire':openPanel('craft','Cooking');return;
 case 'smelter':openPanel('craft','Smelting');return;
 case 'merchant':openShop(o.shop);return;
 case 'npc':npcTalk2(o);return;
 case 'portal':if(mp.active&&!mpPortalAwake()){toast('The portal is dormant. When any player on this server finishes the Verdara story, it awakens for everyone.');SFX.error();openPanel('worlds');return}if(!mp.active&&!iceUnlocked()){toast('The portal is dormant. Its runes match the temple glyphs. Finish the island story to awaken it.');SFX.error();return}openPanel('worlds');return;
 case 'relic':if(!s.relics.includes(o.k))s.relics.push(o.k);world.objs[i]=null;SFX.chest();emit((t.x+.5)*16,(t.y+.5)*16,'crystal',14);banner('Frozen Relic',s.relics.length+' of 7 found',ITEMS.relic.d);gain('coins',25,t.x,t.y);addXP(30);return;
 case 'pedestal':pedestal(o);return;
 case 'igate':if(s.flags.gkey){world.objs[i]=null;s.flags.igate=1;SFX.unlock();shake=.6;emit((t.x+.5)*16,(t.y+.5)*16,'crystal',26);toast('The Glacier Key turns. The frozen gate cracks open!','gold');addXP(40)}else{toast('A frozen gate. The keyhole is shaped like a glacier.');SFX.error()}return;
 case 'iseal':toast('A wall of living ice. Three cold pedestals feed it.');return;
 case 'imural':readNote(10);return;
 case 'ichest':openIceChest(o,t);return;
 case 'crop':if(cropStage(o)<3){toast('Still growing. Check back in a few hours.');return}gain('veg',rnd(2,3),t.x,t.y);if(Math.random()<.6)later(()=>gain('seeds',1,t.x,t.y-.6),.3);world.objs[i]=null;emit((t.x+.5)*16,(t.y+.5)*16,'leaf',8);SFX.pick();addXP(4);return;
 case 'box':openStorage(o,'Storage Box');return;
 case 'bed':trySleep(1);return;
 case 'shelter':shelterMenu(o);return;
 case 'trap':if(o.f>0){gain('fish',o.f,t.x,t.y);s.stats.fish+=o.f;o.f=0;SFX.splash();emit((t.x+.5)*16,(t.y+.5)*16,'splash',10)}else toast('Nothing in the trap yet. It fills up over a few hours.');return;
 case 'xmark':{swingAnim('pick');const dmg=bestTier('pick')?2:1;o.hp=(o.hp??3)-dmg;emit((t.x+.5)*16,(t.y+.5)*16,'dust',8);SFX.leaf();p.cd=.35;if(o.hp<=0){world.objs[i]={t:'chest',loot:'ring'};toast('Your hands strike wood. A buried chest!','gold');shake=.3}return}
 }
 if(d.drops)return gather(t);
 if(d.built)toast(isTouch()?'Tap Take to pick it up.':'Press X to pick it up'+(d.rot?', R to rotate.':'.'));
}
function gather(t){const o=t.o,d=OBJ[o.t];let dmg=1;
 if(d.tool){const tier=bestTier(d.tool);if(d.tier&&tier<d.tier){toast('Needs a'+(d.tier===2?'n':'')+' '+tierName(d.tier)+' Pickaxe.','bad');SFX.error();p.cd=.5;return}dmg=tier?tier*2:(d.hand?1:0)}
 if(p.energy<2){toast('Too exhausted. Eat something or rest by a fire.','bad');p.cd=.6;return}
 swingAnim(d.tool);p.cd=.32;p.energy=Math.max(0,p.energy-(d.hp>1?.6:.2));
 o.hp=(o.hp??d.hp)-dmg;o.sh=.18;
 emit((t.x+.5)*16,(t.y+.6)*16,d.fx,4);(d.fx==='wood'?SFX.chop:d.fx==='leaf'?SFX.leaf:SFX.mine)();
 if(o.hp>0)return;
 for(const [id,a,b] of d.drops){const n=rnd(a,b);if(n>0){gain(id,n,t.x,t.y-(id==='wood'?0:.6));if(id==='wood')s.stats.wood+=n;if(id==='stone')s.stats.stone+=n;if(id==='swood')s.stats.swood=(s.stats.swood||0)+n;if(ITEMS[id].biome)s.stats[id]=(s.stats[id]||0)+n}}
 addXP(d.xp||1);emit((t.x+.5)*16,(t.y+.5)*16,d.fx,12);
 if(o.t==='boulder'){shake=.3;if(o.pass){s.flags.pass=1;toast('The boulder shatters. The mountain pass is open!','gold')}else toast('The boulder breaks apart!')}
 if(o.t==='crack'){toast('The wall crumbles, revealing a hidden passage!','gold');SFX.unlock();shake=.4}
 world.objs[t.i]=d.re?{t:d.stump?'stump':'_re',re:o.t,v:o.v,at:s.time+d.re*(.8+Math.random()*.4)}:null}
function attack(e){const d=ENTD[e.t];swingAnim('weapon');p.cd=.42;const dmg=attackP()+rnd(0,3);e.hp-=dmg;e.hurt=.25;e.angry=8;
 if(!d.boss){const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy)||1;e.kx=dx/dd*5;e.ky=dy/dd*5}
 floatText(e.x*16,(e.y-1.1-(d.size||0)*2)*16,'-'+dmg,s.eq.weapon==='isword'?'#bff4ff':'#ffd0a0');SFX.hit();emit(e.x*16,(e.y-.4)*16,d.boss||e.t==='golem'?'crystal':'dust',5);p.energy=Math.max(0,p.energy-.8);
 if(e.hp<=0)killEnt(e)}
function killEnt(e){const d=ENTD[e.t];const ix=ents.indexOf(e);if(ix>=0)ents.splice(ix,1);emit(e.x*16,(e.y-.3)*16,'smoke',8);let k=0;for(const [id,a,b] of d.drops||[]){const n=rnd(a,b);if(n>0){const kk=k++;later(()=>gain(id,n,e.x-.5,e.y-1-kk*.6),.3*kk)}}if(d.stat)s.stats[d.stat]=(s.stats[d.stat]||0)+1;addXP(d.xp||5);if(d.boss)bossDefeated(e)}
function feedFriend(e){const d=ENTD[e.t];if(e.fed>0){toast('The '+d.n.toLowerCase()+' is happily munching.');return}if(invCount(d.friend)<1){toast(d.n+'s love '+ITEMS[d.friend].n.toLowerCase()+'. Bring some!');return}
 invRemove(d.friend,1);e.fed=40;emit(e.x*16,(e.y-.8)*16,'heart',6);SFX.pick();addXP(10);
 if(e.t==='monkey'){s.flags.monkey=1;later(()=>{const r=Math.random();if(r<.5)gain('coconut',1,e.x-.5,e.y-1.2);else if(r<.85)gain('fiber',3,e.x-.5,e.y-1.2);else gain('coins',10,e.x-.5,e.y-1.2);toast('The monkey drops a gift for you!','good')},.8)}
 else{s.flags.penguin=1;later(()=>{if(Math.random()<.5)gain('icrystal',1,e.x-.5,e.y-1.2);else gain('coins',15,e.x-.5,e.y-1.2);toast('The penguin waddles off and comes back with a gift!','good')},.8)}}
function startFish(x,y){fishing={x,y,t:0,bite:1.6+Math.random()*3.4,st:'wait',w:0};swingAnim('rod');SFX.splash();p.cd=.4;emit((x+.5)*16,(y+.5)*16,'splash',6)}
function reel(){p.cd=.4;if(fishing.st==='bite'){const rg=regionAt(fishing.x,fishing.y),lag=world.id==='island'&&rg===7;gain('fish',1,fishing.x,fishing.y);s.stats.fish++;if(world.id==='ice'&&rg===4)s.stats.icefish=(s.stats.icefish||0)+1;addXP(6);if(lag&&Math.random()<.3)later(()=>gain('coins',8,fishing.x,fishing.y-.6),.3);SFX.splash();emit((fishing.x+.5)*16,(fishing.y+.5)*16,'splash',12)}else toast('Too early! The fish swam off.');fishing=null}
function leverPull(o){if(s.flags.levers){toast('The mechanism is already unlocked.');return}if(o.on)return;
 o.on=true;SFX.click();shake=.12;const sq=s.flags.seq||(s.flags.seq=[]);sq.push(o.k);const goal=[2,1,0];
 if(sq.some((k,j)=>goal[j]!==k)){later(()=>{for(const i of world.poi.levers)if(world.objs[i])world.objs[i].on=false;s.flags.seq=[];toast('The levers grind back into place. Wrong order.','bad');SFX.error();shake=.2},.9)}
 else if(sq.length===3){s.flags.levers=1;later(()=>{SFX.unlock();shake=.4;toast('Click! Somewhere in the chamber, a seal opens.','gold');addXP(40)},.5)}}
function turnGlyph(o){if(s.flags.glyphs){toast('The guardians are already awake.');return}
 o.v=(o.v+1)%4;SFX.puzzle();const goal=[2,3,0,1];
 if(world.poi.glyphs.every((i,k)=>world.objs[i]&&world.objs[i].v===goal[k])){s.flags.glyphs=1;const vi=world.poi.vault;world.objs[vi]=null;later(()=>{SFX.unlock();shake=.6;emit((vi%W+.5)*16,((vi/W|0)+.5)*16,'dust',26);toast('The guardians awaken. The vault gate rumbles open!','gold');addXP(60)},.4)}}

/* ===== building ===== */
function buildTarget(){if(hover&&!isTouch()&&Math.hypot(hover.x+.5-p.x,hover.y+.5-p.y)<4.5)return hover;const d=DIRS[p.dir];return {x:Math.floor(p.x+d[0]*1.0),y:Math.floor(p.y-.18+d[1]*1.0)}}
function canPlace(id,x,y){if(!inb(x,y))return false;const it=ITEMS[id],i=I(x,y),g=world.g[i],o=world.objs[i],rg=world.reg[i];
 if(WD().noBuild.includes(rg))return false;if(it.crop&&!(g===G.GRASS||g===G.SAND||g===G.JUNGLE))return false;
 const free=!o||o.t==='_re'||o.t==='flower'||o.t==='tallgrass';
 if(it.water)return (g===G.WATER||g===G.LAGOON)&&free&&DIRS.some(([a,b])=>inb(x+a,y+b)&&!WATERG[world.g[I(x+a,y+b)]]&&!WALLG[world.g[I(x+a,y+b)]]);
 if(SOLIDG[g])return false;
 if(it.floor)return !world.floors[i];
 if(!free)return false;
 if(Math.abs(x+.5-p.x)<.85&&y+1>p.y-.35&&y<p.y)return false;
 return true}
function startBuild(id){build={id,r:0};closePanel();updateBuildBar();$('buildbar').hidden=false}
function exitBuild(){build=null;$('buildbar').hidden=true}
function updateBuildBar(){if(!build)return;$('bbName').textContent=ITEMS[build.id].n+' ×'+invCount(build.id);$('bbRot').hidden=!ITEMS[build.id].rot}
function placeBuild(){const t=buildTarget();if(!canPlace(build.id,t.x,t.y)){toast("Can't place that here.",'bad');SFX.error();return}
 const it=ITEMS[build.id],i=I(t.x,t.y);let o=null;
 if(it.floor)world.floors[i]='floor';else{o={t:it.place,r:build.r||0};if(o.t==='shelter')o.tier=1;if(o.t==='box')o.items=Array(12).fill(null);if(o.t==='trap'){o.f=0;o.at=s.time+150}if(o.t==='crop')o.pt=s.time;world.objs[i]=o}
 invRemove(build.id,1);s.stats.placed++;s.stats.pl[build.id]=(s.stats.pl[build.id]||0)+1;SFX.place();emit((t.x+.5)*16,(t.y+.9)*16,'dust',8);addXP(3);
 if(o&&(o.t==='shelter'||o.t==='bed'))setSpawn(t.x+.5,t.y+1.6);
 if(invCount(build.id)<1)exitBuild();else updateBuildBar();tm.save=Math.max(tm.save,13)}
function pickUp(){const t=target;if(!t||build)return;
 if(t.kind==='obj'&&OBJ[t.o.t].built){const o=t.o;
  if(o.t==='shelter'&&(o.tier||1)>1){toast('An upgraded home is too sturdy to move.','bad');return}
  if(o.items&&o.items.some(Boolean)){toast('Empty it first.','bad');return}
  if(o.t==='trap'&&o.f>0){gain('fish',o.f,t.x,t.y);s.stats.fish+=o.f;o.f=0}
  const id=o.t==='torchp'?'torch':o.t==='crop'?'seeds':o.t;if(invAdd(id,1)<1)return;world.objs[t.i]=null;SFX.pick();toast('Picked up '+ITEMS[id].n+'. Place it again from your bag.');uiDirty()}
 else if(t.kind==='floor'){if(invAdd('floor',1)){world.floors[t.i]=null;SFX.pick()}}}
function rotate(){if(build){if(ITEMS[build.id].rot){build.r=(build.r+1)%4;SFX.click()}return}const t=target;if(t&&t.kind==='obj'&&OBJ[t.o.t].rot){t.o.r=((t.o.r||0)+1)%4;SFX.click()}}

/* ===== survival ===== */
function eat(id){const it=ITEMS[id];if(!it||!it.food||invCount(id)<1)return;const [h,hp,en]=it.food;
 p.hunger=Math.min(100,p.hunger+h);p.hp=clamp(p.hp+hp,1,maxHp());p.energy=Math.min(maxEn(),p.energy+en);invRemove(id,1);s.stats.ate++;if(id==='coconut')s.stats.coco++;
 SFX.eat();floatText(p.x*16,(p.y-1.4)*16,'+'+h+' food','#ffc070');if(hp<0)toast('Ugh. Raw food upsets your stomach. Cook it first.','bad')}
function quickEat(){for(const id of ['stew','cmeat','cfish','coconut','berries','fish','meat'])if(invCount(id)){eat(id);return}toast('You have nothing to eat.','bad')}
function fadeTo(fn,text){frozen=true;const f=$('fade');f.textContent=text||'';f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>{f.classList.remove('on');frozen=false},500)},800)}
function trySleep(tier){const h=hour();if(!(h>=19||h<5||p.energy<45)){toast("You're not tired yet. Sleep after sunset.");return}
 fadeTo(()=>{const day=Math.floor(s.time/1440);let tt=day*1440+360;if(tt<=s.time)tt+=1440;s.time=tt;p.energy=maxEn();p.hp=Math.min(maxHp(),p.hp+20+tier*15);p.hunger=Math.max(5,p.hunger-18);setSpawn(p.x,p.y);s.temp=100;ents=ents.filter(e=>!ENTD[e.t].hostile);toast('You wake up rested. Day '+dayNum()+'.','good');saveGame()},'Zzz…')}
function shelterMenu(o){const t=o.tier||1,nx=SHELTER[t+1];const btns=[{label:'Sleep',primary:1,fn:()=>trySleep(t)}];
 if(t>=2)btns.push({label:'Storage',fn:()=>{if(!o.items)o.items=Array(12).fill(null);openStorage(o,SHELTER[t].n)}});
 let body='<p>Your '+esc(SHELTER[t].n)+'. Sleeping here restores energy and health and sets your wake-up spot.'+(t>=2?' It has built-in storage.':'')+'</p>';
 if(nx){const ok=s.lvl>=nx.lvl&&Object.entries(nx.req).every(([k,v])=>invCount(k)>=v);
  body+='<p><b>Upgrade to '+nx.n+'</b>'+(s.lvl<nx.lvl?' · unlocks at level '+nx.lvl:'')+'</p>'+reqHTML(nx.req);
  btns.push({label:'Upgrade',disabled:!ok,fn:()=>{for(const [k,v] of Object.entries(nx.req))invRemove(k,v);o.tier=t+1;if(!o.items)o.items=Array(12).fill(null);if(o.tier===3)s.flags.house3=1;SFX.craft();banner('Home upgraded',nx.n,o.tier===3?'A sturdy stone home with storage.':'Warmer, drier, with storage inside.');addXP(40);saveGame()}})}
 btns.push({label:'Close'});dlg({title:SHELTER[t].n,body,buttons:btns})}
function die(){if(s.eq.charm==='phoenix'){s.eq.charm=null;if(s.eqe)delete s.eqe.charm;p.hp=Math.round(maxHp()*.5);p.inv=2;SFX.lvl();emit(p.x*16,(p.y-.6)*16,'spark',40);banner('Phoenix Feather','Reborn in flame','The feather burns away and you rise again.');uiDirty();return}dead=true;fishing=null;exitBuild();let lost=0;for(const sl of s.inv)if(sl&&(ITEMS[sl.id].k==='res'||ITEMS[sl.id].k==='food')){const l=Math.floor(sl.n*.3);sl.n-=l;lost+=l}s.inv=s.inv.map(sl=>sl&&sl.n>0?sl:null);
 dlg({title:'You collapsed…',body:'<p>Hours later you wake up back at camp, aching. '+(lost?'You lost '+lost+' carried supplies.':'')+'</p><p>Tip: keep food handy, cook raw meat and fish, and craft a spear and armour before fighting boars.</p>',buttons:[{label:'Wake up',primary:1,fn:respawn}]})}
function respawn(){const sp=spawnPt();p.x=sp.x;p.y=sp.y;if(blocked(p.x,p.y)){p.x=world.spawn.x;p.y=world.spawn.y}p.hp=Math.round(maxHp()*.6);p.hunger=Math.max(p.hunger,40);p.energy=60;s.temp=Math.max(s.temp,75);s.time+=120;dead=false;ents=ents.filter(e=>!ENTD[e.t].hostile);proj.length=0;saveGame()}
function hurtPlayer(dmg,e){if(p.inv>0||dead)return;const real=Math.max(1,Math.round(dmg*100/(100+defense()*6)));p.hp-=real;p.inv=.8;floatText(p.x*16,(p.y-1.4)*16,'-'+real,'#ff6b6b');SFX.hurt();shake=.25;hurtFlash=.45;if(fishing)fishing=null;wearArmor();
 if(e&&setBonus()!=='iron'){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;for(let k=0;k<4;k++)moveP(dx/d*.1,dy/d*.1)}}
function wearArmor(){for(const k of ARMOR_SLOTS){const id=s.eq[k];if(!id)continue;const v=(s.eqd[k]??ITEMS[id].dur??100)-1;s.eqd[k]=v;if(v<=0){toast(ITEMS[id].n+' broke!','bad');s.eq[k]=null;delete s.eqd[k];SFX.error();uiDirty()}else if(v===20)toast(ITEMS[id].n+' is badly worn. Use a Repair Kit.','bad')}}
/* ===== entities ===== */
function canWalkE(e,x,y){const tx=Math.floor(x),ty=Math.floor(y);if(!inb(tx,ty))return false;const i=I(tx,ty),g=world.g[i],d=ENTD[e.t];if(!(d.walk||d.on).includes(g))return false;if(d.regs&&!d.regs.includes(world.reg[i]))return false;const o=world.objs[i];return !(o&&OBJ[o.t]&&OBJ[o.t].solid)}
function tryMoveE(e,mx,my){let ok=false;if(canWalkE(e,e.x+mx,e.y)){e.x+=mx;ok=true}if(canWalkE(e,e.x,e.y+my)){e.y+=my;ok=true}return ok}
function mkEnt(t,x,y){const d=ENTD[t];return {t,x,y,vx:0,vy:0,timer:0,hp:d.hp||1,dir:1,anim:Math.random()*9,cd:0,hurt:0,angry:0,fed:0,kx:0,ky:0,v:Math.floor(Math.random()*3)}}
function populate(init){const cnt={};for(const e of ents)cnt[e.t]=(cnt[e.t]||0)+1;const sp=spawnPt();
 for(const t of WD().ents){const d=ENTD[t];let n=d.n0+(d.nightAdd&&night()?d.nightAdd:0);if(d.day&&night())n=0;if(d.night&&!night())n=0;if(d.fly&&(night()&&t==='bird'||rainI>.5))n=1;
  let tries=0;while((cnt[t]||0)<n&&tries++<25){const a=Math.random()*6.28,[r0,r1]=d.near?[3,13]:t==='butterfly'?[4,13]:d.fly?[10,16]:[init?6:13,30];const r=r0+Math.random()*(r1-r0),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
   if(!inb(Math.floor(x),Math.floor(y)))continue;const e=mkEnt(t,x,y);
   if(d.fly){const b=Math.random()*6.28,s2=3+Math.random()*2;e.vx=Math.cos(b)*s2;e.vy=Math.sin(b)*s2*.6;if(t==='owl')e.v=3}
   else{if(!canWalkE(e,x,y))continue;if(d.far&&Math.hypot(x-sp.x,y-sp.y)<10)continue}
   if(d.flutter){e.hx=x;e.hy=y}
   ents.push(e);cnt[t]=(cnt[t]||0)+1}}}
function updEnt(e,dt){e.anim+=dt;e.hurt=Math.max(0,e.hurt-dt);e.cd-=dt;e.fed=Math.max(0,e.fed-dt);e.angry=Math.max(0,e.angry-dt);
 if(e.kx||e.ky){tryMoveE(e,e.kx*dt,e.ky*dt);e.kx*=.86;e.ky*=.86;if(Math.abs(e.kx)+Math.abs(e.ky)<.1)e.kx=e.ky=0}
 const d=ENTD[e.t],dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)||.01;
 if(d.boss)return bossAI(e,dt,dx,dy,dist);const am=(s.eq.chest==='scloak'?.6:1)*(s.eq.charm==='flute'&&!d.boss?.8:1);
 if(d.fly){e.x+=e.vx*dt;e.y+=e.vy*dt;return}
 if(d.flutter){e.timer-=dt;if(e.timer<=0){e.vx=(Math.random()-.5)*2;e.vy=(Math.random()-.5)*2;e.timer=.5+Math.random()}e.x+=e.vx*dt+(e.hx-e.x)*dt*.25;e.y+=e.vy*dt+(e.hy-e.y)*dt*.25;return}
 if(d.hostile){const ag=(night()&&d.aggroN?d.aggroN:d.aggro)*am;if(ag>0&&(dist<ag||e.angry>0)&&!dead&&dist<12){const sp=night()&&d.chaseN?d.chaseN:d.chase;if(dist>.5+(d.size||0))e.mv=tryMoveE(e,dx/dist*sp*dt,dy/dist*sp*dt);e.dir=dx<0?-1:1}else wander(e,dt);
  if(dist<(d.reach||.85)+(d.size||0)&&e.cd<=0&&!dead){hurtPlayer(d.dmg,e);e.cd=d.cd}}
 else if(d.flee&&dist<3.5&&!dead){e.mv=tryMoveE(e,-dx/dist*d.spd*1.8*dt,-dy/dist*d.spd*1.8*dt);e.dir=dx<0?1:-1}
 else{wander(e,dt);if(d.friend&&dist<3)e.dir=dx<0?-1:1}}
function wander(e,dt){e.timer-=dt;if(e.timer<=0){if(Math.random()<.4){e.vx=0;e.vy=0}else{const a=Math.random()*6.28,sp=ENTD[e.t].spd||1;e.vx=Math.cos(a)*sp;e.vy=Math.sin(a)*sp*(e.t==='crab'?.3:1)}e.timer=1+Math.random()*2.5}
 if(e.vx||e.vy){if(!tryMoveE(e,e.vx*dt,e.vy*dt)){e.vx=-e.vx;e.vy=-e.vy}if(e.vx)e.dir=e.vx<0?-1:1;e.mv=1}else e.mv=0}

/* ===== quests ===== */
function objDone(f){const r=f();return Array.isArray(r)?r[0]>=r[1]:!!r}
function giveRewards(rw){if(!rw)return;let k=0;for(const [id,n] of Object.entries(rw))later(()=>gain(id,n),.3*k++)}
function checkQuests(){
 if(s.q<QUESTS.length){const q=QUESTS[s.q];if(q.o.every(o=>objDone(o[1]))){s.q++;addXP(q.xp);giveRewards(q.rw);SFX.quest();banner('Mission complete',q.t,s.q<QUESTS.length?'Next: '+QUESTS[s.q].t:'You uncovered the secret of Lost Island.');if(s.q===QUESTS.length)later(storyDoneIsland,3);saveGame()}}
 for(const w2 of ['ember','wilds','magic']){const Q=QUESTS_W[w2],qi=s.wq[w2]||0;if(!Q)continue;if(!WORLDS[w2].unlocked()||qi>=Q.length)continue;const q=Q[qi];if(q.o.every(o=>objDone(o[1]))){s.wq[w2]=qi+1;addXP(q.xp);giveRewards(q.rw);SFX.quest();banner(WORLDS[w2].n+' · mission complete',q.t,qi+1<Q.length?'Next: '+Q[qi+1].t:'Story complete!');if(qi+1===Q.length)later(()=>storyDoneW(w2),3);saveGame()}}
 if(!iceUnlocked()){}else if(s.iq<QUESTS_ICE.length){const q=QUESTS_ICE[s.iq];if(q.o.every(o=>objDone(o[1]))){s.iq++;addXP(q.xp);giveRewards(q.rw);SFX.quest();banner('Cryolune · mission complete',q.t,s.iq<QUESTS_ICE.length?'Next: '+QUESTS_ICE[s.iq].t:'The endless winter is broken.');if(s.iq===QUESTS_ICE.length)later(storyDoneIce,3);saveGame()}}
 for(const sq of SIDES){if(s.side[sq.id]||!sideAvail(sq))continue;if(sq.o.every(o=>objDone(o[1]))){s.side[sq.id]=1;addXP(sq.xp);giveRewards(sq.rw);SFX.quest();toast('Side quest complete: '+sq.t,'gold')}}
 const sb=setBonus();if(sb==='iron')s.flags.ironset=1;if(sb==='crystal')s.flags.crystalset=1;
 for(const a of ACH){if(!s.ach.includes(a[0])&&a[3]()){s.ach.push(a[0]);toast('Achievement unlocked: '+a[1],'gold');SFX.discover()}}
 uiDirty()}
function sideAvail(sq){if(sq.w==='ember'||sq.w==='wilds')return WORLDS[sq.w].unlocked()&&regListW(sq.w).length>0&&(s.wq[sq.w]||0)>=sq.after&&(!sq.need||sq.need());if(sq.w==='ice')return iceUnlocked()&&s.iregs.length>0&&s.iq>=sq.after&&(!sq.need||sq.need());return s.q>=sq.after&&(!sq.need||sq.need())}
function storyDoneIsland(){dlg({title:'The island is yours',body:'<div class="paper"><p>You uncovered every secret the Ilari left on Lost Island.\n\nYour adventure is not over. Keep building, fishing, trading and exploring for as long as you like.\n\nAnd listen: the old stone portal near the shipwreck has begun to hum. It leads somewhere very cold.</p></div>',buttons:[{label:'Keep playing',primary:1},{label:'Show me on the map',fn:()=>openPanel('map')}]})}
function storyDoneIce(){dlg({title:'Winter is broken',body:'<div class="paper"><p>'+esc(NOTES[12].b)+'</p></div>',buttons:[{label:'Keep playing',primary:1}]});if(!s.notes.includes(12))s.notes.push(12)}
function activeSides(w){return SIDES.filter(sq=>!s.side[sq.id]&&sideAvail(sq)&&(!w||(sq.w||'island')===w))}
/* ===== save ===== */
function rle(a){const o=[];let v=0,n=0;for(let i=0;i<a.length;i++){if(a[i]===v)n++;else{o.push(n);v=a[i];n=1}}o.push(n);return o.join(',')}
function unrle(str,len){const a=new Uint8Array(len);let i=0,v=0;for(const n of str.split(',').map(Number)){if(v)a.fill(1,i,i+n);i+=n;v=v?0:1}return a}
let wcache={};
// Saves keep only what differs from the freshly generated world (mv:2), so a 10x world still fits in browser storage.
const objStrS=o=>JSON.stringify(o,(k,v)=>k==='sh'?undefined:v);
function setBase(w){const N=W*H,B=new Array(N);for(let i=0;i<N;i++){const b=w.objs[i];B[i]=b?objStrS(b):''}w.base=B}
function packWorld(w){const d=[],N=W*H,B=w.base;for(let i=0;i<N;i++){const b=w.objs[i];if(!b&&(!B||!B[i]))continue;const s2=b?objStrS(b):'';if(B&&s2===B[i])continue;d.push([i,b?JSON.parse(s2):0])}
 const f=[];w.floors.forEach((v,i)=>v&&f.push(i));return {mv:2,d,floors:f,exp:rle(w.explored)}}
function serialize(){s.pos[world.id]={x:p.x,y:p.y};s.wid=world.id;for(const id in wcache)s.worlds[id]=packWorld(wcache[id]);return Object.assign({},s)}
function saveGame(){if(!s||!world||mode!=='play')return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(serialize()))}catch(e){}tm.save=0}
function readSave(){try{const t=localStorage.getItem(SAVE_KEY);return t?JSON.parse(t):null}catch(e){return null}}
function migrate(sv){if(!sv.worlds)sv.worlds={island:{objs:sv.objs||[],floors:sv.floors||[],exp:sv.exp||''}};delete sv.objs;delete sv.floors;delete sv.exp;
 sv.eq=sv.eq||{};if('body' in sv.eq){if(sv.eq.body&&!sv.eq.chest)sv.eq.chest=sv.eq.body;delete sv.eq.body}
 for(const k of ['weapon','light','charm','head','chest','legs','feet'])if(sv.eq[k]===undefined)sv.eq[k]=null;
 for(const k in sv.eq)if(sv.eq[k]&&!ITEMS[sv.eq[k]])sv.eq[k]=null;
 sv.inv=(sv.inv||[]).map(sl=>sl&&ITEMS[sl.id]?sl:null);while(sv.inv.length<24)sv.inv.push(null);
 sv.v=2;return sv}
function getWorld(id){if(wcache[id])return wcache[id];const w=id==='ice'?genIce(s.seed+7919):id==='island'?gen(s.seed):WORLDS[id].gen(s.seed+(id==='ember'?3331:id==='sky'?7717:id==='magic'?9173:5557));const d=s.worlds[id];
 setBase(w);
 if(d&&d.mv===2){for(const [i,b] of d.d)if(i>=0&&i<W*H)w.objs[i]=b||null;w.floors.fill(null);for(const i of d.floors||[])w.floors[i]='floor';if(d.exp)w.explored=unrle(d.exp,W*H)}
 else if(d){// an older save of the original 140x100 world: it holds every object of that area, at the same coordinates
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){w.objs[y*W+x]=null;w.floors[y*W+x]=null}
  for(const [i,b] of d.objs||[])if(i>=0&&i<LEG_N)w.objs[legIdx(i)]=objDec(b);for(const i of d.floors||[])if(i>=0&&i<LEG_N)w.floors[legIdx(i)]='floor';
  if(d.exp){const e=unrle(d.exp,LEG_N);for(let k=0;k<LEG_N;k++)if(e[k])w.explored[legIdx(k)]=1}}
 ensureWorld(w);for(const r in w.poi.ways||{}){const o=w.objs[w.poi.ways[r]];if(o)o.on=regListW(id)&&waysOf(id).includes(+r)?1:0}buildGround(w);wcache[id]=w;return w}
function loadFrom(sv){sv=migrate(sv);wcache={};s=sv;
 const base=freshState({seed:s.seed,spawn:{x:0,y:0}},'',{});for(const k in base)if(s[k]===undefined)s[k]=base[k];for(const k in base.stats)if(s.stats[k]===undefined)s.stats[k]=base.stats[k];
 world=getWorld(s.wid||'island');p=s.p;p.cd=0;p.act=0;p.inv=0;if(s.pos[world.id]&&false){}}