/* ===== Enchanting: enchantments, books, effects (part 1 of 2; the table, anvil and magic UI are in p4l.js)
   An enchanted item keeps its enchantments in the item itself, as a short text "sh:5,fa:3"
   (code:level, levels 1-10). In the bag and in chests it is the slot field  e ; on equipped gear it is
   s.eqe[slot]. Enchanted gear and Enchanted Books never stack, so every copy carries its own list.
   Everything that moves items (equip, chests, the Stone Golem, PvP loot bags) carries the text along.
   All numbers below are capped so no combination gives unlimited damage, healing or protection. */
const ENC={pvp:0,heal:0,healAt:0,shield:0,shieldT:0,kb:1,off:false};
const ENC_MAXL=10,ENC_PER_ITEM=8;
const ERARN=['Common','Uncommon','Rare','Epic','Legendary'],ERARC=['#d6dde6','#7fe08a','#6fb6ff','#c58bff','#ffb84a'];
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const pc=(v,d=0)=>(Math.round(v*100*10**d)/10**d)+'%';
// [code, name, group, rarity 0-4, item classes, description at level L]
const ENCH_LIST=[
 // ---- swords and other melee weapons (the Moonstone Staff counts as a melee weapon too)
 ['sh','Sharpness','sword',0,'weapon',L=>'+'+(L*2)+' attack damage (creatures and players; PvP hits stay capped at 60).'],
 ['fa','Fire Aspect','sword',1,'weapon',L=>'Sets creatures on fire: '+(L*.8).toFixed(1)+' damage per second for 3 seconds.'],
 ['kb','Knockback','sword',0,'weapon',L=>'Knocks creatures '+pc(L*.2)+' further back.'],
 ['lo','Looting','sword',2,'weapon',L=>pc(L*.06)+' chance for each creature drop to give one extra (not bosses).'],
 ['ls','Lifesteal','sword',3,'weapon',L=>'Heals you '+pc(L*.02)+' of the damage you deal (at most 8 per hit).'],
 ['fs','Frost Strike','sword',1,'weapon',L=>'Slows creatures to '+pc(Math.max(.3,1-L*.06))+' speed for 2 seconds.'],
 ['li','Lightning','sword',3,'weapon',L=>pc(L*.03)+' chance to call lightning for '+(4+L*2)+' damage to the target and one creature nearby.'],
 ['po','Poison','sword',1,'weapon',L=>'Poisons creatures: '+(L*.6).toFixed(1)+' damage per second for 4 seconds.'],
 ['cr','Critical Strike','sword',2,'weapon',L=>pc(L*.025,1)+' chance to deal 1.5x damage.'],
 ['be','Berserker','sword',2,'weapon',L=>'+'+pc(L*.03)+' attack while your health is below half.'],
 ['sr','Soul Reaper','sword',3,'weapon',L=>'+'+pc(L*.06)+' XP from creatures you defeat.'],
 ['va','Vampire','sword',4,'weapon',L=>'Heals '+(1+L*.8).toFixed(1)+' health each time you defeat a creature.'],
 // ---- armor (every piece)
 ['pr','Protection','armor',0,'armor',L=>'-'+pc(L*.015,1)+' damage from everything (per piece).'],
 ['fp','Fire Protection','armor',1,'armor',L=>'-'+pc(L*.025,1)+' damage from fire creatures and volcanic heat (per piece).'],
 ['ip','Ice Protection','armor',1,'armor',L=>'-'+pc(L*.025,1)+' damage from ice creatures and freezing cold (per piece).'],
 ['ep','Explosion Protection','armor',1,'armor',L=>'-'+pc(L*.025,1)+' damage from blasts and boss projectiles (per piece).'],
 ['th','Thorns','armor',2,'armor',L=>pc(L*.05)+' chance to hurt a creature that hits you for '+(1+L*.5).toFixed(1)+' (per piece; totals capped).'],
 ['rg','Regeneration','armor',3,'armor',L=>'Heals '+(L*.03).toFixed(2)+' health per second (per piece).'],
 ['hb','Health Boost','armor',2,'armor',L=>'+'+(L*3)+' maximum health (per piece).'],
 ['st','Strength','armor',3,'armor',L=>'+'+(L*.6).toFixed(1)+' attack damage (per piece).'],
 ['re','Resistance','armor',1,'armor',L=>'-'+pc(L*.01)+' damage from bosses and '+pc(L*.025,1)+' less knockback (per piece).'],
 ['du','Durability','armor',0,'armor',L=>pc(L*.08)+' chance that a hit does not wear the armor.'],
 // ---- boots only
 ['sp','Speed','boots',1,'feet',L=>'+'+pc(L*.035,1)+' walking and running speed.'],
 ['jb','Jump Boost','boots',1,'feet',L=>'Press V to leap '+(1.2+L*.18).toFixed(1)+' tiles, over narrow water.'],
 ['ff','Feather Falling','boots',0,'feet',L=>pc(Math.min(1,L*.1))+' less knockback, and leaps cost '+pc(Math.min(1,L*.1))+' less energy.'],
 ['ww','Water Walking','boots',2,'feet',L=>'Walk on shallow water at '+pc(Math.min(1,.5+L*.05))+' speed (not deep ocean).'],
 ['fw','Frost Walker','boots',2,'feet',L=>'No slowdown from cold; walk on shallow and icy water at '+pc(Math.min(1,.45+L*.05))+' speed.'],
 ['ss','Swift Sneak','boots',2,'feet',L=>'While walking (not running), creatures notice you from '+pc(Math.min(.6,L*.06))+' closer.'],
 ['lw','Lava Walker','boots',3,'feet',L=>'-'+pc(L*.08)+' volcanic heat build-up and heat damage.'],
 ['en','Endurance','boots',1,'feet',L=>'-'+pc(L*.07)+' energy used while running.'],
 // ---- bows (the Hunting Bow and the Longbow)
 ['pw','Power','bow',0,'bow',L=>'+'+pc(L*.1)+' arrow damage.'],
 ['fl','Flame','bow',1,'bow',L=>'Arrows burn: '+(L*.7).toFixed(1)+' damage per second for 3 seconds.'],
 ['in','Infinity','bow',4,'bow',L=>pc(L*.1)+' chance that a shot uses no arrow (you still need one arrow).'],
 ['pi','Piercing','bow',2,'bow',L=>'Arrows pass through '+(1+Math.floor(L/3))+' extra creature(s).'],
 ['ex','Explosive','bow',3,'bow',L=>'Arrows burst for '+pc(.3+L*.04)+' damage to creatures within '+(1+L*.1).toFixed(1)+' tiles.'],
 ['fr','Frost Arrow','bow',1,'bow',L=>'Arrows slow creatures to '+pc(Math.max(.3,1-L*.06))+' speed for 2.5 seconds.'],
 ['la','Lightning Arrow','bow',3,'bow',L=>pc(L*.04)+' chance to strike for '+(5+L*2)+' extra damage.'],
 ['mu','Multishot','bow',2,'bow',L=>'Shoots '+(1+Math.min(3,Math.ceil(L/3)))+' arrows for the price of one.'],
 ['ac','Accuracy','bow',1,'bow',L=>'Arrows curve toward creatures within 7 tiles (turn '+(1+L*.5).toFixed(1)+' rad/s).'],
 ['ra','Range','bow',0,'bow',L=>'+'+pc(L*.08)+' arrow range.'],
 // ---- tools (pickaxes, axes; some also hoes and sickles)
 ['ef','Efficiency','tool',0,'pick axe hoe sickle',L=>'+'+pc(L*.12)+' mining and chopping damage.'],
 ['fo','Fortune','tool',2,'pick',L=>pc(L*.07)+' chance for each mined ore, gem or stone to give one extra.'],
 ['sk','Silk Touch','tool',2,'pick axe',L=>'Gentle harvesting: mined rocks and felled trees grow back '+pc(L*.05)+' sooner.'],
 ['ub','Unbreaking','tool',0,'pick axe hoe sickle wcan bucket shears trowel',L=>'Tools never break here, so this saves '+pc(L*.06)+' of the energy used when gathering.'],
 ['as','Auto Smelt','tool',3,'pick',L=>pc(L*.1)+' of smeltable ore is smelted as you mine it (same ratio as the Smelter).'],
 ['xc','Excavator','tool',3,'pick axe',L=>'Breaking a node also deals '+pc(L*.1)+' of the hit to matching nodes next to it.'],
 ['tf','Treasure Finder','tool',2,'pick axe',L=>pc(L*.012,1)+' chance to find gold or a crystal when a node breaks.'],
 ['nv','Night Vision','tool',1,'pick axe hoe sickle',L=>'While carried: light radius at least '+(2+L*.5).toFixed(1)+' tiles.'],
 ['mg','Magnet','tool',1,'pick axe hoe sickle wcan bucket shears trowel',L=>'While carried: picks up your dropped items within '+(1.5+L*.3).toFixed(1)+' tiles.'],
 ['xp','Experience','tool',2,'pick axe hoe sickle',L=>'+'+pc(L*.1)+' XP from mining and chopping.'],
 // ---- farming tools (hoes, watering cans, sickles, buckets)
 ['gt','Green Thumb','farm',1,'hoe trowel',L=>'Plots you till grow '+pc(L*.04)+' faster.'],
 ['fg','Fast Growth','farm',2,'wcan',L=>'Plots you water grow '+pc(L*.05)+' faster while wet.'],
 ['sf','Seed Finder','farm',1,'hoe sickle shears',L=>pc(L*.06)+' chance for an extra seed when harvesting ('+pc(L*.03)+' when tilling).'],
 ['ws','Water Saver','farm',1,'wcan',L=>'Watered plots stay wet '+pc(L*.1)+' longer.'],
 ['hv','Harvesting','farm',2,'sickle hoe shears',L=>pc(L*.08)+' chance for one or two extra crops.'],
 ['af','Animal Friend','farm',1,'bucket hoe',L=>'While carried: fed animals stay full '+pc(L*.06)+' longer; wild animals notice you '+pc(Math.min(.5,L*.05))+' closer.'],
 ['br','Breeder','farm',2,'bucket hoe',L=>'While carried: breeding cooldown '+pc(L*.05)+' shorter.'],
 ['lh','Lucky Harvest','farm',4,'sickle hoe shears',L=>pc(L*.02)+' chance for a golden harvest: double crops and 10 gold.'],
 // ---- magical (staffs and charms; needs magic learned on Magic Island, see p4l.js)
 ['tp','Teleportation','magic',2,'staff charm',L=>'Blink reaches '+(4+L*.4).toFixed(1)+' tiles.'],
 ['rw','Regrowth','magic',2,'staff charm',L=>'Heal also restores '+(L*2)+' health over 5 seconds.'],
 ['mb','Mana Boost','magic',1,'staff charm',L=>'+'+(L*10)+' maximum mana.'],
 ['mr','Mana Regeneration','magic',1,'staff charm',L=>'+'+(L*.3).toFixed(1)+' mana per second.'],
 ['sw','Spell Power','magic',3,'staff charm',L=>'+'+pc(L*.06)+' spell damage and shield strength.'],
 ['sq','Spell Protection','magic',2,'staff charm',L=>'-'+pc(L*.03)+' damage from magical creatures and boss magic.'],
 ['ph','Phoenix','magic',4,'staff charm',L=>'Once every '+Math.max(5,15-L)+' minutes, a fatal hit revives you with '+pc(.2+L*.02)+' health.'],
 ['sd','Shadow Step','magic',3,'staff charm',L=>'After Blink, creatures lose track of you for '+(L*.4).toFixed(1)+' seconds.'],
 ['ts','Treasure Sense','magic',1,'staff charm',L=>'Points to the nearest unopened chest within '+(10+L*3)+' tiles.'],
 ['ga','Guardian Aura','magic',4,'staff charm',L=>'Burns hostile creatures within 1.8 tiles for '+(L*.6).toFixed(1)+' damage per second (uses 0.5 mana/s).']];
