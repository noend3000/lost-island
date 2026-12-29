
/* ================= TAMING & ANIMAL COLLECTION =================
   Every aggressive creature (and the five bosses, once weakened) can be tamed with its favourite food.
   Tamed animals are kept in s.zoo (saved with the character). Max 10 per species; one active companion.
   Multiplayer: the collection is also kept in the Realtime Database at /zoo/{uid}/{species}/{slot 0-9};
   the rules only allow slots 0-9, so the database itself refuses an 11th animal of a species (see p9.js). */
const RAR=['Common','Uncommon','Rare','Epic','Legendary','Mythical'],RARC=['#d8d8d8','#7bd35e','#5aa8ff','#c070ff','#ffb02e','#ff5fd8'],ZOO_MAX=10;
const ZROLE={
 melee:{cd:1,spd:4,reach:1.15,verb:'bites'},charge:{cd:1.5,spd:4.4,reach:1.15,verb:'charges'},ranged:{cd:1.6,spd:3.6,reach:3.4,verb:'blasts'},
 aoe:{cd:2,spd:3.1,reach:1.35,verb:'slams'},swoop:{cd:.85,spd:6,reach:1.05,verb:'swoops at',fly:1},venom:{cd:1.15,spd:4,reach:1.15,verb:'stings'},heal:{cd:1.3,spd:4,reach:1.15,verb:'butts'}};
// entity -> [favourite food, base rarity 0-5, fighting style, signature ability, voice, bolt colour]
const ZSP_DEF={
 crab:['fish',0,'melee','Shell Pinch','click'],boar:['meat',0,'charge','Tusk Charge','grunt'],
 wolf:['meat',1,'melee','Pack Bite','growl'],yeti:['fish',2,'aoe','Avalanche Slam','roar'],bat:['fberry',0,'swoop','Frost Swoop','squeak'],golem:['icrystal',3,'aoe','Crystal Slam','rumble'],
 wisp:['icrystal',1,'ranged','Frost Bolt','chime','#9fe8ff'],polarbear:['fish',3,'melee','Bear Maul','roar'],
 viper:['meat',1,'venom','Venom Fang','hiss'],gator:['fish',2,'melee','Death Roll','growl'],hornet:['berries',0,'venom','Poison Sting','buzz'],salamander:['sulfur',1,'ranged','Fire Spit','hiss','#ff8a3a'],
 imp:['emberpetal',1,'ranged','Fireball','crackle','#ff6a2a'],slime:['magmite',1,'aoe','Magma Splash','blob'],lavabat:['meat',0,'swoop','Burning Swoop','squeak'],
 thorn:['stardew',1,'ranged','Thorn Shot','chime','#9fe07a'],sporebeast:['shroom',2,'aoe','Spore Cloud','growl'],pixie:['nectar',0,'ranged','Sparkle Bolt','chime','#ffb0f0'],shade:['essence',2,'ranged','Shadow Bolt','whisper','#a070ff'],
 swolf:['meat',2,'melee','Shadow Bite','growl'],spider:['meat',1,'venom','Crystal Venom','hiss'],sentinel:['runestone',3,'aoe','Stone Slam','rumble'],harpy:['fish',2,'swoop','Talon Dive','screech'],storm:['cloudsilk',3,'ranged','Lightning','crackle','#fff27a'],
 sguard:['fairydust',4,'ranged','Arcane Bolt','chime','#c8a0ff'],mgolem:['moonstone',4,'aoe','Moon Slam','rumble'],cdragon:['mcrystal',4,'ranged','Crystal Breath','roar','#ff9cf0'],
 mfox:['moonberry',2,'melee','Moonlight','yip'],edeer:['moonberry',2,'heal','Healing Bloom','chime'],fwolf:['fairydust',2,'melee','Fairy Bite','growl'],
 colossus:['icrystal',5,'aoe','Frost Quake','roar'],titan:['magmite',5,'aoe','Magma Quake','roar'],sking:['essence',5,'ranged','Shadow Storm','whisper','#a070ff'],roc:['cloudsilk',5,'swoop','Storm Dive','screech'],edragon:['mcrystal',5,'ranged','Elder Breath','roar','#ff9cf0']};
const ZALIAS={aharpy:'harpy',astorm:'storm'};
const ZSP={};for(const k in ZSP_DEF){const [food,rar,role,abil,voice,bolt]=ZSP_DEF[k],d=ENTD[k];if(!d)continue;const w=Object.keys(WORLDS).find(id=>(WORLDS[id].ents||[]).includes(k)||(WORLDS[id].ents||[]).includes(Object.keys(ZALIAS).find(a=>ZALIAS[a]===k)))||({colossus:'ice',titan:'ember',sking:'wilds',roc:'sky',edragon:'magic'})[k]||'island';
 ZSP[k]={k,n:d.n,food,rar,role,abil,voice,bolt:bolt||null,need:[1,2,3,4,5,6][rar],boss:!!d.boss,w,friend:!!d.friend,
  hp0:d.friend?170:Math.round(Math.max(40,Math.min(900,(d.hp||40)*2))),atk0:d.friend?16:Math.round(Math.max(5,Math.min(70,(d.dmg||8)*.9)))}}
