
/* ================= BIOME LOGIC ================= */
Object.assign(NPCN,{kai:'Kai',oak:'Elder Oakroot',aurelia:'Queen Aurelia'});
const wildsUnlocked=()=>s.iq>=QUESTS_ICE.length||(s.wq.ember||0)>=QUESTS_W.ember.length;
Object.assign(WORLDS.island,{unlocked:()=>true,darkRegs:[5],col:'#5cbf4a',fx:[null,null,null,'mote',null,'dust',null,'sparkle'],scale:[392,440,523,587,659,784,880]});
Object.assign(WORLDS.ice,{unlocked:()=>iceUnlocked(),darkRegs:[3],col:'#bfe8ff',fx:[null,null,'wind','glint','glint',null,'glint','glint','drift'],scale:[294,330,349,392,440,523,587]});
WORLDS.ice.ents.push('caribou','polarbear');WORLDS.ice.coldR.push(.6);ENTD.wolf.regs.push(8);
Object.assign(WORLDS,{
 ember:{n:'Ignivar',sub:'Fire Kingdom',d:'Bamboo forests, a steaming swamp, a hidden waterfall valley and an angry volcano.',regn:EREGN,regd:EREGD,darkRegs:[7],noBuild:[7],ents:['crab','bird','fish','panda','viper','gator','frog','firefly','deer','hornet','salamander','imp','slime','lavabat'],cold:0,hot:1,hotR:[0,0,0,0,0,.55,1,.8],unlocked:()=>iceUnlocked(),col:'#ff8a3a',
  fx:[null,null,'leaf','firefly','mist','ash','ember','ember'],tint:[null,null,null,'rgba(60,100,40,.12)','rgba(200,240,255,.05)','rgba(255,120,40,.05)','rgba(255,80,20,.13)','rgba(255,60,20,.08)'],scale:[330,370,415,440,494,554,660]},
 wilds:{n:'Faevelia',sub:'Fairy Kingdom',d:'A floating realm of glowing forests, fairy gardens, ancient ruins and a kingdom in the clouds.',regn:WREGN,regd:WREGD,darkRegs:[5],dim:{4:.42},noBuild:[5,6,8],ents:['stag','thorn','shroomling','sporebeast','fairy','pixie','shade','swolf','spider','sentinel','harpy','skyray','storm','cloudspirit'],cold:0,unlocked:()=>wildsUnlocked(),col:'#b98cff',
  fx:[null,'mote','spore','sparkle','wisp','glint','dust','wind','wind'],tint:[null,'rgba(40,200,180,.04)','rgba(140,60,200,.07)','rgba(255,150,220,.06)','rgba(30,0,50,.16)',null,'rgba(200,190,140,.05)','rgba(220,240,255,.06)','rgba(255,255,255,.08)'],scale:[262,294,330,392,440,494,523]},
});
WORLDS.island.tint=[];WORLDS.ice.tint=[null,null,null,null,null,null,null,'rgba(150,220,255,.06)','rgba(200,210,180,.05)'];
WORLDS.ember.gen=genEmber;WORLDS.wilds.gen=genWilds;
const EG=G;
Object.assign(ENTD,{
 butterfly:Object.assign(ENTD.butterfly,{flutter:1}),
 panda:{n:'Panda',hp:99,on:[EG.BAMBOO],regs:[2],n0:4,spd:.7,friend:'bshoot',draw:{k:'quad',c:['#f4f4f4','#222','#f4f4f4'],s:1.15,panda:1}},
 viper:{n:'Bamboo Viper',hp:22,on:[EG.BAMBOO,EG.GRASS],regs:[2],n0:4,spd:1.4,hostile:1,aggro:4,chase:3,dmg:13,cd:1.1,drops:[['meat',1,1]],xp:22,draw:{k:'snake',c:['#4a8a2a','#a8d060']}},
 gator:{n:'Gator',hp:60,on:[EG.MUD],regs:[3],n0:4,spd:.8,hostile:1,aggro:4,chase:2.6,dmg:18,cd:1.5,drops:[['hide',1,2],['meat',1,2]],xp:40,stat:'gator',size:.2,draw:{k:'snake',c:['#3a5a3a','#7a9a5a'],s:1.6,legs:1}},
 frog:{n0:6,on:[EG.MUD],spd:.6,amb:1,draw:{k:'frog',c:['#5aa040','#a8e070']}},
 firefly:{n0:12,on:[EG.MUD,EG.GRASS],regs:[3,4],amb:1,flutter:1,night:1,glow:'#e8ff70',draw:{k:'glow',c:['#e8ff70']}},
 deer:{n:'Valley Deer',hp:20,on:[EG.GRASS],regs:[4],n0:4,spd:2,flee:1,drops:[['meat',1,2]],xp:8,draw:{k:'quad',c:['#b07a4a','#f0d8b0','#8a5a34'],s:1,ant:1}},
 hornet:{n:'Giant Hornet',hp:16,on:[EG.GRASS],regs:[4],n0:3,spd:1.8,hostile:1,aggro:4.5,chase:3.6,dmg:9,cd:1,drops:[['herb',0,1]],xp:14,draw:{k:'bug',c:['#ffcf2a','#222']}},
 salamander:{n:'Salamander',hp:35,on:[EG.ASH],regs:[5],n0:4,spd:1.2,hostile:1,aggro:4.5,chase:2.8,dmg:15,cd:1.2,drops:[['sulfur',0,1]],xp:30,draw:{k:'snake',c:['#c0302a','#ffb03a'],legs:1}},
 imp:{n:'Fire Imp',hp:30,on:[EG.ASH],regs:[6],n0:4,spd:1.5,hostile:1,aggro:5.5,chase:3.2,dmg:16,cd:1.2,drops:[['emberpetal',0,1]],xp:35,light:[2,'#ffa040'],draw:{k:'imp',c:['#ff5a2a','#ffd070'],wing:1}},
 slime:{n:'Magma Slime',hp:45,on:[EG.ASH,EG.MAGMA],regs:[6,7],n0:3,spd:.8,hostile:1,aggro:4,chase:2,dmg:18,cd:1.5,drops:[['magmite',0,1]],xp:38,light:[1.8,'#ff8a3a'],draw:{k:'slime',c:['#ff6a1f','#ffd070']}},
 lavabat:{n:'Lava Bat',hp:20,on:[EG.MAGMA],n0:5,spd:2,hostile:1,aggro:5,chase:3.6,dmg:11,cd:1,drops:[['magmite',0,1]],xp:18,draw:{k:'bat',c:['#5a2a20','#ff6a2a']}},
 titan:{n:'Magma Titan',hp:1600,on:[EG.MAGMA],regs:[7],spd:1,hostile:1,aggro:99,chase:1.8,dmg:30,cd:1.6,xp:1100,size:1.1,boss:1,light:[5,'#ffa040'],projN:10,projSpd:4.5,projCol:'#ff8a3a',summon:'slime',draw:{k:'giant',c:['#3a2420','#ff6a1f','#ffd070']}},
 stag:{n:'Glimmer Stag',hp:30,on:[EG.ENCH],regs:[1],n0:4,spd:2,flee:1,drops:[['moonwood',0,1]],xp:10,light:[1.4,'#9ff'],draw:{k:'quad',c:['#9fd8e8','#ffffff','#5aa0b8'],s:1.1,ant:1}},
 thorn:{n:'Thorn Sprite',hp:26,on:[EG.ENCH],regs:[1],n0:4,spd:1.4,hostile:1,aggro:4.5,chase:3,dmg:13,cd:1.1,drops:[['stardew',0,1]],xp:22,draw:{k:'imp',c:['#3f8a4a','#a8e070']}},
 shroomling:{n:'Shroomling',hp:99,on:[EG.MOSS],regs:[2],n0:5,spd:.8,friend:'shroom',draw:{k:'shroomkin',c:['#d070c0','#f0e0d0']}},
 sporebeast:{n:'Spore Beast',hp:50,on:[EG.MOSS],regs:[2],n0:3,spd:1,hostile:1,aggro:4,chase:2.4,dmg:17,cd:1.4,drops:[['spore',1,2]],xp:36,draw:{k:'quad',c:['#7a4aa0','#e8a0ff','#4a2a6a'],s:1.3}},
 fairy:{n0:9,on:[EG.FLOWERG],regs:[3],amb:1,flutter:1,glow:'#ffb0f0',draw:{k:'glow',c:['#ffb0f0']}},
 pixie:{n:'Pixie',hp:14,on:[EG.FLOWERG],regs:[3],n0:4,spd:1.8,hostile:1,aggro:4,chase:3.5,dmg:8,cd:1,drops:[['fairydust',0,1],['nectar',0,1]],xp:14,stat:'pixie',light:[1.2,'#ffb0f0'],draw:{k:'imp',c:['#ff8ac8','#fff0ff'],wing:1}},
 shade:{n:'Shade',hp:40,on:[EG.SHADOW],regs:[4],n0:4,nightAdd:2,spd:1.3,hostile:1,aggro:5,chase:3,dmg:16,cd:1.2,drops:[['essence',0,1]],xp:34,draw:{k:'orb',c:['#2a1a3a','#b080ff']}},
 swolf:{n:'Shadow Wolf',hp:50,on:[EG.SHADOW],regs:[4],n0:3,spd:1.5,hostile:1,aggro:5.5,chase:3.6,dmg:17,cd:1.1,drops:[['essence',0,1],['fur',1,1]],xp:38,draw:{k:'quad',c:['#2a2438','#5a4a78','#b080ff'],s:1}},
 spider:{n:'Crystal Spider',hp:34,on:[EG.CRYF],n0:5,spd:1.6,hostile:1,aggro:5,chase:3.4,dmg:14,cd:1,drops:[['prism',0,1]],xp:28,draw:{k:'spider',c:['#5a5ea0','#d0b0ff']}},
 sentinel:{n:'Stone Sentinel',hp:110,on:[EG.RUINF,EG.ENCH],regs:[6],n0:3,spd:.7,hostile:1,aggro:4,chase:1.8,dmg:24,cd:1.8,drops:[['runestone',1,2]],xp:70,stat:'sentinel',size:.4,draw:{k:'golem',c:['#9c9c80','#5fd0ff']}},
 harpy:{n:'Harpy',hp:45,on:[EG.SKYG,EG.CLOUD],regs:[7],n0:4,spd:1.6,hostile:1,aggro:5,chase:3.4,dmg:16,cd:1.1,drops:[['feather',1,2]],xp:36,draw:{k:'imp',c:['#8a96b8','#e8ecf4'],wing:1}},
 skyray:{n0:4,amb:1,fly:1,draw:{k:'ray'}},
 storm:{n:'Storm Elemental',hp:70,on:[EG.CLOUD],regs:[8],n0:3,spd:1.4,hostile:1,aggro:5,chase:3,dmg:20,cd:1.3,drops:[['cloudsilk',0,2]],xp:50,light:[2,'#bff'],draw:{k:'orb',c:['#6a8ae8','#e8f4ff']}},
 cloudspirit:{n:'Cloud Spirit',hp:99,on:[EG.CLOUD],regs:[8],n0:3,spd:.8,friend:'nectar',draw:{k:'orb',c:['#ffffff','#bfe8ff']}},
 sking:{n:'Shadow King',hp:2000,on:[EG.SHADOW],regs:[4],spd:1.2,hostile:1,aggro:99,chase:2,dmg:32,cd:1.5,xp:1500,size:1.1,boss:1,light:[4,'#b080ff'],projN:12,projSpd:4.5,projCol:'#b080ff',summon:'shade',draw:{k:'giant',c:['#1e1630','#6a4aa0','#e0c0ff'],crown:1}},
 roc:{n:'Storm Roc',hp:1300,on:[EG.SKYG,EG.CLOUD],regs:[7],spd:1.4,hostile:1,aggro:99,chase:2.4,dmg:26,cd:1.4,xp:900,size:1,boss:1,light:[3,'#bff'],projN:8,projSpd:5,projCol:'#e8f4ff',summon:'harpy',draw:{k:'roc',c:['#6a7a98','#e8ecf4','#ffcf4a']}},
 caribou:{n:'Caribou',hp:24,on:[EG.TUNDRA,EG.SNOW],regs:[8],n0:5,spd:2,flee:1,drops:[['meat',1,2],['hide',0,1]],xp:10,draw:{k:'quad',c:['#8a6a4a','#e8e0d0','#5a4a30'],s:1.1,ant:1}},
 polarbear:{n:'Polar Bear',hp:120,on:[EG.TUNDRA,EG.SNOW],regs:[8],n0:2,spd:.9,hostile:1,aggro:5,chase:2.8,dmg:24,cd:1.6,drops:[['fur',2,3],['meat',2,2]],xp:80,stat:'bear',size:.3,draw:{k:'quad',c:['#f4f4f0','#c8c8c0','#222'],s:1.5}},
});
const BOSSD={
 titan:{flag:'titan',need:()=>!!s.flags.mgate,intro:'The Magma Titan rises from the lava!',win:()=>{gain('coins',800);later(()=>gain('fireopal',3),.3);later(()=>gain('phoenix',1),.6);later(()=>gain('starmetal',1),.9);banner('Victory','Magma Titan defeated','The volcano falls quiet. The Ignivar are safe.')}},
 sking:{flag:'sking',need:()=>!!s.flags.moonlit,intro:'The Shadow King steps out of the dark!',win:()=>{gain('coins',1000);later(()=>gain('sfang',1),.3);later(()=>gain('essence',5),.6);banner('Victory','Shadow King defeated','Light returns to the Faevelia.')}},
 roc:{flag:'roc',need:()=>!!s.flags.aurelia,intro:'A Storm Roc screams and dives from the sky!',win:()=>{gain('coins',400);later(()=>gain('feather',6),.3);later(()=>gain('skyore',4),.6);banner('Victory','Storm Roc defeated','The skies calm.')}},
};
function bossTick2(){if(dead||!world.poi.arenas)return;for(const a of world.poi.arenas){const B=BOSSD[a.b];if(s.flags[B.flag]||!B.need())continue;const [x0,y0,x1,y1]=a.r;if(p.x>x0&&p.x<x1+1&&p.y>y0&&p.y<y1+1&&!ents.some(e=>e.t===a.b)){const e=mkEnt(a.b,a.at[0],a.at[1]);ents.push(e);banner('Boss',ENTD[a.b].n,B.intro);SFX.roar();shake=.8;emit(e.x*16,(e.y-1)*16,'spark',30)}}}
/* ===== heat ===== */
function updHeat(dt){const wd=WD();if(!wd.hot){s.heat=Math.max(0,(s.heat||0)-dt*8);return}
 const rg=regionAt(p.x,p.y);let rate=wd.hotR[rg]||0;if(env.lavaD<2.2)rate+=1.6;if(!night())rate*=1.1;else rate*=.85;
 let cool=0;for(const k of ARMOR_SLOTS.concat('charm')){const it=eqIt(k);if(it)cool+=it.cool||0}if(s.eq.charm==='fheart')cool+=20;
 rate*=Math.max(.1,1-cool/100);if((s.buffs.cool||0)>s.time)rate*=.2;
 if(rate<=0||env.water>.12)s.heat=Math.max(0,(s.heat||0)-dt*(rate<=0?6:3));else s.heat=Math.min(100,(s.heat||0)+rate*dt*.9);
 if(s.heat>80)p.hp-=dt*(.3+(s.heat-80)/20*1.1)}
