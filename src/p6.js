
/* ================= SETTINGS & AUDIO ================= */
let settings={master:.8,music:.45,amb:.7,sfx:.8,mute:false,parts:true,touch:'auto'};
try{const t=localStorage.getItem(SET_KEY);if(t)Object.assign(settings,JSON.parse(t))}catch(e){}
function saveSettings(){try{localStorage.setItem(SET_KEY,JSON.stringify(settings))}catch(e){}}
const AU={ctx:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();AU.ctx=c;
  AU.master=c.createGain();AU.master.connect(c.destination);for(const k of ['music','amb','sfx']){AU[k]=c.createGain();AU[k].connect(AU.master)}
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
  const loop=(type,f,q)=>{const src=c.createBufferSource();src.buffer=b;src.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;src.connect(fl);fl.connect(g);g.connect(AU.amb);src.start();return g};
  AU.ocean=loop('lowpass',380,.6);AU.jungle=loop('bandpass',2400,.9);AU.rain=loop('highpass',1500,.4);AU.wind=loop('bandpass',500,.5);
  AU.next=c.currentTime+.3;AU.step=0;applyVol()}catch(e){AU.ctx=null}}
function applyVol(){if(!AU.ctx)return;AU.master.gain.value=settings.mute?0:settings.master;AU.music.gain.value=settings.music*.55;AU.amb.gain.value=settings.amb;AU.sfx.gain.value=settings.sfx}
function tone(f,dur,type,vol,f2,delay,dest){const c=AU.ctx;if(!c)return;const t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+dur+.05)}
function nz(dur,f,type,vol,delay,dest){const c=AU.ctx;if(!c)return;const t=c.currentTime+(delay||0),src=c.createBufferSource();src.buffer=AU.noise;const fl=c.createBiquadFilter();fl.type=type||'lowpass';fl.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(vol||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(fl);fl.connect(g);g.connect(dest||AU.sfx);src.start(t,Math.random()*1.5);src.stop(t+dur+.05)}
const arp=(fs,gap,type,vol,dur)=>fs.forEach((f,i)=>tone(f,dur||.22,type||'triangle',vol||.14,null,i*gap));
const SFX={
 step:g=>nz(.05,g===G.SAND?1100:g===G.CAVE||g===G.TFLOOR||g===G.ROCK?2200:700,g===G.CAVE||g===G.TFLOOR||g===G.ROCK?'highpass':'lowpass',.09),
 chop:()=>{nz(.08,1100,'bandpass',.45);tone(160,.12,'triangle',.3,70)},
 mine:()=>{tone(1500+Math.random()*300,.06,'square',.05,900);nz(.08,3000,'highpass',.25)},
 leaf:()=>nz(.14,2600,'bandpass',.22),
 pick:()=>tone(700,.12,'sine',.18,1250),
 swing:()=>nz(.08,900,'bandpass',.1),
 craft:()=>{arp([523,659,784,1047],.07);nz(.1,1800,'bandpass',.15)},
 place:()=>{tone(130,.16,'sine',.35,60);nz(.07,500,'lowpass',.3)},
 hurt:()=>tone(260,.25,'sawtooth',.16,90),
 hit:()=>{nz(.06,1700,'bandpass',.35);tone(220,.08,'square',.08,110)},
 eat:()=>{for(let i=0;i<3;i++)nz(.05,1400,'bandpass',.22,i*.09)},
 lvl:()=>arp([523,659,784,1047,1319],.09,'triangle',.16,.35),
 quest:()=>{arp([392,523,659,784],.11,'triangle',.16,.4);tone(1047,.7,'sine',.1,null,.45)},
 discover:()=>arp([440,554,659,880],.12,'sine',.13,.5),
 chest:()=>arp([660,880,1100,1320],.06,'sine',.14,.3),
 click:()=>tone(900,.04,'sine',.08),
 error:()=>tone(160,.15,'square',.06),
 splash:()=>{nz(.3,1200,'lowpass',.3);nz(.15,3500,'highpass',.1,.05)},
 bite:()=>{tone(1400,.06,'sine',.2);tone(1800,.06,'sine',.2,null,.09)},
 puzzle:()=>{nz(.12,600,'lowpass',.3);tone(330,.18,'triangle',.1,null,.05)},
 unlock:()=>{nz(.9,180,'lowpass',.55);tone(110,.8,'sawtooth',.07,55);arp([392,523,784],.15,'sine',.1,.5)},
 thunder:()=>{nz(1.8,160,'lowpass',.8);nz(.3,800,'lowpass',.3)},
 crackle:v=>nz(.02,3200,'highpass',.12*v),
 coin:()=>{tone(1320,.08,'square',.05);tone(1760,.12,'square',.05,null,.07)},
 portal:()=>{tone(220,1.2,'sine',.15,880);nz(1,2000,'bandpass',.2)},
 roar:()=>{tone(90,1.1,'sawtooth',.2,45);nz(1,300,'lowpass',.5)},
 shard:()=>{for(let i=0;i<3;i++)tone(2400-i*300,.08,'triangle',.05,null,i*.04)},
};
const SCALE_I=[294,330,349,392,440,523,587],SCALE_D=[392,440,523,587,659,784,880],SCALE_N=[220,262,294,330,392,440,523];
let mel=3,chordI=0;
function auUpdate(dt){const c=AU.ctx;if(!c)return;const now=c.currentTime,tc=.6;
 let oc=.12,jg=0,rn=0,wd=.04;
 if(mode==='play'&&s){const cold=world.id==='ice';oc=.08+env.water*.5;jg=night()||cold?0:env.forest*.25*(1-rainI);rn=cold?0:rainI*.5;wd=cold?.12+rainI*.35:(regionAt(p.x,p.y)===4&&world.id==='island'?.25:.03)+(s.weather.k==='storm'?.2:0);const rg=regionAt(p.x,p.y);if(world.id==='ember'){if(rg>=5)wd+=.22;if(rg===4)oc=.6}if(world.id==='wilds'&&rg>=7)wd+=.3;if(isDarkHere()){oc*=.2;jg=0;rn*=.2;wd*=.3}}
 const sw=.7+.3*Math.sin(now*.45);AU.ocean.gain.setTargetAtTime(oc*sw,now,tc);AU.jungle.gain.setTargetAtTime(jg*.5,now,tc);AU.rain.gain.setTargetAtTime(rn,now,tc);AU.wind.gain.setTargetAtTime(wd,now,tc);
 if(mode==='play'&&s){if(!night()&&env.forest>.2&&rainI<.4&&Math.random()<dt*.5){const f=1900+Math.random()*1500;tone(f,.08,'sine',.05,f*1.3,0,AU.amb);tone(f*1.05,.08,'sine',.04,f*.85,.12,AU.amb)}
  if(night()&&!isDarkHere()&&world.id==='island'&&Math.random()<dt*1.4)for(let i=0;i<3;i++)tone(4300,.025,'square',.012,null,i*.06,AU.amb);
  const rg=regionAt(p.x,p.y);if(world.id==='ember'&&rg===3&&Math.random()<dt*1.2){const f=140+Math.random()*80;tone(f,.12,'square',.03,f*.7,0,AU.amb);tone(f,.1,'square',.025,f*.7,.18,AU.amb)}
  if(world.id==='wilds'&&[1,3,5,8].includes(rg)&&Math.random()<dt*.6){const f=[1319,1568,1760,2093,2637][rnd(0,4)];tone(f,.6,'sine',.025,null,0,AU.amb)}
  if(world.id==='wilds'&&rg===4&&Math.random()<dt*.15)tone(55,2.5,'sawtooth',.03,45,0,AU.amb);if(world.id==='ember'&&rg>=6&&Math.random()<dt*.3)nz(1.2,120,'lowpass',.25,0,AU.amb)}
 // music
 const step=mode==='play'&&s&&night()?.5:.38;
 while(AU.next<now+.25){const t=AU.next-now,nightM=mode==='play'&&s&&night(),sc=mode==='play'&&s&&world.id!=='island'?((world.id==='wilds'&&regionAt(p.x,p.y)===4)?SCALE_N:WD().scale):nightM?SCALE_N:SCALE_D,st=AU.step;
  if(st%16===0){chordI=(chordI+1)%4;const root=[0,3,4,2][chordI];for(const o of [0,2,4])tone(sc[(root+o)%7]/2,step*15,'sine',.035,null,t,AU.music)}
  if(st%4===0)tone(sc[[0,3,4,2][chordI]]/4,step*3.5,'triangle',.07,null,t,AU.music);
  if(Math.random()<(nightM?.35:.55)&&st%2===0){mel=clamp(mel+rnd(-2,2),0,6);tone(sc[mel]*(st%8===4?2:1),step*1.8,'triangle',.05,null,t,AU.music)}
  AU.step++;AU.next+=step}}

/* ================= UI ================= */
let uiD=true;function uiDirty(){uiD=true}
const isTouch=()=>settings.touch==='on'||(settings.touch==='auto'&&!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches));
const isPaused=()=>!$('panel').hidden||!$('dialog').hidden||!$('pause').hidden||!$('settings').hidden;
const pad=n=>String(n).padStart(2,'0');
const EQN={weapon:'Weapon',light:'Light',charm:'Charm'};
const WX={clear:'Clear skies',cloudy:'Cloudy',rain:'Rain',storm:'Thunderstorm',snow:'Snowfall',blizzard:'Blizzard'};
function reqHTML(req){return '<div class="req">'+Object.entries(req).map(([id,n])=>{const h=invCount(id);return '<span class="'+(h>=n?'ok':'no')+'"><img src="'+iconURL(id)+'" alt="">'+h+'/'+n+' '+esc(ITEMS[id].n)+'</span>'}).join('')+'</div>'}
const coinHTML=n=>'<span class="price"><img src="'+iconURL('coin')+'" alt="">'+n+'</span>';
let trackSig='';
function hud(){
 const mh=maxHp(),me=maxEn();$('fHp').style.width=(p.hp/mh*100)+'%';$('vHp').textContent=bigNum(Math.ceil(p.hp));$('fHu').style.width=p.hunger+'%';$('vHu').textContent=Math.ceil(p.hunger);$('fEn').style.width=(p.energy/me*100)+'%';$('vEn').textContent=Math.ceil(p.energy);
 $('vLv').textContent='Lv '+s.lvl;$('fXp').style.width=(s.xp/xpNeed(s.lvl)*100)+'%';$('vCoins').textContent=coinShow();$('vCoins').classList.toggle('inf',royalCoins());
 const cold=!!WD().cold,hot=!!WD().hot&&((s.heat||0)>1||WD().hotR[regionAt(p.x,p.y)]>0);$('tempRow').hidden=!(cold||hot);const ic=cold?'_tp':'_heat';if($('icTp').dataset.k!==ic){$('icTp').dataset.k=ic;$('icTp').src=iconURL(ic)}
 if(cold){$('fTp').style.width=s.temp+'%';$('fTp').style.background=s.temp<25?'#5fa8ff':s.temp<55?'#9fd3ff':'#ffb35a';$('vTp').textContent=Math.ceil(s.temp)+'°'}else if(hot){$('fTp').style.width=s.heat+'%';$('fTp').style.background=s.heat>80?'#ff3a1a':s.heat>50?'#ff8a3a':'#ffcf4a';$('vTp').textContent=Math.ceil(s.heat)+'%'}
 const st=[];if(p.hunger<=0)st.push('Starving! Eat something.');else if(p.hunger<20)st.push('Hungry');if(p.energy<10)st.push('Exhausted: rest by a fire');if(env.fire===1)st.push(cold?'Warming by the fire':'Resting by the fire');if(p.wet)st.push('Wet: energy drains faster');
 if(hot){if(s.heat>80)st.push('Overheating! Find water or drink a tonic');else if(s.heat>50)st.push('Hot');if((s.buffs.cool||0)>s.time)st.push('Cooled')}if(world.id==='wilds'&&regionAt(p.x,p.y)===3)st.push('Fairy aura: healing');if(cold){if(s.temp<25)st.push('Freezing! Find a fire');else if(s.temp<50)st.push('Cold');if((s.buffs.cold||0)>s.time)st.push('Cold resistance');}
 if(night()&&!isDarkHere()&&!lightR()&&!cold&&regionAt(p.x,p.y)<4)st.push('Dark: craft a torch');
 $('status').textContent=st.join(' · ');
 const h=hour();$('vClock').textContent='Day '+dayNum()+' · '+pad(Math.floor(h))+':'+pad(Math.floor((h%1)*6)*10);$('vWeather').textContent=WX[s.weather.k]+(night()?' · Night':'')+' · '+WD().regn[regionAt(p.x,p.y)];
 const boss=ents.find(e=>ENTD[e.t].boss);$('bossbar').hidden=!boss;if(boss){$('fBoss').style.width=Math.max(0,boss.hp/ENTD[boss.t].hp*100)+'%';const bn=$('bossbar').querySelector('span');if(bn&&bn.textContent!==ENTD[boss.t].n)bn.textContent=ENTD[boss.t].n}
 let txt='';if(fishing)txt=fishing.st==='bite'?'Reel it in now!':'Waiting for a bite…';else if(!build)txt=promptFor(target);
 const pr=$('prompt'),tb=target&&target.kind==='obj'&&OBJ[target.o.t].built;
 if(txt||tb){const key=isTouch()?'Act':'E';pr.innerHTML=(txt?'<kbd>'+key+'</kbd>'+esc(txt):'')+(tb&&!isTouch()?' &nbsp;<kbd>X</kbd>Pick up'+(OBJ[target.o.t].rot?' <kbd>R</kbd>Rotate':''):'');pr.hidden=false}else pr.hidden=true;
 if(isTouch()){$('tX').hidden=!(tb||(target&&target.kind==='floor'));$('tR').hidden=!((build&&ITEMS[build.id].rot)||(tb&&OBJ[target.o.t].rot));$('tA').textContent=build?'Place':fishing&&fishing.st==='bite'?'Reel':'Act'}
 let html='';const wid=world.id;
 if(wid==='island'){if(s.q<QUESTS.length){const q=QUESTS[s.q];html='<h4>'+(s.q+1)+'. '+esc(q.t)+'</h4>'+q.o.map(trackO).join('')}else html='<h4>Island story complete</h4><div class="o"><i></i><span>The Ancient Portal near the shipwreck leads to new worlds.</span></div>'}
 else{const Q=wid==='ice'?QUESTS_ICE:QUESTS_W[wid],qi=wid==='ice'?s.iq:(s.wq[wid]||0);if(!Q){const rg=regListW(wid),nb=WORLDS[wid].regn.length-1;html='<h4>Explore '+esc(WORLDS[wid].n)+'</h4><div class="o'+(rg.length>=nb?' d':'')+'"><i></i><span>Biomes discovered '+rg.length+'/'+nb+'</span></div><div class="o"><i></i><span>Open sky chests and mine star shards</span></div>'}else if(qi<Q.length){html='<h4>'+(qi+1)+'. '+esc(Q[qi].t)+'</h4>'+Q[qi].o.map(trackO).join('')}else html='<h4>'+esc(WORLDS[wid].n)+' complete</h4><div class="o d"><i></i><span>Keep exploring, attune waystones and dig up treasure.</span></div>'}
 const sd=activeSides(world.id);if(sd.length)html+='<div class="side">Side: '+sd.slice(0,2).map(q=>esc(q.t)).join(' · ')+'</div>';
 if(html!==trackSig){$('tracker').innerHTML=html;trackSig=html}}