const ENCH={};for(const [c,n,g,r,on,ds] of ENCH_LIST)ENCH[c]={c,n,g,r,on:on.split(' '),ds};
const ENC_CONF=[['fa','fs'],['ls','va'],['pr','fp'],['pr','ip'],['pr','ep'],['fp','ip'],['fp','ep'],['ip','ep'],['ww','fw'],['fl','fr'],['fl','la'],['fr','la'],['pi','mu'],['fo','sk'],['sk','as']];
const encConflict=(a,b)=>ENC_CONF.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
const GROUPN={sword:'Sword',armor:'Armor',boots:'Boots',bow:'Bow',tool:'Tool',farm:'Farming',magic:'Magical'};

// ---- new items: bows, arrows, books, the table and the anvil
Object.assign(ITEMS,{
 bow:{n:'Hunting Bow',k:'eq',slot:'weapon',atk:5,bow:14,d:'A ranged weapon. Attack to shoot an arrow (needs Arrows). 14 arrow damage.'},
 lbow:{n:'Longbow',k:'eq',slot:'weapon',atk:8,bow:24,d:'A strong iron-braced bow. 24 arrow damage, longer range.'},
 arrow:{n:'Arrow',k:'res',d:'Ammunition for bows.'},
 book:{n:'Book',k:'res',d:'Blank pages. Enchant it at an Enchanting Table to make an Enchanted Book.'},
 ebook:{n:'Enchanted Book',k:'res',ench1:1,d:'Holds enchantments. Apply it to gear at an Anvil.'},
 etable:{n:'Enchanting Table',k:'place',place:'etable',rare:1,d:'Place it, then use it to enchant gear and books with XP and magical materials.'},
 anvil:{n:'Anvil',k:'place',place:'anvil',d:'Apply Enchanted Books, combine enchantments, upgrade levels and repair armor.'}});