/* ===== region fx ===== */
function envFx(dt){if(!settings.parts)return;const wd=WD(),rg=regionAt(p.x,p.y),fx=(wd.fx||[])[rg];if(!fx)return;const vw=cw/k,vh=ch/k;
 const rate={leaf:6,firefly:night()?8:0,mist:3,ash:10,ember:12,mote:6,spore:7,sparkle:8,wisp:5,glint:4,dust:4,wind:6,drift:8}[fx]||0;let n=rate*dt;
 while(n>0){if(Math.random()>n)break;n-=1;const x=view.ox+Math.random()*vw,y=view.oy+Math.random()*vh;let q;
  switch(fx){
  case 'leaf':q={vx:8+Math.random()*8,vy:10+Math.random()*6,col:Math.random()<.5?'#7ac040':'#a8d060',max:5,sz:2};break;
  case 'firefly':q={vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,col:'#eaff70',max:3,sz:1,glow:1};break;
  case 'mist':q={vx:3,vy:-1,col:'rgba(255,255,255,.14)',max:6,sz:10,w:24};break;
  case 'ash':q={vx:4,vy:12,col:Math.random()<.5?'#8a8280':'#bfb5b0',max:5,sz:1};break;
  case 'ember':q={vx:(Math.random()-.5)*8,vy:-14-Math.random()*10,col:Math.random()<.5?'#ff8a3a':'#ffd070',max:3,sz:1,glow:1};break;
  case 'mote':q={vx:(Math.random()-.5)*4,vy:-5,col:'#9ff8ff',max:4,sz:1,glow:1};break;
  case 'spore':q={vx:(Math.random()-.5)*5,vy:-4,col:Math.random()<.5?'#e8a0ff':'#ffd0f0',max:5,sz:1};break;
  case 'sparkle':q={vx:0,vy:-3,col:Math.random()<.5?'#ffffff':'#ffb0f0',max:1.2,sz:1,glow:1};break;
  case 'wisp':q={vx:(Math.random()-.5)*6,vy:-3,col:'rgba(120,80,200,.5)',max:4,sz:2};break;
  case 'glint':q={vx:0,vy:0,col:'#ffffff',max:.6,sz:1};break;
  case 'dust':q={vx:3,vy:1,col:'rgba(230,220,180,.6)',max:5,sz:1};break;
  case 'wind':q={vx:70+Math.random()*30,vy:2,col:'rgba(255,255,255,.55)',max:1.6,sz:1,w:8};break;
  case 'drift':q={vx:40,vy:6,col:'rgba(255,255,255,.8)',max:2.5,sz:1,w:3};break}
  if(q)parts.push(Object.assign({x,y,z:0,vz:0,g:0,life:0,type:'fx'},q))}}
