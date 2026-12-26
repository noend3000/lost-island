
/* ================= EXPANSION LOGIC ================= */
const WORLDS={
 island:{n:'Verdara',sub:'Tropical Island',d:'Tropical beaches, jungle, a hidden cave and Ilari ruins.',regn:REGN,regd:REGD,dark:5,noBuild:[5,6],ents:['crab','boar','monkey','fish','bird','butterfly'],cold:0},
 ice:{n:'Cryolune',sub:'Ice Kingdom',d:'Snow pines, ice caves, a frozen lake and the Ancient Ice Temple.',regn:IREGN,regd:IREGD,dark:3,noBuild:[3,6],ents:['wolf','hare','yeti','bat','penguin','golem','wisp','fish','owl'],cold:1,coldR:[.4,.32,.55,.42,.5,.22,.4,.65]},
};
const ENTD={
 crab:{n:'Crab',hp:8,on:[G.SAND],n0:9,spd:1.1,hostile:1,aggro:0,reach:.95,dmg:4,cd:1.8,drops:[['meat',1,1]],xp:6},
 boar:{n:'Wild Boar',hp:30,on:[G.GRASS,G.JUNGLE],walk:[G.GRASS,G.JUNGLE,G.SAND],regs:[1,2,3,4],n0:6,nightAdd:3,spd:1.2,hostile:1,aggro:3.6,aggroN:6,chase:2.5,chaseN:2.9,dmg:10,cd:1.4,drops:[['meat',2,2],['hide',1,1]],xp:20,stat:'boar',far:1},
 monkey:{n:'Monkey',hp:99,on:[G.JUNGLE],walk:[G.JUNGLE,G.GRASS,G.TFLOOR],n0:5,spd:1.8,friend:'berries'},
 fish:{on:[G.WATER,G.LAGOON,G.IWATER],n0:10,spd:.7,amb:1,near:1},
 bird:{n0:6,amb:1,fly:1},
 owl:{n0:4,amb:1,fly:1},
 butterfly:{n0:10,on:[G.GRASS,G.JUNGLE,G.SAND],amb:1,day:1},
 wolf:{n:'Snow Wolf',hp:40,on:[G.SNOW],regs:[1,2],n0:5,nightAdd:2,spd:1.5,hostile:1,aggro:5,aggroN:7,chase:3.2,chaseN:3.6,dmg:12,cd:1.1,drops:[['fur',1,2],['meat',1,1]],xp:25,stat:'wolf',far:1},
 hare:{n:'Snow Hare',hp:6,on:[G.SNOW],regs:[1,5],n0:5,spd:2.2,flee:1,drops:[['meat',1,1]],xp:4},
 yeti:{n:'Yeti',hp:90,on:[G.SROCK,G.SNOW],regs:[2],n0:2,spd:.9,hostile:1,aggro:4.5,chase:2.4,dmg:20,cd:1.6,drops:[['fur',2,3],['fore',1,1]],xp:60,stat:'yeti',size:.4},
 bat:{n:'Ice Bat',hp:14,on:[G.ICAVE],n0:5,spd:2,hostile:1,aggro:5,chase:3.4,dmg:7,cd:1,drops:[['icrystal',0,1]],xp:12},
 penguin:{n:'Penguin',hp:99,on:[G.FROZEN],walk:[G.FROZEN,G.SNOW],regs:[4],n0:5,spd:.9,friend:'fish'},
 golem:{n:'Crystal Golem',hp:120,on:[G.GLACIER],n0:3,spd:.7,hostile:1,aggro:4,chase:1.9,dmg:24,cd:1.8,drops:[['fgem',1,1],['icrystal',1,3]],xp:90,size:.4},
 wisp:{n:'Frost Wisp',hp:30,on:[G.ITFLOOR],regs:[6],n0:3,spd:1.4,hostile:1,aggro:6,chase:3,dmg:14,cd:1.2,drops:[['ashard',0,1]],xp:35,light:[2.5,'#7ff']},
 colossus:{n:'Frost Colossus',hp:1100,on:[G.ITFLOOR],regs:[6],spd:1,hostile:1,aggro:99,chase:1.7,dmg:26,cd:1.7,drops:[],xp:800,size:1.1,boss:1,light:[4.5,'#7ff']},
};
/* ===== temperature ===== */
function updTemp(dt){const wd=WD();updHeat(dt);if(!wd.cold){s.temp=Math.min(100,s.temp+dt*6);return}
 const rg=regionAt(p.x,p.y);let rate=wd.coldR[rg]||.4;if(night())rate*=1.3;if(s.weather.k==='snow')rate*=1.15;else if(s.weather.k==='blizzard')rate*=1.6;
 rate*=Math.max(.15,1-warmth()/100);if((s.buffs.cold||0)>s.time)rate*=.2;
 if(env.fireD<3.2){s.temp=Math.min(100,s.temp+dt*7);s.flags.warmed=1}else if(env.shelter)s.temp=Math.min(100,s.temp+dt*1.5);else s.temp=Math.max(0,s.temp-rate*dt);
 if(s.temp<25)p.hp-=dt*(.3+(25-s.temp)/25*.9)}