Object.assign(VALUE,{bow:30,lbow:90,arrow:1,book:6,ebook:40,etable:120,anvil:60});
RECIPES.push({id:'bow',cat:'Tools',req:{wood:3,fiber:4},lvl:3},{id:'arrow',n:8,cat:'Tools',req:{wood:1,stone:1,feather:1},lvl:3},{id:'arrow',n:4,cat:'Tools',req:{wood:1,stone:1,fiber:2},lvl:3},
 {id:'lbow',cat:'Tools',req:{wood:4,ingot:3,fiber:5},st:'smelter',lvl:12},{id:'book',cat:'Magic',req:{fiber:4,wood:1},lvl:5},
 {id:'etable',cat:'Magic',req:{wood:6,obsidian:4,crystal:4,book:3},lvl:12},{id:'anvil',cat:'Magic',req:{ingot:8,stone:12},st:'smelter',lvl:10});
OBJ.etable={n:'Enchanting Table',solid:1,built:1,act:'Enchant'};OBJ.anvil={n:'Anvil',solid:1,built:1,act:'Use Anvil'};
SP.etable=()=>['etab',16,18,c=>{R(c,1,15,14,3,'rgba(0,0,0,.25)');R(c,2,8,12,8,'#3a2a4a');R(c,2,8,12,1,'#6a4f86');R(c,1,6,14,3,'#8e2a3a');R(c,1,6,14,1,'#c44a5a');
 R(c,4,15,2,1,'#1f1626');R(c,10,15,2,1,'#1f1626');R(c,5,3,6,3,'#e8dcc0');R(c,5,3,3,3,'#f6eed8');R(c,8,3,1,3,'#b39b72');R(c,6,1,1,1,'#b98cff');R(c,10,0,1,1,'#7fd0ff');R(c,3,2,1,1,'#ffd24a');
 R(c,4,10,8,1,'#b98cff');R(c,6,12,4,1,'#7fd0ff')}];
SP.anvil=()=>['anv',16,14,c=>{R(c,2,11,12,3,'rgba(0,0,0,.25)');R(c,1,3,14,3,'#5b616b');R(c,1,3,14,1,'#8c939e');R(c,0,3,2,2,'#4a4f57');R(c,5,6,6,3,'#4a4f57');R(c,3,9,10,3,'#3c4047');R(c,3,9,10,1,'#5b616b')}];
ICON.bow=c=>{c.strokeStyle='#8a5a2e';c.lineWidth=2;c.beginPath();c.arc(4,8,7,-1.2,1.2);c.stroke();R(c,4,2,1,12,'#e8e8e0')};
ICON.lbow=c=>{c.strokeStyle='#6b7480';c.lineWidth=2;c.beginPath();c.arc(3,8,8,-1.25,1.25);c.stroke();R(c,3,1,1,14,'#e8e8e0');R(c,8,7,2,2,'#c9ced6')};
ICON.arrow=c=>{R(c,3,7,9,1,'#a07040');R(c,11,6,3,3,'#c9ced6');R(c,2,5,2,2,'#e8e8e0');R(c,2,9,2,2,'#e8e8e0')};
ICON.book=c=>{R(c,3,3,10,11,'#7a4a2a');R(c,4,3,8,10,'#efe6cf');R(c,3,3,1,11,'#5a321a')};
ICON.ebook=c=>{R(c,3,3,10,11,'#6a2a8a');R(c,4,3,8,10,'#e8d8ff');R(c,3,3,1,11,'#3e1656');R(c,6,6,4,4,'#b98cff');R(c,7,7,2,2,'#fff')};
{const _ms=maxStack;maxStack=function(id){if(ITEMS[id]&&ITEMS[id].ench1)return 1;return _ms(id)}}