function trackO(o){const r=o[1](),d=Array.isArray(r)?r[0]>=r[1]:!!r;return '<div class="o'+(d?' d':'')+'"><i></i><span>'+esc(o[0])+(Array.isArray(r)?' ('+Math.min(r[0],r[1])+'/'+r[1]+')':'')+'</span></div>'}

/* ===== panels ===== */
let panelTab=null,craftCat='All',invSel=null,storageObj=null,storageName='',shopId=null,shopMode='buy';
function openPanel(tab,cat){if(mode!=='play'||dead)return;if(build)exitBuild();if(tab!=='storage')storageObj=null;if(tab!=='shop')shopId=null;panelTab=tab;if(cat)craftCat=cat;$('panel').hidden=false;actHeld=false;renderPanel();SFX.click()}
function closePanel(){$('panel').hidden=true;panelTab=null;storageObj=null;shopId=null}
function openStorage(o,name){storageObj=o;storageName=name;openPanel('storage')}
function openShop(id){shopId=id;shopMode='buy';openPanel('shop')}
function renderPanel(){if(!panelTab)return;const b=$('pBody'),st=b.scrollTop;
 for(const t of document.querySelectorAll('#tabs .tab'))t.classList.toggle('on',t.dataset.tab===panelTab);
 const R2={inv:renderInv,armor:renderArmor,craft:renderCraft,quests:renderQuests,map:renderMap,worlds:renderWorlds,zoo:renderZoo,farm:renderFarm,char:renderChar,shop:renderShop,storage:renderStorage};
 b.innerHTML=(R2[panelTab]||renderInv)();
 b.scrollTop=st;if(panelTab==='map')drawMap();if(panelTab==='char')drawCharPrev();if(panelTab==='armor')drawArmPrev();if(panelTab==='worlds')drawWorldMap()}
function slotHTML(sl,attr,on){if(!sl)return '<button class="slot" '+attr+' aria-label="Empty slot"></button>';const it=ITEMS[sl.id],rc=it.rare?' rare':it.biome?' bio':'',dur=it.dur&&sl.d!==undefined?sl.d/it.dur:1;return '<button class="slot'+rc+(on?' on':'')+'" '+attr+' aria-label="'+esc(it.n)+'"><img src="'+iconURL(sl.id)+'" alt=""><b>'+(sl.n>1?sl.n:'')+'</b>'+(dur<1?'<span class="sdur"><i style="width:'+Math.round(dur*100)+'%"></i></span>':'')+'</button>'}
function durOf(k){const id=s.eq[k];if(!id)return 0;const mx=ITEMS[id].dur||100;return Math.max(0,s.eqd[k]??mx)/mx}
function renderInv(){const used=s.inv.filter(Boolean).length;const grid=s.inv.map((sl,i)=>slotHTML(sl,'data-slot="'+i+'"',invSel===i)).join('');
 const eq=Object.keys(EQN).map(k2=>{const id=s.eq[k2];return '<button class="eqr" data-uneq="'+k2+'">'+(id?'<img src="'+iconURL(id)+'" alt="">':'<span class="em"></span>')+'<span><b>'+(id?esc(ITEMS[id].n):'Empty')+'</b><small>'+EQN[k2]+(id?' · tap to unequip':'')+'</small></span></button>'}).join('');
 const arm=ARMOR_SLOTS.map(k2=>s.eq[k2]?'<img src="'+iconURL(s.eq[k2])+'" alt="'+esc(ITEMS[s.eq[k2]].n)+'" title="'+esc(ITEMS[s.eq[k2]].n)+'">':'<span class="em" title="'+ASLN[k2]+' empty"></span>').join('');
 let det='<p style="color:var(--mute);margin:0">Select an item to eat, use, equip or place it.</p>';const sl=invSel!=null&&s.inv[invSel];
 if(sl){const it=ITEMS[sl.id],acts=[];if(it.food)acts.push(['eat','Eat']);if(it.k==='use')acts.push(['use','Use']);if(it.k==='eq')acts.push(['equip','Equip']);if(it.place)acts.push(['place','Place']);acts.push(['drop','Drop one']);
  let ex='';if(it.food)ex='<p><b>Food +'+it.food[0]+'</b> · Health '+(it.food[1]>=0?'+':'')+it.food[1]+' · Energy +'+it.food[2]+'</p>';if(it.k==='tool')ex='<p><b>Tool</b> · used automatically</p>';if(it.dur)ex+='<p>Durability '+(sl.d??it.dur)+'/'+it.dur+'</p>';if(VALUE[it.id||sl.id])ex+='<p style="color:var(--gold)">Sells for '+sellPrice(sl.id)+' gold</p>';
  det='<div class="det"><img src="'+iconURL(sl.id)+'" alt=""><div><h3>'+esc(it.n)+' ×'+sl.n+'</h3><p>'+esc(it.d||'')+'</p>'+ex+'</div></div><div class="acts">'+acts.map(([a,l],j)=>'<button class="btn sm'+(j?' alt':'')+'" data-ia="'+a+'">'+l+'</button>').join('')+'</div>'}
 return '<div class="inv"><div class="card"><h3>Bag · '+used+'/24</h3><div class="slotg">'+grid+'</div><p class="goldline">'+coinHTML(coinShow())+(royalCoins()?' unlimited royal coins':' gold coins')+'</p></div><div style="display:grid;gap:14px;align-content:start"><div class="card"><h3>Equipment</h3>'+eq+'<button class="eqr" data-tab2="armor"><span class="minis">'+arm+'</span><span><b>Armor</b><small>Defense '+defense()+' · Warmth '+warmth()+' · open armor screen</small></span></button><small style="color:var(--mute)">Attack '+attackP()+' · Defense '+defense()+' · Light '+(lightR()||'none')+'</small></div><div class="card">'+det+'</div></div></div>'}