/* ===== boss & projectiles ===== */
const proj=[];
function bossTick(){if(world.id!=='ice'||!s.flags.seal||s.flags.boss||dead)return;const sc=world.poi.sanctum,inS=p.x>sc[0]&&p.x<sc[2]+1&&p.y>sc[1]&&p.y<sc[3]+1;
 if(inS&&!ents.some(e=>e.t==='colossus')){const e=mkEnt('colossus',109.5,15.8);ents.push(e);banner('Boss','Frost Colossus','The guardian of the Frost Heart awakens!');SFX.roar();shake=.8;emit(e.x*16,(e.y-1)*16,'crystal',30)}}
function bossAI(e,dt,dx,dy,dist){const d=ENTD[e.t],ph2=e.hp<d.hp*.5,PC=d.projCol||'#bff4ff',PN=d.projN||8,PS=d.projSpd||4,SU=d.summon||'wisp';
 if(!dead){const sp=ph2?2.3:d.chase;if(dist>1.7)e.mv=tryMoveE(e,dx/dist*sp*dt,dy/dist*sp*dt);else e.mv=0;e.dir=dx<0?-1:1}
 if(dist<2.3&&e.cd<=0&&!dead){hurtPlayer(d.dmg,e);e.cd=d.cd;shake=.4;emit(p.x*16,p.y*16,e.t==='titan'?'spark':'crystal',8)}
 e.sh2=(e.sh2===undefined?2.5:e.sh2)-dt;if(e.sh2<=0&&!dead){e.sh2=ph2?2.1:3.2;const n=ph2?PN+4:PN,off=Math.random()*6.28,sp=ph2?PS+1:PS;for(let k=0;k<n;k++){const a=off+k/n*6.283;proj.push({x:e.x,y:e.y-.9,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:3,dmg:Math.round(d.dmg*.45),col:PC})}SFX.shard()}
 if(ph2&&!e.summoned){e.summoned=1;for(const ox of [-3,3]){const w=mkEnt(SU,e.x+ox,e.y+2);if(canWalkE(w,w.x,w.y))ents.push(w)}toast('The '+d.n+' grows furious and calls for help!','bad');SFX.roar()}}
function updProj(dt){for(let i=proj.length-1;i>=0;i--){const q=proj[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.life<=0||solidAt(Math.floor(q.x),Math.floor(q.y))){proj.splice(i,1);continue}if(Math.hypot(q.x-p.x,q.y-(p.y-.4))<.5){hurtPlayer(q.dmg,null);proj.splice(i,1)}}}
function bossDefeated(e){if(e.t!=='colossus'){const B=BOSSD[e.t];s.flags[B.flag]=1;proj.length=0;ents=ents.filter(x=>x.t!==ENTD[e.t].summon);B.win();SFX.quest();shake=1;emit(e.x*16,(e.y-1)*16,'gold',50);saveGame();return}s.flags.boss=1;proj.length=0;ents=ents.filter(x=>x.t!=='wisp');addArt('fheart');invAdd('fheart',1);gain('coins',400,e.x-.5,e.y-2);later(()=>gain('ashard',3,e.x-.5,e.y-2.6),.4);banner('Victory','Frost Colossus defeated','The Frost Heart is yours. Equip it as a charm.');SFX.quest();shake=1;emit(e.x*16,(e.y-1)*16,'crystal',50)}
/* ===== puzzles, chests, NPCs ===== */
function pedestal(o){if(o.lit)return;if(invCount('icrystal')<1){toast('The pedestal needs an Ice Crystal.','bad');SFX.error();return}
 invRemove('icrystal',1);o.lit=1;SFX.puzzle();emit(p.x*16,(p.y-1.5)*16,'crystal',10);
 if(world.poi.peds.every(i=>world.objs[i]&&world.objs[i].lit)){s.flags.seal=1;const si=world.poi.seal;world.objs[si]=null;later(()=>{SFX.unlock();shake=.7;emit((si%W+.5)*16,((si/W|0)+.5)*16,'crystal',30);toast('The sanctum seal shatters. Something huge stirs inside…','gold');addXP(50)},.4)}else toast('The pedestal glows. '+world.poi.peds.filter(i=>world.objs[i]&&world.objs[i].lit).length+' of 3 lit.')}