// ---- enchantment text helpers
const _encCache=new Map();
function encParse(str){if(!str)return {};let m=_encCache.get(str);if(m)return m;m={};for(const part of String(str).split(',')){const [c,l]=part.split(':');const L=Math.floor(+l);if(ENCH[c]&&L>=1&&L<=ENC_MAXL)m[c]=Math.max(m[c]||0,L)}
 if(_encCache.size>500)_encCache.clear();_encCache.set(str,m);return m}
function encStr(m){const k=Object.keys(m).filter(c=>ENCH[c]&&m[c]>=1).sort((a,b)=>ENCH[a].g.localeCompare(ENCH[b].g)||a.localeCompare(b)).slice(0,ENC_PER_ITEM);return k.map(c=>c+':'+Math.min(ENC_MAXL,Math.floor(m[c]))).join(',')}
function encValid(str){return typeof str==='string'&&str.length<=200&&/^[a-z]{2}:([1-9]|10)(,[a-z]{2}:([1-9]|10)){0,11}$/.test(str)&&str.split(',').every(p=>ENCH[p.split(':')[0]])}
const encName=(c,L)=>ENCH[c].n+' '+ROMAN[L];
const encLine=str=>Object.entries(encParse(str)).map(([c,L])=>encName(c,L)).join(', ');
// which enchantment classes an item belongs to
function itemClasses(id){const it=ITEMS[id];if(!it)return [];const c=[];
 if(it.ench1||id==='book')return ['book'];
 if(it.k==='eq'){if(it.slot==='weapon'){if(it.bow)c.push('bow');else{c.push('weapon');if(id==='mstaff'||/staff/.test(id))c.push('staff')}}
  else if(ARMOR_SLOTS.includes(it.slot)){c.push('armor');if(it.slot==='feet')c.push('feet')}else if(it.slot==='charm')c.push('charm')}
 if(it.k==='tool'&&['pick','axe','hoe','wcan','sickle','bucket','shears','trowel'].includes(it.tool))c.push(it.tool);return c}
function encFits(code,id){const E=ENCH[code],cl=itemClasses(id);if(!E||!cl.length)return false;if(cl[0]==='book')return true;return E.on.some(x=>cl.includes(x))}
const canEnchantItem=id=>ENCH_LIST.some(x=>encFits(x[0],id));

// ---- reading the enchantments that are active right now
const eqE=k=>encParse(s&&s.eqe&&s.eqe[k]);
const magicOn=()=>!!(s&&s.flags&&s.flags.mlearn&&typeof magicEligible==='function'&&magicEligible());
function encArmor(code){let n=0;for(const k of ARMOR_SLOTS)n+=eqE(k)[code]||0;return n} // summed over the four pieces
const encFeet=code=>eqE('feet')[code]||0;
const encWeapon=code=>{const id=s.eq.weapon;if(!id||!ITEMS[id]||ITEMS[id].bow)return 0;return eqE('weapon')[code]||0};
const encBow=code=>{const id=s.eq.weapon;if(!id||!ITEMS[id]||!ITEMS[id].bow)return 0;return eqE('weapon')[code]||0};
function encMagic(code){if(!magicOn())return 0;let L=eqE('charm')[code]||0;const w=s.eq.weapon;if(w&&itemClasses(w).includes('staff'))L=Math.max(L,eqE('weapon')[code]||0);return L}
// tools work from the bag: the best tool of a kind is the one used; passive tool enchantments count while carried
function bestToolSlot(kind){let best=null,bt=-1,bl=-1;for(const sl of s.inv){if(!sl)continue;const it=ITEMS[sl.id];if(!it||it.tool!==kind)continue;const lv=Object.values(encParse(sl.e)).reduce((a,b)=>a+b,0);
 if(it.tier>bt||(it.tier===bt&&lv>bl)){best=sl;bt=it.tier;bl=lv}}return best}
const encTool=(kind,code)=>{const sl=bestToolSlot(kind);return sl?encParse(sl.e)[code]||0:0};
function encCarry(code,kinds){let L=0;for(const sl of s.inv){if(!sl||!sl.e)continue;const it=ITEMS[sl.id];if(!it||it.k!=='tool'||(kinds&&!kinds.includes(it.tool)))continue;L=Math.max(L,encParse(sl.e)[code]||0)}return L}
const FARM_TOOLS=['hoe','wcan','sickle','bucket','shears','trowel'];
function encLv(code,where){if(where==='farm')return encCarry(code,FARM_TOOLS);return encCarry(code)}

// ---- healing from enchantments is budgeted: at most 15 health per second in total
function encHeal(n){if(!(n>0)||dead)return 0;const now=T;if(now-ENC.healAt>=1){ENC.healAt=now;ENC.heal=0}const room=Math.max(0,15-ENC.heal),a=Math.min(n,room,maxHp()-p.hp);if(a<=0)return 0;ENC.heal+=a;p.hp+=a;return a}