const zSpOf=t=>ZSP[t]?t:ZALIAS[t]&&ZSP[ZALIAS[t]]?ZALIAS[t]:null;
const ZNAMES=['Bruno','Tusker','Rocky','Luna','Shadow','Maple','Pepper','Blaze','Frost','Biscuit','Ziggy','Nova','Ember','Willow','Thunder','Pebble','Coco','Echo','Juniper','Rex','Sable','Mochi','Onyx','Pip','Storm','Sunny','Tank','Violet','Wren','Yuki','Kiki','Bolt','Comet','Dusty','Fang','Ginger','Hazel','Iris','Jade','Koda','Loki','Misty','Nugget','Olive','Poppy','Quill','Raven','Scout','Tiki','Umber','Vex','Whisper','Zephyr','Ash','Bramble','Cinder','Dune','Fable'];

/* ---------- collection data ---------- */
function zoo(){if(!s)return {list:[],active:null};if(!s.zoo||!Array.isArray(s.zoo.list)){s.zoo={list:[],active:null};
  // the three Magic Island companions from the previous version become collection animals
  const old=s.pets||[],map={fox:'mfox',deer:'edeer',wolf:'fwolf'};for(const k of old){if(map[k])s.zoo.list.push(zooNew(map[k],2))}
  if(s.pet&&map[s.pet.t]){const a=s.zoo.list.find(x=>x.sp===map[s.pet.t]);if(a)s.zoo.active=a.id}delete s.pets;delete s.pet}
 return s.zoo}
function zooNew(sp,r){let n=ZNAMES[(Math.random()*ZNAMES.length)|0];for(let k=0;k<6&&(s.zoo&&s.zoo.list||[]).some(a=>a.n===n);k++)n=ZNAMES[(Math.random()*ZNAMES.length)|0];
 return {id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),sp,n,r,l:1,x:0,b:Date.now(),d:0}}
const zooCount=sp=>zoo().list.filter(a=>!sp||a.sp===sp).length;
const zooHas=f=>zoo().list.some(a=>ZSP[a.sp]&&f(a.sp));
const zooActive=()=>{const z=zoo();return z.list.find(a=>a.id===z.active)||null};
const zXpNeed=l=>50+l*35;
function zStats(a){const S=ZSP[a.sp]||ZSP.boar,rm=1+.12*a.r,l=a.l||1;return {hp:Math.round(S.hp0*(1+.1*(l-1))*rm),atk:Math.round(S.atk0*(1+.06*(l-1))*rm),role:S.role}}
function zAbil(a){const S=ZSP[a.sp],L=a.l||1,out=[[S.abil,ZROLE[S.role].verb+' enemies'+(S.role==='venom'?' and poisons them':S.role==='aoe'?' around it':S.role==='ranged'?' from a distance':S.role==='heal'?' and heals you':S.role==='charge'?' with a powerful first hit':'')]];
 if(a.r>=1)out.push(['Tough Hide','takes '+(a.r*6)+'% less damage']);if(a.r>=2)out.push(['Loyal Heart','heals you '+(1+Math.floor(L/10))+'% on each kill']);
 if(a.r>=3)out.push(['Fury',(15+Math.floor(L/5))+'% chance of a double-damage hit']);if(a.r>=4)out.push(['Shockwave','every 4th attack hits all nearby enemies']);if(a.r>=5)out.push(['Mythic Aura','you regenerate health and it recovers twice as fast']);return out}
const zRecoverMs=a=>Math.round((45+Math.min(255,(a.l||1)*5))*1000*(a.r>=5?.5:1));
const zLabel=a=>a.n+' – Level '+a.l+' – '+RAR[a.r];

/* ---------- voices ---------- */
function zVoice(sp,kind){const v=(ZSP[sp]||{}).voice||'growl';try{
 if(v==='growl'){tone(kind==='tame'?180:120,.28,'sawtooth',.12,70)}else if(v==='grunt'){tone(150,.12,'square',.12,90);tone(130,.12,'square',.1,80,.12)}
 else if(v==='roar'){tone(110,.5,'sawtooth',.16,55);nz(.4,700,'lowpass',.2)}else if(v==='rumble'){tone(70,.4,'triangle',.25,45);nz(.3,300,'lowpass',.3)}
 else if(v==='squeak'){tone(1400,.08,'sine',.12,2000);tone(1600,.08,'sine',.1,2200,.1)}else if(v==='hiss'){nz(.3,4500,'highpass',.18)}else if(v==='buzz'){tone(220,.25,'sawtooth',.07,240)}
 else if(v==='crackle'){for(let i=0;i<4;i++)nz(.04,2500,'bandpass',.2,i*.05)}else if(v==='blob'){tone(300,.12,'sine',.2,120);tone(220,.12,'sine',.15,90,.1)}
 else if(v==='whisper'){nz(.4,1200,'bandpass',.12);tone(330,.4,'sine',.05,250)}else if(v==='screech'){tone(1800,.25,'sawtooth',.06,900)}else if(v==='click'){for(let i=0;i<3;i++)nz(.02,5000,'highpass',.25,i*.07)}
 else if(v==='yip'){tone(900,.08,'triangle',.14,1300);tone(950,.08,'triangle',.12,1400,.12)}else{arp([784,988,1319],.06,'sine',.1,.2)}
 if(kind==='tame')arp([523,659,784,1047,1319],.08,'triangle',.14,.3)}catch(e){}}

/* ---------- taming ---------- */
function zooTameTarget(){if(!s||dead||mode!=='play')return null;let best=null,bd=2.3;
 const pick=e=>{if(!e||e.pet||!zSpOf(e.t))return false;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;best=e}};
 if(target&&target.kind==='ent')pick(target.e);if(!best)for(const e of ents)pick(e);return best}
