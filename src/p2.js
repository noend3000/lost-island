<script>
{
'use strict';
/* ================= CORE ================= */
let W=443,H=316;const LW=140,LH=100; // worlds are 443x316 tiles (10x the original 140x100, which stays in the top-left corner)
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function hash(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s){let t=0,a=.5,f=1;for(let i=0;i<4;i++){t+=a*vnoise(x*f,y*f,s+i*17);a*=.5;f*=2}return t/.9375}
const G={DEEP:0,WATER:1,SAND:2,GRASS:3,JUNGLE:4,ROCK:5,CLIFF:6,CAVE:7,CWALL:8,TFLOOR:9,TWALL:10,LAGOON:11};
const SOLIDG=[1,1,0,0,0,0,1,0,1,0,1,1];
const WATERG=[1,1,0,0,0,0,0,0,0,0,0,1];
const WALLG=[0,0,0,0,0,0,1,0,1,0,1,0];
const REGN=['Open Sea','Sunny Beach','Tropical Forest','Deep Jungle','Mountain Area','Hidden Cave','Ancient Temple','Secret Lagoon'];
const DIRS=[[0,1],[-1,0],[1,0],[0,-1]];
const SKIN=['#f6d3ae','#e8b48a','#c98d5f','#9a6440','#6b4428'];
const HAIR=['#2b1d14','#5a3a1e','#a0522d','#e8c26a','#d94f3a','#43465a'];
const SHIRT=['#ff7a59','#3fa7d6','#7bd35e','#ffd23f','#b57bff','#f4f1e6'];
const PANTS=['#3b4a6b','#6b4a2b','#2f5d50','#5a5a62'];
const STYLES=['Short','Long','Bandana'];

/* ================= DATA ================= */
const ITEMS={
 wood:{n:'Wood',k:'res',d:'Timber for tools and buildings.'},
 stone:{n:'Stone',k:'res',d:'Common stone. Break rocks with a pickaxe for more.'},
 leaves:{n:'Leaves',k:'res',d:'Broad tropical leaves for roofs and bedding.'},
 fiber:{n:'Fiber',k:'res',d:'Tough plant fiber, twisted into cord.'},
 iron:{n:'Iron Ore',k:'res',d:'Rusty ore from the mountain and the cave.'},
 gold:{n:'Gold',k:'res',d:'Gleaming gold. The Ilari prized it.'},
 crystal:{n:'Rare Crystal',k:'res',d:'A crystal that glows faintly from within.'},
 hide:{n:'Boar Hide',k:'res',d:'Thick hide from a wild boar.'},
 berries:{n:'Berries',k:'food',food:[10,0,2],d:'Sweet wild berries. Monkeys love them.'},
 coconut:{n:'Coconut',k:'food',food:[12,2,10],d:'Fresh coconut water and flesh.'},
 fish:{n:'Raw Fish',k:'food',food:[6,-4,0],d:'Better cooked over a campfire.'},
 cfish:{n:'Grilled Fish',k:'food',food:[28,8,6],d:'Smoky and filling.'},
 meat:{n:'Raw Meat',k:'food',food:[6,-6,0],d:'Cook it before eating.'},
 cmeat:{n:'Roast Meat',k:'food',food:[38,12,8],d:'A survivor\'s feast.'},
 stew:{n:'Tropical Stew',k:'food',food:[55,25,30],d:'Fish, berries and coconut. Restores a lot.'},
 axe:{n:'Wooden Axe',k:'tool',tool:'axe',tier:1,d:'Chops trees twice as fast.'},
 iaxe:{n:'Iron Axe',k:'tool',tool:'axe',tier:2,d:'Fells trees in a couple of swings.'},
 pick:{n:'Stone Pickaxe',k:'tool',tool:'pick',tier:1,d:'Mines rocks, iron and boulders.'},
 ipick:{n:'Iron Pickaxe',k:'tool',tool:'pick',tier:2,d:'Mines gold and rare crystals.'},
 rod:{n:'Fishing Rod',k:'tool',tool:'rod',tier:1,d:'Face water and press action to cast.'},
 spear:{n:'Spear',k:'eq',slot:'weapon',atk:10,d:'Attack +10.'},
 ispear:{n:'Iron Spear',k:'eq',slot:'weapon',atk:18,d:'Attack +18.'},
 torch:{n:'Torch',k:'eq',slot:'light',light:4.6,place:'torchp',d:'Equip to light your way, or place it.'},
 lantern:{n:'Crystal Lantern',k:'eq',slot:'light',light:7,d:'A bright, steady crystal light.'},
 tunic:{n:'Fiber Tunic',k:'eq',slot:'body',def:3,d:'Defense +3.'},
 armor:{n:'Hide Armor',k:'eq',slot:'body',def:6,d:'Defense +6.'},
 amulet:{n:'Moon Amulet',k:'eq',slot:'charm',hp:30,art:1,d:'Max health +30. It hums near the western cliffs.'},
 campfire:{n:'Campfire',k:'place',place:'campfire',d:'Light, warmth and cooking. Rest nearby.'},
 shelter:{n:'Leaf Shelter',k:'place',place:'shelter',d:'Your first home. Sleep here and upgrade it later.'},
 wall:{n:'Wooden Wall',k:'place',place:'wall',rot:1,d:'Rotatable wall segment.'},
 floor:{n:'Wooden Floor',k:'place',place:'floor',floor:1,d:'Plank flooring for your base.'},
 box:{n:'Storage Box',k:'place',place:'box',d:'Stores 12 stacks of items.'},
 bed:{n:'Bed',k:'place',place:'bed',rot:1,d:'Sleep through the night.'},
 trap:{n:'Fishing Trap',k:'place',place:'trap',water:1,d:'Place in shallow water. Catches fish over time.'},
 pot:{n:'Cooking Pot',k:'place',place:'pot',d:'Cook hearty stews.'},
 table:{n:'Table',k:'place',place:'table',d:'Furniture.'},
 chair:{n:'Chair',k:'place',place:'chair',rot:1,d:'Furniture. Rotatable.'},
 plant:{n:'Flower Pot',k:'place',place:'plant',d:'A little colour for home.'},
 compass:{n:'Broken Compass',k:'art',d:'The needle always points to the mountain.'},
 tablet:{n:'Ancient Tablet',k:'art',d:'Carved with Ilari glyphs.'},
 sunkey:{n:'Sun Key',k:'art',d:'A heavy golden key shaped like the sun.'},
 idol:{n:'Jade Idol',k:'art',d:'A small jade figure with patient eyes.'},
 ring:{n:'Captain\'s Ring',k:'art',d:'Engraved: "For the one who stays."'},
 mask:{n:'Golden Mask',k:'art',d:'The face of the last Ilari keeper.'},
};
const ARTS=['compass','tablet','sunkey','idol','amulet','ring','mask'];
const OBJ={
 palm:{n:'Palm Tree',solid:1,hp:6,tool:'axe',hand:1,act:'Chop',drops:[['wood',2,3],['leaves',1,2]],xp:3,re:1800,stump:1,fx:'wood'},
 cpalm:{n:'Coconut Palm',solid:1,act:'Shake'},
 tree:{n:'Tree',solid:1,hp:7,tool:'axe',hand:1,act:'Chop',drops:[['wood',3,4],['leaves',1,1]],xp:3,re:2200,stump:1,fx:'wood'},
 jtree:{n:'Jungle Tree',solid:1,hp:8,tool:'axe',hand:1,act:'Chop',drops:[['wood',3,5],['leaves',2,3],['fiber',0,1]],xp:4,re:2400,stump:1,fx:'wood'},
 stump:{n:'Stump',flat:1},
 bush:{n:'Berry Bush',act:'Pick'},
 fern:{n:'Fern',hp:1,hand:1,act:'Gather',drops:[['leaves',2,3]],xp:1,re:900,fx:'leaf'},
 tallgrass:{n:'Tall Grass',hp:1,hand:1,act:'Cut',drops:[['fiber',1,2]],xp:1,re:700,fx:'leaf'},
 flower:{n:'Flower',flat:1},
 pebble:{n:'Loose Stones',hp:1,hand:1,act:'Pick up',drops:[['stone',1,2]],xp:1,re:1000,fx:'stone',flat:1},
 driftwood:{n:'Driftwood',hp:1,hand:1,act:'Pick up',drops:[['wood',2,2]],xp:1,re:1400,fx:'wood',flat:1},
 rock:{n:'Rock',solid:1,hp:6,tool:'pick',tier:1,act:'Mine',drops:[['stone',3,5]],xp:4,re:2800,fx:'stone'},
 iron:{n:'Iron Vein',solid:1,hp:8,tool:'pick',tier:1,act:'Mine',drops:[['iron',1,2],['stone',1,2]],xp:8,re:4300,fx:'stone'},
 gold:{n:'Gold Vein',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['gold',1,2]],xp:14,re:5800,fx:'gold'},
 crystal:{n:'Rare Crystal',solid:1,hp:8,tool:'pick',tier:2,act:'Mine',drops:[['crystal',1,2]],xp:20,re:7200,fx:'crystal',light:[2.6,'#7ff']},
 boulder:{n:'Boulder',solid:1,hp:8,tool:'pick',tier:1,act:'Break',drops:[['stone',3,4]],xp:15,fx:'stone'},
 crack:{n:'Cracked Wall',solid:1,hp:6,tool:'pick',tier:1,act:'Break',drops:[['stone',2,3]],xp:30,fx:'stone'},
 wreck:{n:'Shipwreck',solid:1,act:'Search'},
 xmark:{n:'Marked Sand',hp:3,act:'Dig',flat:1},
 chest:{n:'Treasure Chest',solid:1,act:'Open'},
 gchest:{n:'Golden Chest',solid:1,act:'Open'},
 cchest:{n:'Sealed Chest',solid:1,act:'Open'},
 note:{n:'Old Note',act:'Read',flat:1},
 ruin:{n:'Carved Altar',solid:1,act:'Examine'},
 pillar:{n:'Ancient Pillar',solid:1},
 statue:{n:'Stone Guardian',solid:1},
 lever:{n:'Stone Lever',solid:1,act:'Pull'},
 tdoor:{n:'Temple Door',solid:1,act:'Open'},
 glyph:{n:'Guardian Glyph',solid:1,act:'Turn'},
 mural:{n:'Ancient Mural',solid:1,act:'Read'},
 vault:{n:'Vault Gate',solid:1,act:'Inspect'},
 altar:{n:'Moon Altar',solid:1,act:'Take'},
 gate:{n:'Sealed Gate',solid:1,act:'Open'},
 brazier:{n:'Brazier',solid:1,light:[3.6,'#ffb347']},
 _re:{flat:1},
 campfire:{n:'Campfire',solid:1,act:'Cook',built:1,light:[5.2,'#ffa040']},
 torchp:{n:'Torch',built:1,solid:1,light:[3.9,'#ffb050']},
 wall:{n:'Wooden Wall',solid:1,built:1,rot:1},
 box:{n:'Storage Box',solid:1,built:1,act:'Open'},
 bed:{n:'Bed',built:1,solid:1,act:'Sleep',rot:1},
 trap:{n:'Fishing Trap',built:1,solid:1,act:'Check'},
 pot:{n:'Cooking Pot',built:1,solid:1,act:'Cook',light:[2,'#ff9a50']},
 shelter:{n:'Shelter',built:1,solid:1,act:'Enter'},
 table:{n:'Table',built:1,solid:1},
 chair:{n:'Chair',built:1,rot:1},
 plant:{n:'Flower Pot',built:1,solid:1},
};
const RECIPES=[
 {id:'axe',cat:'Tools',req:{wood:4,stone:2},lvl:1},
 {id:'pick',cat:'Tools',req:{wood:3,stone:5,fiber:2},lvl:1},
 {id:'rod',cat:'Tools',req:{wood:3,fiber:4},lvl:1},
 {id:'torch',cat:'Tools',req:{wood:1,fiber:1},out:2,lvl:1},
 {id:'campfire',cat:'Survival',req:{wood:5,stone:4},lvl:1},
 {id:'shelter',cat:'Building',req:{wood:8,leaves:10,fiber:4},lvl:1},
 {id:'spear',cat:'Gear',req:{wood:3,stone:2,fiber:2},lvl:2},
 {id:'tunic',cat:'Gear',req:{fiber:10,leaves:6},lvl:2},
 {id:'bed',cat:'Furniture',req:{wood:6,leaves:8,fiber:4},lvl:2},
 {id:'wall',cat:'Building',req:{wood:3},lvl:2},
 {id:'floor',cat:'Building',req:{wood:2},lvl:2},
 {id:'box',cat:'Building',req:{wood:8,fiber:2},lvl:2},
 {id:'trap',cat:'Survival',req:{wood:4,fiber:5},lvl:3},
 {id:'pot',cat:'Survival',req:{stone:6,iron:2},lvl:3},
 {id:'table',cat:'Furniture',req:{wood:6},lvl:3},
 {id:'chair',cat:'Furniture',req:{wood:4},lvl:3},
 {id:'plant',cat:'Furniture',req:{stone:2,leaves:2,berries:1},lvl:3},
 {id:'iaxe',cat:'Tools',req:{iron:3,wood:3},lvl:4},
 {id:'ipick',cat:'Tools',req:{iron:4,wood:3,stone:2},lvl:4},
 {id:'armor',cat:'Gear',req:{hide:3,fiber:6},lvl:4},
 {id:'ispear',cat:'Gear',req:{iron:3,wood:3,fiber:2},lvl:5},
 {id:'lantern',cat:'Gear',req:{iron:2,crystal:1},lvl:5},
 {id:'cfish',cat:'Cooking',req:{fish:1},st:'fire',lvl:1},
 {id:'cmeat',cat:'Cooking',req:{meat:1},st:'fire',lvl:1},
 {id:'stew',cat:'Cooking',req:{fish:1,berries:2,coconut:1},st:'pot',lvl:1},
];
const SHELTER=[null,{n:'Leaf Shelter'},{n:'Wooden Cabin',req:{wood:20,stone:8,fiber:6},lvl:3},{n:'Stone House',req:{stone:20,wood:12,iron:4},lvl:5}];
const NOTES={
 1:{t:"Captain's Log",b:"The storm took the mast and most of our hope. If anyone finds this: the old charts swore this island does not exist.\n\nThey also swore the first captain to land here buried his ring on the eastern sand, beneath three palms standing in a row. I never believed in treasure. I believe in it now."},
 2:{t:'Carved Altar',b:"Weathered glyphs circle the stone. You trace them with your fingers:\n\n\"Before the people there was only the Wave. From the wave grew the Leaf. Above the leaf rose the Sun, and last came the Moon to watch over all.\"\n\nBelow, a carving shows a mountain with a sun-shaped key hidden in its heart."},
 3:{t:'Scratched Wall',b:"Someone scratched words into the rock long ago:\n\n\"Pull as the sun travels the sky: first where it rises, then where it stands at noon, last where it sets.\"\n\nThree stone levers wait in the dark. Morning always comes from the east."},
 4:{t:'Ilari Scroll',b:"We are the Ilari, keepers of this island. We did not hide our treasures from the sea. We hid them from greed.\n\nWhoever reads this has patience, and patience is the only key we ever truly made."},
 5:{t:'Ancient Mural',b:"The mural shows four guardians in a row: a Wave, a Leaf, a Sun and a Moon.\n\nBeside them, a keeper raises a glowing amulet toward a gate in the western cliffs, and the stone opens onto still blue water."},
 6:{t:'The Last Keeper',b:"To the one who found the lagoon:\n\nThe Ilari did not vanish. We sailed on when the island had given us enough, and left it for whoever needed it next. The mask is yours now, and the island with it.\n\nBuild. Rest. Watch the sunsets. Nobody stays lost here forever."},
 7:{t:"Explorer's Note",b:"Boulders choke the mountain pass. My hands are raw from trying.\n\nWith a proper stone pickaxe I could break through to the old cave the islanders feared. I would bring torches: they say it is dark as ink inside."},
};
const QUESTS=[
 {t:'Survive the Shipwreck',d:'You wash ashore with nothing. Find food, water and shelter from the wreck.',o:[['Eat something (berry bushes grow inland)',()=>s.stats.ate>=1],['Drink from a coconut (shake a coconut palm)',()=>s.stats.coco>=1],['Search the shipwreck',()=>!!s.flags.wreck]],xp:40,rw:{fiber:3}},
 {t:'First Tools',d:'Bare hands will not get you far. Gather materials and make an axe.',o:[['Gather wood',()=>[s.stats.wood,5]],['Gather stone',()=>[s.stats.stone,3]],['Craft a Wooden Axe',()=>!!s.stats.cr.axe]],xp:60,rw:{torch:2}},
 {t:'Build a Home',d:'A shelter keeps the rain off and the nights calm.',o:[['Build a Leaf Shelter',()=>!!s.stats.pl.shelter],['Light a Campfire',()=>!!s.stats.pl.campfire],['Cook a meal at the campfire',()=>s.stats.cook>=1]],xp:80,rw:{berries:4}},
 {t:'Explore the Jungle',d:'Strange carvings are said to lie deep in the eastern jungle.',o:[['Discover the Deep Jungle',()=>s.regs.includes(3)],['Examine the jungle ruins',()=>!!s.flags.ruins]],xp:100,rw:{coconut:2}},
 {t:'The Hidden Cave',d:'The altar spoke of a sun-shaped key hidden in the mountain\'s heart.',o:[['Craft a Stone Pickaxe',()=>!!s.stats.cr.pick],['Break through the boulders at the mountain pass',()=>!!s.flags.pass],['Find the Hidden Cave',()=>s.regs.includes(5)],['Open the sealed cave chest',()=>!!s.flags.sunkey]],xp:150,rw:{torch:3}},
 {t:'Ancient Secrets',d:'An ancient temple rises in the north-east jungle. The Sun Key may open it.',o:[['Reach the Ancient Temple',()=>s.regs.includes(6)],['Unlock the temple door',()=>!!s.flags.tdoor],['Awaken the four guardians',()=>!!s.flags.glyphs],['Claim the Moon Amulet',()=>!!s.flags.amulet]],xp:200,rw:{crystal:2}},
 {t:'The Secret Lagoon',d:'The mural showed a gate in the western cliffs that opens for the amulet.',o:[['Open the sealed gate in the west',()=>!!s.flags.gate],['Discover the Secret Lagoon',()=>s.regs.includes(7)],['Find the Lost Treasure',()=>!!s.flags.treasure]],xp:300,rw:{gold:5}},
];
const SIDES=[
 {id:'fish',t:'Gone Fishing',d:'Catch 5 fish with a rod or a fishing trap.',o:[['Catch fish',()=>[s.stats.fish,5]]],xp:60,after:1,rw:{cfish:2}},
 {id:'x',t:"The Captain's Ring",d:"The captain's log mentions treasure beneath three palms on the eastern sand.",o:[['Dig up the buried treasure',()=>!!s.flags.xdug]],xp:120,after:1,need:()=>s.notes.includes(1)},
 {id:'boar',t:'Boar Hunter',d:'Wild boars roam the forest and jungle. Defeat 3 of them.',o:[['Defeat boars',()=>[s.stats.boar,3]]],xp:90,after:2,rw:{hide:2}},
 {id:'monkey',t:'Monkey Business',d:'Jungle monkeys love berries. Share some with one.',o:[['Feed a monkey',()=>!!s.flags.monkey]],xp:50,after:3},
 {id:'art',t:'Lost Civilization',d:'Collect all 7 artifacts hidden around the island.',o:[['Collect artifacts',()=>[s.arts.length,7]]],xp:250,after:3,rw:{gold:6}},
];
const ACH=[
 ['night','First Night','Survive until day 2',()=>s.day>=2],
 ['lumber','Lumberjack','Gather 50 wood',()=>s.stats.wood>=50],
 ['miner','Rock Breaker','Gather 40 stone',()=>s.stats.stone>=40],
 ['angler','Angler','Catch 10 fish',()=>s.stats.fish>=10],
 ['chef','Island Chef','Cook 10 meals',()=>s.stats.cook>=10],
 ['build','Architect','Place 20 buildings',()=>s.stats.placed>=20],
 ['explorer','Explorer','Discover all 7 areas',()=>s.regs.length>=7],
 ['carto','Cartographer','Explore 60% of the island',()=>s.expl>=60],
 ['slayer','Boar Slayer','Defeat 5 boars',()=>s.stats.boar>=5],
 ['friend','Monkey Friend','Feed a monkey',()=>!!s.flags.monkey],
 ['hunter','Treasure Hunter','Open 4 treasure chests',()=>s.stats.chest>=4],
 ['archae','Archaeologist','Collect all 7 artifacts',()=>s.arts.length>=7],
 ['home','Home Sweet Home','Upgrade to a Stone House',()=>!!s.flags.house3],
 ['lvl5','Seasoned Survivor','Reach level 5',()=>s.lvl>=5],
 ['legend','Island Legend','Complete the main story',()=>s.q>=QUESTS.length],
];