function openIceChest(o,t){if(o.open)return;o.open=1;s.stats.chest++;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'gold',16);
 if(o.loot==='gkey'){s.flags.gkey=1;banner('Key found','Glacier Key','Cold as starlight. It opens the Ice Temple gate.');gain('coins',120,t.x,t.y);later(()=>gain('fgem',1,t.x,t.y-.6),.3)}
 else if(o.loot==='supply'){s.stats.supply=(s.stats.supply||0)+1;gain('coins',40,t.x,t.y);later(()=>gain('bread',2,t.x,t.y-.6),.3);later(()=>gain('potion',1,t.x,t.y-1.2),.6)}
 else{const pool=[['icrystal',2],['fore',2],['ffiber',4],['swood',5],['fgem',1],['ashard',1]];const a=pool[(o.v||0)%pool.length],b=pool[((o.v||0)+2)%pool.length];gain('coins',80+(o.v||0)*10,t.x,t.y);later(()=>gain(a[0],a[1],t.x,t.y-.6),.3);later(()=>gain(b[0],b[1],t.x,t.y-1.2),.6)}}
function npcTalk(o){const who=o.who;
 if(who==='maren'){
  if(!s.flags.maren){s.flags.maren=1;addXP(20);dlg({title:'Elder Maren',body:'<p>"A traveller? Through the old portal? Then the stories were true."</p><p>"We came here years ago, looking for crystal mines. The winter took our ships and most of our people. Every year it grows colder, as if something under the temple in the north-east is breathing it out."</p><p>"If you mean to help, start with the fire. Ten pieces of Snow Wood would keep us alive another week."</p>',buttons:[{label:'I will help',primary:1}]});return}
  if(!s.flags.mwood){const h=invCount('swood');dlg({title:'Elder Maren',body:'<p>"The fire is dying. Ten Snow Wood, please. Chop the snow pines in the forest."</p><p>You have '+h+' Snow Wood.</p>',buttons:[{label:'Give 10 Snow Wood',primary:1,disabled:h<10,fn:()=>{invRemove('swood',10);s.flags.mwood=1;addXP(30);toast('Maren feeds the fire. The village is warmer already.','good')}},{label:'Later'}]});return}
  const lines=['"The crystals first glowed in the caves under the Snowy Mountains, north-west of here. Take torches."','"The cave writing speaks of a key in the glacier to the east. The golems there do not like visitors."','"Three pedestals and a sealed sanctum… Ice Crystals feed the old Ilari lights."','"Whatever sleeps in the sanctum, do not face it unprepared. Warm armour, food, bandages."','"The wind has changed. You did it. Stay as long as you like; this village is yours too."'];
  dlg({title:'Elder Maren',body:'<p>'+lines[Math.min(lines.length-1,s.flags.boss?4:Math.max(0,s.iq-2))]+'</p>',buttons:[{label:'Thanks',primary:1}]});return}
 if(who==='lia'){const w=s.stats.wolf||0;dlg({title:'Hunter Lia',body:'<p>"Wolves hunt in packs out in the Frozen Forest, worse at night. Thin them out and I will make it worth your while."</p><p>"Wolf fur, frozen fiber and snow wood make the warmest gear there is. A Fur Hood, Snow Armor and Winter Boots will keep you alive out there. Fires and Cold Resistance Potions too."</p>'+(s.side.wolves?'<p>"The forest is quieter thanks to you."</p>':'<p>Wolves defeated: '+Math.min(w,5)+' / 5</p>'),buttons:[{label:'Got it',primary:1}]});return}}
/* ===== items ===== */
function useItem(id){if(invCount(id)<1)return;
 if(id==='bandage'){if(p.hp>=maxHp()){toast('You are already at full health.');return}p.hp=Math.min(maxHp(),p.hp+35);toast('Bandaged up. +35 health.','good')}
 else if(id==='repair'){let n=0;for(const k of ARMOR_SLOTS)if(s.eq[k]){s.eqd[k]=ITEMS[s.eq[k]].dur||100;n++}if(!n){toast('Equip some armour first.','bad');return}toast('Your armour is good as new.','good')}
 else if(id==='cool'){s.buffs.cool=s.time+720;s.heat=Math.max(0,(s.heat||0)-30);toast('A chill runs through you. Heat resistance active.','good')}
 else if(id==='tmap'){if(!useMap())return}
 else if(id==='potion'){s.buffs.cold=s.time+720;s.temp=Math.min(100,s.temp+25);toast('A warm glow spreads through you. Cold resistance active.','good')}
 else return;invRemove(id,1);SFX.eat();uiDirty()}