function zooTameHint(e){const sp=zSpOf(e.t),S=ZSP[sp],c=zooCount(sp);if(c>=ZOO_MAX)return S.n+' '+c+'/10 · collection full';const have=invCount(S.food);
 return have?'H: offer '+ITEMS[S.food].n+' to tame ('+(e.tm||0)+'/'+S.need+')':'Tame with '+ITEMS[S.food].n+' ×'+S.need}
async function zooTame(e){e=e||zooTameTarget();if(!e){toast('Stand next to a wild creature to offer it food.');return}
 const sp=zSpOf(e.t),S=ZSP[sp],d=ENTD[e.t];if(!S){toast('That creature cannot be tamed.');return}
 if(zooCount(sp)>=ZOO_MAX){toast('You have reached the maximum of 10 animals for this species.','bad');SFX.error();return}
 if(S.boss&&e.hp>d.hp*.3){toast('The '+d.n+' is too strong to tame. Weaken it below 30% health first.','bad');SFX.error();return}
 if(mp.active&&!zooMpReady()){toast('Your animal collection is still loading from the server. Try again in a moment.');return}
 if(e.taming)return;if(invCount(S.food)<1){toast('The '+d.n.toLowerCase()+' wants '+ITEMS[S.food].n+' ('+S.need+' portion'+(S.need>1?'s':'')+'). You have none.','bad');SFX.error();return}
 if(T<(e.tcd||0)){toast('The '+d.n.toLowerCase()+' is still eating.');return}
 invRemove(S.food,1);e.tcd=T+.9;e.tm=(e.tm||0)+1;e.tmT=T;e.calm=T+6;e.angry=0;e.feedA=.6;SFX.eat();zVoice(sp,'feed');
 emit(e.x*16,(e.y-.8)*16,'heart',6);floatText(e.x*16,(e.y-1.6)*16,'♥ '+e.tm+'/'+S.need,'#ff9cc8');uiDirty();
 if(e.tm<S.need){toast('The '+d.n.toLowerCase()+' trusts you a little more ('+e.tm+'/'+S.need+').');return}
 // success: claim a slot (multiplayer: the database must accept it), then the creature joins you
 e.taming=1;let rar=S.rar;if(rar<5&&Math.random()<.15)rar++;const a=zooNew(sp,rar);
 try{if(mp.active){const ok=await zooMpClaim(a);if(!ok){e.taming=0;e.tm=S.need-1;return}}}catch(err){e.taming=0;e.tm=S.need-1;return}
 if(zooCount(sp)>=ZOO_MAX){e.taming=0;toast('You have reached the maximum of 10 animals for this species.','bad');return}
 const z=zoo();z.list.push(a);if(!zooActive())z.active=a.id;
 if(S.boss){e.hp=0;killEnt(e)}else{const ix=ents.indexOf(e);if(ix>=0)ents.splice(ix,1)}
 emit(e.x*16,(e.y-.6)*16,'heart',30);emit(e.x*16,(e.y-.6)*16,'gold',16);shake=.25;zVoice(sp,'tame');zooFx.push({x:e.x,y:e.y,t:1.4,c:RARC[rar]});
 banner('Tamed!',a.n+' the '+S.n,RAR[rar]+(rar>S.rar?' (lucky!)':'')+' · '+S.n+' '+zooCount(sp)+'/10. '+(z.active===a.id?'It follows you now.':'Stored in your Animal Collection (P).'));
 addXP(20+S.need*15);if(z.active===a.id)zooSpawn(true);zooPresSync();saveGame();uiDirty();if(panelTab==='zoo'&&!$('panel').hidden)renderPanel()}
function zooRelease(id){const z=zoo(),a=z.list.find(x=>x.id===id);if(!a)return;
 dlg({title:'Release '+a.n+'?',body:'<p>'+esc(zLabel(a))+' will return to the wild. This cannot be undone.</p>',buttons:[{label:'Keep',primary:1},{label:'Release',fn:async()=>{
  if(a.releasing||!z.list.includes(a))return;a.releasing=1;if(mp.active){const ok=await zooMpRelease(a);if(!ok){a.releasing=0;return}}const ix=z.list.indexOf(a);if(ix<0)return;z.list.splice(ix,1);if(z.active===id){z.active=null;zooDespawn()}
  toast(a.n+' returned to the wild. '+ZSP[a.sp].n+' '+zooCount(a.sp)+'/10.');zooPresSync();saveGame();renderPanel()}}]})}
function zooSelect(id){const z=zoo(),a=z.list.find(x=>x.id===id);if(!a)return;if(a.d>Date.now()){toast(a.n+' is still recovering.');return}
 z.active=z.active===id?null:id;zooDespawn();if(z.active){zooSpawn(true);zVoice(a.sp,'call');toast(a.n+' is now your companion.')}else toast(a.n+' went back to the collection.');zooPresSync();saveGame();renderPanel()}
function zooFeed(id){const a=zoo().list.find(x=>x.id===id);if(!a)return;const S=ZSP[a.sp];if(invCount(S.food)<1){toast(a.n+' loves '+ITEMS[S.food].n+'. You have none.','bad');return}
 invRemove(S.food,1);SFX.eat();zVoice(a.sp,'feed');let msg;
 if(a.d>Date.now()){a.d=Date.now()+Math.round((a.d-Date.now())/2);msg=a.n+' feels better: recovery time halved.'}
 else if(zooE&&zooE.zid===id&&zooE.hp<zStats(a).hp){zooE.hp=Math.min(zStats(a).hp,zooE.hp+zStats(a).hp*.5);emit(zooE.x*16,(zooE.y-.8)*16,'heart',8);msg=a.n+' is healed.'}
 else{zooGainXp(a,25);msg=a.n+' enjoyed the '+ITEMS[S.food].n.toLowerCase()+' (+25 XP).'}
 toast(msg,'good');zooMpSave(a);saveGame();renderPanel()}