function stationOK(st){if(!st)return true;const want=st==='pot'?['pot']:st==='smelter'?['smelter']:['campfire','pot','vfire'];const cx=Math.floor(p.x),cy=Math.floor(p.y);for(let y=cy-3;y<=cy+3;y++)for(let x=cx-3;x<=cx+3;x++){if(!inb(x,y))continue;const o=world.objs[I(x,y)];if(o&&want.includes(o.t)&&Math.hypot(x+.5-p.x,y+.5-p.y)<2.9)return true}return false}
function canCraft(r){return s.lvl>=r.lvl&&stationOK(r.st)&&Object.entries(r.req).every(([id,n])=>invCount(id)>=n)}
const STN={pot:'cooking pot',smelter:'Smelter',fire:'campfire'};
function recipeCard(r){const it=ITEMS[r.id],lock=s.lvl<r.lvl,stn=stationOK(r.st);let stat='';if(it.def)stat+='Defense '+it.def+(it.warm?' · Warmth '+it.warm:'')+(it.dur?' · Durability '+it.dur:'');
 return '<div class="rc'+(lock?' lock':'')+'"><img src="'+iconURL(r.id)+'" alt=""><div><h4>'+esc(r.coins?r.coins+' Gold Coins':it.n)+(r.out>1?' ×'+r.out:'')+'</h4><p>'+esc(r.coins?'Smelt gold ore into coins.':it.d||'')+(stat&&!(it.d||'').includes('Defense')?' '+stat:'')+(it.set?' · '+SETS[it.set].n+' set':'')+'</p>'+reqHTML(r.req)+(lock?'<p>Unlocks at level '+r.lvl+'</p>':!stn?'<p>Stand next to a '+STN[r.st]+'</p>':'')+'<button class="btn sm" data-craft="'+r.id+'"'+(canCraft(r)?'':' disabled')+'>'+(r.cat==='Cooking'?'Cook':r.cat==='Smelting'&&r.id!=='smelter'?'Smelt':'Craft')+'</button></div></div>'}
function renderCraft(){const cats=['All','Tools','Gear','Armor','Survival','Smelting','Building','Furniture','Cooking','Farming'];
 const list=RECIPES.filter(r=>craftCat==='All'||r.cat===craftCat).sort((a,b)=>(canCraft(b)-canCraft(a))||(a.lvl-b.lvl));
 return '<div class="chips">'+cats.map(c2=>'<button class="chip'+(c2===craftCat?' on':'')+'" data-cat="'+c2+'">'+c2+'</button>').join('')+'</div><div class="rgrid">'+list.map(recipeCard).join('')+'</div>'}
function craft(id){const r=RECIPES.find(q=>q.id===id);if(!r||!canCraft(r))return;const n=r.out||1;
 if(!r.coins&&!canFit(id,n)){toast('Your bag is full!','bad');return}
 for(const [k2,v] of Object.entries(r.req))invRemove(k2,v);
 if(r.coins){s.coins+=r.coins;s.stats.smelt=(s.stats.smelt||0)+1;SFX.coin();toast('Smelted '+r.coins+' gold coins.','good');addXP(4);uiDirty();return}
 invAdd(id,n,ITEMS[id].dur);s.stats.cr[id]=(s.stats.cr[id]||0)+1;if(r.cat==='Cooking')s.stats.cook++;if(r.cat==='Smelting')s.stats.smelt=s.stats.smelt||0;
 SFX.craft();addXP(r.cat==='Cooking'?3:6);toast((r.cat==='Cooking'?'Cooked ':'Crafted ')+ITEMS[id].n+(n>1?' ×'+n:'')+'.','good');
 if(ITEMS[id].k==='eq'&&!s.eq[ITEMS[id].slot]){const i=s.inv.findIndex(sl=>sl&&sl.id===id);if(i>=0)equip(i)}uiDirty()}
function equip(i){const sl=s.inv[i];if(!sl)return;const it=ITEMS[sl.id];if(it.k!=='eq')return;const k2=it.slot,old=s.eq[k2],od=s.eqd[k2],E=s.eqe||(s.eqe={}),oe=E[k2];s.eq[k2]=sl.id;if(it.dur)s.eqd[k2]=sl.d??it.dur;else delete s.eqd[k2];if(sl.e)E[k2]=sl.e;else delete E[k2];sl.n--;if(!sl.n)s.inv[i]=null;if(old)invAdd(old,1,ITEMS[old].dur?od:undefined,oe);p.hp=Math.min(p.hp,maxHp());SFX.click();toast('Equipped '+it.n+'.');uiDirty()}
function unequip(k2){const id=s.eq[k2];if(!id)return;if(!canFit(id,1)){toast('Your bag is full!','bad');return}invAdd(id,1,ITEMS[id].dur?s.eqd[k2]:undefined,s.eqe&&s.eqe[k2]);s.eq[k2]=null;delete s.eqd[k2];if(s.eqe)delete s.eqe[k2];p.hp=Math.min(p.hp,maxHp());SFX.click();uiDirty()}
function renderArmor(){const sb=setBonus(),def=defense(),wm=warmth();
 const slot=k2=>{const id=s.eq[k2],it=id&&ITEMS[id],du=durOf(k2);return '<button class="eqr aslot" data-uneq="'+k2+'">'+(id?'<img src="'+iconURL(id)+'" alt="">':'<span class="em"></span>')+'<span style="flex:1"><b>'+(id?esc(it.n):'Empty')+'</b><small>'+ASLN[k2]+(id?' · Def '+(it.def||0)+(it.warm?' · Warm '+it.warm:'')+' · '+Math.ceil(du*(it.dur||100))+'/'+(it.dur||100):'')+'</small>'+(id?'<span class="dur"><i style="width:'+Math.round(du*100)+'%;background:'+(du<.2?'#ff5d5d':du<.5?'#ffcf4a':'#7bd35e')+'"></i></span>':'')+'</span></button>'};
 const setRow=k2=>{const S=SETS[k2],n=ARMOR_SLOTS.filter(a=>s.eq[a]&&ITEMS[s.eq[a]].set===k2).length;return '<div class="setrow'+(sb===k2?' on':'')+'"><b>'+S.n+'</b> '+n+'/4 · <span>'+S.d+'</span></div>'};
 const bag=s.inv.map((sl,i)=>[sl,i]).filter(([sl])=>sl&&ARMOR_SLOTS.includes(ITEMS[sl.id].slot));
 const rep=invCount('repair');
 return '<div class="two"><div class="card"><h3>Armor</h3><div class="doll"><div class="dcol">'+slot('head')+slot('chest')+'</div><div class="dprev"><canvas id="armPrev" width="16" height="20"></canvas></div><div class="dcol">'+slot('legs')+slot('feet')+'</div></div>'+
  '<div class="stt" style="margin-top:12px"><div>Defense<b>'+def+'</b></div><div>Damage taken<b>'+Math.round(100*100/(100+def*6))+'%</b></div><div>Warmth<b>'+wm+'</b></div></div>'+
  '<h3 style="margin-top:14px">Set bonuses</h3>'+setRow('iron')+setRow('crystal')+(rep?'<button class="btn sm" style="margin-top:10px" data-useid="repair">Use Repair Kit ('+rep+')</button>':'<p style="color:var(--mute);font-size:13px;margin:10px 0 0">Armor wears down when you are hit. Repair Kits restore it.</p>')+'</div>'+
  '<div class="card"><h3>Armor in your bag</h3>'+(bag.length?bag.map(([sl,i])=>{const it=ITEMS[sl.id];return '<button class="eqr" data-eqi="'+i+'"><img src="'+iconURL(sl.id)+'" alt=""><span style="flex:1"><b>'+esc(it.n)+'</b><small>'+ASLN[it.slot]+' · Def '+(it.def||0)+(it.warm?' · Warm '+it.warm:'')+' · '+(sl.d??it.dur)+'/'+it.dur+' · tap to equip</small></span></button>'}).join(''):'<p style="color:var(--mute);margin:0">No spare armor. Craft some below or buy it from Brann the Blacksmith.</p>')+'</div></div>'+
  '<div class="card" style="margin-top:14px"><h3>Armor crafting</h3><div class="rgrid">'+RECIPES.filter(r=>r.cat==='Armor').sort((a,b)=>a.lvl-b.lvl).map(recipeCard).join('')+'</div></div>'}
function drawArmPrev(){const c=$('armPrev');if(!c)return;const x=c.getContext('2d');x.clearRect(0,0,16,20);x.drawImage(charSprite(s.app,0,0,armorObj()),0,0)}
function renderShop(){const S=SHOPS[shopId];if(!S)return '';const st=shopState(shopId);const left=24-Math.floor(hour());
 let h='<div class="shophead"><div><h3 style="font-size:21px;color:var(--sand)">'+esc(S.n)+'</h3><p style="margin:2px 0 0;color:var(--mute);font-size:14px">'+esc(S.d)+' Stock refreshes at midnight (in '+left+'h).</p></div><div class="goldbig">'+coinHTML(coinShow())+'</div></div><div class="chips"><button class="chip'+(shopMode==='buy'?' on':'')+'" data-smode="buy">Buy</button><button class="chip'+(shopMode==='sell'?' on':'')+'" data-smode="sell">Sell</button></div>';
 if(shopMode==='buy')h+='<div class="rgrid">'+st.items.map(([id,pr,stk],i)=>{const it=ITEMS[id],can=stk>0&&canPay(pr);return '<div class="rc"><img src="'+iconURL(id)+'" alt=""><div><h4>'+esc(it.n)+'</h4><p>'+esc(it.d||'')+'</p><p>'+coinHTML(pr)+' <span class="stock">· '+(stk>0?stk+' in stock':'Sold out')+(invCount(id)?' · you have '+invCount(id):'')+'</span></p><button class="btn sm" data-buy="'+i+'"'+(can?'':' disabled')+'>'+(stk<=0?'Sold out':!canPay(pr)?'Need '+(pr-s.coins)+' more gold':'Buy')+'</button></div></div>'}).join('')+'</div>';
 else{const ids=[...new Set(s.inv.filter(Boolean).map(sl=>sl.id))].filter(id=>S.buys.includes(id));
  h+=ids.length?'<div class="rgrid">'+ids.map(id=>'<div class="rc"><img src="'+iconURL(id)+'" alt=""><div><h4>'+esc(ITEMS[id].n)+'</h4><p>You have '+invCount(id)+' · '+coinHTML(sellPrice(id))+' each</p><button class="btn sm" data-sell="'+id+'">Sell</button></div></div>').join('')+'</div>':'<p style="color:var(--mute)">'+esc(S.n.split(/[ ,]/)[0])+' buys: '+S.buys.map(id=>ITEMS[id].n).join(', ')+'. You have none of these right now.</p>'}
 return h}