// ---- stats
{const _a=attackP;attackP=function(){let a=_a()+encWeapon('sh')*2+encArmor('st')*.6;const be=encWeapon('be');if(be&&p.hp<maxHp()*.5)a*=1+be*.03;return Math.round(a)}}
{const _m=maxHp;maxHp=function(){return _m()+Math.min(120,encArmor('hb')*3)}}
{const _s=spdMul;spdMul=function(){let m=_s()*(1+Math.min(.4,encFeet('sp')*.035));if(encFeet('fw')&&s.temp<25&&WD().cold)m/=.85;return m}}
{const _l=lightR;lightR=function(){const b=_l(),nv=encLv('nv');return nv?Math.max(b,2+nv*.5):b}}
wearArmor=function(){const du={};for(const k of ARMOR_SLOTS)du[k]=eqE(k).du||0;
 for(const k of ARMOR_SLOTS){const id=s.eq[k];if(!id)continue;if(du[k]&&Math.random()<du[k]*.08)continue;const v=(s.eqd[k]??ITEMS[id].dur??100)-1;s.eqd[k]=v;
  if(v<=0){toast(ITEMS[id].n+' broke!'+(s.eqe&&s.eqe[k]?' Its enchantments are gone.':''),'bad');s.eq[k]=null;delete s.eqd[k];if(s.eqe)delete s.eqe[k];SFX.error();uiDirty()}else if(v===20)toast(ITEMS[id].n+' is badly worn. Use a Repair Kit or an Anvil.','bad')}};

// ---- damage you take
const FIRE_ENTS=new Set(['salamander','imp','slime','lavabat','titan']),ICE_ENTS=new Set(['wolf','yeti','bat','wisp','colossus','polarbear']),
 MAGIC_ENTS=new Set(['pixie','shade','swolf','sking','storm','sguard','mgolem','cdragon','edragon','thorn','wisp','sentinel']);
function encReduction(e){let r=Math.min(.6,encArmor('pr')*.015);
 if(ENC.pvp)return Math.min(.5,r); // players: only Protection, at most half
 const t=e&&e.t,boss=t&&ENTD[t]&&ENTD[t].boss;
 if(t&&FIRE_ENTS.has(t))r+=encArmor('fp')*.025;if(t&&ICE_ENTS.has(t))r+=encArmor('ip')*.025;
 if(!e)r+=encArmor('ep')*.025; // boss shards and blasts have no creature attached
 if(boss)r+=encArmor('re')*.01;if(!e||(t&&MAGIC_ENTS.has(t)))r+=encMagic('sq')*.03;
 return Math.min(.7,r)} // never more than 70% in total
{const _h=hurtPlayer;hurtPlayer=function(dmg,e){if(p.inv>0||dead)return _h(dmg,e);
 let d=dmg*(1-encReduction(e));
 if(ENC.shield>0&&ENC.shieldT>T){const a=Math.min(ENC.shield,d);ENC.shield-=a;d-=a;floatText(p.x*16,(p.y-1.8)*16,'Shield -'+Math.round(a),'#9fc4ff');if(d<=0){p.inv=.5;return}}
 const ff=encFeet('ff'),kb=Math.max(0,1-Math.min(1,ff*.1+encArmor('re')*.025));ENC.kb=kb;try{_h(Math.max(1,Math.round(d)),e)}finally{ENC.kb=1}
 if(e&&!ENC.pvp&&ents.includes(e)){const th=encArmor('th');if(th&&Math.random()<Math.min(.6,th*.05)){encHurt(e,Math.min(20,1+th*.5),'#ffb0b0','thorns')}}}}
{const _mv=moveP;moveP=function(dx,dy){if(ENC.kb!==1){dx*=ENC.kb;dy*=ENC.kb}const wl=encWaterWalk();if(!wl)return _mv(dx,dy);
 const onW=WATERG[world.g[I(Math.floor(p.x),Math.floor(p.y-.1))]];if(onW){dx*=wl;dy*=wl}
 if(dx&&!wwBlocked(p.x+dx,p.y))p.x+=dx;if(dy&&!wwBlocked(p.x,p.y+dy))p.y+=dy}}
// shallow water only: the deep ocean (and icy water without Frost Walker) still stops you
function wwTileOK(tx,ty){if(!inb(tx,ty))return false;const i=I(tx,ty),g=world.g[i];const o=world.objs[i];if(o&&OBJ[o.t]&&OBJ[o.t].solid)return false;
 if(!SOLIDG[g])return true;if(g===G.DEEP)return false;const ice=typeof G.IWATER==='number'&&g===G.IWATER;if(ice)return encFeet('fw')>0;return (g===G.WATER||g===G.LAGOON||(typeof G.SWAMPW==='number'&&g===G.SWAMPW))}
function wwBlocked(x,y){return !wwTileOK(Math.floor(x-.3),Math.floor(y-.35))||!wwTileOK(Math.floor(x+.3),Math.floor(y-.35))||!wwTileOK(Math.floor(x-.3),Math.floor(y-.02))||!wwTileOK(Math.floor(x+.3),Math.floor(y-.02))}
function encWaterWalk(){const ww=encFeet('ww'),fw=encFeet('fw');if(ww)return Math.min(1,.5+ww*.05);if(fw)return Math.min(1,.45+fw*.05);return 0}
// heat and cold
{const _t=updTemp;updTemp=function(dt){const h0=p.hp,heat0=s.heat||0;_t(dt);const hot=WD().hot,cold=WD().cold;
 if(hot){const lw=encFeet('lw');if(lw&&(s.heat||0)>heat0)s.heat=heat0+((s.heat||0)-heat0)*Math.max(.2,1-lw*.08)}
 if(p.hp<h0){const lost=h0-p.hp;let r=0;if(hot)r=encArmor('fp')*.025+encFeet('lw')*.08;else if(cold)r=encArmor('ip')*.025;r=Math.min(.7,r+Math.min(.6,encArmor('pr')*.015)*.5);p.hp+=lost*r}}}

// ---- damage you deal to creatures
function encHurt(e,n,col,src){if(!e||!ents.includes(e))return;n=Math.max(1,Math.round(n));e.hp-=n;e.hurt=.25;e.angry=Math.max(e.angry||0,6);e.lastP=1;e.lastW=src||e.lastW;
 floatText(e.x*16,(e.y-1.1-(ENTD[e.t].size||0)*2)*16,'-'+n,col||'#ffd0a0');if(e.hp<=0)killEnt(e)}