function zooRename(id){const a=zoo().list.find(x=>x.id===id);if(!a)return;
 dlg({title:'Rename '+esc(a.n),body:'<p>Names can be 1 to 16 letters, numbers or spaces.</p><input id="zooName" class="inp" maxlength="16" value="'+esc(a.n)+'" style="width:100%;font-size:18px;padding:8px">',buttons:[{label:'Cancel'},{label:'Save name',primary:1,fn:()=>{
  const v=(($('zooName')||{}).value||'').trim().replace(/\s+/g,' ');if(!/^[A-Za-z0-9 ]{1,16}$/.test(v)){toast('Use 1 to 16 letters, numbers or spaces.','bad');return}a.n=v;zooMpSave(a);zooPresSync();saveGame();renderPanel()}}]});
 setTimeout(()=>{const i=$('zooName');if(i){i.focus();i.select()}},50)}
function zooGainXp(a,n){if(!a||a.l>=50)return;a.x=(a.x||0)+Math.max(1,Math.round(n));let up=0;while(a.l<50&&a.x>=zXpNeed(a.l)){a.x-=zXpNeed(a.l);a.l++;up=1}
 if(up){const e=zooE&&zooE.zid===a.id?zooE:null;if(e){e.hp=zStats(a).hp;emit(e.x*16,(e.y-.8)*16,'gold',14);floatText(e.x*16,(e.y-1.8)*16,'Level '+a.l+'!','#ffd34a')}
  toast(a.n+' reached Level '+a.l+'!','good');SFX.lvl();zooMpSave(a,true);zooPresSync()}else zooDirty.add(a.id)}
const zooDirty=new Set();

/* ---------- the active companion in the world ---------- */
let zooE=null,zooThreat=null,zooOwnerT=null,zooAtkN=0,zooPvpT=0,lastHurtT=0;const zooFx=[],zooBolts=[];
function zooDespawn(){if(zooE){const ix=ents.indexOf(zooE);if(ix>=0)ents.splice(ix,1)}zooE=null}
function zooSpawn(fresh){const a=zooActive();if(!a||!world)return;zooDespawn();const e=mkEnt(a.sp,p.x-1,p.y+.4);e.pet=1;e.zid=a.id;e.hp=fresh||a.hp==null?zStats(a).hp:Math.min(a.hp,zStats(a).hp);e.anim=0;ents.push(e);zooE=e}
function zooDown(a,e){a.d=Date.now()+zRecoverMs(a);a.hp=null;emit(e.x*16,(e.y-.6)*16,'smoke',14);zVoice(a.sp,'hurt');toast(a.n+' was defeated and is recovering ('+Math.ceil(zRecoverMs(a)/1000)+' s). It is not lost.','bad');zooDespawn();zooMpSave(a,true);zooPresSync();saveGame()}
function zooHurt(e,dmg){const a=zoo().list.find(x=>x.id===e.zid);if(!a)return;const real=Math.max(1,Math.round(dmg*(1-a.r*.06)));e.hp-=real;e.hurt=.25;floatText(e.x*16,(e.y-1.4)*16,'-'+real,'#ff9a9a');if(e.hp<=0)zooDown(a,e)}
function zooDealHit(e,a,tgt,mul){const st=zStats(a);let dmg=Math.round(st.atk*(mul||1)*(.9+Math.random()*.2));const crit=a.r>=3&&Math.random()<(.15+a.l*.002);if(crit)dmg*=2;
 tgt.hp-=dmg;tgt.hurt=.25;tgt.angry=8;floatText(tgt.x*16,(tgt.y-1.1)*16,(crit?'CRIT -':'-')+dmg,crit?'#ffd34a':RARC[a.r]);if(ZSP[a.sp].role==='venom')tgt.venom={t:3,d:Math.max(1,Math.round(dmg*.3)),n:0};
 zooGainXp(a,dmg/3);if(tgt.hp<=0){zooGainXp(a,(ENTD[tgt.t].xp||5)*.6);killEnt(tgt);if(a.r>=2)p.hp=Math.min(maxHp(),p.hp+maxHp()*(1+Math.floor(a.l/10))/100)}
 else{const td=ENTD[tgt.t];if(T>(tgt.pcd||0)&&!tgt.calm){tgt.pcd=T+(td.cd||1.2)*1.4;if(Math.hypot(tgt.x-e.x,tgt.y-e.y)<2.2)zooHurt(e,(td.dmg||5)*(td.boss?.6:1))}}}
function zooPickThreat(e){const live=x=>x&&ents.includes(x)&&!x.pet&&x.hp>0;
 if(zooThreat&&T-zooThreat.t<7&&live(zooThreat.e)&&Math.hypot(zooThreat.e.x-p.x,zooThreat.e.y-p.y)<9)return zooThreat.e;
 if(zooOwnerT&&T-zooOwnerT.t<7&&live(zooOwnerT.e)&&Math.hypot(zooOwnerT.e.x-p.x,zooOwnerT.e.y-p.y)<9)return zooOwnerT.e;
 let best=null,bd=3.2;for(const o of ents){if(o.pet||!ENTD[o.t].hostile||(o.calm||0)>T)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd&&(o.angry>0||d<2)){bd=d;best=o}}return best}