/* ================= SPRITES ================= */
const sprCache=new Map();
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function spr(key,w,h,fn){let c=sprCache.get(key);if(!c){c=mk(w,h);const x=c.getContext('2d');fn(x,w,h);sprCache.set(key,c)}return c}
function R(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function D(c,cx,cy,r,col){c.fillStyle=col;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y)+.5);c.fillRect(cx-w,cy+y,w*2,1)}}
function EL(c,cx,cy,rx,ry,col){c.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));c.fillRect(cx-w,cy+y,w*2,1)}}

function drawPalm(c,coco,flip){
 const f=flip?-1:1;let tx=0,ty=13;
 for(let i=0;i<30;i++){const y=43-i,x=18+Math.round(Math.sin(i/30*1.5)*4*f);R(c,x,y,4,1,i%4==0?'#7a5230':'#a0703f');R(c,x+(f>0?0:3),y,1,1,'#6b4626');if(i===29)tx=x+2}
 const fr=[[-1,-.15],[1,-.15],[-.85,.55],[.85,.55],[-.35,-1],[.4,-.9],[0,.95]];
 for(const [dx,dy] of fr)for(let t=0;t<13;t++){const x=Math.round(tx+dx*t),y=Math.round(ty+dy*t*.55+t*t*.045);R(c,x-1,y,3,2,t<3?'#2f7d32':'#3f9e3a');if(t%3==1)R(c,x,y+2,1,1,'#2a6e2d');R(c,x,y,1,1,'#6ccc5c')}
 if(coco){D(c,tx-2,ty+3,2,'#7a4a22');D(c,tx+2,ty+3,2,'#6a3d1b');D(c,tx,ty+5,2,'#82512a');R(c,tx-3,ty+2,1,1,'#b07a48');R(c,tx+1,ty+2,1,1,'#a06a38')}
}
function drawTree(c,v){const P=[['#2f8f3c','#3fa84a','#5cc05a','#246f30'],['#3a9a3a','#4fb24a','#7ccf5f','#2b7a2e'],['#2d8a4a','#3aa35a','#62c473','#216a38']][v%3];
 R(c,14,26,5,12,'#7a5230');R(c,14,26,1,12,'#5e3e22');R(c,18,28,1,10,'#9a6b3f');R(c,12,36,9,2,'#6b4626');
 D(c,16,17,11,P[3]);D(c,16,15,11,P[0]);D(c,11,13,7,P[1]);D(c,21,11,6,P[1]);D(c,15,8,6,P[2]);
 for(let k=0;k<16;k++){const x=6+((k*37)%20),y=5+((k*53)%19);R(c,x,y,1,1,k%2?P[2]:P[3])}
}
function drawJTree(c){R(c,15,28,6,18,'#5b3b22');R(c,15,28,2,18,'#4a2f1a');R(c,11,43,14,3,'#4a2f1a');
 D(c,18,19,14,'#14532a');D(c,18,17,13,'#1f6e34');D(c,11,14,8,'#2a8540');D(c,25,13,8,'#2a8540');D(c,18,8,7,'#3a9a4c');
 for(const x of [7,12,25,29])for(let y=20;y<26+(x%5);y++)R(c,x,y,1,1,'#3c9a45');
 for(let k=0;k<18;k++)R(c,6+((k*41)%24),4+((k*29)%22),1,1,k%2?'#56b765':'#14532a')}