/* ===== shops ===== */
function shopState(id){const day=dayNum();let st=s.shops[id];if(!st||st.day!==day){const S=SHOPS[id],h=k=>hash(day,k,id.length*31+7);const pick=S.rot.map((r,k)=>[r,h(k)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(a=>a[0]);
  const qty=(iid,k,base)=>{const it=ITEMS[iid],gear=it.k==='eq'||it.k==='tool'||it.k==='place'&&iid!=='seeds';return gear?base+Math.floor(h(k+20)*2):base*4+Math.floor(h(k+20)*6)};
  st={day,items:S.core.map(([iid,pr],k)=>[iid,pr,qty(iid,k,2)]).concat(pick.map(([iid,pr],k)=>[iid,pr,qty(iid,k+10,1)]))};s.shops[id]=st}return st}
const sellPrice=id=>Math.max(1,Math.floor((VALUE[id]||0)*.6*(s.eq.charm==='fortune'?1.3:1)));
function canFit(id,n){const mx=maxStack(id);let room=0;for(const sl of s.inv){if(!sl)room+=mx;else if(sl.id===id)room+=mx-sl.n}return room>=n}
function buyItem(shop,idx,qty){const st=shopState(shop),it=st.items[idx];if(!it)return;const [id,price,stock]=it;
 if(stock<qty){toast('Not enough in stock.','bad');return}if(!canPay(price*qty)){toast('Not enough gold.','bad');SFX.error();return}if(!canFit(id,qty)){toast('Your bag is full!','bad');return}
 const free=royalCoins();if(!free)s.coins-=price*qty;it[2]-=qty;invAdd(id,qty);s.stats.bought=(s.stats.bought||0)+qty;SFX.coin();toast('Bought '+ITEMS[id].n+(qty>1?' ×'+qty:'')+(free?' with unlimited royal coins.':' for '+price*qty+' gold.'),'good');saveGame();uiDirty()}
function sellItem(id,qty){qty=Math.min(qty,invCount(id));if(qty<1)return;const pr=sellPrice(id)*qty;invRemove(id,qty);s.coins+=pr;s.stats.sold=(s.stats.sold||0)+qty;SFX.coin();toast('Sold '+ITEMS[id].n+(qty>1?' ×'+qty:'')+' for '+pr+' gold.','good');saveGame();uiDirty()}
/* ===== world travel ===== */
function atPortal(){const pt=world.poi.portal;return !!pt&&Math.hypot(pt[0]+.5-p.x,pt[1]+1-p.y)<2.6}
function travel(id){if(id===world.id||!WORLDS[id].unlocked()||!atPortal())return;closePanel();exitBuild();fishing=null;SFX.portal();
 loadingTo(()=>{s.pos[world.id]={x:p.x,y:p.y};s.worlds[world.id]=packWorld(world);world=getWorld(id);s.wid=id;
  const pt=world.poi.portal,ps=s.pos[id];p.x=ps?ps.x:pt[0]+.5;p.y=ps?ps.y:pt[1]+1.8;if(blocked(p.x,p.y)){p.x=pt[0]+.5;p.y=pt[1]+1.8}if(blocked(p.x,p.y)){p.x=world.spawn.x;p.y=world.spawn.y}
  ents=[];parts=[];floats=[];proj.length=0;s.weather={k:'clear',until:s.time+240};rainI=0;populate(true);scanEnv();reveal();cam.x=-9999;trackSig='';
  if(id==='ice'&&!s.flags.iceArrived){s.flags.iceArrived=1;invAdd('potion',2);later(()=>dlg({title:'The Cryolune',body:'<div class="paper"><p>The portal spits you out into knee-deep snow. Your breath freezes in the air.\n\nA thermometer now shows your body heat. Stand near fires, wear fur and drink Cold Resistance Potions to stay warm. If you get too cold, you will start to lose health.\n\nYou find two Cold Resistance Potions tucked into your pack.</p></div>',buttons:[{label:'Brave the cold',primary:1}]}),.4)}
  else if((id==='ember'||id==='wilds')&&!s.flags['arr_'+id]){s.flags['arr_'+id]=1;if(id==='ember')invAdd('cool',2);later(()=>dlg({title:WORLDS[id].n,body:'<div class="paper"><p>'+(id==='ember'?'Hot, wet air hits you as you step out of the portal. Bamboo creaks in the wind and a volcano smokes on the horizon.\n\nNear the volcano a heat gauge will appear. Cooling Tonics, fireproof gear and water keep you from overheating. Kai, in the bamboo village to the west, can help.\n\nYou find two Cooling Tonics in your pack.':'The portal opens onto a meadow that floats in the open sky. Flowers glow, motes of light drift upward, and far to the north-east, islands hang among the clouds.\n\nElder Oakroot in the Mushroom Forest knows this realm. Look for waystones to travel quickly.')+'</p></div>',buttons:[{label:'Explore',primary:1}]}),.4)}
  else banner('World travel',WORLDS[id].n,WORLDS[id].d);saveGame()},'Traveling to '+WORLDS[id].n)}