function zooTick(dt){if(mode!=='play'||!s||!world)return;const z=zoo(),now=Date.now();
 for(const a of z.list)if(a.d&&now>=a.d){a.d=0;toast(a.n+' has recovered.','good');zooMpSave(a,true);if(z.active===a.id&&!zooE)zooSpawn(true)}
 for(let i=zooFx.length-1;i>=0;i--){zooFx[i].t-=dt;if(zooFx[i].t<=0)zooFx.splice(i,1)}for(let i=zooBolts.length-1;i>=0;i--){const b=zooBolts[i];b.t+=dt*5;if(b.t>=1)zooBolts.splice(i,1)}
 for(const o of ents)if(o.venom&&!o.pet){o.venom.n+=dt;if(o.venom.n>=1){o.venom.n=0;o.venom.t--;o.hp-=o.venom.d;floatText(o.x*16,(o.y-1.1)*16,'-'+o.venom.d,'#9fe07a');if(o.hp<=0){killEnt(o);continue}if(o.venom.t<=0)o.venom=null}}
 if(isTouch()&&$('tTame')){const tt=zooTameTarget();$('tTame').hidden=!(tt&&!build)}
 const a=zooActive();if(!a||a.d>now||dead){if(zooE)zooDespawn();return}
 if(!zooE||!ents.includes(zooE)||zooE.zid!==a.id)zooSpawn(false);const e=zooE;e.anim+=dt;if(e.atkA>0)e.atkA-=dt;a.hp=e.hp;
 const R=ZROLE[ZSP[a.sp].role],st=zStats(a);const dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)||.01;
 if(dist>14){e.x=p.x-1;e.y=p.y+.4;emit(e.x*16,(e.y-.5)*16,'smoke',6)}
 const mv=(vx,vy,sp)=>{const l=Math.hypot(vx,vy)||1,ax=vx/l*sp*dt,ay=vy/l*sp*dt,x0=e.x,y0=e.y;if(R.fly||!tryMoveE(e,ax,ay)||Math.hypot(e.x-x0,e.y-y0)<Math.hypot(ax,ay)*.5){e.x=x0+ax;e.y=y0+ay}e.mv=1;e.dir=vx<0?-1:1};
 // multiplayer: defend against a player who attacked you (never a peaceful player)
 if(mp.active&&typeof PVP!=='undefined'&&PVP.lastHitBy&&now-PVP.lastHitAt<8000){const o=mp.others[PVP.lastHitBy];
  if(o&&o.w===world.id&&o.h>0&&!o.bag&&Math.hypot(o.x-p.x,o.y-p.y)<2.4){const tx=o.x-e.x,ty=o.y-e.y,td=Math.hypot(tx,ty);if(td>1.1)mv(tx,ty,R.spd*1.3);else{e.mv=0;e.dir=tx<0?-1:1}
   if(td<1.6&&now-zooPvpT>1600){zooPvpT=now;e.atkA=.3;zooPvpHit(o,a,st)}return}}
 const tgt=zooPickThreat(e);
 if(tgt){const tx=tgt.x-e.x,ty=tgt.y-e.y,td=Math.hypot(tx,ty)||.01,reach=R.reach+(ENTD[tgt.t].size||0)+.45;const want=ZSP[a.sp].role==='ranged'?R.reach*.9:Math.max(.6,reach-.5);
  if(td>want)mv(tx,ty,R.spd*(ZSP[a.sp].role==='charge'&&td<5&&td>1.6?2.2:1));else{e.mv=0;e.dir=tx<0?-1:1}
  if(td<=reach&&T>(e.acd||0)){e.acd=T+R.cd;e.atkA=.3;zooAtkN++;const role=ZSP[a.sp].role;
   if(role==='ranged'){zooBolts.push({x:e.x,y:e.y-.6,tx:tgt.x,ty:tgt.y-.6,t:0,c:ZSP[a.sp].bolt||'#fff'});zVoice(a.sp,'atk');later(()=>{if(ents.includes(tgt))zooDealHit(e,a,tgt,1)},.18)}
   else if(role==='aoe'){shake=Math.max(shake,.12);emit(e.x*16,e.y*16,'stone',8);for(const o of ents.slice()){if(o.pet||!ENTD[o.t].hostile||(o.calm||0)>T)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<1.9)zooDealHit(e,a,o,o===tgt?1:.7)}}
   else zooDealHit(e,a,tgt,role==='charge'&&!e.charged?1.5:1);
   e.charged=1;if(role==='heal'){p.hp=Math.min(maxHp(),p.hp+st.atk*.6);emit(p.x*16,(p.y-1)*16,'heart',3)}
   if(a.r>=4&&zooAtkN%4===0){emit(e.x*16,(e.y-.4)*16,'crystal',16);for(const o of ents.slice()){if(o.pet||o===tgt||!ENTD[o.t].hostile)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<2.4)zooDealHit(e,a,o,.6)}}
   if(Math.random()<.25)zVoice(a.sp,'atk')}
  return}
 e.charged=0;
 if(dist>1.8){mv(dx,dy,Math.max(2.4,Math.min(7,dist*1.7)))}else{e.mv=0;e.dir=dx<0?-1:1}
 if(T-lastHurtT>4&&e.hp<st.hp)e.hp=Math.min(st.hp,e.hp+st.hp*.02*dt);
 if(ZSP[a.sp].role==='heal'&&T-lastHurtT>5&&p.hp<maxHp()&&Math.floor(T)%3===0&&Math.floor(T-dt)%3!==0){p.hp=Math.min(maxHp(),p.hp+maxHp()*.03);emit(p.x*16,(p.y-1)*16,'heart',2)}
 if(a.r>=5&&Math.floor(T)%3===0&&Math.floor(T-dt)%3!==0&&p.hp<maxHp())p.hp=Math.min(maxHp(),p.hp+maxHp()*.01)}