function rockBase(c){EL(c,8,9,7,5,'#5f5f69');EL(c,8,8,7,5,'#8c8c96');EL(c,6,6,4,3,'#a9a9b3');R(c,4,5,2,1,'#c9c9d1');R(c,10,11,3,1,'#6e6e78')}
const SP={
 palm:o=>['palm'+(o.v&1),40,44,c=>drawPalm(c,0,o.v&1)],
 cpalm:o=>['cpalm'+(o.c>0?1:0)+(o.v&1),40,44,c=>drawPalm(c,o.c>0,o.v&1)],
 tree:o=>['tree'+(o.v%3),32,38,c=>drawTree(c,o.v)],
 jtree:()=>['jtree',36,46,drawJTree],
 stump:()=>['stump',16,12,c=>{EL(c,8,8,6,3,'#6b4626');R(c,2,8,12,3,'#5e3e22');EL(c,8,7,5,2,'#c49a62');EL(c,8,7,3,1,'#a87c4a');R(c,10,1,1,5,'#4caf50');R(c,8,2,2,1,'#5cc05a');R(c,11,1,2,1,'#6fd06a')}],
 bush:o=>['bush'+(o.b>0?1:0),16,14,c=>{EL(c,8,9,7,5,'#2c8237');EL(c,8,8,7,5,'#3fa04a');D(c,5,7,3,'#4cb556');D(c,11,6,3,'#4cb556');R(c,6,4,2,1,'#7ed86e');if(o.b>0)for(const [x,y] of [[4,8],[9,5],[12,9],[7,11],[11,11],[5,4],[8,8]]){R(c,x,y,2,2,'#e2304e');R(c,x,y,1,1,'#ff9aac')}}],
 fern:()=>['fern',16,14,c=>{for(const a of [-2.5,-2.0,-1.55,-1.1,-.65,-2.9,-.25])for(let t=0;t<8;t++){const x=8+Math.cos(a)*t,y=13+Math.sin(a)*t+t*t*.05;R(c,x,y,1,1,'#2e8b3a');if(t>1)R(c,x+1,y,1,1,'#55bb5a')}}],
 tallgrass:()=>['tg',16,14,c=>{for(let k=0;k<9;k++){const x=2+Math.round(k*1.4),h=6+(k*7%6);for(let y=0;y<h;y++)R(c,x+(y>h-3?(k%2?1:-1):0),13-y,1,1,y>h-3?'#b4e47a':(k%2?'#5fae43':'#6dbd4c'))}}],
 flower:o=>['fl'+(o.v%4),16,12,c=>{const col=['#ff6fa5','#ffd23f','#ff7a3d','#b57bff'][o.v%4];R(c,7,5,1,7,'#3f9e3a');R(c,5,8,2,1,'#4fb556');R(c,11,8,1,4,'#3f9e3a');D(c,7,3,2,col);R(c,7,3,1,1,'#ffe066');R(c,10,6,3,3,col);R(c,11,7,1,1,'#fff3a0')}],
 pebble:()=>['peb',16,8,c=>{EL(c,5,5,3,2,'#7b7b85');EL(c,5,4,3,2,'#a0a0aa');EL(c,11,4,2,2,'#8d8d96');EL(c,9,6,2,1,'#b4b4bd');R(c,4,3,1,1,'#d9d9e0')}],
 driftwood:()=>['dw',16,8,c=>{R(c,1,3,14,3,'#c9a070');R(c,1,3,14,1,'#e6c696');R(c,1,5,14,1,'#a07c50');R(c,0,4,1,1,'#8a6a40');R(c,15,4,1,1,'#8a6a40');R(c,10,1,1,2,'#b89060')}],
 rock:()=>['rock',16,14,rockBase],
 iron:()=>['iron',16,14,c=>{rockBase(c);for(const [x,y] of [[4,8],[9,6],[11,9],[6,10]]){R(c,x,y,2,2,'#c46a3a');R(c,x,y,1,1,'#f0a060')}}],
 gold:()=>['gold',16,14,c=>{rockBase(c);for(const [x,y] of [[4,8],[9,6],[11,9],[6,10]]){R(c,x,y,2,2,'#e0a820');R(c,x,y,1,1,'#fff3a0')}}],
 crystal:()=>['cry',16,20,c=>{EL(c,8,17,6,3,'#3a3a48');const cr=(x,h,w,col,hi)=>{R(c,x,18-h,w,h,col);R(c,x,18-h,1,h,hi);R(c,x+1,17-h,Math.max(1,w-2),1,col)};cr(3,9,3,'#2fb7e8','#a8f4ff');cr(6,15,4,'#6ff3ff','#e8ffff');cr(10,11,3,'#b98cff','#ecdcff');cr(13,6,2,'#2fb7e8','#a8f4ff')}],
 boulder:()=>['bould',16,16,c=>{EL(c,8,10,7,6,'#4f4943');EL(c,8,9,7,6,'#7d756a');EL(c,6,7,4,3,'#978e80');R(c,9,5,1,3,'#4a443d');R(c,10,8,1,2,'#4a443d');R(c,8,10,1,2,'#4a443d');R(c,4,6,2,1,'#b4ab9c')}],
 wreck:()=>['wreck',48,32,c=>{for(let y=12;y<30;y++){const x0=4+(y-12)*.4,x1=45-(29-y)*.7;R(c,x0,y,x1-x0,1,y%3==0?'#5e3c1f':'#7a4f2a')}for(let x=8;x<42;x+=6)R(c,x,12,2,17,'#4a2f18');R(c,4,12,40,2,'#9a6b3f');R(c,22,0,3,14,'#6b4626');for(let y=2;y<11;y++)R(c,25,y,11-y,1,y%2?'#efe8d8':'#dcd3bf');R(c,6,26,3,2,'#d8d8c8');R(c,30,22,2,2,'#d8d8c8');R(c,2,29,44,3,'rgba(255,255,255,.35)')}],
 xmark:()=>['xm',16,10,c=>{EL(c,8,6,6,3,'#d7bb73');for(let t=0;t<7;t++){R(c,5+t,2+t,2,1,'#b8322a');R(c,11-t,2+t,2,1,'#b8322a')}}],
 chest:o=>['ch'+(o.open?1:0),16,16,c=>chestDraw(c,o.open,'#8b5a2b','#a86d34','#e0b13a')],
 gchest:o=>['gch'+(o.open?1:0),16,16,c=>chestDraw(c,o.open,'#c8961a','#e8b430','#fff0a0')],
 cchest:o=>['cch'+(o.open?1:0),16,16,c=>{chestDraw(c,o.open,'#5a5a6a','#73738a','#d9b54a');if(!o.open){D(c,8,5,2,'#ffd24a')}}],
 note:()=>['note',16,10,c=>{R(c,3,3,10,6,'#f3e2b3');R(c,2,2,2,8,'#d9c08a');R(c,12,2,2,8,'#d9c08a');R(c,5,5,6,1,'#9c8a60');R(c,5,7,5,1,'#9c8a60')}],
 ruin:()=>['ruin',16,20,c=>{R(c,1,6,14,14,'#8f8670');R(c,1,6,14,2,'#aaa186');R(c,4,10,8,7,'#6a634f');R(c,6,12,4,1,'#c9b36a');R(c,7,11,2,4,'#c9b36a');R(c,1,16,4,4,'#4f8a3a');R(c,12,6,3,2,'#4f8a3a')}],
 pillar:()=>['pill',16,32,c=>{R(c,4,4,8,26,'#a49b80');R(c,4,4,2,26,'#bdb498');R(c,10,4,2,26,'#857c66');R(c,2,2,12,3,'#bdb498');R(c,2,29,12,3,'#857c66');R(c,7,12,1,4,'#6f6754');R(c,8,15,1,3,'#6f6754');R(c,4,22,3,6,'#4f8a3a');R(c,3,1,4,2,'#5aa047')}],
 statue:()=>['stat',16,28,c=>{R(c,3,2,10,22,'#8f8a7c');R(c,3,2,2,22,'#a6a192');R(c,3,7,10,2,'#6f6a5e');R(c,5,9,2,2,'#2f2c26');R(c,9,9,2,2,'#2f2c26');R(c,7,10,2,6,'#a39e8f');R(c,5,18,6,1,'#5a564b');R(c,1,24,14,4,'#6f6a5e');R(c,2,21,3,3,'#4f8a3a')}],
 lever:o=>['lev'+(o.on?1:0),16,14,c=>{R(c,3,9,10,5,'#5a5464');R(c,3,9,10,1,'#7a7484');if(!o.on){R(c,7,1,2,9,'#8a6a40');R(c,6,0,4,2,'#c0392b')}else{for(let t=0;t<6;t++)R(c,8-t,8-t*.5,2,2,'#8a6a40');R(c,1,4,3,2,'#c0392b');R(c,6,11,4,1,'#ffd24a')}}],
 crack:()=>['crack',16,24,c=>{R(c,0,0,16,8,'#2b2430');R(c,0,8,16,16,'#463a4e');for(const x of [3,8,13])R(c,x,8,1,16,'#382e40');for(const [x,y] of [[7,6],[8,8],[7,10],[9,12],[8,14],[10,16],[6,13],[5,15]])R(c,x,y,2,1,'#140f17');R(c,9,9,1,1,'#9a8aa6')}],
 tdoor:()=>['tdoor',16,28,c=>{R(c,0,2,16,26,'#7a7056');R(c,0,0,16,3,'#a89b74');R(c,2,4,12,24,'#5d5540');R(c,8,4,1,24,'#4a4332');D(c,8,14,3,'#e0b13a');for(const [x,y] of [[8,9],[8,19],[3,14],[13,14],[4,10],[12,10],[4,18],[12,18]])R(c,x,y,1,1,'#e0b13a');R(c,8,14,1,1,'#5d5540')}],
 vault:()=>['vault',16,26,c=>{R(c,0,0,16,26,'#8a7e5c');R(c,2,4,12,22,'#1e1b16');for(const x of [3,6,9,12])R(c,x,4,2,22,'#b8a46a');R(c,2,12,12,2,'#b8a46a');R(c,0,0,16,2,'#a89b74')}],
 gate:()=>['gate',16,30,c=>{R(c,0,4,16,26,'#6f7a86');R(c,0,2,16,3,'#8e9aa6');R(c,2,8,12,22,'#2b3440');D(c,8,16,4,'#bfe4ff');D(c,10,15,3,'#2b3440');for(const y of [8,24,27])R(c,4,y,8,1,'#7fd0ff')}],
 glyph:o=>['gly'+o.v,16,26,c=>{R(c,3,4,10,22,'#9c9378');R(c,3,4,2,22,'#b5ad92');R(c,2,2,12,3,'#b5ad92');R(c,4,8,8,8,'#4a4535');glyphSym(c,o.v,8,12)}],
 mural:()=>['mural',16,24,c=>{R(c,1,2,14,22,'#8f8670');R(c,1,2,14,2,'#aaa186');R(c,3,5,10,17,'#6a634f');glyphSym(c,2,5,8,1);glyphSym(c,3,11,8,1);glyphSym(c,0,5,17,1);glyphSym(c,1,11,17,1)}],
 altar:o=>['alt'+(o.taken?1:0),16,18,c=>{R(c,4,8,8,10,'#9c9378');R(c,2,6,12,3,'#b5ad92');R(c,4,15,8,3,'#857c66');if(!o.taken){R(c,6,1,4,1,'#ffd24a');R(c,5,2,1,2,'#ffd24a');R(c,10,2,1,2,'#ffd24a');D(c,8,4,2,'#cfe8ff');R(c,8,3,1,1,'#ffffff')}}],
 brazier:()=>['braz',16,16,c=>{R(c,3,7,10,3,'#6f6448');R(c,2,6,12,1,'#8a7e5c');R(c,6,10,4,6,'#5a5040');R(c,4,6,8,1,'#ff6a2a')}],
 campfire:()=>['fire',16,12,c=>{for(const [x,y] of [[1,7],[4,9],[8,10],[12,9],[14,6],[11,4],[4,4],[7,3]])R(c,x,y,3,2,'#8d8d96');R(c,3,6,10,2,'#7a4a22');R(c,5,4,6,2,'#6a3d1b');R(c,6,7,4,1,'#ff6a2a')}],
 torchp:()=>['tor',16,20,c=>{R(c,7,7,2,13,'#7a5230');R(c,6,5,4,3,'#c9a070');R(c,6,19,4,1,'#5e3e22')}],
 wall:o=>['wall'+(o.r&1),16,24,c=>{if(!(o.r&1)){R(c,0,4,16,19,'#9a6b3f');for(const x of [0,4,8,12])R(c,x,4,1,19,'#6b4626');R(c,0,2,16,3,'#bd8a52');R(c,0,22,16,2,'#5e3e22');R(c,2,10,1,1,'#3a2614');R(c,10,14,1,1,'#3a2614')}else{R(c,5,0,6,24,'#9a6b3f');R(c,5,0,6,2,'#bd8a52');for(let y=4;y<24;y+=5)R(c,5,y,6,1,'#6b4626');R(c,10,0,1,24,'#6b4626')}}],
 box:()=>['box',16,15,c=>{R(c,1,3,14,12,'#a0703f');R(c,1,3,14,2,'#c48a4a');R(c,1,9,14,1,'#7a5230');for(let t=0;t<12;t++)R(c,2+t,4+t*.5,1,1,'#7a5230');R(c,1,3,2,2,'#9a9aa5');R(c,13,3,2,2,'#9a9aa5');R(c,1,13,2,2,'#9a9aa5');R(c,13,13,2,2,'#9a9aa5');R(c,7,8,2,2,'#e0b13a')}],
 trap:o=>['trap'+(o.f>0?1:0),16,12,c=>{EL(c,8,7,7,4,'#b89060');for(let x=2;x<15;x+=3)R(c,x,4,1,7,'#8a6a40');R(c,1,5,14,1,'#d9b27a');if(o.f>0){R(c,5,5,4,2,'#9fd3e6');R(c,9,6,3,1,'#cfe8f2')}R(c,0,10,16,2,'rgba(255,255,255,.35)')}],
 pot:()=>['pot',16,16,c=>{R(c,1,13,3,3,'#8d8d96');R(c,12,13,3,3,'#8d8d96');EL(c,8,9,6,5,'#2e2e36');R(c,2,4,12,2,'#4a4a56');R(c,4,5,8,1,'#d07a2a');R(c,4,8,2,2,'#4a4a56')}],
 bed:o=>['bed'+(o.r&1),16,18,c=>{if(!(o.r&1)){R(c,2,1,12,17,'#8a5a2b');R(c,3,2,10,15,'#4fa84a');R(c,4,3,8,3,'#f4f1e6');R(c,3,9,10,8,'#ff7a59');R(c,3,12,10,1,'#ffd23f')}else{R(c,0,5,16,12,'#8a5a2b');R(c,1,6,14,10,'#4fa84a');R(c,2,7,3,8,'#f4f1e6');R(c,7,6,8,10,'#ff7a59');R(c,10,6,1,10,'#ffd23f')}}],
 shelter:o=>['sh'+(o.tier||1),48,44,c=>shelterDraw(c,o.tier||1)],
 table:()=>['table',16,14,c=>{R(c,1,4,14,4,'#b8834e');R(c,1,4,14,1,'#d29a5e');R(c,2,8,2,6,'#7a5230');R(c,12,8,2,6,'#7a5230');D(c,11,2,1,'#7a4a22');R(c,4,3,3,1,'#f3e2b3')}],
 chair:o=>['chair'+(o.r%4),16,14,c=>{R(c,4,7,8,3,'#b8834e');R(c,4,10,2,4,'#7a5230');R(c,10,10,2,4,'#7a5230');const r=o.r%4;if(r===0)R(c,4,1,8,6,'#9a6b3f');else if(r===1)R(c,10,1,2,9,'#9a6b3f');else if(r===2)R(c,4,1,2,9,'#9a6b3f');else R(c,4,9,8,2,'#9a6b3f')}],
 plant:()=>['plant',16,14,c=>{R(c,4,8,8,6,'#c0653a');R(c,3,7,10,2,'#d97a4a');D(c,8,4,4,'#3fa04a');D(c,6,3,2,'#4fb556');R(c,5,2,2,2,'#ff6fa5');R(c,10,4,2,2,'#ffd23f');R(c,8,1,2,2,'#ff6fa5')}],
};
function chestDraw(c,open,b,l,g){R(c,2,8,12,8,b);R(c,2,8,12,1,l);R(c,4,8,1,8,g);R(c,11,8,1,8,g);R(c,2,15,12,1,'rgba(0,0,0,.3)');
 if(!open){R(c,2,4,12,4,l);R(c,2,4,12,1,'#ffffff40');R(c,4,4,1,4,g);R(c,11,4,1,4,g);R(c,7,7,2,3,g)}else{R(c,2,1,12,3,b);R(c,3,7,10,2,'#ffd24a');R(c,5,6,2,1,'#fff3a0');R(c,9,7,1,1,'#ffffff')}}