/* ===== waystones, maps, puzzles, NPCs ===== */
function waysOf(id){return s.ways[id]||(s.ways[id]=[])}
function useWaystone(o){const L=waysOf(world.id);if(!L.includes(o.r)){L.push(o.r);o.on=1;SFX.discover();emit(p.x*16,(p.y-1.5)*16,'crystal',16);toast('Waystone attuned: '+WD().regn[o.r]+'. Fast travel from any waystone.','gold');addXP(15)}openPanel('map')}
function atWaystone(){const W2=world.poi.ways||{};for(const r in W2){const i=W2[r];if(Math.hypot(i%W+.5-p.x,((i/W)|0)+1-p.y)<2.4)return +r}return 0}
function travelWay(r){const i=(world.poi.ways||{})[r];if(i===undefined||!atWaystone())return;closePanel();SFX.portal();fadeTo(()=>{p.x=i%W+.5;p.y=((i/W)|0)+1.8;if(blocked(p.x,p.y))p.y+=1;ents=ents.filter(e=>ENTD[e.t].boss);parts=[];populate(true);reveal();scanEnv();cam.x=-9999;toast('You arrive at the '+WD().regn[r]+' waystone.')},'')}
function buriedOn(o){return (s.tmaps||[]).some(m=>m.w===o.w&&m.k===o.k&&!m.dug)}
function useMap(){const opts=[];for(const w2 of ['ember','wilds'])for(let k=0;k<4;k++)if(!s.tmaps.some(m=>m.w===w2&&m.k===k))opts.push({w:w2,k});
 if(!opts.length){toast('These lands hold no more buried treasure.');return false}
 const here=opts.filter(o=>o.w===world.id),pick=(here.length?here:opts)[Math.floor(Math.random()*(here.length||opts.length))];s.tmaps.push({w:pick.w,k:pick.k,dug:0});
 dlg({title:'Treasure Map',body:'<div class="paper"><p>The faded map shows a red X in the '+esc(WORLDS[pick.w].n)+'.'+(pick.w===world.id?' It is now marked on your map. Bring a pickaxe.':' Travel there through a portal to find it on your map.')+'</p></div>'});return true}
