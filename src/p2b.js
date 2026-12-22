
/* ================= EXPANSION DATA ================= */
Object.assign(G,{SNOW:12,FROZEN:13,ICLIFF:14,ICAVE:15,ICWALL:16,ITFLOOR:17,ITWALL:18,GLACIER:19,IWATER:20,VFLOOR:21,SROCK:22});
SOLIDG.push(0,0,1,0,1,0,1,0,1,0,0);
WATERG.push(0,0,0,0,0,0,0,0,1,0,0);
WALLG.push(0,0,1,0,1,0,1,0,0,0,0);
const REGD=['', 'Turquoise water, coconut palms and scuttling crabs.','Berry bushes, tall trees and wild boars. Mind the night.','Dense jungle full of monkeys, parrots and old stones.','Iron and gold veins in the rock. The air is thin and cool.','Dark as ink. Crystals glow in the deep.','The Ilari built this. Four guardians keep its vault.','Still blue water hidden inside the cliffs.'];
const IREGN=['Frozen Sea','Frozen Forest','Snowy Mountains','Ice Caves','Frozen Lake','Abandoned Snow Village','Ancient Ice Temple','Crystal Glacier'];
const IREGD=['', 'Snow pines, frozen shrubs and hungry wolves.','Frozen ore and wandering yetis. Bitterly cold.','Ice bats and ancient ice in the dark.','Penguins slide across the ice. Fish swim below the holes.','Survivors huddle around the last fire.','Frost wisps drift between the frozen halls.','Crystal golems guard a sea of frost gems.'];
Object.assign(ITEMS.gold,{n:'Gold Ore',d:'Raw gold. Smelt it into coins at a Smelter, or sell it to a merchant.'});
Object.assign(ITEMS.tunic,{slot:'chest',warm:5,dur:80,d:'Defense +3, warmth +5.'});
Object.assign(ITEMS.armor,{slot:'chest',warm:10,dur:110,d:'Defense +6, warmth +10.'});
Object.assign(ITEMS,{
 coin:{n:'Gold Coins',k:'cur',d:'The island currency.'},
 ingot:{n:'Iron Ingot',k:'res',d:'Smelted iron for armour and blades.'},
 rope:{n:'Rope',k:'res',d:'Strong braided rope.'},
 cdust:{n:'Crystal Dust',k:'res',d:'Ground crystal used in crystal armour.'},
 seeds:{n:'Seeds',k:'place',place:'crop',crop:1,d:'Plant on grass or sand. Harvest sweet potatoes later.'},
 veg:{n:'Sweet Potato',k:'food',food:[18,3,6],d:'Home-grown and hearty.'},
 bread:{n:'Bread',k:'food',food:[30,5,10],d:'Fresh bread from the general store.'},
 bandage:{n:'Bandage',k:'use',d:'Restores 35 health.'},
 repair:{n:'Repair Kit',k:'use',d:'Fully repairs all equipped armour.'},
 potion:{n:'Cold Resistance Potion',k:'use',d:'Greatly slows body-heat loss for about four minutes.'},
 swood:{n:'Snow Wood',k:'res',d:'Pale, frost-hardened timber.'},
 ffiber:{n:'Frozen Fiber',k:'res',d:'Icy plant fiber that weaves into warm cloth.'},
 icrystal:{n:'Ice Crystal',k:'res',d:'Cold to the touch. It never melts.'},
 fore:{n:'Frozen Ore',k:'res',d:'Ore locked in ancient ice.'},
 fgem:{n:'Frost Gem',k:'res',d:'A brilliant gem from the glacier.'},
 ashard:{n:'Ancient Ice Shard',k:'res',d:'A shard of the oldest ice. It hums faintly.'},
 fur:{n:'Wolf Fur',k:'res',d:'Thick fur for warm clothing.'},
 fberry:{n:'Frostberries',k:'food',food:[9,0,4],d:'Tart berries that grow in the snow.'},
 sword:{n:'Iron Sword',k:'eq',slot:'weapon',atk:15,d:'Attack +15.'},
 ssword:{n:'Steel Sword',k:'eq',slot:'weapon',atk:22,d:'Attack +22. Forged by Brann.'},
 isword:{n:'Ice Sword',k:'eq',slot:'weapon',atk:30,d:'Attack +30. Chills whatever it strikes.'},
 fpick:{n:'Frost Pickaxe',k:'tool',tool:'pick',tier:3,d:'Mines anything, even ancient ice.'},
 ihelm:{n:'Iron Helmet',k:'eq',slot:'head',def:3,dur:140,set:'iron',d:'Defense +3.'},
 ichest:{n:'Iron Chestplate',k:'eq',slot:'chest',def:7,dur:160,set:'iron',d:'Defense +7.'},
 ilegs:{n:'Iron Leggings',k:'eq',slot:'legs',def:5,dur:150,set:'iron',d:'Defense +5.'},
 iboots:{n:'Iron Boots',k:'eq',slot:'feet',def:2,dur:130,set:'iron',d:'Defense +2.'},
 chelm:{n:'Crystal Helmet',k:'eq',slot:'head',def:5,dur:240,set:'crystal',warm:5,d:'Defense +5, warmth +5.'},
 cchest:{n:'Crystal Chestplate',k:'eq',slot:'chest',def:11,dur:260,set:'crystal',warm:5,d:'Defense +11, warmth +5.'},
 clegs:{n:'Crystal Leggings',k:'eq',slot:'legs',def:8,dur:250,set:'crystal',warm:5,d:'Defense +8, warmth +5.'},
 cboots:{n:'Crystal Boots',k:'eq',slot:'feet',def:4,dur:230,set:'crystal',warm:5,d:'Defense +4, warmth +5.'},
 fhood:{n:'Fur Hood',k:'eq',slot:'head',def:1,dur:110,warm:15,d:'Defense +1, warmth +15.'},
 sarmor:{n:'Snow Armor',k:'eq',slot:'chest',def:5,dur:170,warm:30,d:'Defense +5, warmth +30.'},
 ciarmor:{n:'Crystal Ice Armor',k:'eq',slot:'chest',def:12,dur:280,warm:35,d:'Defense +12, warmth +35.'},
 wboots:{n:'Winter Boots',k:'eq',slot:'feet',def:2,dur:150,warm:25,d:'Defense +2, warmth +25.'},
 fortune:{n:'Ring of Fortune',k:'eq',slot:'charm',sell:1.3,d:'Merchants pay 30% more for your goods.'},
 swift:{n:'Swift Charm',k:'eq',slot:'charm',spd:1.15,d:'Move 15% faster.'},
 ember:{n:'Ember Charm',k:'eq',slot:'charm',warm:30,d:'Warmth +30.'},
 fheart:{n:'Frost Heart',k:'eq',slot:'charm',hp:50,warm:40,atk:6,art:1,d:'Max health +50, warmth +40, attack +6.'},
 smelter:{n:'Smelter',k:'place',place:'smelter',d:'Smelts ore into ingots and gold ore into coins.'},
});
const ARMOR_SLOTS=['head','chest','legs','feet'];
const ASLN={head:'Head',chest:'Chest',legs:'Legs',feet:'Feet'};
const SETS={iron:{n:'Ironclad',d:'+4 defense and no knockback',def:4},crystal:{n:'Crystal Ward',d:'+6 defense, slow health regeneration and a soft glow',def:6}};
RECIPES.push(
 {id:'smelter',cat:'Smelting',req:{stone:12,iron:3},lvl:3},
 {id:'coin',cat:'Smelting',req:{gold:1},st:'smelter',coins:12,lvl:1},
 {id:'ingot',cat:'Smelting',req:{iron:2},st:'smelter',lvl:1},
 {id:'cdust',cat:'Smelting',req:{crystal:1},st:'smelter',out:2,lvl:1},
 {id:'rope',cat:'Survival',req:{fiber:3},lvl:1},
 {id:'bandage',cat:'Survival',req:{fiber:3,leaves:2},lvl:2},
 {id:'repair',cat:'Survival',req:{ingot:2,rope:1},st:'smelter',lvl:4},
 {id:'sword',cat:'Gear',req:{ingot:3,wood:2},st:'smelter',lvl:3},
 {id:'ihelm',cat:'Armor',req:{ingot:3},st:'smelter',lvl:4},
 {id:'ichest',cat:'Armor',req:{ingot:5,hide:1},st:'smelter',lvl:4},
 {id:'ilegs',cat:'Armor',req:{ingot:4},st:'smelter',lvl:4},
 {id:'iboots',cat:'Armor',req:{ingot:2,hide:1},st:'smelter',lvl:4},
 {id:'chelm',cat:'Armor',req:{crystal:3,cdust:2,ingot:2},st:'smelter',lvl:6},
 {id:'cchest',cat:'Armor',req:{crystal:5,cdust:3,ingot:3},st:'smelter',lvl:6},
 {id:'clegs',cat:'Armor',req:{crystal:4,cdust:2,ingot:2},st:'smelter',lvl:6},
 {id:'cboots',cat:'Armor',req:{crystal:2,cdust:2,ingot:1},st:'smelter',lvl:6},
 {id:'fhood',cat:'Armor',req:{fur:2,ffiber:3},lvl:1},
 {id:'wboots',cat:'Armor',req:{fur:3,ffiber:4},lvl:1},
 {id:'sarmor',cat:'Armor',req:{fur:4,ffiber:8,swood:2},lvl:1},
 {id:'ciarmor',cat:'Armor',req:{icrystal:8,fgem:2,ashard:1,ingot:2},st:'smelter',lvl:8},
 {id:'isword',cat:'Gear',req:{icrystal:4,fore:3,swood:2},st:'smelter',lvl:6},
 {id:'fpick',cat:'Tools',req:{fore:4,swood:3,icrystal:2},st:'smelter',lvl:5},
 {id:'ember',cat:'Gear',req:{crystal:2,cdust:2,fgem:1},st:'smelter',lvl:7},
 {id:'potion',cat:'Cooking',req:{fberry:2,icrystal:1},st:'fire',lvl:1},
);
const VALUE={wood:2,stone:2,leaves:1,fiber:2,iron:10,gold:12,crystal:30,hide:8,berries:2,coconut:3,fish:5,cfish:8,meat:4,cmeat:10,stew:18,veg:6,bread:8,ingot:16,rope:5,cdust:15,swood:5,ffiber:5,icrystal:24,fore:20,fgem:60,ashard:80,fur:12,fberry:4,potion:20,bandage:10};
const SHOPS={
 smith:{n:'Brann the Blacksmith',d:'Forged steel, iron armour and sturdy tools.',col:'#c0533a',core:[['sword',70],['ihelm',90],['ichest',150],['ilegs',120],['iboots',70],['repair',40],['ingot',20]],rot:[['ssword',200],['iaxe',80],['ipick',110],['smelter',90],['ispear',120],['armor',60]],buys:['iron','ingot','gold','stone','hide','fur','fore']},
 general:{n:"Mira's General Store",d:'Food, seeds, building supplies and everything for survival.',col:'#3f9e3a',core:[['bread',9],['berries',4],['seeds',6],['wood',3],['stone',3],['rope',7],['torch',5],['bandage',16],['potion',35]],rot:[['cfish',10],['stew',24],['coconut',5],['fiber',3],['leaves',2],['cmeat',13],['tunic',30],['box',45],['veg',8]],buys:['wood','stone','leaves','fiber','berries','coconut','fish','cfish','meat','cmeat','veg','fberry','swood','ffiber','stew','bread']},
 crystal:{n:'Seraphine, Crystal Merchant',d:'Rare crystals, crystal materials and enchanted accessories.',col:'#8a5ad6',core:[['crystal',55],['cdust',28],['lantern',140],['icrystal',45]],rot:[['fortune',320],['swift',280],['ember',240],['fgem',110],['chelm',360],['cboots',300],['ashard',150]],buys:['crystal','cdust','icrystal','fgem','ashard','gold']},
};
Object.assign(NOTES,{
 8:{t:'Frozen Expedition Log',b:"Day 3 beyond the portal. The Ilari crossed this way, I am sure of it: their carvings are on the stones by the gate.\n\nThe cold bites through everything. Fires keep you alive, fur keeps you moving. South-west there is smoke. People?"},
 9:{t:'Cave Inscription',b:"Frost-rimed glyphs cover the wall:\n\n\"The glacier keeps the key. The key opens the frozen gate. Three cold lights wake the sanctum, and what sleeps within must not wake again.\""},
 10:{t:'Origin Mural',b:"The mural tells the oldest story of all.\n\nA star fell from the sky and shattered on the ice: the Frost Heart. Its splinters became the crystals of both islands, glowing in caves and temples. The Ilari learned to shape them. But the Heart itself would not sleep, and its cold grew into a guardian of ice: the Frost Colossus.\n\nThe Ilari sealed it in the sanctum and sailed south, to warmer shores."},
 11:{t:"Maren's Journal",b:"We came looking for the crystal mines and found only winter. The ships froze in the harbour. Twelve of us became four.\n\nThe cold grows worse each year, as if something under the temple is breathing it out."},
 12:{t:'The Thaw',b:"With the Colossus broken, the Frost Heart lies quiet in your hands, warm for the first time in a thousand years.\n\nThe wind softens. Somewhere in the village, Maren is laughing. Both worlds are yours now: build, trade, explore, and come back whenever you like."},
});
const NOTE_COUNT=12;
QUESTS[6].rw={coins:150};SIDES.find(q=>q.id==='art').rw={coins:120};
SIDES.push(
 {id:'trade',t:'Open for Business',d:'Visit the Trading Post near the wreck. Sell something and buy something.',o:[['Sell an item to a merchant',()=>(s.stats.sold||0)>0],['Buy an item from a merchant',()=>(s.stats.bought||0)>0]],xp:60,after:1,rw:{coins:40}},
 {id:'smelt',t:'Gold Rush',d:'Build a Smelter and turn gold ore into coins.',o:[['Build a Smelter',()=>!!s.stats.pl.smelter],['Smelt gold ore into coins',()=>[s.stats.smelt||0,3]]],xp:100,after:3,rw:{coins:60}},
 {id:'ironset',t:'Ironclad',d:'Forge or buy a full set of iron armour and wear it.',o:[['Wear the full Iron armour set',()=>setBonus()==='iron'||!!s.flags.ironset]],xp:150,after:4,rw:{repair:2}},
 {id:'wolves',w:'ice',t:'Wolf Pack',d:'Hunter Lia wants the wolf packs thinned out. Defeat 5 snow wolves.',o:[['Defeat snow wolves',()=>[s.stats.wolf||0,5]]],xp:150,after:1,rw:{coins:100,wboots:1}},
 {id:'icefish',w:'ice',t:'Ice Fishing',d:'Catch 5 fish through the holes in the Frozen Lake.',o:[['Catch fish in the Frozen Lake',()=>[s.stats.icefish||0,5]]],xp:120,after:0,rw:{coins:60}},
 {id:'supply',w:'ice',t:'Lost Supplies',d:'Three supply caches were left beside the village huts.',o:[['Find supply caches',()=>[s.stats.supply||0,3]]],xp:120,after:1,rw:{coins:90}},
 {id:'penguin',w:'ice',t:'Penguin Pal',d:'The penguins on the Frozen Lake look hungry. Share a fish.',o:[['Feed a penguin a fish',()=>!!s.flags.penguin]],xp:60,after:0},
 {id:'relics',w:'ice',t:'Frozen Relics',d:'Seven relics lie hidden, one in every region of the frozen world.',o:[['Collect frozen relics',()=>[s.relics.length,7]]],xp:300,after:0,rw:{coins:250}},
);
const QUESTS_ICE=[
 {t:'A Frozen World',d:'The portal carried you into endless snow. Stay warm and get your bearings.',o:[['Explore the Frozen Forest',()=>s.iregs.includes(1)],['Warm up beside a fire',()=>!!s.flags.warmed],['Gather Snow Wood',()=>[s.stats.swood||0,6]]],xp:120,rw:{potion:2,coins:50}},
 {t:'Survivors in the Snow',d:'Smoke rises from a village in the south-west. Someone may still live there.',o:[['Find the Abandoned Snow Village',()=>s.iregs.includes(5)],['Talk to Elder Maren',()=>!!s.flags.maren],['Bring Maren 10 Snow Wood for the fire',()=>!!s.flags.mwood]],xp:160,rw:{fhood:1,coins:80}},
 {t:'Into the Ice Caves',d:'Maren says the crystals first appeared in caves beneath the Snowy Mountains.',o:[['Reach the Snowy Mountains',()=>s.iregs.includes(2)],['Find the Ice Caves',()=>s.iregs.includes(3)],['Read the cave inscription',()=>s.notes.includes(9)],['Craft a Frost Pickaxe',()=>!!s.stats.cr.fpick]],xp:200,rw:{coins:120}},
 {t:'The Ancient Ice Temple',d:'The inscription speaks of a glacier key and a frozen gate in the north-east.',o:[['Discover the Crystal Glacier',()=>s.iregs.includes(7)],['Recover the Glacier Key',()=>!!s.flags.gkey],['Open the Ice Temple gate',()=>!!s.flags.igate]],xp:240,rw:{coins:150}},
 {t:'Heart of the Crystals',d:'Three empty pedestals guard the inner sanctum. The murals hold the crystals\' secret.',o:[['Read the Origin Mural',()=>s.notes.includes(10)],['Light the three pedestals with Ice Crystals',()=>!!s.flags.seal]],xp:260,rw:{bandage:3,potion:2}},
 {t:'The Frost Colossus',d:'Something ancient stirs behind the sanctum seal. End the endless winter.',o:[['Defeat the Frost Colossus',()=>!!s.flags.boss]],xp:600,rw:{coins:500}},
];
ACH.push(
 ['rich','Treasure Chest','Hold 1,000 gold coins',()=>s.coins>=1000],
 ['shopper','Good Customer','Buy 10 items from merchants',()=>(s.stats.bought||0)>=10],
 ['ironset','Ironclad','Wear a full iron armour set',()=>!!s.flags.ironset],
 ['crystalset','Crystal Knight','Wear a full crystal armour set',()=>!!s.flags.crystalset],
 ['traveler','World Traveler','Step through the ancient portal',()=>s.iregs.length>0],
 ['iceexplorer','Frost Explorer','Discover all 7 Ice Biome areas',()=>s.iregs.length>=7],
 ['colossus','Thaw','Defeat the Frost Colossus',()=>!!s.flags.boss],
 ['relics','Relic Keeper','Collect all 7 Frozen Relics',()=>s.relics.length>=7],
);
Object.assign(OBJ,{
 portal:{n:'Ancient Portal',solid:1,act:'Use'},
 merchant:{n:'Merchant',solid:1,act:'Trade'},
 npc:{n:'Villager',solid:1,act:'Talk'},
 smelter:{n:'Smelter',solid:1,built:1,act:'Smelt',light:[2.6,'#ff8a3a']},
 crop:{n:'Crop',built:1,act:'Harvest',flat:1},
 spine:{n:'Snow Pine',solid:1,hp:7,tool:'axe',hand:1,act:'Chop',drops:[['swood',2,4],['leaves',0,1]],xp:5,re:2400,stump:1,fx:'wood'},
 ffern:{n:'Frozen Shrub',hp:1,hand:1,act:'Gather',drops:[['ffiber',1,3]],xp:2,re:900,fx:'snow'},
 fbush:{n:'Frostberry Bush',act:'Pick'},
 srock:{n:'Snowy Rock',solid:1,hp:6,tool:'pick',tier:1,act:'Mine',drops:[['stone',3,5]],xp:4,re:2800,fx:'stone'},
 icrys:{n:'Ice Crystal Cluster',solid:1,hp:6,tool:'pick',tier:1,act:'Mine',drops:[['icrystal',1,2]],xp:10,re:4000,fx:'crystal',light:[2,'#7ff']},
 forenode:{n:'Frozen Ore Vein',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['fore',1,2],['stone',1,1]],xp:14,re:5000,fx:'stone'},
 fgemnode:{n:'Frost Gem Deposit',solid:1,hp:9,tool:'pick',tier:2,act:'Mine',drops:[['fgem',1,1]],xp:24,re:7200,fx:'crystal',light:[2,'#9cf']},
 ashardnode:{n:'Ancient Ice',solid:1,hp:10,tool:'pick',tier:3,act:'Mine',drops:[['ashard',1,1]],xp:30,re:8000,fx:'crystal',light:[1.8,'#7ff']},
 cspire:{n:'Crystal Spire',solid:1,light:[2.4,'#7ff']},
 hut:{n:'Abandoned Hut',solid:1},
 snowman:{n:'Snowman',solid:1},
 ichest:{n:'Frozen Chest',solid:1,act:'Open'},
 relic:{n:'Frozen Relic',act:'Pick up',flat:1},
 pedestal:{n:'Crystal Pedestal',solid:1,act:'Place Ice Crystal on'},
 igate:{n:'Frozen Gate',solid:1,act:'Open'},
 iseal:{n:'Sanctum Seal',solid:1,act:'Inspect'},
 imural:{n:'Origin Mural',solid:1,act:'Read'},
 ibrazier:{n:'Frost Brazier',solid:1,light:[3.6,'#7ff']},
 vfire:{n:'Village Fire',solid:1,act:'Cook at',light:[5.5,'#ffa040']},
});
/* icons */
function armorIcon(c,slot,P){const [b,h,d]=P;
 if(slot==='head'){R(c,3,4,10,8,b);R(c,3,4,10,2,h);R(c,2,7,2,6,d);R(c,12,7,2,6,d);R(c,5,9,6,2,'#1a1a22')}
 else if(slot==='chest'){R(c,3,3,10,11,b);R(c,1,3,3,5,b);R(c,12,3,3,5,b);R(c,3,3,10,1,h);R(c,6,3,4,2,d);R(c,7,5,2,8,d)}
 else if(slot==='legs'){R(c,4,2,8,3,b);R(c,4,5,3,9,b);R(c,9,5,3,9,b);R(c,4,2,8,1,h);R(c,4,13,3,1,d);R(c,9,13,3,1,d)}
 else{R(c,2,7,5,6,b);R(c,9,7,5,6,b);R(c,2,12,6,2,d);R(c,9,12,6,2,d);R(c,2,7,5,1,h);R(c,9,7,5,1,h)}}