function encStatus(e,kind,dps,time){if(!e)return;e[kind]={dps,t:time}}
function encSlow(e,f,time){if(!e||ENTD[e.t].boss&&f<.5)f=.5;e.slow={f,t:time}}
function encLightning(e,n){encHurt(e,n,'#fff37a','lightning');emit(e.x*16,(e.y-1.2)*16,'spark',14);SFX.hit();shake=Math.max(shake,.15);
 const o=ents.find(x=>x!==e&&ENTD[x.t].hostile&&Math.hypot(x.x-e.x,x.y-e.y)<3);if(o)encHurt(o,n*.6,'#fff37a','lightning')}
{const _at=attack;attack=function(e){const hp0=e.hp;e.lastP=1;e.lastW='melee';_at(e);const dealt=Math.max(0,hp0-e.hp),alive=ents.includes(e);
 const W=eqE('weapon'),bow=s.eq.weapon&&ITEMS[s.eq.weapon]&&ITEMS[s.eq.weapon].bow;if(bow)return;
 if(alive){const cr=W.cr||0;if(cr&&Math.random()<cr*.025){floatText(e.x*16,(e.y-1.6)*16,'CRITICAL!','#ffef6a');encHurt(e,dealt*.5,'#ffef6a','melee')}}
 if(ents.includes(e)){const kb=W.kb||0;if(kb&&!ENTD[e.t].boss){e.kx=(e.kx||0)*(1+kb*.2);e.ky=(e.ky||0)*(1+kb*.2)}
  if(W.fa)encStatus(e,'burn',W.fa*.8,3);if(W.po)encStatus(e,'pois',W.po*.6,4);if(W.fs)encSlow(e,Math.max(.3,1-W.fs*.06),2);
  if(W.li&&Math.random()<W.li*.03)encLightning(e,4+W.li*2)}
 if(W.ls&&dealt>0)encHeal(Math.min(8,dealt*W.ls*.02))}}
{const _ke=killEnt;killEnt=function(e){const d=ENTD[e.t],mine=e.lastP&&e.lastW==='melee',W=mine?eqE('weapon'):{};
 if(mine&&W.lo&&!d.boss)for(const [id,a,b] of d.drops||[])if(Math.random()<W.lo*.06&&b>0){later(()=>gain(id,1,e.x-.5,e.y-1.4),.5)}
 _ke(e);if(mine&&W.sr)addXP(Math.round((d.xp||5)*W.sr*.06));if(mine&&W.va)encHeal(1+W.va*.8)}}
{const _tm=tryMoveE;tryMoveE=function(e,mx,my){if(e.slow&&e.slow.t>0){mx*=e.slow.f;my*=e.slow.f}return _tm(e,mx,my)}}
// creatures notice you later: Swift Sneak (walking), Animal Friend (wild animals), Shadow Step (after Blink)
const WILD_ANIMALS=new Set(['crab','boar','wolf','yeti','bat','viper','gator','hornet','polarbear','swolf','spider','lavabat','salamander']);
function aggroMul(e){let m=1;const running=keys.ShiftLeft||keys.ShiftRight||runToggle;const ss=encFeet('ss');if(ss&&!running)m*=1-Math.min(.6,ss*.06);
 const af=encLv('af','farm');if(af&&WILD_ANIMALS.has(e.t))m*=1-Math.min(.5,af*.05);if(ENC.shadowT>T)m=0;return m}
{const _ue=updEnt;updEnt=function(e,dt){if(e.burn&&e.burn.t>0){e.burn.t-=dt;e.bacc=(e.bacc||0)+e.burn.dps*dt;if(Math.random()<dt*4)emit(e.x*16,(e.y-.6)*16,'spark',1)}
 if(e.pois&&e.pois.t>0){e.pois.t-=dt;e.bacc=(e.bacc||0)+e.pois.dps*dt}if(e.slow&&e.slow.t>0)e.slow.t-=dt;
 if((e.bacc||0)>=1){const n=Math.floor(e.bacc);e.bacc-=n;encHurt(e,n,e.pois&&e.pois.t>0?'#9be36a':'#ff9a4a',e.lastW);if(!ents.includes(e))return}
 const d=ENTD[e.t];if(!d||!d.hostile||d.boss||e.angry>0)return _ue(e,dt);const m=aggroMul(e);if(m===1)return _ue(e,dt);
 const a=d.aggro,an=d.aggroN;d.aggro=(a||0)*m;if(an)d.aggroN=an*m;try{return _ue(e,dt)}finally{d.aggro=a;if(an)d.aggroN=an}}}