async function zooPvpHit(o,a,st){const me=acct.user.uid,dmg=Math.max(1,Math.min(60,st.atk));
 try{await fbD.update(RR('rooms/'+mp.rid),{['hits/'+o.uid+'/'+me]:{d:dmg,t:TSV(),w:world.id,c:a.sp},['acd/'+me]:TSV()});o.hitFx=.3;SFX.hit();zVoice(a.sp,'atk');emit(o.x*16,(o.y-.6)*16,'spark',8);floatText(o.x*16,(o.y-1.7)*16,'-'+dmg,RARC[a.r]);zooGainXp(a,dmg/2)}
 catch(err){const prot=typeof protOf==='function'&&protOf(o.uid);floatText(o.x*16,(o.y-1.7)*16,prot?'Protected':'Blocked','#ffe58a')}}

/* ---------- hooks into the existing game ---------- */
{const _ue=updEnt;updEnt=function(e,dt){if(e.pet)return;if((e.calm||0)>T){e.cd=Math.max(e.cd||0,.4);e.angry=0}if(e.tm&&T-(e.tmT||0)>25){e.tm=0}if(e.feedA>0)e.feedA-=dt;return _ue(e,dt)}}
{const _hp=hurtPlayer;hurtPlayer=function(d,e){lastHurtT=T;if(e&&e.t&&!e.pet)zooThreat={e,t:T};return _hp(d,e)}}
{const _at=attack;attack=function(e){if(e&&e.pet)return;if(e)e.tm=0;zooOwnerT={e,t:T};return _at(e)}}
{const _po=populate;populate=function(init){const keep=zooE&&ents.includes(zooE)?zooE:null;if(keep)ents.splice(ents.indexOf(keep),1);_po(init);if(keep)ents.push(keep)}}
{const _up=update;update=function(dt){_up(dt);try{zooTick(dt);if(mode==='play'&&s&&setBonus()==='arcane'&&p.hunger>20&&!dead)p.hp=Math.min(maxHp(),p.hp+dt*1.5);if(mode==='play'&&s&&world&&world.id==='magic'&&regionAt(p.x,p.y)===3&&!dead)p.hp=Math.min(maxHp(),p.hp+dt*.8)}catch(err){console.warn(err)}}}
{const _ff=feedFriend;feedFriend=function(e){if(e.pet){const a=zoo().list.find(x=>x.id===e.zid);emit(e.x*16,(e.y-.8)*16,'heart',4);zVoice(e.t,'call');toast((a?a.n:'Your companion')+' is happy to be with you.');return}
 if(zSpOf(e.t)&&ZSP[zSpOf(e.t)].friend)return zooTame(e);return _ff(e)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='ent'){const e=t.e;if(e.pet){const a=zoo().list.find(x=>x.id===e.zid);return a?a.n+' · '+ZSP[a.sp].n+' Lv '+a.l:'Your companion'}
  const sp=zSpOf(e.t);if(sp){const base=_pf(t);if(ZSP[sp].friend)return zooTameHint(e).replace(/^H: offer/,'Offer');return (base?base+' · ':'')+zooTameHint(e)}}return _pf(t)}}
addEventListener('keydown',e=>{if(e.code!=='KeyH'||mode!=='play'||e.repeat||e.target.tagName==='INPUT'||!$('panel').hidden||!$('dialog').hidden)return;e.preventDefault();zooTame()});
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-zoo]');if(!b)return;const [act,id]=b.dataset.zoo.split(':');
 if(act==='sel')zooSelect(id);else if(act==='feed')zooFeed(id);else if(act==='ren')zooRename(id);else if(act==='rel')zooRelease(id);else if(act==='sp'){zooView=id;renderPanel()}});
setInterval(()=>{if(zooDirty.size&&s){for(const id of zooDirty){const a=zoo().list.find(x=>x.id===id);if(a)zooMpSave(a)}zooDirty.clear()}},30000);
// travel: the companion comes along (the entity list is replaced in the new world)
{const _tr=travel;travel=function(id){zooDespawn();return _tr(id)}}

/* ---------- drawing ---------- */
const zIconCache={};
function zIcon(sp){if(zIconCache[sp])return zIconCache[sp];const d=ENTD[sp];const c=document.createElement('canvas');c.width=40;c.height=40;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const sc=d.boss?.5:(d.size||0)>.35||(d.draw&&d.draw.s>1.3)?.7:1;x.save();x.scale(sc,sc);
 try{drawEnt(x,{t:sp,anim:.3,dir:1,mv:0,hp:1,hurt:0,x:20/sc/16,y:33/sc/16,icon:1})}catch(e){}x.restore();return zIconCache[sp]=c.toDataURL()}
function zDrawPetBody(c,e,draw,sc){const x=Math.round(e.x*16),y=Math.round(e.y*16);if(sc===1)return draw();c.save();c.translate(x,y);c.scale(sc,sc);c.translate(-x,-y);draw();c.restore()}
function zTag(c,x,y,name,lvl,r,fr){if(fr!=null){c.fillStyle='rgba(4,24,30,.8)';c.fillRect(x-10,y-30,20,3);c.fillStyle=fr>.5?'#7bd35e':fr>.25?'#ffcf4a':'#ff6b6b';c.fillRect(x-10,y-30,Math.round(20*fr),3)}
 c.font='bold 6px monospace';c.textAlign='center';c.fillStyle='#000';c.fillText(name+' '+lvl,x+.5,y-33.5);c.fillStyle=RARC[r];c.fillText(name+' '+lvl,x,y-34)}