function confirmBuy(i){const st=shopState(shopId),[id,pr,stk]=st.items[i],it=ITEMS[id];const bulk=maxStack(id)>1&&stk>=5&&canPay(pr*5);
 dlg({title:'Buy '+it.n+'?',body:'<div class="det"><img src="'+iconURL(id)+'" alt=""><div><p>'+esc(it.d||'')+'</p><p>Price '+coinHTML(pr)+' · You have '+coinHTML(royalCoins()?'∞ (unlimited)':s.coins)+'</p></div></div>',buttons:[{label:'Buy for '+pr+' gold',primary:1,fn:()=>{buyItem(shopId,i,1);renderPanel()}}].concat(bulk?[{label:'Buy 5 for '+pr*5,fn:()=>{buyItem(shopId,i,5);renderPanel()}}]:[]).concat([{label:'Cancel'}])})}
function confirmSell(id){const n=invCount(id),pr=sellPrice(id);dlg({title:'Sell '+ITEMS[id].n+'?',body:'<div class="det"><img src="'+iconURL(id)+'" alt=""><div><p>You have '+n+'. Each sells for '+coinHTML(pr)+'.</p></div></div>',buttons:[{label:'Sell 1 for '+pr,primary:1,fn:()=>{sellItem(id,1);renderPanel()}}].concat(n>1?[{label:'Sell all '+n+' for '+pr*n,fn:()=>{sellItem(id,n);renderPanel()}}]:[]).concat([{label:'Cancel'}])})}
const WORLD_ORDER=['island','ice','ember','wilds','sky','magic'];
const WLOCK={island:'',ice:'Complete the Verdara story to awaken the portal.',ember:'Complete the Verdara story to awaken the portal.',wilds:'Complete the Cryolune or Ignivar story.',sky:'Complete the Faevelia story.',magic:'Reach Level 100 personally to unlock this mysterious world.'};
function storyProg(id){return id==='island'?[Math.min(s.q,QUESTS.length),QUESTS.length]:id==='ice'?[s.iq,QUESTS_ICE.length]:QUESTS_W[id]?[s.wq[id]||0,QUESTS_W[id].length]:null}
function renderWorlds(){const at=atPortal()||mp.active;
 const card=id=>{const Wd=WORLDS[id],cur=world.id===id,un=Wd.unlocked(),regs=regListW(id),sp=storyProg(id),nb=Wd.regn.length-1;
  if(id==='magic')return '<div class="wcard magic'+(un?' open':' locked')+(cur?' cur':'')+'" style="--wc:'+Wd.col+'"><canvas class="wthumb" data-thumb="'+id+'" width="96" height="64"></canvas><div><h3 class="mtitle">'+(un?'MAGIC ISLAND — UNLOCKED':'Magic Island — LOCKED')+(cur?' <small>You are here</small>':'')+'</h3><p>'+esc(Wd.d)+'</p>'+(un?'<div class="wbar"><span style="width:'+Math.round(regs.length/nb*100)+'%"></span></div><p class="stock">Biomes '+regs.length+'/'+nb+(sp?' · Story '+sp[0]+'/'+sp[1]:'')+'</p>':(mp.active&&magicEligible()?'':'<p class="stock mlock">Reach Level 100 personally to unlock this mysterious world.</p><p class="stock">You are Level '+s.lvl+'. '+(mp.active?'Only your own character counts: another player\'s level or the server story never opens it for you.':'The shared Verdara story does not open it.')+'</p>'))+(mp.active&&typeof magicStatusHTML==='function'?magicStatusHTML():'')+(mp.active?'<p class="stock">Players here now: '+mpOnlineList().filter(u=>u.w===id).length+'</p>':'')+(cur?'':'<button class="btn sm" data-travel="'+id+'"'+(un&&at?'':' disabled')+'>'+(!un?'Locked':at?'Travel':'Stand at a portal')+'</button>')+'</div></div>';
  return '<div class="wcard'+(un?'':' locked')+(cur?' cur':'')+'" style="--wc:'+Wd.col+'"><canvas class="wthumb" data-thumb="'+id+'" width="96" height="64"></canvas><div><h3>'+esc(Wd.n)+(cur?' <small>You are here</small>':'')+'</h3><p>'+esc(Wd.d)+'</p>'+(un?'<div class="wbar"><span style="width:'+Math.round(regs.length/nb*100)+'%"></span></div><p class="stock">Biomes '+regs.length+'/'+nb+(sp?' · Story '+sp[0]+'/'+sp[1]:'')+'</p>':'<p class="stock">Locked: '+(mp.active?'any player on this server must finish the Verdara story.':WLOCK[id])+'</p>')+(mp.active?'<p class="stock">Players here now: '+mpOnlineList().filter(u=>u.w===id).length+'</p>':'')+(cur?'':'<button class="btn sm" data-travel="'+id+'"'+(un&&at?'':' disabled')+'>'+(!un?'Locked':at?'Travel':'Stand at a portal')+'</button>')+'</div></div>'};
 return (mp.active?mpStoryHTML():'')+'<canvas id="wmap" width="760" height="280"></canvas><div class="wgrid">'+WORLD_ORDER.map(card).join('')+'</div><p style="color:var(--mute);font-size:13px">'+(mp.active?(mpStoryDone()?'On this server every world is open and you can travel from anywhere. ':'Open worlds can be reached from anywhere. ')+'Everyone who travels to the same world meets in the same shared world. ':'')+'Your bag, equipment and gold travel with you. Buildings and discoveries stay in each world.</p>'}
const WPOS={island:[130,160,92,62,['#f2d98b','#5cbf4a','#2f8a3e']],ice:[300,92,78,52,['#a9dcef','#eef4fa','#c9d2dc']],ember:[470,175,82,56,['#f2d98b','#8fbf4a','#5a5250']],wilds:[640,96,80,52,['#7fd07a','#3fae8f','#7a5aa0']],sky:[520,44,56,22,['#ffffff','#dff2ff','#a8d8f0']],magic:[690,226,52,30,['#c890ff','#5fe0d0','#3a2a78']]};
function worldBlob(x,cx,cy,rx,ry,cols,seed,step){step=step||4;for(let y=-ry;y<=ry;y+=step)for(let xx=-rx;xx<=rx;xx+=step){const d=(xx/rx)**2+(y/ry)**2+(hash(xx,y,seed)-.5)*.25;if(d<1){x.fillStyle=d>.8?cols[0]:d>.5?cols[1]:cols[2];x.fillRect(cx+xx,cy+y,step,step)}}}
function drawWorldMap(){const c=$('wmap');if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const gr=x.createLinearGradient(0,0,0,280);gr.addColorStop(0,'#0b3f5c');gr.addColorStop(1,'#0e5d74');x.fillStyle=gr;x.fillRect(0,0,760,280);for(let k2=0;k2<80;k2++){x.fillStyle='rgba(255,255,255,'+(.08+hash(k2,3,9)*.1).toFixed(2)+')';x.fillRect(hash(k2,1,9)*760|0,hash(k2,2,9)*280|0,4+(k2%3)*2,1)}
 for(const id of ['ice','ember','wilds','sky','magic']){const [ax,ay]=WPOS.island,[bx,by]=WPOS[id],un=WORLDS[id].unlocked();x.strokeStyle=un?'rgba(191,244,255,.9)':'rgba(255,255,255,.25)';x.setLineDash([8,8]);x.lineWidth=3;x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo((ax+bx)/2,Math.min(ay,by)-60,bx,by);x.stroke()}x.setLineDash([]);
 WORLD_ORDER.forEach((id,n)=>{const [cx,cy,rx,ry,cols]=WPOS[id],un=WORLDS[id].unlocked();if(id==='wilds'){x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(cx,cy+ry+18,rx*.8,8,0,0,6.3);x.fill();x.fillStyle='#6b5a4a';for(let k2=-rx+10;k2<rx-10;k2+=6)x.fillRect(cx+k2,cy+ry-6,6,10+(hash(k2,4,4)*14|0))}
  worldBlob(x,cx,cy,rx,ry,cols,n*7+3);if(id==='ember'){x.fillStyle='#3a3030';x.beginPath();x.moveTo(cx+20,cy-4);x.lineTo(cx+44,cy-40);x.lineTo(cx+68,cy-4);x.fill();x.fillStyle='#ff6a1f';x.fillRect(cx+40,cy-42,8,5)}
  if(!un){x.fillStyle='rgba(4,20,30,.7)';x.beginPath();x.ellipse(cx,cy,rx+6,ry+6,0,0,6.3);x.fill();x.fillStyle='#c9a55a';x.fillRect(cx-8,cy-2,16,12);x.strokeStyle='#c9a55a';x.lineWidth=3;x.beginPath();x.arc(cx,cy-2,6,Math.PI,0);x.stroke()}
  x.font='600 17px "Pixelify Sans",sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.65)';const t=un?WORLDS[id].n:id==='magic'?'Level 100':'Locked';x.strokeText(t,cx,cy-ry-10);x.fillStyle='#fff6d8';x.fillText(t,cx,cy-ry-10)});
 const [mx,my]=WPOS[world.id];x.fillStyle=Math.floor(performance.now()/300)%2?'#ff5d5d':'#ffffff';x.fillRect(mx-6,my-6,12,12);x.textAlign='left';
 document.querySelectorAll('canvas[data-thumb]').forEach(cv2=>{const id=cv2.dataset.thumb,c2=cv2.getContext('2d'),[,,rx,ry,cols]=WPOS[id];c2.fillStyle=id==='wilds'?'#9fd8ff':id==='magic'?'#130e2c':'#0e5d74';c2.fillRect(0,0,96,64);worldBlob(c2,48,32,rx*.5,ry*.5,cols,9,3);if(!WORLDS[id].unlocked()){c2.fillStyle='rgba(4,20,30,.6)';c2.fillRect(0,0,96,64)}})}