// ---- gathering: Efficiency, Fortune, Silk Touch, Unbreaking, Auto Smelt, Excavator, Treasure Finder, Experience
const SMELT={};for(const r of RECIPES)if(r.cat==='Smelting'){const k=Object.keys(r.req);if(k.length===1&&ITEMS[r.id]&&r.id!=='coins')SMELT[k[0]]={out:r.id,need:r.req[k[0]],give:r.n||1}}
{const _cd=chopDmg;chopDmg=function(){const b=_cd(),ef=encTool('axe','ef');return ef?b+Math.max(1,Math.round(b*ef*.12)):b}}
let encGath=null;
{const _gn=gain;gain=function(id,n,x,y){if(encGath&&id!=='coins'&&n>0){const G2=encGath;
  if(G2.fo&&!/wood/.test(id)){let b=0;for(let k=0;k<n;k++)if(Math.random()<G2.fo*.07)b++;n+=b}
  const sm=G2.as&&SMELT[id];if(sm){let c=0;for(let k=0;k<n;k++)if(Math.random()<Math.min(1,G2.as*.1))c++;if(c){n-=c;s.asm=s.asm||{};s.asm[id]=(s.asm[id]||0)+c;const out=Math.floor(s.asm[id]/sm.need);if(out){s.asm[id]-=out*sm.need;_gn(sm.out,out*sm.give,x,y)}}if(n<=0)return 0}}
 return _gn(id,n,x,y)}}
{const _g=gather;gather=function(t){const o=t&&t.o,d=o&&OBJ[o.t];if(!d||!d.tool||!d.drops)return _g(t);
 const kind=d.tool,sl=bestToolSlot(kind),E=sl?encParse(sl.e):{};if(!Object.keys(E).length)return _g(t);
 const chop=typeof isChoppable==='function'&&isChoppable(o),e0=p.energy,ok=!(d.tier&&bestTier(kind)<d.tier)&&p.energy>=2;
 if(!chop&&ok&&E.ef){const base=bestTier(kind)*2||1;o.hp=(o.hp??d.hp)-Math.max(1,Math.round(base*E.ef*.12))}
 encGath=kind==='pick'?{fo:E.fo||0,as:E.as||0}:null;let r;try{r=_g(t)}finally{encGath=null}
 if(E.ub&&p.energy<e0)p.energy=Math.min(maxEn(),p.energy+(e0-p.energy)*Math.min(.6,E.ub*.06));
 const now=world.objs[t.i];if(now!==o&&ok){ // the node broke
  if(E.sk&&now&&now.at>s.time)now.at=s.time+(now.at-s.time)*Math.max(.5,1-E.sk*.05);
  if(E.xp)addXP(Math.max(1,Math.round((d.xp||(chop?4:1))*E.xp*.1)));
  if(E.tf&&Math.random()<E.tf*.012){if(Math.random()<.6)later(()=>gain('coins',rnd(10,30),t.x,t.y-.8),.3);else later(()=>gain('crystal',1,t.x,t.y-.8),.3);floatText((t.x+.5)*16,(t.y-1)*16,'Treasure!','#ffd24a')}
  if(E.xc){const hit=Math.max(1,Math.round((bestTier(kind)*2||1)*E.xc*.1));for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=t.x+ax,y=t.y+ay;if(!inb(x,y))continue;const q=world.objs[I(x,y)];
   if(q&&OBJ[q.t]&&OBJ[q.t].tool===kind&&!(OBJ[q.t].tier>bestTier(kind))){q.hp=Math.max(1,(q.hp??OBJ[q.t].hp)-hit);q.sh=.18}}}}
 return r}}
// farming
function encTill(o,x,y){const gt=encTool('hoe','gt');if(gt)o.eg=gt;const sf=encTool('hoe','sf');if(sf&&Math.random()<sf*.03){const L=WILD_SEEDS[world.id]||WILD_SEEDS.island;later(()=>gain(L[Math.floor(Math.random()*L.length)],1,x,y-.5),.3)}}
function encHarvest(res,x,y){const hv=encLv('hv','farm'),sf=encLv('sf','farm'),lh=encLv('lh','farm');
 if(hv&&Math.random()<hv*.08)later(()=>gainOrDrop(res.prod,1+(Math.random()<.35?1:0),x,y-.3),.2);
 if(sf&&res.seed&&Math.random()<sf*.06)later(()=>gainOrDrop(res.seed,1,x,y-.6),.35);
 if(lh&&Math.random()<lh*.02){later(()=>{gainOrDrop(res.prod,res.n,x,y-.4);gain('coins',10,x,y-.9)},.45);floatText((x+.5)*16,(y-1)*16,'Golden harvest!','#ffd24a');emit((x+.5)*16,(y+.2)*16,'gold',12)}}
const encBreedMul=()=>1-Math.min(.5,encLv('br','farm')*.05);
const encFeedMs=()=>Math.round(ANIM_HUNGER*Math.min(.6,encLv('af','farm')*.06));

// ---- Phoenix (magical): a fatal hit revives you, with a cooldown
{const _d=die;die=function(){if(s.eq.charm!=='phoenix'&&!ENC.pvp){const ph=encMagic('ph');if(ph&&Date.now()>=(s.phx||0)){s.phx=Date.now()+Math.max(5,15-ph)*60000;p.hp=Math.round(maxHp()*(.2+ph*.02));p.inv=2;
  SFX.lvl();emit(p.x*16,(p.y-.6)*16,'spark',40);banner('Phoenix','Reborn in flame','Your Phoenix enchantment saves you. It recharges in '+Math.max(5,15-ph)+' minutes.');uiDirty();return}}return _d()}}

// ---- Level X books and rare books in treasure
function encRollBook(minL,maxL,xChance){const pool=ENCH_LIST.filter(x=>x[2]!=='magic'||magicOn());const wt=[10,7,4,2,1];let tot=0;for(const x of pool)tot+=wt[x[3]];let r=Math.random()*tot,pick=pool[0];
 for(const x of pool){r-=wt[x[3]];if(r<=0){pick=x;break}}const L=Math.random()<xChance?10:minL+Math.floor(Math.random()*(maxL-minL+1));return pick[0]+':'+Math.min(10,L)}
function encGiveBook(str,x,y,why){if(invAdd('ebook',1,undefined,str)<1){toast('Your bag is full, so the Enchanted Book is lost!','bad');return}
 const m=encParse(str),[c,L]=Object.entries(m)[0];floatText(((x??p.x-.5)+.5)*16,((y??p.y-1.6))*16,'+ '+encName(c,L)+' Book',L===10?'#ffb84a':'#c58bff');
 toast((why||'Found')+': Enchanted Book ('+encName(c,L)+')'+(L===10?' - Level X!':''),'gold');uiDirty()}
{const _ia=interact;interact=function(t){const o=t&&t.o,was=o&&['chest','gchest','cchest','ichest','bchest'].includes(o.t)&&!o.open;const r=_ia(t);
 if(was&&o.open){const mag=world.id==='magic',dung=o.t==='cchest'||o.t==='ichest';const ch=mag?.6:o.t==='gchest'?1:dung?.5:o.t==='bchest'?.35:.2;
  if(Math.random()<ch){const x=o.t==='gchest'?.06:dung?.08:mag?.1:.03;later(()=>encGiveBook(encRollBook(mag?3:1,mag?8:dung?6:5,x),t.x,t.y-1,'Treasure'),.9)}}return r}}
{const _bd=bossDefeated;bossDefeated=function(e){_bd(e);const n=world.id==='magic'?2:1;for(let k=0;k<n;k++)later(()=>encGiveBook(encRollBook(6,9,.3),e.x-.5,e.y-2.4,'Boss reward'),1.2+k*.4)}}