function digBuried(o,t){swingAnim('pick');o.hp=(o.hp??3)-(bestTier('pick')?2:1);emit((t.x+.5)*16,(t.y+.5)*16,'dust',8);SFX.leaf();p.cd=.35;if(o.hp>0)return;
 world.objs[t.i]=null;const m=s.tmaps.find(m=>m.w===o.w&&m.k===o.k);if(m)m.dug=1;s.stats.dug=(s.stats.dug||0)+1;SFX.chest();shake=.3;emit((t.x+.5)*16,(t.y+.3)*16,'gold',24);
 const rares=o.w==='ember'?['flute','rpearl','phoenix','mheart']:['gcrown','acrown','scompass','sfang'];gain('coins',150+rnd(0,100),t.x,t.y);later(()=>gain(rares[rnd(0,3)],1,t.x,t.y-.6),.4);toast('You dig up a buried treasure chest!','gold');addXP(60)}
function biomeChest(o,t){if(o.open)return;o.open=1;s.stats.chest++;SFX.chest();emit((t.x+.5)*16,(t.y+.3)*16,'gold',16);const L=o.loot,G2=(id,n,k2)=>later(()=>gain(id,n,t.x,t.y-.6*k2),.3*k2);
 if(L==='ekey'){s.flags.ekey=1;banner('Key found','Ember Key','It glows like a coal. It opens the Magma Gate under the volcano.');G2('coins',120,0);G2('orchid',1,1)}
 else if(L==='mheart'){G2('mheart',1,0);G2('fireopal',1,1);G2('coins',200,2);toast('A hidden hoard behind the cracked rock!','gold')}
 else if(L==='village'){G2('coins',60,0);G2('bshoot',3,1);G2('cool',1,2)}
 else if(L==='vault'){G2('coins',250,0);G2('runestone',3,1);G2('tmap',1,2)}
 else if(L==='gcrown'){G2('prism',4,0);G2('coins',200,1);G2('phoenix',1,2)}
 else if(L==='cloud'){G2('coins',200,0);G2('cloudsilk',4,1);G2('starmetal',1,2)}
 else{const P={ember:['bamboo','herb','obsidian','magmite','emberpetal','pearl'],wilds:['stardew','moonwood','spore','fairydust','prism','runestone','skyore','cloudsilk'],ice:['lichen','fur','icrystal','ivory']}[o.w]||['wood'],v=o.v||0;
  G2('coins',90+v*12,0);G2(P[v%P.length],2+v%3,1);G2(P[(v+3)%P.length],2,2);if(hash(v,o.w.length,9)<.35)G2('tmap',1,3);if(o.w==='ice')G2('icharm',1,3)}}