function progTxt(o){const r=o[1](),d=Array.isArray(r)?r[0]>=r[1]:!!r;return '<div class="ob'+(d?' d':'')+'"><i></i>'+esc(o[0])+(Array.isArray(r)?' ('+Math.min(r[0],r[1])+'/'+r[1]+')':'')+'</div>'}
const rwTxt=(q)=>'<div class="rw">Reward: '+q.xp+' XP'+(q.rw?Object.entries(q.rw).map(([id,n])=>' · '+n+' '+(id==='coins'?'gold':esc(ITEMS[id].n))).join(''):'')+'</div>';
function renderQuests(){let h='<div class="two"><div>';
 const story=(id,label)=>{const Q=id==='island'?QUESTS:id==='ice'?QUESTS_ICE:QUESTS_W[id],qi=storyProg(id)[0];return qi<Q.length?'<div class="qc main"><small>'+label+' · MISSION '+(qi+1)+' OF '+Q.length+'</small><h3>'+esc(Q[qi].t)+'</h3><p>'+esc(Q[qi].d)+'</p>'+Q[qi].o.map(progTxt).join('')+rwTxt(Q[qi])+'</div>':'<div class="qc main"><small>'+label+' · STORY COMPLETE</small><h3>'+esc(WORLDS[id].n)+' is yours</h3><p>Keep exploring, attuning waystones, digging up treasure and upgrading your gear.'+(id==='island'?' The Ancient Portal near the shipwreck leads to other worlds.':'')+'</p></div>'};
 const ids=WORLD_ORDER.filter(id=>WORLDS[id].unlocked()&&(id==='island'||regListW(id).length>0||id===world.id));ids.sort((a,b)=>(b===world.id)-(a===world.id));
 for(const w2 of ids){h+=story(w2,WORLDS[w2].n.toUpperCase());for(const sq of activeSides(w2))h+='<div class="qc"><small>SIDE QUEST · '+WORLDS[w2].n.toUpperCase()+'</small><h3>'+esc(sq.t)+'</h3><p>'+esc(sq.d)+'</p>'+sq.o.map(progTxt).join('')+rwTxt(sq)+'</div>'}
 const done=QUESTS.slice(0,s.q).map(q=>q.t).concat(QUESTS_ICE.slice(0,s.iq).map(q=>q.t),QUESTS_W.ember.slice(0,s.wq.ember||0).map(q=>q.t),QUESTS_W.wilds.slice(0,s.wq.wilds||0).map(q=>q.t),QUESTS_W.magic.slice(0,s.wq.magic||0).map(q=>q.t),SIDES.filter(q=>s.side[q.id]).map(q=>q.t));
 h+='<div class="card"><h3>Completed · '+done.length+'</h3>'+(done.length?done.map(t=>'<div class="ob d"><i></i>'+esc(t)+'</div>').join(''):'<p style="color:var(--mute);margin:0">Nothing yet.</p>')+'</div></div><div><div class="card"><h3>Journal · '+s.notes.length+'/'+Object.keys(NOTES).length+' notes</h3><div class="nl">'+(s.notes.length?s.notes.slice().sort((a,b)=>a-b).map(n=>'<button data-note="'+n+'">'+esc(NOTES[n].t)+'</button>').join(''):'<p style="color:var(--mute);margin:0">Notes you find will be kept here.</p>')+'</div></div>'+(s.tmaps.length?'<div class="card" style="margin-top:12px"><h3>Treasure maps</h3>'+s.tmaps.map(m=>'<div class="ob'+(m.dug?' d':'')+'"><i></i>Buried treasure · '+esc(WORLDS[m.w].n)+(m.dug?' (dug up)':'')+'</div>').join('')+'</div>':'')+'</div></div>';return h}
function regColor(r){const c=world._rc||(world._rc={});if(c[r])return c[r];const cnt={};for(let i=0;i<W*H;i++)if(world.reg[i]===r&&!WALLG[world.g[i]])cnt[world.g[i]]=(cnt[world.g[i]]||0)+1;let best=3,bn=-1;for(const g2 in cnt)if(cnt[g2]>bn){bn=cnt[g2];best=+g2}return c[r]=MAPC[best]}
function renderMap(){const id=world.id,L=regList(),N=WD().regn,n=N.length-1,ex=id==='island'?s.expl:id==='ice'?s.iexpl:(s.wexpl[id]||0),here=atWaystone(),ways=waysOf(id);
 const rows=[];for(let r=1;r<=n;r++){const d=L.includes(r),hasW=(world.poi.ways||{})[r]!==undefined,att=ways.includes(r);rows.push('<div class="brow'+(d?'':' no')+'"><i style="background:'+(d?regColor(r):'#24414a')+'"></i><span>'+(d?esc(N[r]):'Undiscovered biome')+'</span>'+(att?'<button class="btn sm" data-way="'+r+'"'+(here&&here!==r?'':' disabled')+'>'+(here===r?'Here':'Travel')+'</button>':hasW&&d?'<small>not attuned</small>':'')+'</div>')}
 return '<div class="mapw"><div><div id="mapScroll" style="overflow:auto;max-height:72vh;border-radius:10px"><canvas id="mapCv" width="'+(W*4)+'" height="'+(H*4)+'" style="width:'+(MAPZ?'300%':'100%')+'"></canvas></div><div style="margin:6px 0"><button class="btn sm alt" data-mapz="1">'+(MAPZ?'Show the whole world':'Zoom in around me')+'</button></div><div class="maplegend"><span><b style="background:#7fd0ff"></b>Portal</span><span><b style="background:#5fd0ff;transform:rotate(45deg)"></b>Waystone</span><span><b style="background:#e2304e"></b>Treasure</span><span><b style="background:#ff7a59"></b>Home</span><span><b style="background:#ffcf4a"></b>Landmark</span><span><b style="background:#fff"></b>You</span></div></div><div class="card areas"><h3>'+esc(WD().n)+'</h3><p class="stock">'+L.length+'/'+n+' biomes · original lands explored '+(ex||0)+'% · whole world '+((s.wxall||{})[id]||0)+'%</p>'+rows.join('')+''+extraWaysHTML(here)+'<p class="stock" style="margin-top:8px">'+(here?'You are at a waystone. Pick a destination.':'Use waystones to attune them. Then travel between them from any waystone.')+'</p></div></div>'}
