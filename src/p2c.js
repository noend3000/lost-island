
/* ================= BIOME EXPANSION DATA ================= */
Object.assign(G,{BAMBOO:23,MUD:24,SWAMPW:25,ASH:26,LAVA:27,OBSW:28,MAGMA:29,BASALT:30,ENCH:31,MOSS:32,FLOWERG:33,SHADOW:34,CRYF:35,CRYW:36,RUINF:37,RUINW:38,VOID:39,CLOUD:40,SKYG:41,CASTLEW:42,TUNDRA:43,FALLS:44});
SOLIDG.push(0,0,1,0,1,1,0,1,0,0,0,0,0,1,0,1,1,0,0,1,0,0);
WATERG.push(0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);
WALLG.push(0,0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0,1,0,0);
Object.assign(GCOL,{23:['#8fbf4a','#78a83a','#a8d060'],24:['#6b5a3a','#584a2f','#7f6c48'],25:['#3f6a4a','#4f7f58','#33583e'],26:['#5a5250','#4a4342','#6e6563'],27:['#ff6a1f','#ffb03a','#d93a10'],29:['#4a2a26','#3a201c','#5c3530'],31:['#3fae8f','#33957a','#62d0ad'],32:['#7a5aa0','#68488c','#9474bc'],33:['#7fd07a','#6abc66','#ffb0d8'],34:['#2a2438','#211c2e','#3a3250'],35:['#3a3e6a','#2e3258','#5a60a0'],37:['#a8a88c','#8e8e72','#c0c0a4'],39:['#9fd8ff','#c8ecff','#7cc4f0'],40:['#f4f8ff','#dde6f4','#ffffff'],41:['#6fd88a','#5cc477','#98ec9f'],43:['#c9cfb0','#b2b896','#dde2c8'],44:['#7fd0f0','#bfeaff','#5ab8e0']});
Object.assign(WPAL,{28:['#3a3040','#241c2a','#1a141e','#5a4a68'],30:['#4a3a36','#2e2422','#221a18','#6a524a'],36:['#5a5ea0','#3a3e78','#2c2f5e','#a8aeff'],38:['#9c9c80','#7a7a60','#5e5e48','#bcbca0'],42:['#e8eef8','#c0cce0','#9aa8c0','#ffffff']});
PRI.push(3,2,0,2,0,9,2,9,3,3,3,3,2,9,2,9,0,1,3,9,2,0);
const LAVAG=g=>g===27;
function pattern(g,v){if(g<23)return pattern0(g,v);return spr('g'+g+'_'+v,16,16,c=>{const C=GCOL[g];R(c,0,0,16,16,C[0]);const H2=(k,m)=>Math.floor(hash(k,v,g*7+m)*16);
 if(g===25||g===27||g===44){for(let k=0;k<6;k++)R(c,H2(k,1),H2(k,2),3,1,C[1]);if(g===27)for(let k=0;k<3;k++)R(c,H2(k,3),H2(k,4),2,2,'#fff0a0');if(g===44)for(let x=1;x<16;x+=4)R(c,x+(v%2),0,1,16,C[1]);return}
 if(g===37){R(c,0,7,16,1,C[1]);R(c,0,15,16,1,C[1]);R(c,(v%2)*8+3,0,1,7,C[1]);R(c,(v%2)*8+11,8,1,7,C[1]);if(v===2){R(c,2,10,3,2,'#6f9a4a');R(c,11,2,2,3,'#6f9a4a')}return}
 if(g===39){if(v<2){R(c,3+v*4,6,8,2,'#ffffff');R(c,5+v*4,5,4,1,'#ffffff');R(c,4+v*4,8,6,1,C[2])}if(v===3)R(c,12,12,1,1,'#ffffff');return}
 if(g===40){D(c,4+v*2,6,3,C[2]);D(c,11,10-v,3,'#ffffff');R(c,2,13,12,1,C[1]);return}
 for(let k=0;k<20;k++){const x=H2(k,1),y=H2(k,2),col=k%3?C[1]:C[2];
  if([23,31,32,33,34,41].includes(g))R(c,x,y,1,2,col);else R(c,x,y,1,1,col)}
 if(g===33&&v<2){R(c,4,5,2,2,'#ff8ac8');R(c,11,11,2,2,'#fff08a')}
 if(g===31&&v===1)R(c,8,4,1,1,'#bff8ff');
 if(g===32&&v===2){R(c,5,9,2,2,'#ffd0f0')}
 if(g===24&&v<2){EL(c,8,9,4,2,'#4f6040');R(c,6,8,2,1,'#7a9a6a')}
 if(g===29)for(let k=0;k<3;k++)R(c,H2(k,5),H2(k,6),3,1,'#c0401a');
 if(g===35&&v===1){R(c,4,4,1,1,'#bfe0ff');R(c,11,9,1,1,'#ffd0ff')}
 if(g===43&&v<3)for(let k=0;k<3;k++)R(c,H2(k,7),H2(k,8),1,2,'#8a9a5a');
 if(g===26&&v===3)R(c,6,6,3,1,'#ff7a3a')})}