function glyphSym(c,v,cx,cy,sm){const s=sm?1:0;
 if(v===0){D(c,cx,cy,2-s,'#ffd24a');if(!sm)for(const [x,y] of [[0,-3],[0,3],[-3,0],[3,0]])R(c,cx+x,cy+y,1,1,'#ffd24a')}
 else if(v===1){D(c,cx,cy,3-s,'#cfe8ff');D(c,cx+1,cy-1,2-s,'#4a4535')}
 else if(v===2){for(let x=-3+s;x<=3-s;x++)R(c,cx+x,cy+(x%2?-1:1)*(1-s*.5)|0,1,1,'#5fd0e8');R(c,cx-2,cy+2,5-s*2,1,'#5fd0e8')}
 else{EL(c,cx,cy,2-s,3-s,'#6fd06a');R(c,cx,cy-2+s,1,4-s*2,'#2f7d32')}}
function shelterDraw(c,t){
 if(t===1){for(let y=6;y<42;y++){const hw=Math.round((y-6)*.62);R(c,24-hw,y,hw*2,1,['#3f9e3a','#2f7d32','#4caf47','#5cc05a'][y%4]);if(y>22){const ow=Math.round((y-22)*.42);R(c,24-ow,y,ow*2,1,'#173419')}}R(c,23,2,2,5,'#7a5230');R(c,22,4,4,1,'#c9b36a');for(let k=0;k<10;k++)R(c,14+(k*7)%20,14+(k*11)%24,2,1,'#7ed86e')}
 else if(t===2){R(c,5,20,38,24,'#9a6b3f');for(let y=22;y<44;y+=4)R(c,5,y,38,1,'#7a5230');for(let y=2;y<22;y++){const hw=Math.round((y-2)*1.15)+2;R(c,24-hw,y,hw*2,1,y%3?'#8a4f22':'#6b3a18')}R(c,19,30,10,14,'#5e3e22');R(c,27,37,1,1,'#e0b13a');R(c,8,26,8,7,'#3a2614');R(c,9,27,6,5,'#ffe08a');R(c,11,27,1,5,'#3a2614');R(c,32,26,8,7,'#3a2614');R(c,33,27,6,5,'#ffe08a');R(c,35,27,1,5,'#3a2614')}
 else{R(c,5,20,38,24,'#b4b4bc');for(let y=21;y<44;y+=4)for(let x=5+((y>>2)%2)*4;x<43;x+=8)R(c,x,y,1,3,'#8d8d96');for(let y=21;y<44;y+=4)R(c,5,y,38,1,'#9a9aa3');for(let y=1;y<22;y++){const hw=Math.round((y-1)*1.12)+2;R(c,24-hw,y,hw*2,1,y%3?'#c0533a':'#9a3f2c')}R(c,33,4,4,8,'#8d8d96');R(c,19,30,10,14,'#6b4626');R(c,27,37,1,1,'#e0b13a');R(c,8,26,8,7,'#3a2614');R(c,9,27,6,5,'#ffe9a0');R(c,32,26,8,7,'#3a2614');R(c,33,27,6,5,'#ffe9a0');R(c,7,40,6,4,'#c0653a');D(c,10,38,2,'#ff6fa5');R(c,35,40,6,4,'#c0653a');D(c,38,38,2,'#ffd23f')}
}
function objSprite(o){const f=SP[o.t];if(!f)return null;const [k,w,h,fn]=f(o);return spr(k,w,h,fn)}