function zRing(c,x,y,r,l){c.save();c.globalAlpha=.55;c.fillStyle=RARC[r];c.beginPath();c.ellipse(x,y+1,8+r,3,0,0,Math.PI*2);c.fill();c.restore();
 if(l>=30){c.save();c.globalAlpha=.16+.08*Math.sin(T*4);c.fillStyle=RARC[r];c.beginPath();c.arc(x,y-8,14,0,Math.PI*2);c.fill();c.restore()}}
{const _dg=drawGeneric;drawGeneric=function(c,e,dd,x,y,f,hu){if(e&&(e.pet||e.icon||e.remote)&&dd&&dd.s&&dd.s>1.15&&!ENTD[e.t].boss)dd=Object.assign({},dd,{s:1.15});return _dg(c,e,dd,x,y,f,hu)}}
{const _de=drawEnt;drawEnt=function(c,e){
 if(e&&e.pet&&e.zid){const a=zoo().list.find(q=>q.id===e.zid);if(a){const x=Math.round(e.x*16),y=Math.round(e.y*16),fly=ZROLE[ZSP[a.sp].role].fly?.25:0;zRing(c,x,y,a.r,a.l);
   const lx=e.atkA>0?(e.dir||1)*Math.sin(e.atkA*10)*.2:0,ox=e.x,oy=e.y;e.x+=lx;e.y-=fly;const sc=(ENTD[e.t].boss?.55:1)*(1+Math.min(a.l,50)*.005);zDrawPetBody(c,e,()=>_de(c,e),sc);e.x=ox;e.y=oy;
   const st=zStats(a);zTag(c,x,y-fly*16,a.n,a.l,a.r,Math.max(0,Math.min(1,e.hp/st.hp)));if(a.l>=15&&Math.random()<.04)emit(x,y-10,'crystal',1);
   for(const b of zooBolts){const bx=(b.x+(b.tx-b.x)*b.t)*16,by=(b.y+(b.ty-b.y)*b.t)*16;c.fillStyle=b.c;c.fillRect(Math.round(bx)-2,Math.round(by)-2,4,4);c.fillStyle='#fff';c.fillRect(Math.round(bx)-1,Math.round(by)-1,2,2)}
   for(const fx of zooFx){const r=(1.4-fx.t)*30;c.save();c.globalAlpha=Math.max(0,fx.t/1.4);c.strokeStyle=fx.c;c.lineWidth=2;c.beginPath();c.arc(fx.x*16,fx.y*16-8,r,0,Math.PI*2);c.stroke();c.restore()}
   return}}
 if(e&&e.feedA>0){const oy=e.y;e.y-=Math.abs(Math.sin(e.feedA*20))*.08;_de(c,e);e.y=oy}else _de(c,e);
 if(e&&!e.pet&&!e.remote&&e.tm>0&&zSpOf(e.t)){const S=ZSP[zSpOf(e.t)],fr=Math.min(1,e.tm/S.need),w=24,x=Math.round(e.x*16),d=ENTD[e.t],yy=Math.round(e.y*16)-(d.boss?44:24);
  c.fillStyle='rgba(30,0,20,.85)';c.fillRect(x-w/2-1,yy-1,w+2,5);c.fillStyle='#ff7fb8';c.fillRect(x-w/2,yy,Math.round(w*fr),3);c.fillStyle='#ffd0e6';c.font='bold 6px monospace';c.textAlign='center';c.fillText('♥ '+e.tm+'/'+S.need,x,yy-2)}
 if(!e||e.pet||e.remote||zooFx.length===0)return;for(const fx of zooFx){if(zooE)break;const r=(1.4-fx.t)*30;c.save();c.globalAlpha=Math.max(0,fx.t/1.4);c.strokeStyle=fx.c;c.lineWidth=2;c.beginPath();c.arc(fx.x*16,fx.y*16-8,r,0,Math.PI*2);c.stroke();c.restore()}}}

/* ---------- Animal Collection panel ---------- */
let zooView='all';
function zooRowHTML(a,i){const st=zStats(a),z=zoo(),act=z.active===a.id,now=Date.now(),down=a.d>now,e=act&&zooE&&zooE.zid===a.id?zooE:null,hpNow=e?Math.max(0,Math.round(e.hp)):down?0:st.hp;
 const status=down?'<span class="zst down">Recovering '+Math.ceil((a.d-now)/1000)+' s</span>':act?'<span class="zst act">Active</span>':'<span class="zst">Stored</span>';
 return '<div class="zrow'+(act?' on':'')+'"><div class="zl"><b>'+(i+1)+'. '+esc(a.n)+'</b> – Level '+a.l+' – <span style="color:'+RARC[a.r]+'">'+RAR[a.r]+'</span> '+status+
  '<div class="zbar"><i style="width:'+Math.round(hpNow/st.hp*100)+'%"></i></div><small>Health '+hpNow+'/'+st.hp+' · Attack '+st.atk+' · XP '+(a.l>=50?'max':(a.x||0)+'/'+zXpNeed(a.l))+'</small>'+
  '<small class="zab">'+zAbil(a).map(([n,d])=>'<b>'+esc(n)+'</b>: '+esc(d)).join(' · ')+'</small></div>'+
  '<div class="zbtns"><button class="btn sm" data-zoo="sel:'+a.id+'"'+(down?' disabled':'')+'>'+(act?'Dismiss':'Select')+'</button><button class="btn sm alt" data-zoo="feed:'+a.id+'">Feed ('+invCount(ZSP[a.sp].food)+')</button><button class="btn sm alt" data-zoo="ren:'+a.id+'">Rename</button><button class="btn sm alt" data-zoo="rel:'+a.id+'">Release</button></div></div>'}