const MAPC=['#0f5f8a','#2aa9c4','#ecd28a','#5cb84a','#2f8a3e','#9a8f80','#6b5f52','#3b3340','#241e29','#b9ae8c','#8a7e5c','#43d0c6','#eef4fa','#a9dcef','#9fb3c8','#4a5a78','#2a3550','#c8dceb','#8fb2cf','#9fe2f0','#2d6f9a','#cdb79a','#c9d2dc','#8fbf4a','#6b5a3a','#3f6a4a','#5a5250','#ff6a1f','#241c2a','#4a2a26','#2e2422','#3fae8f','#7a5aa0','#ffb0d8','#2a2438','#3a3e6a','#3a3e78','#a8a88c','#7a7a60','#bfe6ff','#f4f8ff','#6fd88a','#c0cce0','#c9cfb0','#7fd0f0','#2c8a8a','#130e2c','#4a3a7a','#4d4ccc','#7a5a9a'];
function drawMap(){const c=$('mapCv');if(!c)return;const x=c.getContext('2d');x.fillStyle=world.id==='ice'?'#1d4a66':world.id==='wilds'?'#7cc4f0':world.id==='magic'?'#130e2c':'#08394a';x.fillRect(0,0,c.width,c.height);
 {const ic=mk(W*2,H*2),ix=ic.getContext('2d'),im=ix.createImageData(W*2,H*2),D=im.data,hex={};const rgb=h=>hex[h]||(hex[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
  const TREE=new Set(['tree','jtree','palm','cpalm','spine','bamboo','mangrove','moonwoodt','gshroom','shadetree','ewoodt']);
  for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const i=ty*W+tx;let c=null,a2=255;if(world.explored[i]){c=rgb(MAPC[world.g[i]]||'#888888')}else{let edge=false;for(const [a3,b3] of DIRS){const nx=tx+a3,ny=ty+b3;if(nx>=0&&ny>=0&&nx<W&&ny<H&&world.explored[ny*W+nx]){edge=true;break}}if(!edge)continue;c=[255,255,255];a2=20}
   const o=world.objs[i],tr=a2===255&&o&&TREE.has(o.t);for(let k=0;k<4;k++){const px=tx*2+(k&1),py=ty*2+(k>>1),q=(py*W*2+px)*4;const dk=tr&&k===0;D[q]=dk?c[0]*.55:c[0];D[q+1]=dk?c[1]*.55+18:c[1];D[q+2]=dk?c[2]*.55+9:c[2];D[q+3]=a2}}
  ix.putImageData(im,0,0);x.imageSmoothingEnabled=false;x.drawImage(ic,0,0,W*4,H*4)}
 const mark=(pt,col,label,force)=>{if(!pt)return;const [tx,ty]=pt;if(!force&&!world.explored[I(tx,ty)])return;x.fillStyle='#000';x.fillRect(tx*4-4,ty*4-4,12,12);x.fillStyle=col;x.fillRect(tx*4-3,ty*4-3,10,10);if(label){x.font='600 13px "Pixelify Sans",sans-serif';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.strokeText(label,tx*4+10,ty*4+6);x.fillText(label,tx*4+10,ty*4+6)}};
 const P=world.poi;mark(P.portal,'#7fd0ff','Portal');if(world.id==='island')mark(P.mportal,'#c58cff','Magic Portal');
 if(world.id==='island'){mark(P.wreck,'#c9a070','Wreck');mark(P.trade,'#ffcf4a','Trading Post');mark(P.cave,'#b98cff','Cave');mark(P.temple,'#ffd24a','Temple');mark(P.ruins,'#9c9378','Ruins');mark(P.gate,'#7fd0ff','Gate');mark(P.pass,'#d07a40','Pass');if(s.notes.includes(1))mark(P.xmark,'#e2304e','X',1)}
 else if(world.id==='ice'){mark(P.village,'#ffcf4a','Village');mark(P.cave,'#b98cff','Ice Caves');mark(P.temple,'#bfe8ff','Ice Temple');mark(P.glacier,'#9a8aff','');mark(P.lake,'#a9dcef','')}
 else if(world.id==='ember'){mark(P.village,'#ffcf4a','Bamboo Village');mark(P.falls,'#7fd0f0','Falls');mark(P.cave,'#ff6a2a','Lava Caves')}
 else if(world.id==='magic'){mark(P.lumen,'#ffd24a','Archmage');mark(P.caverns,'#ff9cf0','');mark(P.ruins,'#9ff0ff','Star Seal');mark(P.falls,'#7fd0f0','Falls');mark(P.nest,'#c58cff','Dragon Nest');mark(P.mportal,'#c58cff','');for(const r of P.rings||[])mark(r,'#ffb0f0','')}
 else{mark(P.ruins,'#c0c0a4','Ruins');mark(P.caverns,'#b98cff','Caverns');mark(P.lair,'#6a4aa0','Shadow Lair');mark(P.cloud,'#ffcf4a','Sky Citadel');for(const r of P.rings||[])mark(r,'#ffb0f0','')}
 for(const r in P.ways||{}){const i=P.ways[r];if(!world.explored[i])continue;const tx=i%W,ty=(i/W)|0,on=waysOf(world.id).includes(+r);x.save();x.translate(tx*4+2,ty*4+2);x.rotate(Math.PI/4);x.fillStyle='#000';x.fillRect(-6,-6,12,12);x.fillStyle=on?'#5fd0ff':'#3a5a6a';x.fillRect(-4,-4,8,8);x.restore()}
 for(const m of s.tmaps||[])if(m.w===world.id&&!m.dug&&P.digs&&P.digs[m.k]){const [tx,ty]=P.digs[m.k];x.strokeStyle='#000';x.lineWidth=5;x.beginPath();x.moveTo(tx*4-6,ty*4-6);x.lineTo(tx*4+8,ty*4+8);x.moveTo(tx*4+8,ty*4-6);x.lineTo(tx*4-6,ty*4+8);x.stroke();x.strokeStyle='#e2304e';x.lineWidth=3;x.stroke()}
 for(let i=0;i<W*H;i++){const o=world.objs[i];if(o&&(o.t==='shelter'||o.t==='campfire'||o.t==='smelter')&&world.explored[i])mark([i%W,(i/W)|0],o.t==='shelter'?'#ff7a59':'#ff9a2a',o.t==='shelter'?'Home':'')}
 const N=WD().regn;x.font='700 15px "Pixelify Sans",sans-serif';x.textAlign='center';for(const r of regList()){const cpt=world.cen[r];if(!cpt)continue;x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.65)';x.strokeText(N[r],cpt[0]*4,cpt[1]*4);x.fillStyle='#fff6d8';x.fillText(N[r],cpt[0]*4,cpt[1]*4)}x.textAlign='left';
 const blink=Math.floor(performance.now()/300)%2;x.fillStyle='#000';x.fillRect(p.x*4-6,p.y*4-6,12,12);x.fillStyle=blink?'#ffffff':'#ff5d5d';x.fillRect(p.x*4-4,p.y*4-4,8,8)}
function renderChar(){const pt=Math.floor(s.play/60);const st=[['Health',Math.ceil(p.hp)+'/'+maxHp()],['Hunger',Math.ceil(p.hunger)+'/100'],['Energy',Math.ceil(p.energy)+'/'+maxEn()],['Attack',attackP()],['Defense',defense()],['Warmth',warmth()],['Gold',coinShow()],['Days survived',dayNum()],['Play time',Math.floor(pt/60)+'h '+(pt%60)+'m'],['Island explored',s.expl+'%'],['Biomes found',s.regs.length+s.iregs.length+(s.wregs.ember||[]).length+(s.wregs.wilds||[]).length+(s.wregs.sky||[]).length+'/'+WORLD_ORDER.reduce((a,id)=>a+WORLDS[id].regn.length-1,0)],['Waystones',Object.values(s.ways||{}).reduce((a,b)=>a+b.length,0)],['Fish caught',s.stats.fish],['Enemies defeated',(s.stats.boar||0)+(s.stats.wolf||0)+(s.stats.yeti||0)],['Meals cooked',s.stats.cook],['Chests opened',s.stats.chest],['Items bought',s.stats.bought||0],['Items sold',s.stats.sold||0]];
 const allA=ARTS.concat('fheart');
 return '<div class="two"><div><div class="card" style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><div class="prev" style="min-height:0;width:96px;height:110px;flex:none"><canvas id="chPrev" width="16" height="20" style="width:64px;height:80px;image-rendering:pixelated"></canvas></div><div><h3 style="font-size:22px">'+esc(s.name)+'</h3><p style="margin:2px 0 8px">Level '+s.lvl+' · '+s.xp+'/'+xpNeed(s.lvl)+' XP</p><button class="btn sm alt" id="chLook">Change appearance</button></div></div>'+
  '<div class="stt">'+st.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')+'</div><div class="card" style="margin-top:12px"><h3>Artifacts · '+allA.filter(a=>s.arts.includes(a)).length+'/'+allA.length+'</h3><div class="arts">'+allA.map(a=>'<div class="'+(s.arts.includes(a)?'':'miss')+'" title="'+(s.arts.includes(a)?esc(ITEMS[a].n):'Undiscovered')+'"><img src="'+iconURL(a)+'" alt="'+(s.arts.includes(a)?esc(ITEMS[a].n):'Undiscovered artifact')+'"></div>').join('')+'</div>'+(iceUnlocked()?'<h3 style="margin-top:12px">Frozen Relics · '+s.relics.length+'/7</h3><div class="arts">'+[0,1,2,3,4,5,6].map(k2=>'<div class="'+(s.relics.includes(k2)?'':'miss')+'" title="'+IREGN[k2+1]+'"><img src="'+iconURL('relic')+'" alt="Relic of the '+IREGN[k2+1]+'"></div>').join('')+'</div>':'')+'</div></div>'+
  '<div class="card"><h3>Achievements · '+s.ach.length+'/'+ACH.length+'</h3><div class="achs">'+ACH.map(a=>'<div class="ach'+(s.ach.includes(a[0])?' on':'')+'"><h4>'+esc(a[1])+'</h4><p>'+esc(a[2])+'</p></div>').join('')+'</div></div></div>'}
function drawCharPrev(){const c=$('chPrev');if(!c)return;const x=c.getContext('2d');x.clearRect(0,0,16,20);x.drawImage(charSprite(s.app,0,0,armorObj()),0,0)}
function renderStorage(){const o=storageObj;if(!o)return '';return '<div class="two"><div class="card"><h3>'+esc(storageName)+'</h3><p style="color:var(--mute);font-size:13px;margin:0 0 8px">Tap a stack to move it into your bag.</p><div class="slotg">'+o.items.map((sl,i)=>slotHTML(sl,'data-st="'+i+'"')).join('')+'</div></div><div class="card"><h3>Your bag</h3><p style="color:var(--mute);font-size:13px;margin:0 0 8px">Tap a stack to store it.</p><div class="slotg">'+s.inv.map((sl,i)=>slotHTML(sl,'data-bs="'+i+'"')).join('')+'</div></div></div>'}
$('pBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!s)return;const d=b.dataset;
 if(d.slot!==undefined){invSel=+d.slot===invSel?null:+d.slot;SFX.click();renderPanel();return}
 if(d.uneq){unequip(d.uneq);renderPanel();return}
 if(d.eqi!==undefined){equip(+d.eqi);renderPanel();return}
 if(d.tab2){panelTab=d.tab2;SFX.click();renderPanel();return}
 if(d.useid){useItem(d.useid);renderPanel();return}
 if(d.ia){const sl=s.inv[invSel];if(!sl)return;if(d.ia==='eat')eat(sl.id);else if(d.ia==='use')useItem(sl.id);else if(d.ia==='equip')equip(invSel);else if(d.ia==='place'){startBuild(sl.id);return}else if(d.ia==='drop'){invRemove(sl.id,1);SFX.click()}if(!s.inv[invSel])invSel=null;renderPanel();return}
 if(d.cat){craftCat=d.cat;SFX.click();renderPanel();return}
 if(d.craft){craft(d.craft);renderPanel();return}
 if(d.note){readNote(+d.note);return}
 if(d.smode){shopMode=d.smode;SFX.click();renderPanel();return}
 if(d.buy!==undefined){confirmBuy(+d.buy);return}
 if(d.sell){confirmSell(d.sell);return}
 if(d.travel){travel(d.travel);return}
 if(d.way){travelWay(+d.way);return}
 if(d.st!==undefined){const sl=storageObj.items[+d.st];if(sl){const a=invAdd(sl.id,sl.n,sl.d,sl.e);sl.n-=a;if(!sl.n)storageObj.items[+d.st]=null;SFX.click()}renderPanel();return}
 if(d.bs!==undefined){const sl=s.inv[+d.bs];if(sl){const it=storageObj.items;const mx=maxStack(sl.id);for(const q of it)if(q&&q.id===sl.id&&q.n<mx&&sl.n){const a=Math.min(mx-q.n,sl.n);q.n+=a;sl.n-=a}if(sl.n){const j=it.findIndex(q=>!q);if(j>=0){it[j]=Object.assign({},sl);sl.n=0}else toast('Storage is full.','bad')}if(!sl.n)s.inv[+d.bs]=null;SFX.click()}renderPanel();return}
 if(b.id==='chLook'){closePanel();openCreate(true)}});
document.querySelectorAll('#tabs .tab').forEach(t=>t.onclick=()=>{storageObj=null;shopId=null;panelTab=t.dataset.tab;SFX.click();renderPanel()});
$('pClose').onclick=closePanel;
$('panel').addEventListener('click',e=>{if(e.target.id==='panel')closePanel()});