const APAL={iron:['#9aa3ad','#d5dbe2','#5f6770'],crystal:['#4fd0ec','#c8f8ff','#2a8fb5'],fur:['#8a5a34','#b07a4c','#5e3c22'],snow:['#e6edf4','#ffffff','#9fb0c2'],ci:['#8fc8ff','#e6f6ff','#4f86c8'],tunic:['#c9b36a','#e6d28a','#8a7a4a'],hide:['#8a5a34','#a8744a','#5a3a1e']};
const AMAT={ihelm:'iron',ichest:'iron',ilegs:'iron',iboots:'iron',chelm:'crystal',cchest:'crystal',clegs:'crystal',cboots:'crystal',fhood:'fur',wboots:'fur',sarmor:'snow',ciarmor:'ci',tunic:'tunic',armor:'hide'};
for(const id in AMAT)if(!['tunic','armor'].includes(id))ICON[id]=c=>armorIcon(c,ITEMS[id].slot,APAL[AMAT[id]]);
function bladeIcon(c,bl,hi,hilt){for(let t=0;t<9;t++){R(c,5+t,10-t,2,2,bl);R(c,6+t,10-t,1,1,hi)}R(c,3,10,6,2,hilt);R(c,3,12,2,2,'#5e3e22');R(c,2,13,2,2,'#5e3e22')}
Object.assign(ICON,{
 coin:c=>{D(c,8,8,6,'#b07a10');D(c,8,8,5,'#ffd24a');R(c,7,5,2,6,'#c8901a');R(c,5,5,1,1,'#fff6c0')},
 ingot:c=>{R(c,3,7,10,5,'#8a929c');R(c,4,6,8,1,'#c9d0d8');R(c,3,11,10,1,'#5f6770');R(c,5,8,2,1,'#e6ebf0')},
 rope:c=>{for(let r=5;r>1;r-=2){c.strokeStyle=r%4?'#c9a070':'#a8804a';c.lineWidth=2;c.beginPath();c.arc(8,8,r+1,0,6.28);c.stroke()}R(c,12,11,3,2,'#c9a070')},
 cdust:c=>{EL(c,8,11,6,3,'#4fa8c8');for(const [x,y] of [[5,9],[8,8],[11,10],[7,11],[10,12],[6,12]])R(c,x,y,2,1,'#b8f6ff');R(c,8,6,1,1,'#e8ffff')},
 seeds:c=>{R(c,4,5,8,9,'#c9a070');R(c,4,5,8,2,'#a8804a');R(c,6,3,4,2,'#8a6a40');for(const [x,y] of [[6,9],[9,10],[7,12]])R(c,x,y,2,1,'#5e3e22')},
 veg:c=>{EL(c,8,9,6,4,'#c0653a');EL(c,7,8,4,2,'#e08050');R(c,12,5,1,3,'#4fb556');R(c,13,4,2,1,'#4fb556')},
 bread:c=>{EL(c,8,10,7,4,'#b8783a');EL(c,8,8,6,3,'#d9984a');for(const x of [5,8,11])R(c,x,7,1,3,'#f0c080')},
 bandage:c=>{R(c,2,5,12,6,'#f4f1e6');R(c,2,5,12,1,'#ffffff');R(c,11,5,3,6,'#e0dccd');R(c,6,7,3,2,'#d9c4a0')},
 repair:c=>{for(let t=0;t<9;t++)R(c,3+t,12-t,2,2,'#8a929c');R(c,10,2,4,4,'#c9d0d8');R(c,11,3,2,2,'#0a2f37');for(let t=0;t<8;t++)R(c,4+t,4+t,2,1,'#8a5a2b');R(c,2,2,4,3,'#5f6770')},
 potion:c=>{R(c,6,1,4,3,'#c9a070');R(c,5,4,6,2,'#cfe8ff');EL(c,8,10,5,4,'#cfe8ff');EL(c,8,11,4,3,'#ff8a3a');R(c,6,9,2,1,'#ffd24a');R(c,5,7,1,2,'#ffffff')},
 swood:c=>{R(c,2,4,12,4,'#c9b8a0');R(c,2,4,12,1,'#ffffff');D(c,13,6,2,'#e6dccc');R(c,1,9,12,4,'#b0a088');R(c,1,9,12,1,'#ffffff');D(c,12,11,2,'#e6dccc')},
 ffiber:c=>{for(let k=0;k<6;k++)R(c,5+k,2,1,12,k%2?'#bfe4f0':'#8fc8de');R(c,4,7,8,2,'#5a8fae')},
 icrystal:c=>{for(let y=2;y<15;y++){const hw=y<6?y-1:Math.round((15-y)*.45);R(c,8-hw,y,hw*2,1,'#9fe6ff');R(c,8-hw,y,Math.max(1,hw),1,'#e8faff')}},
 fore:c=>{EL(c,8,10,6,4,'#5a6878');EL(c,8,9,6,4,'#7a8898');for(const [x,y] of [[5,8],[9,7],[10,10],[6,11]]){R(c,x,y,2,2,'#bfe8ff');R(c,x,y,1,1,'#ffffff')}},
 fgem:c=>{for(let y=3;y<14;y++){const hw=y<7?(y-2)*1.2|0:Math.round((14-y)*.9);R(c,8-hw,y,hw*2,1,y<7?'#b0a0ff':'#7a6ae0')}R(c,6,5,2,2,'#ffffff')},
 ashard:c=>{for(let y=1;y<15;y++){const w=Math.max(1,5-Math.abs(y-7)*.5|0);R(c,7-(y%3),y,w,1,'#d8f0ff');R(c,7-(y%3),y,1,1,'#ffffff')}R(c,9,6,1,4,'#7fd0ff')},
 fur:c=>{EL(c,8,8,6,5,'#9aa3ad');EL(c,8,7,5,4,'#c9d0d8');R(c,3,4,2,2,'#9aa3ad');R(c,11,4,2,2,'#9aa3ad');R(c,6,9,4,1,'#7a838c')},
 fberry:c=>{D(c,5,10,3,'#3a5ac0');D(c,10,10,3,'#4a6ad8');D(c,8,6,3,'#5a7ae8');R(c,7,5,1,1,'#cfe0ff');R(c,7,1,3,2,'#8fc8de')},
 sword:c=>bladeIcon(c,'#a8b0ba','#eef2f6','#8a6a40'),ssword:c=>bladeIcon(c,'#c8d0da','#ffffff','#c0533a'),isword:c=>bladeIcon(c,'#8fdcff','#e8faff','#4f86c8'),
 fpick:c=>toolDraw(c,'#8fdcff','#e8faff','pick'),
 fortune:c=>{D(c,8,10,4,'#ffd24a');D(c,8,10,2,'#0a2f37');R(c,6,3,5,4,'#3fae5a');R(c,7,3,2,2,'#bff0c8')},
 swift:c=>{for(let t=0;t<10;t++){R(c,4+t*.6,13-t,2,1,'#e8eef4');R(c,6+t*.6,13-t,2,1,'#9fd3e6')}R(c,3,12,2,3,'#ffd24a')},
 ember:c=>{R(c,5,1,6,1,'#c9a070');R(c,4,2,1,4,'#c9a070');R(c,11,2,1,4,'#c9a070');D(c,8,10,4,'#ff6a2a');D(c,8,10,2,'#ffd24a')},
 fheart:c=>{R(c,3,4,4,5,'#7fd0ff');R(c,9,4,4,5,'#7fd0ff');R(c,2,5,12,4,'#7fd0ff');R(c,4,9,8,2,'#7fd0ff');R(c,6,11,4,2,'#7fd0ff');R(c,4,5,2,2,'#ffffff');R(c,7,7,2,2,'#e8faff')},
 relic:c=>{R(c,5,3,6,10,'#bfe4ff');R(c,4,3,8,4,'#e8f6ff');R(c,6,5,1,1,'#2a4a6a');R(c,9,5,1,1,'#2a4a6a');R(c,4,12,8,2,'#7fb0d6')},
 _tp:c=>{R(c,6,1,4,10,'#e8eef4');R(c,7,2,2,8,'#ff5a3a');D(c,8,12,3,'#ff5a3a');R(c,10,3,2,1,'#e8eef4');R(c,10,6,2,1,'#e8eef4')},
});
/* sprites */
function personDraw(c,ox,oy,P){const [sk,hr,coat,acc]=P;R(c,ox+5,oy+14,3,5,'#3b4a6b');R(c,ox+8,oy+14,3,5,'#3b4a6b');R(c,ox+5,oy+19,3,1,'#3a2a20');R(c,ox+8,oy+19,3,1,'#3a2a20');R(c,ox+4,oy+9,8,6,coat);R(c,ox+3,oy+9,2,4,coat);R(c,ox+11,oy+9,2,4,coat);R(c,ox+3,oy+13,2,1,sk);R(c,ox+11,oy+13,2,1,sk);R(c,ox+4,oy+2,8,7,sk);R(c,ox+4,oy+1,8,2,hr);R(c,ox+4,oy+3,1,3,hr);R(c,ox+11,oy+3,1,3,hr);R(c,ox+6,oy+5,1,2,'#2a1d16');R(c,ox+9,oy+5,1,2,'#2a1d16');R(c,ox+7,oy+7,2,1,'#b0645a');if(acc)R(c,ox+4,oy+0,8,2,acc)}
const NPCP={smith:['#e8b48a','#3a2a20','#6b4a3a','#5a5a62'],general:['#f6d3ae','#a0522d','#3f9e3a',null],crystal:['#c98d5f','#f4f1e6','#8a5ad6','#b98cff'],maren:['#f6d3ae','#d9d9e0','#6a4a8a','#9aa3ad'],lia:['#9a6440','#2b1d14','#8a5a34','#c9d0d8']};
Object.assign(SP,{
 portal:o=>['portal',32,42,c=>{R(c,2,8,7,34,'#8f8670');R(c,23,8,7,34,'#8f8670');R(c,2,8,2,34,'#aaa186');R(c,23,8,2,34,'#aaa186');for(let x=2;x<30;x++){const y=Math.round(10-Math.sin((x-2)/28*Math.PI)*8);R(c,x,y,1,6,'#8f8670');R(c,x,y,1,1,'#bdb498')}R(c,0,38,32,4,'#6f6754');for(const [x,y] of [[4,16],[4,26],[25,20],[25,31],[15,4]])R(c,x,y,2,2,'#5fd0e8');R(c,2,30,3,4,'#4f8a3a')}],
 merchant:o=>['mer'+o.shop,32,32,c=>{const S=SHOPS[o.shop]||SHOPS.general;R(c,3,6,2,22,'#6b4626');R(c,27,6,2,22,'#6b4626');for(let x=1;x<31;x++)R(c,x,3,1,6,Math.floor(x/4)%2?S.col:'#f4f1e6');R(c,1,9,30,1,'rgba(0,0,0,.25)');personDraw(c,8,8,NPCP[o.shop]||NPCP.general);R(c,2,20,28,10,'#a0703f');R(c,2,20,28,2,'#c48a4a');R(c,2,29,28,1,'#6b4626');
  if(o.shop==='smith'){R(c,6,17,6,3,'#8a929c');R(c,20,16,2,4,'#c9d0d8');R(c,22,17,3,2,'#8a5a2b')}else if(o.shop==='crystal'){R(c,6,15,2,5,'#6ff3ff');R(c,9,16,2,4,'#b98cff');R(c,21,15,3,5,'#6ff3ff')}else{D(c,8,18,2,'#e2304e');D(c,12,18,2,'#ffd24a');R(c,20,16,5,4,'#c9a070')}}],
 npc:o=>['npc'+o.who,16,20,c=>personDraw(c,0,0,NPCP[o.who]||NPCP.maren)],
 smelter:()=>['smelt',16,24,c=>{R(c,1,6,14,18,'#7d756a');R(c,1,6,14,2,'#978e80');for(let y=9;y<24;y+=4)R(c,1,y,14,1,'#5f5850');R(c,4,14,8,7,'#2a1a10');R(c,5,15,6,5,'#ff6a2a');R(c,6,16,4,3,'#ffd24a');R(c,10,0,4,7,'#5f5850');R(c,10,0,4,1,'#4a443d')}],
 crop:o=>{const st=cropStage(o);return ['crop'+st,16,14,c=>{EL(c,8,10,7,3,'#6b4626');EL(c,8,9,6,2,'#7a5230');for(const x of [4,8,12]){if(st>=1)R(c,x,7,1,2,'#6fd06a');if(st>=2){R(c,x-1,5,1,3,'#4fb556');R(c,x+1,4,1,4,'#4fb556')}if(st>=3){R(c,x-1,2,3,3,'#3f9e3a');R(c,x,9,2,1,'#c0653a')}}}]},
 spine:o=>['spine'+(o.v%2),32,44,c=>{R(c,14,34,4,10,'#6b4626');for(let L=0;L<4;L++){const top=4+L*8,h=12,w0=4+L*3;for(let y=0;y<h;y++){const hw=Math.round(w0*.3+y*(w0+3)/h);R(c,16-hw,top+y,hw*2,1,y%3?'#2a6a4a':'#24583e');if(y<2)R(c,16-hw,top+y,hw*2,1,'#f4f8fc')}R(c,16-(w0+3),top+h-1,(w0+3)*2,1,'#e6eef4')}R(c,15,2,2,3,'#ffffff')}],
 ffern:()=>['ffern',16,14,c=>{for(const a of [-2.5,-2.0,-1.55,-1.1,-.65])for(let t=0;t<7;t++){const x=8+Math.cos(a)*t,y=13+Math.sin(a)*t;R(c,x,y,1,1,'#8fc8de');if(t>4)R(c,x,y,1,1,'#ffffff')}}],
 fbush:o=>['fbush'+(o.b>0?1:0),16,14,c=>{EL(c,8,9,7,5,'#3a6a6a');EL(c,8,8,7,5,'#4a8a8a');R(c,3,4,10,2,'#f4f8fc');if(o.b>0)for(const [x,y] of [[4,8],[9,6],[12,9],[7,11],[11,11]]){R(c,x,y,2,2,'#4a6ad8');R(c,x,y,1,1,'#cfe0ff')}}],
 srock:()=>['srock',16,14,c=>{rockBase(c);EL(c,8,5,6,2,'#f4f8fc');R(c,3,6,3,1,'#ffffff')}],
 icrys:()=>['icrys',16,20,c=>{EL(c,8,17,6,3,'#5a6878');const cr=(x,h,w)=>{R(c,x,18-h,w,h,'#9fe6ff');R(c,x,18-h,1,h,'#ffffff')};cr(3,8,3);cr(6,14,4);cr(10,10,3);cr(13,5,2)}],
 forenode:()=>['forenode',16,14,c=>{EL(c,8,9,7,5,'#4a5868');EL(c,8,8,7,5,'#6a7888');for(const [x,y] of [[4,8],[9,6],[11,9],[6,10]]){R(c,x,y,2,2,'#bfe8ff');R(c,x,y,1,1,'#ffffff')}R(c,4,4,8,2,'#f4f8fc')}],
 fgemnode:()=>['fgemnode',16,16,c=>{EL(c,8,11,7,5,'#6aa8c0');EL(c,8,10,7,5,'#8fd0e6');for(const [x,y] of [[4,8],[9,6],[11,10]]){R(c,x,y,3,3,'#9a8aff');R(c,x,y,1,1,'#ffffff')}}],
 ashardnode:()=>['ashardn',16,22,c=>{for(let y=0;y<20;y++){const w=4+Math.round(Math.sin(y/20*Math.PI)*4);R(c,8-w,2+y,w*2,1,y%4?'#cfe8f8':'#b8d8f0')}R(c,6,4,1,14,'#ffffff');R(c,10,8,1,8,'#7fd0ff')}],
 cspire:o=>['cspire'+(o.v%2),16,34,c=>{const h=o.v%2?30:24;for(let y=0;y<h;y++){const w=Math.max(1,Math.round(y*.22));R(c,8-w,34-h+y,w*2,1,'#6fe0f8');R(c,8-w,34-h+y,1,1,'#ffffff')}EL(c,8,32,6,2,'#8fd0e6');R(c,11,26,2,8,'#b98cff')}],
 hut:o=>['hut'+(o.v%2),44,40,c=>{R(c,6,18,32,22,'#7a5232');for(let y=20;y<40;y+=4)R(c,6,y,32,1,'#5e3e22');for(let y=0;y<20;y++){const hw=Math.round(y*1.05)+2;R(c,22-hw,y,hw*2,1,y%3?'#6b4626':'#5e3e22');if(y<3||o.v%2&&y>12&&y<16)R(c,22-hw,y,hw*2,1,'#f4f8fc')}R(c,0,18,44,3,'#f4f8fc');R(c,18,28,8,12,'#3a2614');if(o.v%2){R(c,26,6,8,6,'#2a1a10')}else{R(c,9,25,7,6,'#ffe08a');R(c,12,25,1,6,'#3a2614')}}],
 snowman:()=>['snowman',16,22,c=>{D(c,8,16,5,'#f4f8fc');D(c,8,8,4,'#ffffff');R(c,6,7,1,1,'#222');R(c,9,7,1,1,'#222');R(c,8,9,3,1,'#ff8a3a');R(c,4,11,8,2,'#d94f3a');R(c,5,1,6,3,'#2a2a32');R(c,4,4,8,1,'#2a2a32')}],
 ichest:o=>['ich'+(o.open?1:0),16,16,c=>chestDraw(c,o.open,'#4f6f98','#7aa0c8','#cfe8ff')],
 relic:()=>['relic',16,14,c=>{EL(c,8,12,5,2,'rgba(127,208,255,.35)');R(c,5,2,6,10,'#bfe4ff');R(c,4,2,8,4,'#e8f6ff');R(c,6,4,1,1,'#2a4a6a');R(c,9,4,1,1,'#2a4a6a');R(c,4,11,8,2,'#7fb0d6')}],
 pedestal:o=>['ped'+(o.lit?1:0),16,22,c=>{R(c,4,10,8,12,'#9fb3c8');R(c,4,10,2,12,'#c8dceb');R(c,2,8,12,3,'#c8dceb');R(c,3,20,10,2,'#7a90a8');if(o.lit){R(c,6,1,4,7,'#9fe6ff');R(c,7,0,2,8,'#ffffff')}else R(c,6,7,4,1,'#4a5a70')}],
 igate:()=>['igate',16,30,c=>{R(c,0,4,16,26,'#8fb2cf');R(c,0,2,16,3,'#e8f4ff');R(c,2,8,12,22,'#2a3a58');for(const [x,y] of [[8,12],[8,20],[4,16],[12,16],[5,13],[11,19],[5,19],[11,13]])R(c,x,y,1,1,'#bfe8ff');R(c,7,15,3,3,'#e8faff')}],
 iseal:()=>['iseal',16,24,c=>{R(c,0,0,16,24,'rgba(127,220,255,.55)');for(let y=0;y<24;y+=3)R(c,0,y,16,1,'rgba(255,255,255,.35)');R(c,6,8,4,8,'#e8faff');R(c,4,10,8,4,'#e8faff')}],
 imural:()=>['imural',16,24,c=>{R(c,1,2,14,22,'#9fb3c8');R(c,1,2,14,2,'#e8f4ff');R(c,3,5,10,17,'#4a5a78');D(c,8,10,3,'#bfe8ff');for(const [x,y] of [[8,5],[8,15],[3,10],[13,10]])R(c,x,y,1,1,'#bfe8ff');R(c,5,18,6,2,'#7fd0ff')}],
 ibrazier:()=>['ibraz',16,16,c=>{R(c,3,7,10,3,'#7a90a8');R(c,2,6,12,1,'#c8dceb');R(c,6,10,4,6,'#5a6a80');R(c,4,6,8,1,'#7fd0ff')}],
 vfire:()=>['fire',16,12,SP.campfire({})[3]],
});
function cropStage(o){return Math.max(0,Math.min(3,Math.floor((s?s.time-(o.pt||0):0)/240)))}