// ---- arrows and spell bolts share the projectile list; they are flagged own:1 and only hit creatures
function encShoot(){const id=s.eq.weapon,it=ITEMS[id];if(!it||!it.bow)return false;
 if(invCount('arrow')<1){toast('You need Arrows. Craft them from wood, stone and feathers or fiber.','bad');p.cd=.5;return true}
 const B=eqE('weapon'),[fx,fy]=DIRS[p.dir|0]||[0,1];let ang=Math.atan2(fy,fx);
 const tgt=ents.filter(e=>ENTD[e.t].hostile&&Math.hypot(e.x-p.x,e.y-p.y)<9).map(e=>({e,a:Math.atan2(e.y-.4-(p.y-.5),e.x-p.x)})).filter(q=>Math.abs(((q.a-ang+Math.PI*3)%(Math.PI*2))-Math.PI)<.7).sort((a,b)=>Math.hypot(a.e.x-p.x,a.e.y-p.y)-Math.hypot(b.e.x-p.x,b.e.y-p.y))[0];
 if(tgt)ang=tgt.a; // a light auto-aim toward a creature in front of you
 const n=1+(B.mu?Math.min(3,Math.ceil(B.mu/3)):0),dmg=it.bow*(1+(B.pw||0)*.1),life=(id==='lbow'?.75:.6)*(1+(B.ra||0)*.08);
 for(let k=0;k<n;k++){const a=ang+(k-(n-1)/2)*.14,sp=11;proj.push({own:1,kind:'arrow',x:p.x,y:p.y-.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life,dmg,col:B.fl?'#ff9a4a':B.fr?'#bff4ff':B.la?'#fff37a':'#d9c08a',pierce:B.pi?1+Math.floor(B.pi/3):0,hit:[],B})}
 if(!(B.in&&Math.random()<B.in*.1))invRemove('arrow',1);
 swingAnim('weapon');p.cd=id==='lbow'?.7:.55;SFX.swing&&SFX.swing();p.energy=Math.max(0,p.energy-.4);uiDirty();return true}
{const _da=doAction;doAction=function(){if(p.cd>0||dead||build||fishing)return _da();const it=s.eq.weapon&&ITEMS[s.eq.weapon];
 if(it&&it.bow){const t=target;if(!t||(t.kind==='ent'&&!ENTD[t.e.t].friend)){encShoot();return}}return _da()}}
function encProjHit(q,e){const B=q.B||{};let d=q.dmg;
 if(q.kind==='arrow'){if(B.la&&Math.random()<B.la*.04){d+=5+B.la*2;emit(e.x*16,(e.y-1)*16,'spark',10)}
  encHurt(e,d,q.col,'bow');if(ents.includes(e)){if(B.fl)encStatus(e,'burn',B.fl*.7,3);if(B.fr)encSlow(e,Math.max(.3,1-B.fr*.06),2.5);if(!ENTD[e.t].boss){e.kx=(q.vx/11)*2;e.ky=(q.vy/11)*2}}
  if(B.ex)encBlast(q.x,q.y,d*(.3+B.ex*.04),1+B.ex*.1,e)}
 else encHurt(e,d,q.col,'spell')}
function encBlast(x,y,dmg,r,skip){emit(x*16,y*16,'spark',18);emit(x*16,y*16,'smoke',8);shake=Math.max(shake,.12);for(const e of ents.slice())if(e!==skip&&ENTD[e.t].hostile&&Math.hypot(e.x-x,e.y-.4-y)<r)encHurt(e,dmg,'#ffb070','bow')}
{const _up=updProj;updProj=function(dt){const mine=[];for(let i=proj.length-1;i>=0;i--)if(proj[i].own){mine.push(proj[i]);proj.splice(i,1)}_up(dt);
 for(const q of mine){const ac=q.B&&q.B.ac;if(ac){const e=ents.filter(e=>ENTD[e.t].hostile&&!q.hit.includes(e)).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0];
   if(e&&Math.hypot(e.x-q.x,e.y-q.y)<7){const sp=Math.hypot(q.vx,q.vy),a=Math.atan2(q.vy,q.vx),want=Math.atan2(e.y-.4-q.y,e.x-q.x);let da=((want-a+Math.PI*3)%(Math.PI*2))-Math.PI;const tr=(1+ac*.5)*dt;da=Math.max(-tr,Math.min(tr,da));q.vx=Math.cos(a+da)*sp;q.vy=Math.sin(a+da)*sp}}
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;let gone=q.life<=0||solidAt(Math.floor(q.x),Math.floor(q.y));
  if(!gone)for(const e of ents){if(q.hit.includes(e)||ENTD[e.t].friend||ENTD[e.t].fly&&!ENTD[e.t].hostile)continue;const r=.5+(ENTD[e.t].size||0)*.5;if(Math.hypot(e.x-q.x,e.y-.4-q.y)<r){q.hit.push(e);encProjHit(q,e);if(q.pierce>0)q.pierce--;else{gone=true;break}}}
  if(gone&&q.kind==='arrow'&&q.B&&q.B.ex&&q.life>0&&!q.hit.length)encBlast(q.x,q.y,q.dmg*(.3+q.B.ex*.04),1+q.B.ex*.1);
  if(!gone)proj.push(q)}}}