/* ===== dialogs, menus ===== */
let dlgNoEsc=false;
function dlg({title,body,buttons,noEsc}){$('dTitle').textContent=title;$('dBody').innerHTML=body;const b=$('dBtns');b.innerHTML='';dlgNoEsc=!!noEsc;
 (buttons||[{label:'OK',primary:1}]).forEach(bt=>{const e=document.createElement('button');e.className='btn'+(bt.primary?'':bt.danger?' coral':' alt');e.textContent=bt.label;e.disabled=!!bt.disabled;e.onclick=()=>{SFX.click();closeDlg();if(bt.fn)bt.fn()};b.appendChild(e)});
 $('dialog').hidden=false;actHeld=false;setTimeout(()=>{const f=b.querySelector('button:not(:disabled)');if(f)f.focus()},40)}
function closeDlg(){$('dialog').hidden=true}
const HELP='<div class="keys"><kbd>WASD / Arrows</kbd><span>Move · hold <b>Shift</b> to run</span><kbd>E / Space / Click</kbd><span>Interact, gather, attack, fish (hold to repeat)</span><kbd>I</kbd><span>Inventory · <b>G</b> Armor · <b>C</b> Crafting · <b>J</b> Quests · <b>M</b> Map · <b>O</b> Worlds · <b>K</b> Character</span><kbd>F</kbd><span>Eat your best food</span><kbd>X / R</kbd><span>Pick up or rotate a building you built</span><kbd>Esc</kbd><span>Pause, close menus, cancel building</span><kbd>Touch</kbd><span>Drag the left side to move. Act, Run, Eat, Take and Turn buttons appear on the right.</span></div><p style="margin-top:14px">Watch your <b>health</b>, <b>hunger</b> and <b>energy</b>. Cook raw food at a campfire. Rest by a fire or sleep in a shelter to recover. Boars get bolder at night, and rain drains energy unless you are near shelter. Follow the mission tracker to uncover the island\'s secret. Trade at the Trading Post near the wreck, smelt gold ore into coins at a Smelter, and forge armour. Finishing the island story awakens a portal to the Cryolune, where you must also keep your body temperature up.</p>';
function showHelp(){dlg({title:'How to play',body:HELP})}
function openCreate(edit){mode==='play'||($('menu').hidden=true);$('create').hidden=false;$('create').dataset.edit=edit?'1':'';$('crTitle').textContent=edit?'Change appearance':'Create your castaway';$('crGo').textContent=edit?'Save look':'Wash ashore';$('crName').value=edit?s.name:'';crApp=edit?Object.assign({},s.app):crApp;buildSwatches()}
let crApp={skin:1,hair:0,style:0,shirt:0,pants:0};
function buildSwatches(){const O={skin:SKIN,hair:HAIR,shirt:SHIRT,pants:PANTS,style:STYLES};document.querySelectorAll('#create .sw').forEach(box=>{const k2=box.dataset.k;box.innerHTML=O[k2].map((v,i)=>k2==='style'?'<button class="tx'+(crApp[k2]===i?' on':'')+'" data-i="'+i+'">'+v+'</button>':'<button class="'+(crApp[k2]===i?'on':'')+'" data-i="'+i+'" style="background:'+v+'" aria-label="Option '+(i+1)+'"></button>').join('');box.onclick=e=>{const b=e.target.closest('button');if(!b)return;crApp[k2]=+b.dataset.i;SFX.click();buildSwatches()}})}
function drawPreview(){const c=$('crCv'),x=c.getContext('2d');const dir=[0,2,3,1][Math.floor(T/1.6)%4];x.clearRect(0,0,16,20);x.drawImage(charSprite(crApp,dir,Math.floor(T*6)%4),0,0)}
$('crGo').onclick=()=>{auInit();const name=($('crName').value.trim()||'Castaway').slice(0,16);$('create').hidden=true;if($('create').dataset.edit){s.app=Object.assign({},crApp);s.name=name;saveGame();openPanel('char')}else startNew(name,Object.assign({},crApp))};
$('crBack').onclick=()=>{$('create').hidden=true;if($('create').dataset.edit)openPanel('char');else $('menu').hidden=false};
function refreshMenu(){const sv=readSave();{const un={island:1,ice:sv&&sv.q>=7,ember:sv&&sv.q>=7,wilds:sv&&(sv.iq>=6||(sv.wq&&sv.wq.ember>=5)),sky:sv&&sv.wq&&sv.wq.wilds>=QUESTS_W.wilds.length,magic:sv&&((sv.flags&&sv.flags.magic)||sv.lvl>=100)};$('mWorlds').innerHTML=['island','ice','ember','wilds','sky','magic'].map(id=>'<span class="wchip'+(un[id]?'':' lock')+'"><i style="background:'+WORLDS[id].col+'"></i>'+(un[id]?esc(WORLDS[id].n):'Locked world')+'</span>').join('')}$('mContinue').disabled=!sv;$('mMeta').textContent=sv?(sv.name+' · Day '+(Math.floor(sv.time/1440)+1)+' · Level '+sv.lvl+(sv.wid==='ice'?' · Cryolune':'')):'No saved island yet'}
function showHud(on){$('hud').hidden=!on;$('touch').hidden=!(on&&isTouch());document.body.classList.toggle('mobile',isTouch())}
// compact numbers so very high levels still fit the HUD (25000001090 -> 25.0B)
function bigNum(n){if(n<100000)return String(n);const u=[[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];for(const [v,k] of u)if(n>=v)return (n/v).toFixed(n/v<100?1:0)+k;return String(n)}
function beginPlay(){mode='play';ents=[];proj.length=0;parts=[];floats=[];populate(true);scanEnv();reveal();cam.x=p.x*16;cam.y=p.y*16;cam.x=-9999;$('menu').hidden=true;showHud(true);trackSig='';uiDirty();hud()}
function startNew(name,app){if(!world||world.used||world.id!=='island'){world=gen(Math.floor(Math.random()*1e9));buildGround(world)}if(!world.base)setBase(world);world.used=1;wcache={island:world};ensureWorld(world);world.explored=new Uint8Array(W*H);s=freshState(world,name,app);p=s.p;beginPlay();saveGame();
 later(()=>dlg({title:'Washed ashore',body:'<div class="paper"><p>The storm is gone, and so is your ship. Warm sand, a broken hull, and an island that should not exist.\n\nFind something to eat, search the wreck, and make yourself a home before night falls. Strangely, a few traders have set up stalls nearby.</p></div><p style="margin-top:12px;font-size:14px">'+(isTouch()?'Drag on the left side of the screen to move. Tap Act to interact.':'Move with WASD, interact with E or a click. Press J to see your missions.')+'</p>',buttons:[{label:"Let's survive",primary:1}]}),.6)}
function continueGame(){const sv=readSave();if(!sv)return;showLoading('Loading your adventure',25);setTimeout(()=>continueGame2(sv),60)}
function continueGame2(sv){try{loadFrom(sv);world.used=1;beginPlay();hideLoading();toast('Welcome back, '+s.name+'.','good');if(!s.flags.expNotice){s.flags.expNotice=1;later(()=>dlg({title:'New on the island',body:'<p>A <b>Trading Post</b> has opened near the shipwreck: a blacksmith, a general store and a crystal merchant. Sell your spare resources for gold, smelt gold ore into coins and forge iron and crystal armour.</p>'+(iceUnlocked()?'<p>The <b>Ancient Portal</b> beside the wreck has awakened. It leads to a frozen world with a new story.</p>':'<p>Something ancient also stands near the wreck, waiting for the island story to end.</p>')+'<p>Your progress, inventory and buildings are all still here.</p>',buttons:[{label:'Keep playing',primary:1}]}),1.2)}}catch(e){console.error(e);hideLoading();dlg({title:'Save could not be loaded',body:'<p>This save looks damaged. You can start a new game instead.</p>'})}}
function toMenu(){saveGame();mode='menu';exitBuild();fishing=null;closePanel();$('pause').hidden=true;showHud(false);$('menu').hidden=false;refreshMenu()}
$('mContinue').onclick=()=>{auInit();continueGame()};
$('mNew').onclick=()=>{auInit();if(readSave())dlg({title:'Start a new island?',body:'<p>Your current saved island will be replaced when the new one saves.</p>',buttons:[{label:'Start new',danger:1,fn:()=>openCreate(false)},{label:'Cancel'}]});else openCreate(false)};
$('mSettings').onclick=()=>{auInit();openSettings()};$('mHelp').onclick=()=>{auInit();showHelp()};
$('tracker').onclick=()=>openPanel('quests');
$('bPause').onclick=()=>{$('pause').hidden=false};
document.querySelectorAll('.tb[data-open]').forEach(b=>b.onclick=()=>openPanel(b.dataset.open));
$('psResume').onclick=()=>$('pause').hidden=true;$('psSave').onclick=()=>{saveGame();toast('Game saved.','good');$('pause').hidden=true};
$('psSettings').onclick=()=>{$('pause').hidden=true;openSettings()};$('psHelp').onclick=()=>{$('pause').hidden=true;showHelp()};$('psMenu').onclick=toMenu;
function openSettings(){const map={sMaster:'master',sMusic:'music',sAmb:'amb',sSfx:'sfx'};for(const [id,k2] of Object.entries(map)){const el=$(id);el.value=Math.round(settings[k2]*100);$('v'+id.slice(1)).textContent=el.value;el.oninput=()=>{settings[k2]=el.value/100;$('v'+id.slice(1)).textContent=el.value;applyVol();saveSettings()}}
 const lab=()=>{$('sMute').textContent='Mute: '+(settings.mute?'on':'off');$('sParts').textContent='Particles: '+(settings.parts?'on':'low');$('sTouch').textContent='Touch controls: '+settings.touch};lab();
 $('sMute').onclick=()=>{settings.mute=!settings.mute;applyVol();saveSettings();lab()};$('sParts').onclick=()=>{settings.parts=!settings.parts;saveSettings();lab()};
 $('sTouch').onclick=()=>{settings.touch=settings.touch==='auto'?'on':settings.touch==='on'?'off':'auto';saveSettings();lab();if(mode==='play')showHud(true)};
 $('sReset').onclick=()=>{$('settings').hidden=true;dlg({title:'Reset game?',body:'<p>This deletes your saved island, inventory, buildings and progress. It cannot be undone.</p>',buttons:[{label:'Delete save',danger:1,fn:()=>{try{localStorage.removeItem(SAVE_KEY)}catch(e){}if(mode==='play'){mode='menu';showHud(false);$('menu').hidden=false;s=null;wcache={};world=gen(Math.floor(Math.random()*1e9));buildGround(world)}refreshMenu();toast('Save deleted.')}},{label:'Cancel'}]})};
 $('settings').hidden=false}
$('stClose').onclick=()=>$('settings').hidden=true;
$('bbRot').onclick=rotate;$('bbPlace').onclick=()=>{if(build)placeBuild()};$('bbCancel').onclick=exitBuild;

/* ===== input ===== */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;auInit();const c=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(c))e.preventDefault();
 if(!$('dialog').hidden){if(c==='Escape'&&!dlgNoEsc)closeDlg();return}
 if(!$('settings').hidden){if(c==='Escape')$('settings').hidden=true;return}
 if(!$('pause').hidden){if(c==='Escape')$('pause').hidden=true;return}
 if(mode!=='play')return;
 const tabKey={KeyI:'inv',KeyB:'inv',KeyG:'armor',KeyC:'craft',KeyJ:'quests',KeyQ:'quests',KeyM:'map',KeyO:'worlds',KeyK:'char',KeyP:'zoo'}[c];
 if(!$('panel').hidden){if(c==='Escape'||(tabKey&&tabKey===panelTab))closePanel();else if(tabKey){storageObj=null;panelTab=tabKey;renderPanel()}return}
 keys[c]=true;
 if(e.repeat)return;
 if(c==='KeyE'||c==='Space'||c==='Enter'){actHeld=true;doAction()}
 else if(tabKey)openPanel(tabKey);
 else if(c==='KeyR')rotate();else if(c==='KeyX')pickUp();else if(c==='KeyF')quickEat();
 else if(c==='Escape'){if(build)exitBuild();else if(fishing)fishing=null;else $('pause').hidden=false}});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE'||e.code==='Space'||e.code==='Enter')actHeld=false});