function renderZoo(){const z=zoo(),owned=[...new Set(z.list.map(a=>a.sp))].sort((x,y)=>ZSP[y].rar-ZSP[x].rar||ZSP[x].n.localeCompare(ZSP[y].n)),act=zooActive();
 if(zooView!=='all'&&zooView!=='wild'&&!owned.includes(zooView))zooView='all';
 let h='<div class="card zhead"><h3>Animal Collection</h3><p style="margin:2px 0 6px">'+z.list.length+' animal'+(z.list.length===1?'':'s')+' · '+owned.length+' species · up to 10 of each species, 1 active companion.'+(mp.active?' Saved on the game server for your account.':'')+'</p>'+
  '<p class="zhint">To tame: carry a creature\'s favourite food, stand next to it and press <kbd>H</kbd>'+(isTouch()?' or tap <b>Tame</b>':'')+'. Bosses must be weakened below 30% health first.</p>'+
  (act?'<div class="zact"><img src="'+zIcon(act.sp)+'" alt=""><div><b>'+esc(act.n)+'</b> · '+esc(ZSP[act.sp].n)+' · Level '+act.l+' · <span style="color:'+RARC[act.r]+'">'+RAR[act.r]+'</span><br><small>Follows you and fights with you.</small></div></div>':'<p class="zhint">No active companion. Select one below.</p>')+'</div>';
 h+='<div class="zchips"><button class="zchip'+(zooView==='all'?' on':'')+'" data-zoo="sp:all">All</button>'+owned.map(k=>'<button class="zchip'+(zooView===k?' on':'')+'" data-zoo="sp:'+k+'"><img src="'+zIcon(k)+'" alt="">'+esc(ZSP[k].n)+' '+zooCount(k)+'/10</button>').join('')+'<button class="zchip'+(zooView==='wild'?' on':'')+'" data-zoo="sp:wild">Tameable creatures</button></div>';
 if(zooView==='wild'){const byW={};for(const k in ZSP){(byW[ZSP[k].w]=byW[ZSP[k].w]||[]).push(k)}
  h+=WORLD_ORDER.filter(w=>byW[w]).map(w=>'<div class="card"><h3>'+esc(WORLDS[w].n)+'</h3><div class="zwild">'+byW[w].map(k=>{const S=ZSP[k];return '<div class="zw"><img src="'+zIcon(k)+'" alt=""><div><b>'+esc(S.n)+'</b> <small>'+zooCount(k)+'/10</small><br><small><span style="color:'+RARC[S.rar]+'">'+RAR[S.rar]+'</span> · '+esc(ITEMS[S.food].n)+' ×'+S.need+(S.boss?' · weaken first':'')+'<br>'+esc(S.abil)+'</small></div></div>'}).join('')+'</div></div>').join('');return h}
 if(!owned.length)return h+'<div class="card"><p style="margin:0;color:var(--mute)">You have no animals yet. Open <b>Tameable creatures</b> to see what each creature likes to eat.</p></div>';
 for(const k of (zooView==='all'?owned:[zooView])){const S=ZSP[k],list=z.list.filter(a=>a.sp===k).sort((x,y)=>y.l-x.l||y.r-x.r);
  h+='<div class="card zsp"><h3><img src="'+zIcon(k)+'" alt="">'+esc(S.n)+': '+list.length+'/10 <small>· food: '+esc(ITEMS[S.food].n)+' · '+esc(S.abil)+'</small></h3>'+list.map(zooRowHTML).join('')+'</div>'}
 return h}
setInterval(()=>{if(panelTab==='zoo'&&!$('panel').hidden&&$('dialog').hidden&&zoo().list.some(a=>a.d>Date.now()||a.id===zoo().active))renderPanel()},1000);
// the old companion card in the Character panel now points to the collection
{const _rc=renderChar;renderChar=function(){const h=_rc(),a=zooActive();if(typeof h!=='string')return h;return h+'<div class="card petcard"><h3>Companion</h3><p style="margin:0">'+(a?esc(zLabel(a))+' ('+esc(ZSP[a.sp].n)+')':'None active')+' · '+zooCount()+' animals in your collection.</p><button class="btn sm" data-zoopanel="1" style="margin-top:6px">Open Animal Collection</button></div>'}}
document.addEventListener('click',ev=>{if(ev.target&&ev.target.closest&&ev.target.closest('[data-zoopanel]')){panelTab='zoo';renderPanel()}});
function zooPres(){const a=zooActive();return a&&!(a.d>Date.now())?{pt:a.sp,pl:Math.max(1,Math.min(50,a.l|0)),pr:a.r|0,pn:a.n.slice(0,16)}:{pt:'',pl:1,pr:0,pn:''}}
// multiplayer hooks (filled in p9.js; harmless defaults for single player)
function zooMpReady(){return true}async function zooMpClaim(a){return true}async function zooMpRelease(a){return true}function zooMpSave(a,now){}function zooPresSync(){}