/* ===== icons ===== */
const ICON={
 wood:c=>{R(c,2,4,12,4,'#8a5a2b');R(c,2,4,12,1,'#a8743c');D(c,13,6,2,'#d9b27a');R(c,1,9,12,4,'#7a4f25');R(c,1,9,12,1,'#a0703f');D(c,12,11,2,'#e6c696');R(c,12,11,1,1,'#b08850')},
 stone:c=>{EL(c,8,10,6,4,'#6e6e78');EL(c,7,9,5,3,'#9a9aa5');R(c,5,7,3,1,'#c9c9d1')},
 leaves:c=>{for(let y=2;y<14;y++){const hw=Math.round(Math.sin((y-2)/12*Math.PI)*5);R(c,8-hw,y,hw*2,1,y%2?'#4fb556':'#44a84c')}R(c,8,2,1,13,'#2f7d32')},
 fiber:c=>{for(let k=0;k<6;k++)R(c,5+k,2,1,12,k%2?'#c9b36a':'#a8944f');R(c,4,7,8,2,'#8a6a40')},
 iron:c=>{EL(c,8,10,6,4,'#55555f');EL(c,8,9,6,4,'#77777f');for(const [x,y] of [[5,8],[9,7],[10,10],[6,11]]){R(c,x,y,2,2,'#d07a40');R(c,x,y,1,1,'#ffb070')}},
 gold:c=>{D(c,8,9,5,'#c8901a');D(c,7,8,4,'#ffd24a');R(c,5,6,2,1,'#fff6c0')},
 crystal:c=>{for(let y=1;y<15;y++){const hw=y<6?y-1:Math.round((15-y)*.5);R(c,8-hw,y,hw*2,1,y>10?'#b98cff':'#4fd8f0');R(c,8-hw,y,Math.max(1,hw),1,y>10?'#ddc8ff':'#b8fbff')}},
 hide:c=>{EL(c,8,8,6,5,'#8a5a34');R(c,3,4,2,2,'#8a5a34');R(c,11,4,2,2,'#8a5a34');R(c,6,7,2,2,'#6b4428');R(c,9,10,2,1,'#6b4428')},
 berries:c=>{D(c,5,10,3,'#c02a45');D(c,10,10,3,'#d9304e');D(c,8,6,3,'#e2304e');R(c,7,5,1,1,'#ff9aac');R(c,4,9,1,1,'#ff9aac');R(c,7,1,3,2,'#4fb556')},
 coconut:c=>{D(c,8,9,6,'#5e3a1a');D(c,8,9,5,'#8b5a2b');R(c,6,6,1,1,'#3a2410');R(c,9,6,1,1,'#3a2410');R(c,7,8,1,1,'#3a2410');R(c,5,11,2,1,'#a8743c')},
 fish:c=>{EL(c,7,8,5,3,'#6fa8cc');R(c,3,9,7,1,'#cfe8f2');R(c,12,5,1,7,'#5a90b4');R(c,13,4,1,9,'#5a90b4');R(c,4,7,1,1,'#123')},
 cfish:c=>{EL(c,7,8,5,3,'#d08a4a');R(c,3,9,7,1,'#f0c080');R(c,12,5,1,7,'#a8642a');R(c,13,4,1,9,'#a8642a');for(const x of [5,8])R(c,x,6,1,4,'#6b3a1a')},
 meat:c=>{D(c,9,7,4,'#c0534a');R(c,8,5,2,1,'#e0807a');R(c,3,10,5,2,'#f4f1e6');D(c,3,12,1,'#f4f1e6')},
 cmeat:c=>{D(c,9,7,4,'#9a4a22');R(c,8,5,3,1,'#d08a4a');R(c,3,10,5,2,'#f4f1e6');D(c,3,12,1,'#f4f1e6')},
 stew:c=>{EL(c,8,11,6,3,'#7a4a22');EL(c,8,9,6,2,'#e08a3a');R(c,6,8,2,1,'#ff6a5a');R(c,9,9,2,1,'#6fd06a');R(c,6,3,1,3,'#ffffff90');R(c,9,2,1,3,'#ffffff90')},
 axe:c=>toolDraw(c,'#8c8c96','#c9c9d1','axe'),iaxe:c=>toolDraw(c,'#c4ccd6','#f2f6ff','axe'),
 pick:c=>toolDraw(c,'#8c8c96','#c9c9d1','pick'),ipick:c=>toolDraw(c,'#c4ccd6','#f2f6ff','pick'),
 rod:c=>{for(let t=0;t<13;t++)R(c,2+t,14-t,1,1,'#8a5a2b');R(c,14,2,1,9,'#e8e8e8');R(c,13,10,2,2,'#e2304e');R(c,3,12,2,2,'#5e3e22')},
 spear:c=>{for(let t=0;t<12;t++)R(c,2+t,14-t,1,1,'#8a5a2b');R(c,11,2,3,3,'#8c8c96');R(c,13,1,2,2,'#c9c9d1');R(c,9,6,2,1,'#c9b36a')},
 ispear:c=>{for(let t=0;t<12;t++)R(c,2+t,14-t,1,1,'#6b4626');R(c,11,2,3,3,'#c4ccd6');R(c,13,1,2,2,'#ffffff');R(c,9,6,2,1,'#e0b13a')},
 torch:c=>{R(c,7,6,2,9,'#8a5a2b');R(c,6,5,4,2,'#c9a070');R(c,6,1,4,4,'#ff8a2a');R(c,7,0,2,3,'#ffd24a')},
 lantern:c=>{R(c,6,1,4,1,'#6b6b78');R(c,5,3,6,10,'#6b6b78');R(c,6,4,4,8,'#6ff3ff');R(c,7,5,1,5,'#e8ffff');R(c,4,13,8,2,'#55555f')},
 tunic:c=>{R(c,3,3,10,11,'#c9b36a');R(c,1,3,3,5,'#c9b36a');R(c,12,3,3,5,'#c9b36a');R(c,6,3,4,2,'#8a7a4a');for(let y=6;y<14;y+=2)R(c,3,y,10,1,'#b09a55')},
 armor:c=>{R(c,3,3,10,11,'#8a5a34');R(c,1,3,3,5,'#8a5a34');R(c,12,3,3,5,'#8a5a34');R(c,6,3,4,2,'#5a3a1e');R(c,3,8,10,1,'#5a3a1e');R(c,7,4,2,10,'#6b4428')},
 amulet:c=>{R(c,4,2,1,6,'#ffd24a');R(c,11,2,1,6,'#ffd24a');R(c,5,1,6,1,'#ffd24a');D(c,8,10,4,'#cfe8ff');D(c,9,9,3,'#5a7fae');R(c,6,9,1,2,'#ffffff')},
 compass:c=>{D(c,8,8,6,'#b08850');D(c,8,8,5,'#f3e2b3');R(c,8,4,1,4,'#c0392b');R(c,8,8,1,4,'#333');R(c,4,6,4,1,'#9c8a60');R(c,5,7,1,1,'#9c8a60')},
 tablet:c=>{R(c,3,2,10,12,'#8f8670');R(c,3,2,10,1,'#aaa186');glyphSym(c,0,6,5,1);glyphSym(c,1,10,5,1);glyphSym(c,2,6,10,1);glyphSym(c,3,10,10,1)},
 sunkey:c=>{D(c,5,6,3,'#ffd24a');R(c,5,6,1,1,'#8a6a10');R(c,8,6,7,2,'#ffd24a');R(c,12,8,1,2,'#e0a820');R(c,14,8,1,3,'#e0a820');for(const [x,y] of [[5,1],[0,6],[5,11],[1,2],[1,10]])R(c,x,y,1,1,'#ffe066')},
 idol:c=>{R(c,5,5,6,9,'#3fae7a');R(c,4,2,8,5,'#4fcf8f');R(c,6,4,1,1,'#1d4a35');R(c,9,4,1,1,'#1d4a35');R(c,7,6,2,1,'#1d4a35');R(c,4,13,8,2,'#2f8a5f')},
 ring:c=>{D(c,8,10,4,'#ffd24a');D(c,8,10,2,'#0a2f37');R(c,7,3,3,3,'#e2304e');R(c,7,3,1,1,'#ff9aac')},
 mask:c=>{R(c,3,2,10,12,'#e0a820');R(c,2,4,12,7,'#e0a820');R(c,3,2,10,1,'#fff0a0');R(c,4,6,3,2,'#5a4010');R(c,9,6,3,2,'#5a4010');R(c,7,8,2,3,'#c8901a');R(c,6,12,4,1,'#5a4010');R(c,1,5,1,3,'#2fb7e8');R(c,14,5,1,3,'#2fb7e8')},
 _hp:c=>{R(c,2,4,5,6,'#ff4d5e');R(c,9,4,5,6,'#ff4d5e');R(c,1,5,14,5,'#ff4d5e');R(c,3,10,10,2,'#ff4d5e');R(c,5,12,6,1,'#ff4d5e');R(c,7,13,2,1,'#ff4d5e');R(c,3,5,2,2,'#ffb0b8')},
 _hu:c=>{D(c,10,6,4,'#d07a40');R(c,9,4,3,1,'#f0a870');R(c,3,10,5,2,'#f4f1e6');D(c,3,12,1,'#f4f1e6')},
 _en:c=>{for(let y=1;y<8;y++)R(c,9-y,y,4,1,'#ffe04a');R(c,4,8,8,1,'#ffe04a');for(let y=9;y<15;y++)R(c,12-y+6,y,3,1,'#ffe04a')},
};
function toolDraw(c,h,hi,k){for(let t=0;t<12;t++)R(c,3+Math.round(t*.55),14-t,2,1,'#8a5a2b');
 if(k==='axe'){R(c,8,2,5,6,h);R(c,8,2,5,1,hi);R(c,12,2,2,6,hi);R(c,7,5,3,1,'#c9b36a')}
 else{R(c,3,3,11,2,h);R(c,2,4,2,3,h);R(c,13,4,2,3,h);R(c,3,3,11,1,hi);R(c,8,4,2,2,'#c9b36a')}}
function icon(id){return spr('ic'+id,16,16,c=>{if(ICON[id])return ICON[id](c);const pl=ITEMS[id]&&ITEMS[id].place;if(pl){const sp=objSprite({t:pl,v:0,r:0,tier:1,c:0,b:0,f:0});if(sp){const sc=Math.min(16/sp.width,16/sp.height);const w=Math.round(sp.width*sc),h=Math.round(sp.height*sc);c.imageSmoothingEnabled=false;c.drawImage(sp,(16-w)/2|0,(16-h)/2|0,w,h)}}})}
function floorSprite(){return spr('floor',16,16,c=>{R(c,0,0,16,16,'#b48654');for(let y=0;y<16;y+=4){R(c,0,y,16,1,'#8f6a3f');const o=(y/4%2)*8;R(c,o,y,1,4,'#8f6a3f');R(c,o+3,y+2,1,1,'#7a5530')}R(c,0,0,16,1,'#c99a68')})}
ICON.floor=c=>c.drawImage(floorSprite(),0,0);
const iconURLs={};
function iconURL(id){if(!iconURLs[id]){try{iconURLs[id]=icon(id).toDataURL()}catch(e){iconURLs[id]=''}}return iconURLs[id]}