function runePillar(o){if(s.flags.runes){toast('The rune vault is already open.');return}o.v=(o.v+1)%4;SFX.puzzle();const goal=[2,3,0,1];
 if(world.poi.runes.every((i,k)=>world.objs[i]&&world.objs[i].v===goal[k])){s.flags.runes=1;const vi=world.poi.vault;world.objs[vi]=null;later(()=>{SFX.unlock();shake=.6;emit((vi%W+.5)*16,((vi/W|0)+.5)*16,'crystal',26);toast('The runes blaze blue. The vault opens!','gold');addXP(60)},.4)}}
function moonBrazier(o){if(o.lit)return;if(invCount('stardew')<1){toast('The brazier needs Stardew Moss to burn.','bad');SFX.error();return}invRemove('stardew',1);o.lit=1;SFX.puzzle();emit(p.x*16,(p.y-1.5)*16,'crystal',10);
 const n=world.poi.braz.filter(i=>world.objs[i]&&world.objs[i].lit).length;if(n>=3){s.flags.moonlit=1;later(()=>{SFX.roar();shake=.6;toast('Moonlight floods the lair. The Shadow King has nowhere to hide…','gold');addXP(60)},.4)}else toast('Moonlight flickers. '+n+' of 3 braziers lit.')}
function npcTalk2(o){const who=o.who;
 if(who==='kai'){if(!s.flags.kai){s.flags.kai=1;addXP(30)}const lines=['"A visitor! Careful, the volcano has been angry for years. Bring me bamboo and herbs and I will teach you to keep cool."','"Swamp herbs and a coconut make a Cooling Tonic. Brew one at the fire before you climb the volcano."','"The old ones hid the Ember Key behind the great falls in the north-west valley. Walk into the water."','"Obsidian cuts magmite. Fireproof boots and Ember-Scale Armor will keep you alive in the Firelands."','"The Magma Gate is in the Lava Caves on the volcano\'s western side. Bring the key, and bandages."','"The Titan is gone. The island breathes again. Thank you, friend."'];
  dlg({title:'Kai',body:'<p>'+lines[s.flags.titan?5:Math.min(4,s.wq.ember||0)]+'</p>',buttons:[{label:'Thanks',primary:1},{label:'Trade',fn:()=>openShop('ember')}]});return}
 if(who==='oak'){s.flags.oak=1;readNote(15);return}
 if(who==='aurelia'){s.flags.aurelia=1;readNote(17);return}
 npcTalk(o)}