/* ---- region names ---- */
const EREGN=['Ocean','Palm Coast','Bamboo Forest','Tropical Swamp','Hidden Waterfall Valley','Volcanic Island','Firelands','Lava Caves'];
const EREGD=['','Golden sand, coconut palms and turquoise surf.','Towering bamboo, pandas and an abandoned village.','Murky water, mangroves and lurking gators. Mud slows you down.','A secret valley ringed by cliffs. Something hides behind the falls.','Black ash and obsidian on the slopes of a smoking volcano.','Rivers of lava and fire imps. The heat is brutal.','Molten tunnels beneath the volcano. Something huge sleeps here.'];
const WREGN=['Sky','Enchanted Forest','Mushroom Forest','Magical Fairy Gardens','Dark Shadow Forest','Crystal Caverns','Ancient Ruins','Floating Islands','Cloud Kingdom'];
const WREGD=['','Glowing trees and drifting motes of light.','Giant mushrooms, spores and friendly shroomlings.','Glittering flowers and mischievous pixies. Rest here to heal.','Endless dusk. Shades hunt between the dead trees.','Prismatic crystals light the dark.','Crumbling halls of an older civilisation, guarded by sentinels.','Islands adrift in the sky, linked by cloud bridges.','A citadel built on clouds, ruled by Queen Aurelia.'];
IREGN.push('Arctic Tundra');IREGD.push('Flat, wind-scoured tundra. Caribou roam and polar bears hunt.');IREGN[7]='Glacier Valley';
/* ---- items ---- */
Object.assign(ITEMS,{
 bamboo:{n:'Bamboo',k:'res',d:'Light, strong and fast-growing.'},
 bshoot:{n:'Bamboo Shoot',k:'food',food:[12,2,4],d:'Crunchy and fresh. Pandas adore them.'},
 herb:{n:'Swamp Herb',k:'res',d:'A bitter, cooling herb from the swamp.'},
 pearl:{n:'Pearl',k:'res',d:'A lustrous pearl from the valley river.'},
 orchid:{n:'Valley Orchid',k:'res',d:'A rare orchid that only grows by the falls.'},
 obsidian:{n:'Obsidian',k:'res',d:'Volcanic glass, sharp as a razor.'},
 sulfur:{n:'Sulfur',k:'res',d:'Yellow crystals from volcanic vents.'},
 emberpetal:{n:'Firebloom Petal',k:'res',d:'Warm to the touch, glowing faintly.'},
 magmite:{n:'Magmite Ore',k:'res',d:'Ore that still glows from the heat of the earth.'},
 fireopal:{n:'Fire Opal',k:'res',d:'A rare gem with a flame trapped inside.'},
 stardew:{n:'Stardew Moss',k:'res',d:'Glowing moss that drinks moonlight.'},
 moonwood:{n:'Moonwood',k:'res',d:'Silvery wood that shimmers at night.'},
 shroom:{n:'Glowcap Mushroom',k:'food',food:[10,2,4],d:'Edible and faintly glowing.'},
 spore:{n:'Spore Sac',k:'res',d:'Puffs of glittering spores.'},
 fairydust:{n:'Fairy Dust',k:'res',d:'Sparkling dust shaken from fairy flowers.'},
 nectar:{n:'Fairy Nectar',k:'food',food:[14,10,14],d:'Sweet nectar that soothes wounds.'},
 shadewood:{n:'Shadewood',k:'res',d:'Wood from trees that never see the sun.'},
 essence:{n:'Shadow Essence',k:'res',d:'A swirl of living darkness.'},
 prism:{n:'Prism Shard',k:'res',d:'A crystal that splits light into rainbows.'},
 runestone:{n:'Runestone',k:'res',d:'Stone carved with glowing runes.'},
 skyore:{n:'Sky Iron Ore',k:'res',d:'Weightless iron from the floating islands.'},
 feather:{n:'Harpy Feather',k:'res',d:'Strong, storm-grey feathers.'},
 cloudsilk:{n:'Cloudsilk',k:'res',d:'Fibre spun from solid cloud.'},
 starmetal:{n:'Starmetal',k:'res',d:'A rare metal that fell from the stars.'},
 lichen:{n:'Tundra Lichen',k:'res',d:'Hardy lichen that grows on the tundra.'},
 ivory:{n:'Mammoth Ivory',k:'res',d:'Ancient ivory dug from the permafrost.'},
 tmap:{n:'Treasure Map',k:'use',d:'Use it to reveal a buried treasure. Dig it up with a pickaxe.'},
 cool:{n:'Cooling Tonic',k:'use',d:'Keeps you cool in volcanic heat for about four minutes.'},
 mstew:{n:'Mushroom Stew',k:'food',food:[40,15,20],d:'Earthy, glowing and very filling.'},
 ntea:{n:'Nectar Tea',k:'food',food:[20,25,30],d:'Restores health and energy.'},
 obpick:{n:'Obsidian Pickaxe',k:'tool',tool:'pick',tier:3,d:'Mines anything, including ancient ice and magmite.'},
 obblade:{n:'Obsidian Blade',k:'eq',slot:'weapon',atk:32,d:'Attack +32.'},
 esarmor:{n:'Ember-Scale Armor',k:'eq',slot:'chest',def:10,cool:35,dur:220,d:'Defense +10, heat resistance +35.'},
 fboots:{n:'Fireproof Boots',k:'eq',slot:'feet',def:3,cool:25,dur:180,d:'Defense +3, heat resistance +25.'},
 plantern:{n:'Prism Lantern',k:'eq',slot:'light',light:9,d:'A dazzling rainbow light.'},
 fwings:{n:'Fairy Wings',k:'eq',slot:'charm',spd:1.25,d:'Move 25% faster.'},
 scloak:{n:'Shadow Cloak',k:'eq',slot:'chest',def:9,dur:200,stealth:1,d:'Defense +9. Enemies notice you from closer.'},
 skyhelm:{n:'Skyforged Helm',k:'eq',slot:'head',def:7,dur:260,d:'Defense +7.'},
 cslegs:{n:'Cloudsilk Leggings',k:'eq',slot:'legs',def:6,warm:10,cool:10,dur:220,d:'Defense +6, warmth +10, heat resistance +10.'},
 smsword:{n:'Starmetal Sword',k:'eq',slot:'weapon',atk:42,d:'Attack +42.'},
 parka:{n:'Tundra Parka',k:'eq',slot:'chest',def:6,warm:45,dur:200,d:'Defense +6, warmth +45.'},
 flute:{n:'Bamboo Flute',k:'eq',slot:'charm',spd:1.1,calm:1,rare:1,d:'Rare. Move 10% faster; wild animals are calmer.'},
 rpearl:{n:'Rainbow Pearl',k:'eq',slot:'charm',hp:25,sell:1.2,rare:1,d:'Rare. Max health +25, merchants pay 20% more.'},
 phoenix:{n:'Phoenix Feather',k:'eq',slot:'charm',revive:1,rare:1,d:'Rare. If you fall, it burns away and revives you.'},
 mheart:{n:'Magma Heart',k:'eq',slot:'charm',atk:10,cool:30,rare:1,d:'Rare. Attack +10, heat resistance +30.'},
 gcrown:{n:'Glowcap Crown',k:'eq',slot:'head',def:4,glow:4,dur:200,rare:1,d:'Rare. Defense +4 and a soft glow.'},
 acrown:{n:'Ancient Crown',k:'eq',slot:'head',def:8,dur:300,rare:1,d:'Rare. Defense +8.'},
 scompass:{n:'Sky Compass',k:'eq',slot:'charm',spd:1.2,seer:1,rare:1,d:'Rare. Move 20% faster and reveal more of the map.'},
 sfang:{n:'Shadow Fang',k:'eq',slot:'weapon',atk:38,rare:1,d:'Rare. Attack +38.'},
 icharm:{n:'Ivory Charm',k:'eq',slot:'charm',warm:30,hp:20,rare:1,d:'Rare. Warmth +30, max health +20.'},
});
for(const id of ['tunic','armor','ihelm','ichest','ilegs','iboots','chelm','cchest','clegs','cboots','fhood','sarmor','ciarmor','wboots'])if(ITEMS[id])ITEMS[id].cool=ITEMS[id].cool||0;
Object.assign(VALUE,{bamboo:4,bshoot:3,herb:6,pearl:45,orchid:70,obsidian:22,sulfur:12,emberpetal:14,magmite:28,fireopal:120,stardew:14,moonwood:8,shroom:4,spore:9,fairydust:20,nectar:10,shadewood:10,essence:35,prism:40,runestone:26,skyore:30,feather:15,cloudsilk:18,starmetal:150,lichen:5,ivory:55,cool:20,mstew:22,ntea:16});
RECIPES.push(
 {id:'cool',cat:'Cooking',req:{herb:2,coconut:1},st:'fire',lvl:1},
 {id:'mstew',cat:'Cooking',req:{shroom:3,herb:1},st:'fire',lvl:1},
 {id:'ntea',cat:'Cooking',req:{nectar:2},st:'fire',lvl:1},
 {id:'obpick',cat:'Tools',req:{obsidian:4,bamboo:3,magmite:2},st:'smelter',lvl:7},
 {id:'obblade',cat:'Gear',req:{obsidian:5,magmite:3,bamboo:2},st:'smelter',lvl:8},
 {id:'esarmor',cat:'Armor',req:{magmite:4,obsidian:3,emberpetal:4,ingot:2},st:'smelter',lvl:8},
 {id:'fboots',cat:'Armor',req:{magmite:2,emberpetal:3,hide:1},st:'smelter',lvl:7},
 {id:'plantern',cat:'Gear',req:{prism:3,ingot:2},st:'smelter',lvl:9},
 {id:'fwings',cat:'Gear',req:{fairydust:6,cloudsilk:3},lvl:9},
 {id:'scloak',cat:'Armor',req:{essence:4,shadewood:3,cloudsilk:2},lvl:10},
 {id:'skyhelm',cat:'Armor',req:{skyore:5,feather:2},st:'smelter',lvl:10},
 {id:'cslegs',cat:'Armor',req:{cloudsilk:6,feather:3},lvl:10},
 {id:'smsword',cat:'Gear',req:{starmetal:3,skyore:3,prism:2},st:'smelter',lvl:11},
 {id:'parka',cat:'Armor',req:{fur:3,lichen:6,ivory:1},lvl:6},
);
Object.assign(SHOPS,{
 ember:{n:"Kai's Bamboo Trading Hut",d:'Heat gear, tonics, island goods and the odd treasure map.',col:'#c0653a',core:[['cool',30],['bamboo',6],['bshoot',5],['herb',12],['fboots',260],['tmap',90]],rot:[['esarmor',480],['obsidian',40],['pearl',80],['coconut',5],['bandage',16],['magmite',55],['obpick',420]],buys:['bamboo','herb','pearl','orchid','obsidian','sulfur','emberpetal','magmite','fireopal','coconut','fish','cfish','meat','gold']},
 sky:{n:'Sky Bazaar',d:'Wonders of the Wilds: sky iron, cloudsilk, charms and maps.',col:'#6a8ae8',core:[['feather',28],['cloudsilk',34],['skyore',55],['shroom',8],['ntea',30],['tmap',100]],rot:[['fwings',520],['plantern',460],['skyhelm',520],['prism',75],['stardew',26],['starmetal',300],['scompass',900]],buys:['stardew','moonwood','shroom','spore','fairydust','nectar','shadewood','essence','prism','runestone','skyore','feather','cloudsilk','starmetal','crystal','icrystal']},
});
SHOPS.general.rot.push(['tmap',110]);
Object.assign(NOTES,{
 13:{t:"Kai's Warning",b:"The volcano woke the year the Titan stirred. My village emptied in a week.\n\nThe old islanders kept an Ember Key in the grotto behind the great falls. They said it opens the Magma Gate under the mountain. I never had the courage to look."},
 14:{t:'Grotto Inscription',b:"Water hides fire's door. Take the key, and walk where the heat lives. Bring obsidian to cut, and something cold to carry."},
 15:{t:'Oakroot Speaks',b:"\"The Wilds float because the old ones lifted them from a dying sea. Their ruins still hum with rune-songs.\n\nBut the Shadow King has crept up from the dark forest. Light the three moon braziers around his lair with Stardew Moss and he will have nowhere to hide.\""},
 16:{t:'Rune Tablet',b:"Four runes stand watch over the vault: Wave, Leaf, Sun, Moon. As below, so above. The order of the island is the order of the sky."},
 17:{t:"Queen Aurelia's Decree",b:"\"Traveller, the Cloud Kingdom thanks you. Know this: a Storm Roc nests at the citadel's edge. Fell it, and the winds will bring you gifts.\""},
 18:{t:'Tundra Field Notes',b:"Mammoth tusks lie under the permafrost where the caribou gather. Dig where the ground is marked with old bones."},
});
QUESTS_ICE[3].o[0][0]='Discover Glacier Valley';
const QUESTS_W={
 ember:[
  {t:'Smoke on the Horizon',d:'The Ignivar are wild and hot. Find people, or what is left of them.',o:[['Explore the Bamboo Forest',()=>wr('ember',2)],['Talk to Kai in the bamboo village',()=>!!s.flags.kai],['Gather bamboo',()=>[s.stats.bamboo||0,10]]],xp:200,rw:{cool:2,coins:120}},
  {t:'The Drowned Swamp',d:'Kai needs swamp herbs to brew Cooling Tonics. The swamp lies to the south-east.',o:[['Explore the Tropical Swamp',()=>wr('ember',3)],['Gather swamp herbs',()=>[s.stats.herb||0,5]],['Brew a Cooling Tonic at a fire',()=>!!s.stats.cr.cool]],xp:240,rw:{coins:150}},
  {t:'Behind the Falls',d:'An Ember Key is said to rest in a grotto behind the great waterfall in the north-west.',o:[['Find the Hidden Waterfall Valley',()=>wr('ember',4)],['Recover the Ember Key',()=>!!s.flags.ekey]],xp:280,rw:{coins:180,tmap:1}},
  {t:'Into the Fire',d:'Brave the volcano. You will need obsidian and something to keep the heat away.',o:[['Reach Volcanic Island',()=>wr('ember',5)],['Cross into the Firelands',()=>wr('ember',6)],['Mine obsidian',()=>[s.stats.obsidian||0,5]]],xp:320,rw:{coins:220}},
  {t:'Heart of the Volcano',d:'Open the Magma Gate in the Lava Caves and face whatever sleeps beneath.',o:[['Find the Lava Caves',()=>wr('ember',7)],['Open the Magma Gate with the Ember Key',()=>!!s.flags.mgate],['Defeat the Magma Titan',()=>!!s.flags.titan]],xp:700,rw:{coins:600}}],
 wilds:[
  {t:'The Wild Realm',d:'A floating realm of strange forests. Find someone who knows this place.',o:[['Explore the Enchanted Forest',()=>wr('wilds',1)],['Speak with Elder Oakroot',()=>!!s.flags.oak],['Gather Stardew Moss',()=>[s.stats.stardew||0,5]]],xp:260,rw:{coins:200}},
  {t:'Spores and Sparkles',d:'Oakroot says the mushroom folk know a shortcut to the Fairy Gardens.',o:[['Explore the Mushroom Forest',()=>wr('wilds',2)],['Step into a fairy ring',()=>!!s.flags.ring],['Collect Fairy Dust',()=>[s.stats.fairydust||0,5]]],xp:300,rw:{coins:220}},
  {t:'Echoes of Stone',d:'The Ancient Ruins guard a vault. The Crystal Caverns hold its clues.',o:[['Explore the Crystal Caverns',()=>wr('wilds',5)],['Explore the Ancient Ruins',()=>wr('wilds',6)],['Open the rune vault',()=>!!s.flags.runes]],xp:340,rw:{coins:260,tmap:1}},
  {t:'Above the Clouds',d:'Cloud bridges lead from the Floating Islands up to the Cloud Kingdom.',o:[['Reach the Floating Islands',()=>wr('wilds',7)],['Enter the Cloud Kingdom',()=>wr('wilds',8)],['Speak with Queen Aurelia',()=>!!s.flags.aurelia]],xp:360,rw:{coins:300}},
  {t:'The Shadow King',d:'Light the three moon braziers around the shadow lair and end the creeping dark.',o:[['Enter the Dark Shadow Forest',()=>wr('wilds',4)],['Light the moon braziers',()=>!!s.flags.moonlit],['Defeat the Shadow King',()=>!!s.flags.sking]],xp:900,rw:{coins:800}}],
};
function wr(w,r){return !!(s.wregs[w]&&s.wregs[w].includes(r))}
SIDES.push(
 {id:'tundra',w:'ice',t:'Tundra Trek',d:'Dig up mammoth ivory from the fossil sites in the Arctic Tundra.',o:[['Dig up mammoth ivory',()=>[s.stats.ivory||0,3]]],xp:160,after:0,rw:{coins:120,icharm:1},need:()=>s.iregs.includes(8)},
 {id:'bears',w:'ice',t:'Frostfang',d:'Polar bears stalk the tundra. Defeat 2 of them.',o:[['Defeat polar bears',()=>[s.stats.bear||0,2]]],xp:180,after:0,rw:{coins:150},need:()=>s.iregs.includes(8)},
 {id:'panda',w:'ember',t:'Panda Snacks',d:'The bamboo pandas love fresh shoots. Feed one.',o:[['Feed a panda a bamboo shoot',()=>!!s.flags.panda]],xp:80,after:0,rw:{flute:1}},
 {id:'gators',w:'ember',t:'Gator Trouble',d:'Gators make the swamp deadly. Defeat 4.',o:[['Defeat gators',()=>[s.stats.gator||0,4]]],xp:200,after:1,rw:{coins:160}},
 {id:'pearls',w:'ember',t:'Pearl Diver',d:'Valley clams hide pearls. Collect 3.',o:[['Collect pearls',()=>[s.stats.pearl||0,3]]],xp:180,after:2,rw:{rpearl:1}},
 {id:'firewalk',w:'ember',t:'Fire Walker',d:'Gather firebloom petals in the Firelands.',o:[['Gather firebloom petals',()=>[s.stats.emberpetal||0,6]]],xp:200,after:3,rw:{coins:180}},
 {id:'shrooms',w:'wilds',t:'Mushroom Feast',d:'Cook a pot of Mushroom Stew for the shroomlings.',o:[['Cook Mushroom Stew',()=>!!s.stats.cr.mstew]],xp:150,after:1,rw:{gcrown:1}},
 {id:'pixies',w:'wilds',t:'Pixie Pests',d:'Pixies are stealing nectar. Chase off 5.',o:[['Defeat pixies',()=>[s.stats.pixie||0,5]]],xp:180,after:1,rw:{coins:160}},
 {id:'sentinels',w:'wilds',t:'Sentinel Breaker',d:'Stone sentinels guard the ruins. Defeat 3.',o:[['Defeat stone sentinels',()=>[s.stats.sentinel||0,3]]],xp:240,after:2,rw:{acrown:1}},
 {id:'prisms',w:'wilds',t:'Crystal Hunter',d:'Mine prism shards in the Crystal Caverns.',o:[['Mine prism shards',()=>[s.stats.prism||0,5]]],xp:200,after:2,rw:{coins:200}},
 {id:'roc',w:'wilds',t:'Storm Chaser',d:'A Storm Roc nests at the edge of the Cloud Kingdom. Defeat it.',o:[['Defeat the Storm Roc',()=>!!s.flags.roc]],xp:500,after:3,rw:{scompass:1,coins:300}},
);
ACH.push(
 ['ember','Island Hopper','Visit the Ignivar',()=>(s.wregs.ember||[]).length>0],
 ['wilds','Dreamwalker','Visit the Faevelia',()=>(s.wregs.wilds||[]).length>0],
 ['titan','Volcano Tamer','Defeat the Magma Titan',()=>!!s.flags.titan],
 ['sking','Lightbringer','Defeat the Shadow King',()=>!!s.flags.sking],
 ['roc','Storm Chaser','Defeat the Storm Roc',()=>!!s.flags.roc],
 ['biomes','World Explorer','Discover 25 biomes',()=>s.regs.length+s.iregs.length+(s.wregs.ember||[]).length+(s.wregs.wilds||[]).length>=25],
 ['ways','Waywalker','Attune 10 waystones',()=>Object.values(s.ways||{}).reduce((a,b)=>a+b.length,0)>=10],
 ['digger','Treasure Seeker','Dig up 3 map treasures',()=>(s.stats.dug||0)>=3],
);
/* ---- objects ---- */
Object.assign(OBJ,{
 waystone:{n:'Waystone',solid:1,act:'Use',light:[2.2,'#9cf']},
 buried:{n:'Buried Treasure',act:'Dig up',flat:1},
 bamboo:{n:'Bamboo',solid:1,hp:4,tool:'axe',hand:1,act:'Chop',drops:[['bamboo',2,3]],xp:3,re:1200,fx:'leaf'},
 bshootp:{n:'Bamboo Shoots',hp:1,hand:1,act:'Pick',drops:[['bshoot',1,2]],xp:2,re:900,fx:'leaf',flat:1},
 bhut:{n:'Bamboo Hut',solid:1},
 mangrove:{n:'Mangrove',solid:1,hp:7,tool:'axe',hand:1,act:'Chop',drops:[['wood',2,4],['herb',0,1]],xp:4,re:2400,stump:1,fx:'wood'},
 herbp:{n:'Swamp Herb',hp:1,hand:1,act:'Gather',drops:[['herb',1,2]],xp:3,re:1000,fx:'leaf'},
 reeds:{n:'Reeds',hp:1,hand:1,act:'Cut',drops:[['fiber',1,3]],xp:1,re:700,fx:'leaf'},
 orchidp:{n:'Valley Orchid',hp:1,hand:1,act:'Pick',drops:[['orchid',1,1]],xp:12,re:5000,fx:'leaf',flat:1},
 clam:{n:'River Clam',hp:2,hand:1,act:'Open',drops:[['pearl',0,1],['fish',0,1]],xp:6,re:2600,fx:'splash',flat:1},
 obsnode:{n:'Obsidian Rock',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['obsidian',1,2]],xp:12,re:4500,fx:'stone'},
 sulfur:{n:'Sulfur Vent',solid:1,hp:5,tool:'pick',tier:1,act:'Mine',drops:[['sulfur',1,3]],xp:8,re:3600,fx:'gold'},
 charred:{n:'Charred Tree',solid:1,hp:5,tool:'axe',hand:1,act:'Chop',drops:[['wood',1,2]],xp:2,re:3000,fx:'wood'},
 firebloom:{n:'Firebloom',hp:1,hand:1,act:'Pick',drops:[['emberpetal',1,2]],xp:5,re:1600,fx:'spark',light:[1.4,'#ff8a3a']},
 vent:{n:'Magma Vent',solid:1,light:[2,'#ff8a3a']},
 magnode:{n:'Magmite Vein',solid:1,hp:9,tool:'pick',tier:2,act:'Mine',drops:[['magmite',1,2]],xp:16,re:5000,fx:'spark',light:[1.6,'#ff6a2a']},
 opalnode:{n:'Fire Opal Deposit',solid:1,hp:10,tool:'pick',tier:3,act:'Mine',drops:[['fireopal',1,1]],xp:40,re:9000,fx:'gold',light:[1.8,'#ffb050']},
 mgate:{n:'Magma Gate',solid:1,act:'Open'},
 moonwoodt:{n:'Moonwood Tree',solid:1,hp:7,tool:'axe',hand:1,act:'Chop',drops:[['moonwood',2,4],['stardew',0,1]],xp:5,re:2400,stump:1,fx:'crystal',light:[1.6,'#9ff']},
 glowmoss:{n:'Stardew Moss',hp:1,hand:1,act:'Gather',drops:[['stardew',1,2]],xp:4,re:1400,fx:'crystal',flat:1,light:[1.2,'#9ff']},
 gshroom:{n:'Giant Mushroom',solid:1,hp:6,tool:'axe',hand:1,act:'Chop',drops:[['spore',1,2],['shroom',1,2]],xp:5,re:2200,fx:'leaf',light:[1.8,'#e8a0ff']},
 mushroom:{n:'Glowcaps',hp:1,hand:1,act:'Pick',drops:[['shroom',1,2]],xp:2,re:900,fx:'leaf',flat:1},
 fairyring:{n:'Fairy Ring',act:'Step into',flat:1,light:[1.8,'#ffb0f0']},
 glowflower:{n:'Fairy Flower',hp:1,hand:1,act:'Shake',drops:[['fairydust',1,2]],xp:4,re:1200,fx:'heart',light:[1.2,'#ffb0f0']},
 nectarbloom:{n:'Nectar Bloom',hp:1,hand:1,act:'Sip from',drops:[['nectar',1,1]],xp:3,re:1400,fx:'heart'},
 shadetree:{n:'Shade Tree',solid:1,hp:8,tool:'axe',hand:1,act:'Chop',drops:[['shadewood',2,3]],xp:5,re:2600,stump:1,fx:'wood'},
 mbrazier:{n:'Moon Brazier',solid:1,act:'Light'},
 prismnode:{n:'Prism Crystal',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['prism',1,2]],xp:18,re:6000,fx:'crystal',light:[2.2,'#d0b0ff']},
 runenode:{n:'Runestone Deposit',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['runestone',1,2],['stone',1,2]],xp:14,re:5000,fx:'stone'},
 rpillar:{n:'Rune Pillar',solid:1,act:'Turn'},
 rvault:{n:'Rune Vault',solid:1,act:'Inspect'},
 skyorenode:{n:'Sky Iron Vein',solid:1,hp:9,tool:'pick',tier:2,act:'Mine',drops:[['skyore',1,2]],xp:18,re:6000,fx:'crystal'},
 cloudsilkp:{n:'Cloudsilk Puff',hp:1,hand:1,act:'Gather',drops:[['cloudsilk',1,2]],xp:5,re:1500,fx:'snow'},
 starnode:{n:'Fallen Star',solid:1,hp:12,tool:'pick',tier:3,act:'Mine',drops:[['starmetal',1,1]],xp:50,re:12000,fx:'gold',light:[2.6,'#fff0a0']},
 cfountain:{n:'Cloud Fountain',solid:1,light:[3,'#bff']},
 cbanner:{n:'Royal Banner',solid:1},
 lichenp:{n:'Tundra Lichen',hp:1,hand:1,act:'Scrape',drops:[['lichen',1,3]],xp:2,re:900,fx:'leaf',flat:1},
 fossil:{n:'Fossil Site',hp:4,act:'Dig',drops:[['ivory',1,1],['stone',1,2]],xp:20,re:6000,fx:'dust',flat:1},
 bones:{n:'Old Bones',flat:1},
 crack2:{n:'Cracked Rock',solid:1,hp:7,tool:'pick',tier:1,act:'Break',drops:[['stone',2,3]],xp:30,fx:'stone'},
});
/* ---- icon templates ---- */
const woodIc=(a,b,e)=>c=>{R(c,2,4,12,4,a);R(c,2,4,12,1,b);D(c,13,6,2,e);R(c,1,9,12,4,a);R(c,1,9,12,1,b);D(c,12,11,2,e)};
const oreIc=(r,sp,hi)=>c=>{EL(c,8,10,6,4,r);EL(c,8,9,6,4,hi||'#8c8c96');for(const [x,y] of [[5,8],[9,7],[10,10],[6,11]]){R(c,x,y,2,2,sp);R(c,x,y,1,1,'#ffffff')}};
const gemIc=(a,b)=>c=>{for(let y=3;y<14;y++){const hw=y<7?(y-2)*1.2|0:Math.round((14-y)*.9);R(c,8-hw,y,hw*2,1,y<7?b:a)}R(c,6,5,2,2,'#ffffff')};
const dustIc=(a,b)=>c=>{EL(c,8,11,6,3,a);for(const [x,y] of [[5,9],[8,8],[11,10],[7,11],[10,12],[6,12],[9,5],[12,7]])R(c,x,y,2,1,b);R(c,8,6,1,1,'#ffffff')};
const plantIc=(st,lf,ac)=>c=>{R(c,7,6,2,9,st);for(const [x,y] of [[3,5],[10,4],[4,10],[10,9]]){R(c,x,y,4,2,lf)}if(ac){D(c,8,4,2,ac)}};
const charmIc=(a,b)=>c=>{R(c,5,1,6,1,'#c9a070');R(c,4,2,1,4,'#c9a070');R(c,11,2,1,4,'#c9a070');D(c,8,10,4,a);D(c,8,10,2,b);R(c,7,8,1,1,'#ffffff')};
const crownIc=(a,b)=>c=>{R(c,2,7,12,6,a);for(const x of [2,7,12])R(c,x,3,2,4,a);R(c,2,11,12,2,b);R(c,7,8,2,2,'#ffffff')};
const potionIc=liq=>c=>{R(c,6,1,4,3,'#c9a070');R(c,5,4,6,2,'#cfe8ff');EL(c,8,10,5,4,'#cfe8ff');EL(c,8,11,4,3,liq);R(c,5,7,1,2,'#ffffff')};
Object.assign(ICON,{
 bamboo:c=>{for(const x of [3,7,11]){R(c,x,1,3,14,'#8fbf4a');R(c,x,1,1,14,'#b8e070');for(let y=4;y<15;y+=5)R(c,x,y,3,1,'#5a8a2a')}},
 bshoot:c=>{for(let y=4;y<15;y++){const w=Math.max(1,(y-3)>>1);R(c,8-w,y,w*2,1,y%3?'#c8d870':'#a0b850')}R(c,7,2,2,2,'#6fbe4a')},
 herb:plantIc('#4a6a3a','#6a9a5a','#a8d0a0'),pearl:c=>{D(c,8,9,5,'#e8ecf4');D(c,7,8,3,'#ffffff');R(c,10,11,2,1,'#c8d0e0')},
 orchid:plantIc('#4a8a3a','#5cbf4a','#d070f0'),obsidian:gemIc('#2a2034','#5a4a78'),sulfur:dustIc('#c8a020','#fff070'),
 emberpetal:c=>{for(let y=2;y<14;y++){const hw=Math.round(Math.sin((y-2)/12*Math.PI)*5);R(c,8-hw,y,hw*2,1,y<7?'#ffb03a':'#ff5a2a')}R(c,8,2,1,12,'#ffe070')},
 magmite:oreIc('#3a2a26','#ff6a2a','#5c3530'),fireopal:gemIc('#ff6a2a','#ffd070'),stardew:dustIc('#2a6a6a','#9ff8ff'),moonwood:woodIc('#a8b8d8','#e8f0ff','#d0e0ff'),
 shroom:c=>{EL(c,8,6,6,4,'#d070c0');R(c,6,9,4,5,'#f4e8d8');R(c,5,4,2,2,'#ffe0ff');R(c,10,5,2,1,'#ffe0ff')},spore:dustIc('#7a4aa0','#e8a0ff'),fairydust:dustIc('#e070b0','#fff0ff'),
 nectar:potionIc('#ffcf4a'),shadewood:woodIc('#3a3048','#5a4a70','#4a3a5e'),essence:gemIc('#3a1a5a','#8a5ad6'),prism:c=>{gemIc('#a0a0ff','#ffd0f0')(c);R(c,4,8,8,1,'#a0ffd0');R(c,5,10,6,1,'#fff0a0')},
 runestone:oreIc('#5a5a68','#5fd0ff','#8a8a98'),skyore:oreIc('#6a7a98','#bfe8ff','#9aaac8'),feather:c=>{for(let t=0;t<11;t++){R(c,4+t*.7,14-t,3,1,'#9aa3b8');R(c,5+t*.7,14-t,1,1,'#e8ecf4')}R(c,3,14,2,1,'#5a6070')},
 cloudsilk:c=>{D(c,6,9,4,'#f4f8ff');D(c,10,8,4,'#ffffff');D(c,8,11,4,'#e6eef8');R(c,4,13,8,1,'#c8d4e8')},starmetal:c=>{R(c,3,7,10,5,'#e8d890');R(c,4,6,8,1,'#fff8c0');R(c,3,11,10,1,'#b8a860');R(c,7,8,2,2,'#ffffff')},
 lichen:plantIc('#8a9a6a','#c9cfb0','#e0e8c0'),ivory:c=>{for(let t=0;t<10;t++)R(c,3+t,12-Math.round(Math.sin(t/9*Math.PI)*7),3,2,'#f4ecd8');R(c,3,12,2,2,'#c8b898')},
 tmap:c=>{R(c,2,3,12,10,'#e8d4a0');R(c,2,3,12,1,'#f4e6c0');R(c,3,5,1,1,'#9c8a60');for(let t=0;t<5;t++)R(c,4+t*1.5|0,9-t%2*2,1,1,'#9c8a60');R(c,10,5,1,3,'#c0392b');R(c,9,6,3,1,'#c0392b')},
 cool:potionIc('#5fd0ff'),mstew:c=>{EL(c,8,11,6,3,'#7a4a22');EL(c,8,9,6,2,'#b080d0');R(c,6,8,2,1,'#ffd0ff')},ntea:potionIc('#ffe08a'),
 obpick:c=>toolDraw(c,'#3a2a48','#8a70b0','pick'),obblade:c=>bladeIcon(c,'#3a2a48','#9a80c8','#c0653a'),
 esarmor:c=>armorIcon(c,'chest',['#c0453a','#ff8a5a','#7a2a20']),fboots:c=>armorIcon(c,'feet',['#a0402a','#e0703a','#5a2018']),
 plantern:c=>{R(c,6,1,4,1,'#6b6b78');R(c,5,3,6,10,'#6b6b78');R(c,6,4,4,8,'#d0b0ff');R(c,6,5,1,6,'#a0ffd0');R(c,8,5,1,6,'#fff0a0');R(c,4,13,8,2,'#55555f')},
 fwings:c=>{EL(c,4,7,3,5,'#ffb0e8');EL(c,12,7,3,5,'#b0e8ff');R(c,7,4,2,9,'#fff0ff');R(c,3,6,1,1,'#ffffff')},
 scloak:c=>armorIcon(c,'chest',['#3a2a58','#6a5a98','#1e1630']),skyhelm:c=>armorIcon(c,'head',['#8ab0e8','#e8f4ff','#4a6aa8']),cslegs:c=>armorIcon(c,'legs',['#eef2fa','#ffffff','#a8b8d0']),
 smsword:c=>bladeIcon(c,'#f0e0a0','#ffffff','#6a8ae8'),parka:c=>armorIcon(c,'chest',['#c87a3a','#f0c890','#e8e0d0']),
 flute:c=>{for(let t=0;t<12;t++)R(c,2+t,13-t,2,2,'#a8c860');for(const t of [3,6,9])R(c,2+t,12-t,1,1,'#3a4a20')},rpearl:charmIc('#ffb0e8','#b0f0ff'),
 phoenix:c=>{for(let t=0;t<11;t++){R(c,4+t*.7,14-t,3,1,t<5?'#ff5a2a':'#ffd24a');R(c,5+t*.7,14-t,1,1,'#fff0a0')}},mheart:charmIc('#c0301a','#ff9a3a'),
 gcrown:crownIc('#d070c0','#8a3a90'),acrown:crownIc('#e0b13a','#8a6a10'),scompass:c=>{D(c,8,8,6,'#6a8ae8');D(c,8,8,5,'#e8f4ff');R(c,8,4,1,4,'#e2304e');R(c,8,8,1,4,'#333');R(c,3,8,10,1,'#9ab0e0')},
 sfang:c=>bladeIcon(c,'#2a1e3a','#a070f0','#3a2a58'),icharm:charmIc('#f4ecd8','#c8b898'),
 _bag:c=>{R(c,3,5,10,10,'#a0703f');R(c,3,5,10,2,'#c48a4a');R(c,5,2,6,3,'#6b4626');R(c,6,3,4,2,'#0000');R(c,7,9,2,2,'#e0b13a')},
 _craft:c=>{R(c,2,9,8,4,'#9aa3ad');R(c,2,9,8,1,'#d5dbe2');for(let t=0;t<8;t++)R(c,7+t*.8|0,8-t,2,2,'#8a5a2b')},
 _quest:c=>{R(c,3,2,10,12,'#f3e2b3');R(c,2,2,2,12,'#d9c08a');R(c,12,2,2,12,'#d9c08a');for(const y of [5,8,11])R(c,5,y,6,1,'#9c8a60')},
 _map:c=>{R(c,1,3,14,10,'#7fd0a0');R(c,1,3,5,10,'#5fb080');R(c,10,3,5,10,'#5fb080');D(c,8,8,2,'#e2304e')},
 _world:c=>{D(c,8,8,6,'#3fa7d6');R(c,4,5,4,3,'#5cbf4a');R(c,9,9,4,3,'#5cbf4a');R(c,5,11,2,2,'#eef4fa')},
 _me:c=>{D(c,8,5,3,'#f6d3ae');R(c,5,1,6,2,'#5a3a1e');R(c,4,9,8,6,'#ff7a59')},
 _pause:c=>{R(c,4,3,3,10,'#f4f1e6');R(c,9,3,3,10,'#f4f1e6')},
 _armor:c=>armorIcon(c,'chest',APAL.iron),
 _heat:c=>{R(c,6,1,4,10,'#ffe0c0');R(c,7,2,2,8,'#ff3a1a');D(c,8,12,3,'#ff3a1a');R(c,10,3,3,1,'#ffb03a')},
});
for(const id of ['bamboo','bshoot','herb','pearl','orchid','obsidian','sulfur','emberpetal','magmite','fireopal','stardew','moonwood','shroom','spore','fairydust','nectar','shadewood','essence','prism','runestone','skyore','feather','cloudsilk','starmetal','lichen','ivory'])ITEMS[id].biome=1;
/* ---- object sprites ---- */
Object.assign(NPCP,{kai:['#c98d5f','#2b1d14','#c0653a','#e0b13a'],oak:['#8a6a40','#4fb556','#5a4a2a','#3fae5a'],aurelia:['#f6d3ae','#ffe08a','#6a8ae8','#ffffff'],ember:['#c98d5f','#2b1d14','#c0653a','#e0b13a'],sky:['#e8b48a','#e8eef4','#6a8ae8','#bfe8ff']});
function treeShape(c,trunk,cols,w,h,top){R(c,w/2-2,h-12,4,12,trunk);R(c,w/2-2,h-12,1,12,'rgba(0,0,0,.25)');D(c,w/2,top+9,9,cols[0]);D(c,w/2-4,top+7,6,cols[1]);D(c,w/2+4,top+6,5,cols[1]);D(c,w/2,top+3,5,cols[2])}
Object.assign(SP,{
 waystone:o=>['way'+(o.on?1:0),16,30,c=>{R(c,4,6,8,22,'#7a7a8a');R(c,4,6,2,22,'#9a9aa8');R(c,3,2,10,5,'#8a8a9a');R(c,2,27,12,3,'#5a5a68');const col=o.on?'#7fd0ff':'#3a4a5a';R(c,7,10,2,2,col);R(c,6,14,4,1,col);R(c,7,17,2,4,col);R(c,6,23,4,1,col)}],
 buried:()=>['buried',16,10,c=>{EL(c,8,6,6,3,'rgba(110,80,40,.75)');for(let t=0;t<6;t++){R(c,5+t,2+t,2,1,'#c0392b');R(c,11-t,2+t,2,1,'#c0392b')}}],
 bamboo:o=>['bam'+(o.v%2),16,40,c=>{for(const [x,h] of [[3,36],[8,40],[12,30]]){const hh=o.v%2?h-4:h;R(c,x,40-hh,3,hh,'#8fbf4a');R(c,x,40-hh,1,hh,'#b8e070');for(let y=40-hh+5;y<40;y+=7)R(c,x,y,3,1,'#5a8a2a');R(c,x-3,40-hh+3,4,2,'#6fbe4a');R(c,x+2,40-hh+8,4,2,'#5cae3a')}}],
 bshootp:()=>['bsh',16,10,c=>{for(const x of [4,8,11]){R(c,x,4,2,6,'#c8d870');R(c,x,3,2,1,'#6fbe4a')}}],
 bhut:o=>['bhut'+(o.v%2),44,40,c=>{R(c,6,16,32,24,'#c9b070');for(let x=6;x<38;x+=3)R(c,x,16,1,24,'#a08a50');for(let y=0;y<18;y++){const hw=Math.round(y*1.15)+2;R(c,22-hw,y,hw*2,1,y%2?'#b0a050':'#8a7a3a')}R(c,18,26,8,14,'#4a3a20');if(o.v%2){R(c,26,4,8,5,'#2a1a10');R(c,10,24,6,6,'#2a1a10')}else{R(c,9,24,7,6,'#ffe08a');R(c,12,24,1,6,'#6a5a30')}R(c,4,38,36,2,'rgba(0,0,0,.25)')}],
 mangrove:()=>['mang',32,40,c=>{for(const x of [8,12,20,24])R(c,x,32,2,8,'#5a4a30');R(c,10,24,12,10,'#6a5a3a');D(c,16,14,11,'#2f6a3a');D(c,11,12,6,'#3f7f48');D(c,21,11,6,'#3f7f48');D(c,16,7,5,'#4f9058')}],
 herbp:()=>['herbp',16,14,c=>{for(const a of [-2.3,-1.9,-1.5,-1.1,-.7])for(let t=0;t<7;t++)R(c,8+Math.cos(a)*t,13+Math.sin(a)*t,1,1,t>4?'#a8d0a0':'#5a8a4a');D(c,8,5,1,'#c8e8b0')}],
 reeds:()=>['reeds',16,16,c=>{for(let k=0;k<6;k++){const x=3+k*2;R(c,x,4+k%3,1,12-k%3,'#7a9a4a');R(c,x,3+k%3,1,3,'#8a5a2b')}}],
 orchidp:()=>['orch',16,12,c=>{R(c,7,4,1,8,'#4a8a3a');R(c,5,8,3,1,'#5cbf4a');D(c,7,3,2,'#d070f0');R(c,7,3,1,1,'#ffe0ff');D(c,11,6,1,'#b050d0')}],
 clam:()=>['clam',16,10,c=>{EL(c,8,6,5,3,'#c8b8a8');EL(c,8,5,5,2,'#e8dcd0');for(const x of [5,8,11])R(c,x,4,1,3,'#a89888');R(c,0,8,16,2,'rgba(255,255,255,.3)')}],
 obsnode:()=>['obs',16,14,c=>{EL(c,8,9,7,5,'#1e1828');EL(c,8,8,7,5,'#3a3048');R(c,5,5,3,4,'#6a5a88');R(c,10,7,2,3,'#8a78b0');R(c,6,5,1,1,'#c8b8f0')}],
 sulfur:()=>['sulf',16,14,c=>{EL(c,8,10,7,4,'#5a5250');EL(c,8,9,5,3,'#c8a020');for(const [x,y] of [[5,8],[9,7],[11,10]])R(c,x,y,2,2,'#fff070')}],
 charred:()=>['char',24,32,c=>{R(c,10,10,4,22,'#2a2020');R(c,5,12,5,2,'#2a2020');R(c,14,8,6,2,'#2a2020');R(c,4,10,2,3,'#2a2020');R(c,19,5,2,4,'#2a2020');R(c,11,14,1,3,'#ff6a2a')}],
 firebloom:()=>['fbl',16,14,c=>{R(c,7,6,1,8,'#5a3a20');for(const [x,y] of [[4,5],[10,4],[7,2]]){D(c,x,y,2,'#ff5a2a');R(c,x,y,1,1,'#ffe070')}}],
 vent:()=>['vent',16,12,c=>{EL(c,8,8,7,4,'#3a3030');EL(c,8,7,4,2,'#ff6a2a');R(c,7,6,2,1,'#ffd070')}],
 magnode:()=>['magn',16,14,c=>{EL(c,8,9,7,5,'#2a1a18');EL(c,8,8,7,5,'#4a2a26');for(const [x,y] of [[4,8],[9,6],[11,9],[6,10]]){R(c,x,y,2,2,'#ff6a2a');R(c,x,y,1,1,'#ffd070')}}],
 opalnode:()=>['opal',16,16,c=>{EL(c,8,11,7,5,'#3a2a26');for(const [x,y,h] of [[4,4,8],[8,2,10],[11,6,6]]){R(c,x,y,3,h,'#ff8a3a');R(c,x,y,1,h,'#ffe0a0')}}],
 mgate:()=>['mgate',16,30,c=>{R(c,0,4,16,26,'#4a3a36');R(c,0,2,16,3,'#6a524a');R(c,2,8,12,22,'#1e1412');for(const x of [3,7,11])R(c,x,8,2,22,'#5a3a30');D(c,8,16,3,'#ff6a2a');R(c,7,15,3,3,'#ffd070')}],
 moonwoodt:()=>['moonw',32,40,c=>treeShape(c,'#c8d0e0',['#3a6ab0','#5a90d8','#9fd0ff'],32,40,4)],
 glowmoss:()=>['gmoss',16,10,c=>{EL(c,8,7,6,3,'#2a7a7a');for(const [x,y] of [[4,6],[8,5],[11,7],[6,8]])R(c,x,y,1,1,'#bff8ff')}],
 gshroom:o=>['gsh'+(o.v%2),32,40,c=>{const cap=o.v%2?'#c050a0':'#d07040';R(c,13,18,6,22,'#f0e0d0');R(c,13,18,2,22,'#d8c8b8');EL(c,16,14,14,8,cap);EL(c,16,12,12,6,o.v%2?'#e070c0':'#f09060');for(const [x,y] of [[8,11],[16,8],[23,12],[12,15],[20,15]])D(c,x,y,1,'#fff0f0')}],
 mushroom:()=>['mush',16,10,c=>{for(const [x,y] of [[4,5],[10,3],[8,7]]){R(c,x,y+2,2,3,'#f0e0d0');EL(c,x+1,y+1,3,2,'#d070c0');R(c,x,y,1,1,'#ffe0ff')}}],
 fairyring:()=>['fring',16,12,c=>{for(let a=0;a<6.28;a+=.7){const x=8+Math.cos(a)*6,y=6+Math.sin(a)*4;R(c,x,y,2,2,'#e070b0');R(c,x,y-1,2,1,'#ffd0f0')}}],
 glowflower:()=>['gflw',16,14,c=>{R(c,7,6,1,8,'#3f9e3a');for(const [x,y,col] of [[4,6,'#ff8ac8'],[10,4,'#b0e0ff'],[7,2,'#fff08a']]){D(c,x,y,2,col);R(c,x,y,1,1,'#ffffff')}}],
 nectarbloom:()=>['nect',16,14,c=>{R(c,7,6,1,8,'#3f9e3a');for(let a=0;a<6.28;a+=1.05)D(c,8+Math.cos(a)*3,5+Math.sin(a)*3,2,'#ffcf4a');D(c,8,5,1,'#ff8a3a')}],
 shadetree:o=>['shade'+(o.v%2),32,42,c=>{R(c,14,14,4,28,'#2a2030');R(c,8,16,6,2,'#2a2030');R(c,18,12,7,2,'#2a2030');R(c,6,13,2,4,'#2a2030');R(c,24,9,2,4,'#2a2030');D(c,16,10,8,'#3a2a50');D(c,10,12,5,'#2e2244');D(c,22,9,5,'#2e2244');R(c,12,9,1,1,'#b080ff');R(c,20,11,1,1,'#b080ff')}],
 mbrazier:o=>['mbr'+(o.lit?1:0),16,18,c=>{R(c,3,8,10,3,'#8a8aa8');R(c,2,7,12,1,'#c8c8e0');R(c,6,11,4,7,'#5a5a78');if(o.lit){D(c,8,4,3,'#bfe8ff');R(c,7,1,2,4,'#ffffff')}}],
 prismnode:()=>['prismn',16,20,c=>{EL(c,8,17,6,3,'#2e3258');const cr=(x,h,w,col)=>{R(c,x,18-h,w,h,col);R(c,x,18-h,1,h,'#ffffff')};cr(3,9,3,'#a0a0ff');cr(6,14,4,'#ffb0f0');cr(10,11,3,'#a0ffd0');cr(13,6,2,'#fff0a0')}],
 runenode:()=>['runen',16,14,c=>{rockBase(c);R(c,6,5,1,5,'#5fd0ff');R(c,6,7,4,1,'#5fd0ff');R(c,10,8,1,3,'#5fd0ff')}],
 rpillar:o=>['rpil'+o.v,16,26,c=>{R(c,3,4,10,22,'#9c9c80');R(c,3,4,2,22,'#bcbca0');R(c,2,2,12,3,'#bcbca0');R(c,4,8,8,8,'#3a4a58');glyphSym(c,o.v,8,12)}],
 rvault:()=>['rvault',16,26,c=>{R(c,0,0,16,26,'#7a7a60');R(c,2,4,12,22,'#1e1e18');for(const x of [3,6,9,12])R(c,x,4,2,22,'#5fd0ff');R(c,0,0,16,2,'#9c9c80')}],
 skyorenode:()=>['skyn',16,14,c=>{EL(c,8,9,7,5,'#5a6a88');EL(c,8,8,7,5,'#8a9ab8');for(const [x,y] of [[4,8],[9,6],[11,9]]){R(c,x,y,2,2,'#e8f4ff');R(c,x,y,1,1,'#ffffff')}}],
 cloudsilkp:()=>['csilk',16,12,c=>{D(c,5,7,3,'#f4f8ff');D(c,10,6,4,'#ffffff');D(c,8,9,3,'#e6eef8')}],
 starnode:()=>['star',16,16,c=>{EL(c,8,12,7,4,'#3a3048');D(c,8,8,4,'#fff0a0');for(const [x,y] of [[8,1],[8,14],[1,8],[14,8]])R(c,x,y,1,2,'#fff8c0');R(c,7,7,2,2,'#ffffff')}],
 cfountain:()=>['cfont',16,20,c=>{EL(c,8,16,7,4,'#c0cce0');EL(c,8,15,6,3,'#9fe6ff');R(c,7,4,2,11,'#e8eef8');D(c,8,4,2,'#bff4ff')}],
 cbanner:()=>['cban',16,28,c=>{R(c,7,0,2,28,'#c0cce0');R(c,2,2,12,14,'#6a8ae8');R(c,2,2,12,2,'#e0b13a');R(c,6,7,4,4,'#e0b13a');R(c,2,16,6,3,'#6a8ae8');R(c,8,16,6,2,'#6a8ae8')}],
 lichenp:()=>['lich',16,8,c=>{for(const [x,y] of [[3,4],[7,3],[11,5],[5,6]])EL(c,x+1,y+1,2,1,'#a8b080');R(c,7,3,1,1,'#e0e8c0')}],
 fossil:()=>['foss',16,10,c=>{EL(c,8,6,6,3,'#9a9070');R(c,4,4,8,1,'#f4ecd8');for(const x of [5,7,9,11])R(c,x,3,1,3,'#f4ecd8')}],
 bones:()=>['bones',16,8,c=>{R(c,3,4,8,1,'#e8e0c8');D(c,12,4,2,'#e8e0c8');R(c,12,4,1,1,'#4a4030')}],
 crack2:()=>['crack2',16,24,c=>{R(c,0,0,16,8,'#3a3e78');R(c,0,8,16,16,'#5a5ea0');for(const [x,y] of [[7,6],[8,8],[7,10],[9,12],[8,14],[10,16],[6,13]])R(c,x,y,2,1,'#140f17')}],
});
const _crackSp=SP.crack;SP.crack=o=>o.w==='ember'?['crackE',16,24,c=>{R(c,0,0,16,8,'#2e2422');R(c,0,8,16,16,'#4a3a36');for(const [x,y] of [[7,6],[8,8],[7,10],[9,12],[8,14],[10,16],[6,13]])R(c,x,y,2,1,'#ff6a2a')}]:o.w==='wilds'?SP.crack2(o):_crackSp(o);

OBJ.bchest={n:'Hidden Chest',solid:1,act:'Open'};
{const BCC={ember:['#6a3020','#a4523a','#ffcf6a'],wilds:['#3a2a6a','#6a52a8','#e6c8ff'],ice:['#4f6f98','#7aa0c8','#cfe8ff'],island:['#8a5a2b','#b07a3f','#e9c46a'],sky:['#6a7fae','#a8c0e8','#fff4c0']};
 SP.bchest=o=>{const c3=BCC[o.w]||BCC.island;return ['bch'+(o.w||'')+(o.open?1:0),16,16,c=>chestDraw(c,o.open,c3[0],c3[1],c3[2])]}}

// ===== Aetherion, the Sky Kingdom (5th world) =====
const SREGN=['Open Sky','Cloud Plains','Aether Meadows','Starfall Isles','Royal Citadel'];
const SREGD=['','Soft white plains of cloud, rich in cloud silk and drifting storms.','Sunlit floating meadows with sky ore and wildflowers.','Tiny islands scattered among the stars, where star shards fall.','The castle of the Sky Kingdom, guarded by gentle cloud spirits.'];