addEventListener('blur',()=>{keys={};actHeld=false;if(mode==='play')saveGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')saveGame()});
function screenToTile(cx,cy){const sx=cw/innerWidth;return {x:Math.floor((cx*sx/k+view.ox)/16),y:Math.floor((cy*sx/k+view.oy)/16),wx:(cx*sx/k+view.ox)/16,wy:(cy*sx/k+view.oy)/16}}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&mode==='play')hover=screenToTile(e.clientX,e.clientY)});
cv.addEventListener('pointerdown',e=>{auInit();if(mode!=='play'||isPaused()||dead||e.button!==0)return;const t=screenToTile(e.clientX,e.clientY);if(e.pointerType==='mouse')hover=t;
 if(build&&e.pointerType==='mouse'){placeBuild();return}
 const dx=t.wx-p.x,dy=t.wy-(p.y-.4);if(Math.hypot(dx,dy)<3.2)p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);target=computeTarget();doAction()});
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(build)exitBuild()});
{const z=$('joyz'),jb=$('joy'),kn=$('knob');let id=null,ox2=0,oy2=0;
 z.addEventListener('pointerdown',e=>{auInit();id=e.pointerId;z.setPointerCapture(id);const r=z.getBoundingClientRect();ox2=e.clientX;oy2=e.clientY;jb.style.left=(e.clientX-r.left)+'px';jb.style.top=(e.clientY-r.top)+'px';e.preventDefault()});
 z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox2,dy=e.clientY-oy2;const d=Math.hypot(dx,dy),m=50;if(d>m){dx=dx/d*m;dy=dy/d*m}kn.style.transform='translate('+dx+'px,'+dy+'px)';joy.x=Math.abs(dx)>8?dx/m:0;joy.y=Math.abs(dy)>8?dy/m:0});
 const end=e=>{if(e.pointerId!==id)return;id=null;joy.x=joy.y=0;kn.style.transform='';jb.style.left='90px';jb.style.top='calc(100% - 100px)'};
 z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end)}
{const a=$('tA');a.addEventListener('pointerdown',e=>{e.preventDefault();auInit();if(isPaused())return;actHeld=true;doAction()});for(const ev of ['pointerup','pointercancel','pointerleave'])a.addEventListener(ev,()=>actHeld=false)}
$('tRun').onclick=()=>{runToggle=!runToggle;$('tRun').classList.toggle('on',runToggle)};
$('tX').onclick=pickUp;$('tTame').onclick=()=>zooTame();$('tR').onclick=rotate;$('tEat').onclick=quickEat;
addEventListener('resize',()=>{resize();if(mode==='play')showHud(true)});

/* ===== HUD icons & boot ===== */
$('icHp').src=iconURL('_hp');$('icTp').src=iconURL('_tp');$('icCoin').src=iconURL('coin');$('icHu').src=iconURL('_hu');$('icEn').src=iconURL('_en');
let last=performance.now(),hudT=0;
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 try{if(mode==='play'&&s&&!isPaused())update(dt);else T+=dt;render(dt);hudT+=dt;if(hudT>.1){hudT=0;if(mode==='play'&&s){hud();if(uiD&&panelTab&&panelTab!=='map'&&panelTab!=='worlds'&&$('dialog').hidden){uiD=false;renderPanel()}if(panelTab==='map')drawMap();if(panelTab==='worlds')drawWorldMap()}}auUpdate(dt);if(!$('create').hidden)drawPreview();drawLoader()}catch(err){console.error(err)}
 requestAnimationFrame(loop)}
function start(d){resize();decorateUI();showLoading('Charting the island',20);requestAnimationFrame(loop);
 setTimeout(()=>{if(d&&d.sv){try{loadFrom(d.sv);world.used=1;beginPlay()}catch(e){d=null}}
  if(!d||!d.sv){world=gen(Math.floor(Math.random()*1e9));setLoad(70);buildGround(world);refreshMenu()}setLoad(100);setTimeout(hideLoading,250)},60)}
const TIPS=['Cook raw fish and meat at a campfire before eating.','Waystones let you fast-travel between biomes once attuned.','Treasure maps reveal buried chests. Dig them up with a pickaxe.','The Smelter turns gold ore into coins.','Cooling Tonics keep you safe in volcanic heat.','A full armor set gives a bonus. Check the Armor tab.','Fairy Gardens slowly heal you.','Mud in the Tropical Swamp slows you down.','Moon braziers burn Stardew Moss.','Rare items have a purple border in your bag.'];
function showLoading(t,pc){$('ldTitle').textContent=t;$('ldTip').textContent='Tip: '+TIPS[rnd(0,TIPS.length-1)];setLoad(pc||10);$('loading').hidden=false}
function setLoad(pc){$('ldBar').style.width=pc+'%'}
function hideLoading(){$('loading').hidden=true}
function loadingTo(fn,title){frozen=true;showLoading(title,15);setTimeout(()=>{setLoad(60);try{fn()}catch(e){console.error(e)}setLoad(100);setTimeout(()=>{hideLoading();frozen=false},350)},80)}
function drawLoader(){const c=$('ldCv');if(!c||$('loading').hidden)return;const x=c.getContext('2d');x.clearRect(0,0,32,32);D(x,16,16,13,'#8a5a2b');D(x,16,16,11,'#f3e2b3');const a=T*3;for(let t=0;t<9;t++){R(x,16+Math.cos(a)*t,16+Math.sin(a)*t,2,2,'#c0392b');R(x,16-Math.cos(a)*t,16-Math.sin(a)*t,2,2,'#2a3a4a')}R(x,15,15,3,3,'#e0b13a');for(const [dx,dy] of [[0,-12],[0,11],[-12,0],[11,0]])R(x,16+dx,16+dy,2,2,'#5a3a1e')}
function decorateUI(){document.querySelectorAll('.mi[data-ic]').forEach(e=>e.style.backgroundImage='url('+iconURL(e.dataset.ic)+')');
 const TI={inv:'_bag',armor:'_armor',craft:'_craft',quests:'_quest',map:'_map',worlds:'_world',char:'_me',zoo:'_paw',farm:'_farm'};
 document.querySelectorAll('#tabs .tab').forEach(t=>{if(!t.querySelector('img')){const im=document.createElement('img');im.src=iconURL(TI[t.dataset.tab]);im.alt='';t.prepend(im)}});
 document.querySelectorAll('.tb[data-open]').forEach(t=>{if(!t.querySelector('img')){const im=document.createElement('img');im.src=iconURL(TI[t.dataset.open]);im.alt='';t.prepend(im)}});
 const bp=$('bPause');bp.innerHTML='<img src="'+iconURL('_pause')+'" alt="">';
 const lc2=$('logoCv').getContext('2d');lc2.clearRect(0,0,120,60);D(lc2,96,14,9,'#ffd24a');D(lc2,96,14,6,'#fff0a0');EL(lc2,60,50,46,9,'#2cc1d6');EL(lc2,58,46,32,7,'#f2d98b');EL(lc2,58,43,24,5,'#5cbf4a');for(let i2=0;i2<26;i2++)R(lc2,50+Math.sin(i2/26*1.4)*5,42-i2,3,1,'#a0703f');for(const [dx,dy] of [[-1,-.2],[1,-.2],[-.8,.5],[.8,.5],[-.3,-1],[.4,-.9]])for(let t=0;t<12;t++)R(lc2,55+dx*t,16+dy*t*.55+t*t*.05,3,2,t%2?'#3f9e3a':'#6ccc5c');for(let k2=0;k2<5;k2++)R(lc2,16+k2*20,53+(k2%2),8,1,'#bff4ff')}
const hot=window.claude&&window.claude.hot;
if(hot)hot.snapshot(()=>mode==='play'&&s&&world?{sv:serialize()}:{});
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
window.__LI={OBJ,get s(){return s},get world(){return world},startNew,update,render,doAction,get target(){return target},computeTarget,craft,travel,getWorld,buyItem,sellItem,shopState,useItem,equip,get ents(){return ents},interact:t=>interact(t),openPanel,closePanel,invAdd,placeBuild,startBuild,keys,get mode(){return mode},serialize,loadFrom,saveGame,continueGame,checkQuests};