function fairyRing(o){s.flags.ring=1;SFX.portal();emit(p.x*16,(p.y-.5)*16,'heart',14);fadeTo(()=>{p.x=o.to[0]+.5;p.y=o.to[1]+.9;if(blocked(p.x,p.y))p.y+=1;reveal();cam.x=-9999;emit(p.x*16,(p.y-.5)*16,'heart',14);toast('The fairy ring whisks you away!','good')},'')}
function storyDoneW(id){dlg({title:id==='ember'?'The volcano sleeps':'The light returns',body:'<div class="paper"><p>'+(id==='ember'?'With the Magma Titan gone, the Ignivar are calm. Kai is already rebuilding the bamboo village.':'The Shadow King is gone and the Faevelia glow brighter than ever.')+'\n\nThere is still plenty to do: waystones to attune, buried treasure to dig up, rare gear to forge and other worlds to explore.</p></div>',buttons:[{label:'Keep playing',primary:1}]})}

// ===== Aetherion world definition (sky creatures reuse the cloud-kingdom creatures with sky regions) =====
ENTD.aharpy=Object.assign({},ENTD.harpy,{regs:[2,3]});ENTD.askyray=Object.assign({},ENTD.skyray,{regs:[1,2,3]});
ENTD.astorm=Object.assign({},ENTD.storm,{regs:[1,4]});ENTD.acloud=Object.assign({},ENTD.cloudspirit,{regs:[4,1]});
WORLDS.sky={n:'Aetherion',sub:'Sky Kingdom',d:'Floating meadows, cloud plains, starfall isles and the Royal Citadel high above the clouds.',regn:SREGN,regd:SREGD,darkRegs:[],noBuild:[4],
 ents:['aharpy','askyray','astorm','acloud'],cold:0,unlocked:()=>(s.wq.wilds||0)>=QUESTS_W.wilds.length||!!s.flags.skyOpen,col:'#9fd8ff',gen:genSky,
 fx:[null,'wind','glint','sparkle','glint'],tint:[null,'rgba(220,240,255,.06)',null,'rgba(255,240,200,.05)','rgba(255,255,255,.08)'],scale:[294,330,370,392,440,494,587]};
