/* ===== Farming: farmland, crops, watering, harvesting =====
   Farmland is a world object ('farm') made with a Hoe. A plot holds one crop:
     c crop id · gp growth so far (ms) · lu last update (ms) · wu wet until (ms) · sf soil factor
   Growth runs in real time, also while you are away: full speed while the soil is wet, half speed when dry,
   adjusted for soil and world climate. Nothing withers. In multiplayer plots are owned like chests
   (the owner and players they allow); a ripe crop is claimed on the server before harvesting, so two
   players can never harvest the same crop. */
const FARM_WET=20*60000;
// shape: how the ripe plant and produce look · w: worlds it grows in (null = any, slower in harsh climates)
const CROPS={
 wheat:{n:'Wheat',g:5,y:[2,3],shape:'grain',c:['#d9b64a','#f0d678'],cat:'Basic'},
 corn:{n:'Corn',g:9,y:[1,3],shape:'tall',c:['#f2d04a','#7fb14a'],food:[14,2,4],cat:'Basic'},
 carrot:{n:'Carrot',g:6,y:[2,4],shape:'root',c:['#f08a2e','#59b04a'],food:[10,2,4],cat:'Basic'},
 potato:{n:'Potato',g:7,y:[2,4],shape:'root',c:['#c9a36a','#59b04a'],food:[12,2,3],cat:'Basic'},
 tomato:{n:'Tomato',g:8,re:4,y:[2,3],shape:'bush',c:['#e8483a','#4f9e45'],food:[8,3,3],cat:'Basic'},
 onion:{n:'Onion',g:6,y:[1,3],shape:'root',c:['#e8d6b0','#7fbf5a'],food:[5,1,2],cat:'Basic'},
 cabbage:{n:'Cabbage',g:9,y:[1,2],shape:'head',c:['#9fd36a','#6fae4a'],food:[14,2,4],cat:'Basic'},
 lettuce:{n:'Lettuce',g:4,y:[1,2],shape:'head',c:['#b8e06a','#8fca5a'],food:[7,1,3],cat:'Basic'},
 melon:{n:'Watermelon',g:14,y:[1,2],shape:'vine',c:['#3f9e45','#e84a5a'],food:[24,4,8],cat:'Fruit'},
 pumpkin:{n:'Pumpkin',g:14,y:[1,2],shape:'vine',c:['#f08a2e','#5a9e45'],food:[16,2,4],cat:'Fruit'},
 strawberry:{n:'Strawberry',g:8,re:4,y:[2,4],shape:'bush',c:['#f0425a','#4f9e45'],food:[6,2,4],cat:'Fruit'},
 blueberry:{n:'Blueberry',g:10,re:5,y:[3,5],shape:'bush',c:['#4a6ae8','#3f8e4a'],food:[5,2,4],cat:'Fruit'},
 grape:{n:'Grapes',g:12,re:6,y:[2,3],shape:'trellis',c:['#8a4ac8','#5a9e45'],food:[8,2,6],cat:'Fruit'},
 pineapple:{n:'Pineapple',g:16,y:[1,1],shape:'spiky',c:['#f0c23a','#3f8e4a'],food:[22,4,8],cat:'Fruit',w:['island']},
 sugarcane:{n:'Sugar Cane',g:8,re:5,y:[2,3],shape:'tall',c:['#a8d070','#7fb14a'],cat:'Special',w:['island']},
 cotton:{n:'Cotton',g:9,re:5,y:[2,3],shape:'bush',c:['#f4f4ee','#6f9e55'],cat:'Special'},
 coffee:{n:'Coffee Beans',g:12,re:6,y:[2,4],shape:'bush',c:['#7a3a22','#3f8e4a'],cat:'Special'},
 cocoa:{n:'Cocoa Beans',g:14,re:7,y:[2,3],shape:'bush',c:['#8a5a2a','#4f9e45'],cat:'Special'},
 mherb:{n:'Magical Herb',g:10,y:[1,2],shape:'herb',c:['#9a6af0','#5fd0a0'],cat:'Special'},
 banana:{n:'Banana',g:12,re:6,y:[2,3],shape:'tall',c:['#f4e04a','#4fae4a'],food:[12,2,6],cat:'Verdara',w:['island']},
 snowberry:{n:'Snow Berries',g:9,re:5,y:[2,4],shape:'bush',c:['#e8f4ff','#5a8e8a'],food:[6,2,4],cat:'Cryolune',w:['ice']},
 frostherb:{n:'Frost Herb',g:10,y:[1,2],shape:'herb',c:['#8fe0ff','#5aa0b0'],cat:'Cryolune',w:['ice']},
 turnip:{n:'Frost Turnip',g:8,y:[2,3],shape:'root',c:['#e8d0f0','#6fb0a0'],food:[12,2,4],cat:'Cryolune',w:['ice']},
 firepepper:{n:'Fire Pepper',g:9,re:5,y:[2,3],shape:'bush',c:['#ff4a2a','#6f7a3a'],food:[6,1,8],cat:'Ignivar',w:['ember']},
 ashroot:{n:'Ash Root',g:10,y:[2,3],shape:'root',c:['#6a5a52','#8a6a4a'],food:[12,2,3],cat:'Ignivar',w:['ember']},
 fairyberry:{n:'Fairy Berries',g:9,re:5,y:[2,4],shape:'bush',c:['#f08ad8','#5fb07a'],food:[7,3,6],cat:'Faevelia',w:['wilds']},
 mflower:{n:'Magic Flower',g:10,y:[1,2],shape:'flower',c:['#ff9ae0','#5fb07a'],cat:'Faevelia',w:['wilds']},
 eherb:{n:'Enchanted Herb',g:11,y:[1,2],shape:'herb',c:['#6ff0c0','#4f9e7a'],cat:'Faevelia',w:['wilds']},
 skygrape:{n:'Sky Grapes',g:12,re:6,y:[2,3],shape:'trellis',c:['#8ac8ff','#6fb0d0'],food:[8,2,7],cat:'Aetherion',w:['sky']},
 cloudberry:{n:'Cloud Berries',g:9,re:5,y:[2,4],shape:'bush',c:['#fff4d0','#8ab0c0'],food:[6,3,5],cat:'Aetherion',w:['sky']},
 skylily:{n:'Sky Lily',g:10,y:[1,2],shape:'flower',c:['#c8e0ff','#7fb0d0'],cat:'Aetherion',w:['sky']},
 moonherb:{n:'Moonlight Herb',g:11,y:[1,2],shape:'herb',c:['#d8e0ff','#6a7ab0'],cat:'Magic Island',w:['magic']},
 mmush:{n:'Magical Mushroom',g:10,y:[2,3],shape:'mush',c:['#c86af0','#e8d0ff'],food:[10,4,6],cat:'Magic Island',w:['magic']},
 arcfruit:{n:'Arcane Fruit',g:15,re:7,y:[1,2],shape:'bush',c:['#6a4af0','#4f7ac8'],food:[20,8,10],cat:'Magic Island',w:['magic']},
 ewheat:{n:'Enchanted Wheat',g:9,y:[2,3],shape:'grain',c:['#c8a0ff','#e8d8ff'],cat:'Magic Island',w:['magic']},
 sweetpotato:{n:'Sweet Potato',g:7,y:[2,3],shape:'root',c:['#c0653a','#4fb556'],cat:'Basic',prod:'veg',seed:'seeds'}};
const CLIMATE={island:1,wilds:1,sky:.9,magic:.9,ember:.7,ice:.6};
for(const id in CROPS){const C=CROPS[id];C.prod=C.prod||id;C.seed=C.seed||('s_'+id);
 if(!ITEMS[C.prod])ITEMS[C.prod]=C.food?{n:C.n,k:'food',food:C.food,d:'Fresh '+C.n.toLowerCase()+' from your farm.'}:{n:C.n,k:'res',d:'Harvested from your farm.'};
 if(!ITEMS[C.seed])ITEMS[C.seed]={n:C.n.replace(/ Beans$/,'')+' Seeds',k:'res',crop:id,d:'Plant on farmland. '+(C.w?'Grows only in '+C.w.map(w=>WORLDS[w]?WORLDS[w].n:w).join(', ')+'. ':'')+'Ready in about '+C.g+' minutes'+(C.re?', then regrows':'')+'.'};
 ITEMS[C.seed].crop=id;VALUE[C.prod]=VALUE[C.prod]||Math.max(2,Math.round(C.g*.8));VALUE[C.seed]=VALUE[C.seed]||Math.max(2,Math.round(C.g*.6))}
ITEMS.seeds.d='Plant on farmland (or grass) for sweet potatoes.';
// tools, structures, products
Object.assign(ITEMS,{
 hoe:{n:'Hoe',k:'tool',tool:'hoe',tier:1,d:'Face open ground and press action to turn it into farmland.'},
 ihoe:{n:'Iron Hoe',k:'tool',tool:'hoe',tier:2,d:'Tills ground quickly.'},
 wcan:{n:'Watering Can',k:'tool',tool:'wcan',tier:1,d:'Waters a 3×3 patch of farmland for 20 minutes.'},
 iwcan:{n:'Iron Watering Can',k:'tool',tool:'wcan',tier:2,d:'Waters a 5×5 patch for 30 minutes.'},
 sickle:{n:'Sickle',k:'tool',tool:'sickle',tier:1,d:'Harvests every ripe crop in a 3×3 patch, sometimes with a bonus.'},
 flour:{n:'Flour',k:'res',d:'Ground wheat for baking.'},
 sugar:{n:'Sugar',k:'res',d:'Pressed from sugar cane.'},
 cloth:{n:'Cloth',k:'res',d:'Woven from cotton.'},
 fbread:{n:'Farm Bread',k:'food',food:[32,6,10],d:'Baked from your own wheat.'},
 csoup:{n:'Vegetable Soup',k:'food',food:[40,10,14],d:'Carrot, potato, onion and cabbage. Very filling.'},
 salad:{n:'Garden Salad',k:'food',food:[24,8,10],d:'Lettuce and tomato.'},
 rcorn:{n:'Roasted Corn',k:'food',food:[22,4,8],d:'Sweet and smoky.'},
 bpotato:{n:'Baked Potato',k:'food',food:[24,5,6],d:'Crispy outside, soft inside.'},
 ppie:{n:'Pumpkin Pie',k:'food',food:[45,12,16],d:'A whole pie.'},
 fsalad:{n:'Fruit Salad',k:'food',food:[30,10,16],d:'Berries and melon.'},
 jam:{n:'Berry Jam',k:'food',food:[16,4,12],d:'Sweet berry jam.'},
 choco:{n:'Chocolate',k:'food',food:[14,4,22],d:'A big energy boost.'},
 coffeecup:{n:'Cup of Coffee',k:'food',food:[4,0,40],d:'Restores a lot of energy.'},
 tonic:{n:'Herbal Tonic',k:'food',food:[6,45,10],d:'Magical herbs that heal wounds.'},
 frosttea:{n:'Frost Herb Tea',k:'food',food:[10,20,20],d:'Calms the body in any weather.'},
 pepperstew:{n:'Fire Pepper Stew',k:'food',food:[36,10,24],d:'Hot enough to warm a glacier.'},
 fairytart:{n:'Fairy Tart',k:'food',food:[34,16,20],d:'Fairy berries in pastry.'},
 moonbread:{n:'Moonlight Bread',k:'food',food:[50,30,30],d:'Enchanted wheat and moonlight herbs.'}});
Object.assign(VALUE,{hoe:12,ihoe:40,wcan:14,iwcan:45,sickle:30,flour:4,sugar:5,cloth:8,fbread:12,csoup:30,salad:18,rcorn:10,bpotato:10,ppie:34,fsalad:24,jam:14,choco:20,coffeecup:14,tonic:30,frosttea:24,pepperstew:32,fairytart:34,moonbread:60});
OBJ.farm={n:'Farmland',built:1,act:'Tend',flat:1};
OBJ.gdrop={n:'Dropped Items',act:'Pick up',flat:1};
RECIPES.push(
 {id:'hoe',cat:'Farming',req:{wood:4,stone:2},lvl:1},{id:'wcan',cat:'Farming',req:{wood:3,stone:4},lvl:1},{id:'sickle',cat:'Farming',req:{wood:3,ingot:2},lvl:3},
 {id:'ihoe',cat:'Farming',req:{wood:2,ingot:3},st:'smelter',lvl:5},{id:'iwcan',cat:'Farming',req:{ingot:4},st:'smelter',lvl:6},
 {id:'flour',cat:'Farming',req:{wheat:2},lvl:1},{id:'sugar',cat:'Farming',req:{sugarcane:2},lvl:1},{id:'cloth',cat:'Farming',req:{cotton:3},lvl:1},
 {id:'rope',cat:'Farming',req:{cotton:2},lvl:1,n:2},
 {id:'fbread',cat:'Cooking',req:{flour:2},st:'fire',lvl:1},{id:'bpotato',cat:'Cooking',req:{potato:1},st:'fire',lvl:1},{id:'rcorn',cat:'Cooking',req:{corn:1},st:'fire',lvl:1},
 {id:'csoup',cat:'Cooking',req:{carrot:1,potato:1,onion:1,cabbage:1},st:'fire',lvl:2},{id:'salad',cat:'Cooking',req:{lettuce:1,tomato:1},lvl:1},
 {id:'ppie',cat:'Cooking',req:{pumpkin:1,flour:1,sugar:1},st:'fire',lvl:3},{id:'fsalad',cat:'Cooking',req:{strawberry:2,blueberry:2,melon:1},lvl:2},
 {id:'jam',cat:'Cooking',req:{strawberry:3,sugar:1},st:'fire',lvl:2},{id:'choco',cat:'Cooking',req:{cocoa:2,sugar:1},st:'fire',lvl:3},{id:'coffeecup',cat:'Cooking',req:{coffee:2},st:'fire',lvl:2},
 {id:'tonic',cat:'Cooking',req:{mherb:2},st:'fire',lvl:3},{id:'frosttea',cat:'Cooking',req:{frostherb:2},st:'fire',lvl:3},{id:'pepperstew',cat:'Cooking',req:{firepepper:2,ashroot:1},st:'fire',lvl:3},
 {id:'fairytart',cat:'Cooking',req:{fairyberry:3,flour:1},st:'fire',lvl:3},{id:'moonbread',cat:'Cooking',req:{ewheat:3,moonherb:1},st:'fire',lvl:4});
// seeds in the general stores, and the odd seed from wild plants
SHOPS.general.core.push(['s_wheat',5],['s_carrot',6],['s_potato',6],['s_tomato',8],['s_lettuce',4],['hoe',16],['wcan',18]);
SHOPS.general.rot.push(['s_corn',9],['s_onion',6],['s_cabbage',8],['s_strawberry',10],['s_blueberry',12],['s_melon',14],['s_pumpkin',14],['s_grape',14],['s_cotton',10],['s_coffee',14],['s_cocoa',16],['s_mherb',18],['sickle',40]);
const WILD_SEEDS={island:['s_wheat','s_carrot','s_potato','s_tomato','s_pineapple','s_sugarcane','s_banana'],ice:['s_snowberry','s_frostherb','s_turnip'],ember:['s_firepepper','s_ashroot'],wilds:['s_fairyberry','s_mflower','s_eherb','s_strawberry'],sky:['s_skygrape','s_cloudberry','s_skylily'],magic:['s_moonherb','s_mmush','s_arcfruit','s_ewheat']};
{const _g=gather;gather=function(t){const o=t&&t.o,tp=o&&o.t;const r=_g(t);
 if(tp&&(tp==='grass'||tp==='bush'||tp==='fern'||tp==='ffern'||tp==='fbush'||tp==='reed'||tp==='flower'||OBJ[tp]&&OBJ[tp].hand&&!OBJ[tp].solid&&!world.objs[t.i])&&Math.random()<.12){const L=WILD_SEEDS[world.id]||WILD_SEEDS.island;later(()=>gain(L[Math.floor(Math.random()*L.length)],1,t.x,t.y-.5),.35)}return r}}
// ---- growth
const cropOf=o=>o&&o.c&&CROPS[o.c];
function cropRate(o){const C=cropOf(o);if(!C)return 0;let k=C.w?1:(CLIMATE[world.id]||1);return k*(o.sf||1)*(1+(o.eg||0)*.04)}
function cropGrowth(o,now=Date.now()){const C=cropOf(o);if(!C)return 0;const lu=o.lu||now,wu=o.wu||0,span=Math.max(0,now-lu),wet=Math.max(0,Math.min(now,wu)-lu),dry=span-Math.max(0,wet);
 return (o.gp||0)+cropRate(o)*(Math.max(0,wet)*(1+(o.fg||0)*.05)+dry*.5)}
const cropNeed=o=>{const C=cropOf(o);return C?((o.rg?C.re:C.g)*60000):1};
const cropPct=o=>Math.min(1,cropGrowth(o)/cropNeed(o));
const cropStage2=o=>{if(!cropOf(o))return -1;const f=cropPct(o);return f>=1?4:Math.min(3,Math.floor(f*4))}; // 0 seed · 1 sprout · 2 young · 3 growing · 4 ready
const isWet=o=>(o.wu||0)>Date.now();
function cropSettle(o,now=Date.now()){o.gp=Math.round(cropGrowth(o,now));o.lu=now}
function soilFactor(x,y){const g=world.g[I(x,y)];return g===G.JUNGLE?1.15:g===G.GRASS?1.05:g===G.SAND?.85:1}
const SOIL_N=f=>f>=1.15?'rich jungle soil':f>=1.05?'good soil':f<.9?'sandy soil (slower)':'ordinary soil';
// ---- farms are shared: every player may plant, water, harvest and clear any plot
const farmUse=(o,i)=>true;
// ---- ground drops (harvest with a full bag, eggs without a nest)
function dropGround(id,n,x,y){let left=n;const tx=Math.floor(x),ty=Math.floor(y);
 for(let r=0;r<=3&&left>0;r++)for(let dy=-r;dy<=r&&left>0;dy++)for(let dx=-r;dx<=r&&left>0;dx++){const gx=tx+dx,gy=ty+dy;if(!inb(gx,gy)||solidAt(gx,gy)||WATERG[world.g[I(gx,gy)]])continue;const i=I(gx,gy);let o=world.objs[i];
  if(o&&o.t!=='gdrop')continue;if(!o){o=world.objs[i]={t:'gdrop',items:[]};if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}}
  o.items=(o.items||[]);while(o.items.length<8)o.items.push(null);const a=gAddItems(o.items,id,left);if(a>0){left-=a;if(mp.active)dropSave(i,id,a)}}
 return n-left}
// multiplayer: the pile is added to as a transaction on the server's copy, so two players dropping at once lose nothing
function dropSave(i,id,n){const key=mpWBase(world.id)+'obj/'+idxToKey(i);const mine={t:'gdrop',items:Array(8).fill(null)};if(acct.user){mine.ow=acct.user.uid;mine.on=mp.name||''}
 fbD.runTransaction(RR(key),cur=>{let q=null;if(cur&&cur!=='0'){try{q=objDec(JSON.parse(cur))}catch(e){return}if(!q||q.t!=='gdrop')return}if(!q)q=JSON.parse(JSON.stringify(mine));q.items=q.items||[];while(q.items.length<8)q.items.push(null);
   if(gAddItems(q.items,id,n)<n)return;return mpStr(q)},{applyLocally:false})
  .then(res=>{if(!res.committed){toast('Some items could not be dropped here.','bad');return}const v=res.snapshot.val();world.objs[i]=objDec(JSON.parse(v));mp.snapO[i]=v;objsDirty()}).catch(e=>console.warn('drop',e))}
function gainOrDrop(id,n,x,y){const a=gain(id,n,x,y);if(a<n){const d=dropGround(id,n-a,x,y);floatText((x+.5)*16,(y-.2)*16,(n-a)+' '+ITEMS[id].n+' on the ground','#ffe58a');return a+d}return a}
SP.gdrop=o=>{const q=(o.items||[]).find(Boolean);return ['gd'+(q?q.id:''),16,16,c=>{R(c,3,11,10,3,'rgba(0,0,0,.2)');if(q){try{c.drawImage(icon(q.id),3,2,10,10)}catch(e){}}else R(c,5,8,6,4,'#c9a070')}]};
// ---- drawing a plot
function cropDraw(c,C,st,wet,rg){const a=C.c[0],b=C.c[1],lf='#5fae4a',dk='#3f7e3a';
 if(st===0){R(c,5,9,1,1,'#3a2a1a');R(c,9,10,1,1,'#3a2a1a');R(c,7,7,1,1,'#3a2a1a');return}
 if(st===1){R(c,7,8,1,3,lf);R(c,6,8,1,1,lf);R(c,8,7,1,1,lf);return}
 const h=st===2?5:st===3?8:10,top=13-h;
 const sh=C.shape;
 if(sh==='grain'||sh==='tall'){for(const x of [4,7,10]){R(c,x,top,1,h,st>=4&&sh==='grain'?a:lf);if(st>=3)R(c,x+1,top+2,1,2,lf)}if(st>=4){if(sh==='grain')for(const x of [4,7,10])R(c,x-1,top,3,3,b);else{R(c,6,top+2,3,4,a);R(c,6,top+1,3,1,b)}}}
 else if(sh==='root'){R(c,5,top+2,1,h-2,lf);R(c,7,top,1,h,lf);R(c,9,top+1,1,h-1,lf);R(c,4,top+1,2,1,lf);R(c,10,top+2,2,1,lf);if(st>=4){R(c,5,11,6,3,a);R(c,6,10,4,1,a)}}
 else if(sh==='head'){EL(c,8,11,st>=4?5:st===3?4:3,st>=4?3:2,b);EL(c,8,10,st>=4?3:2,2,a)}
 else if(sh==='vine'){R(c,2,11,12,1,lf);R(c,4,9,2,2,lf);R(c,10,9,2,2,lf);if(st>=3)R(c,7,8,2,3,lf);if(st>=4){EL(c,8,10,4,3,a);R(c,6,9,1,2,b);R(c,9,9,1,2,b)}}
 else if(sh==='trellis'){R(c,3,top,1,h,'#8a6a40');R(c,12,top,1,h,'#8a6a40');R(c,3,top,10,1,'#8a6a40');R(c,5,top+1,6,h-2,lf);if(st>=4)for(const [x,y] of [[5,top+3],[8,top+4],[6,top+6],[9,top+2]])R(c,x,y,2,3,a)}
 else if(sh==='spiky'){R(c,7,top,2,h,lf);R(c,4,top+3,3,1,lf);R(c,9,top+3,3,1,lf);R(c,5,top+1,1,3,dk);R(c,10,top+1,1,3,dk);if(st>=4){EL(c,8,11,3,3,a);R(c,6,8,4,1,b)}}
 else if(sh==='mush'){R(c,7,top+3,2,h-3,b);EL(c,8,top+2,st>=4?5:3,2,a);if(st>=4){R(c,5,top+1,1,1,'#fff');R(c,10,top+2,1,1,'#fff')}}
 else if(sh==='flower'){R(c,7,top+1,1,h-1,lf);R(c,5,top+4,2,1,lf);R(c,8,top+5,2,1,lf);if(st>=3)EL(c,7,top,st>=4?3:2,2,a);if(st>=4)R(c,7,top,1,1,'#fff6a0')}
 else if(sh==='herb'){for(const [x,y] of [[5,2],[7,0],[9,1],[11,3]])R(c,x,top+y,1,h-y,st>=4?b:lf);if(st>=4)for(const [x,y] of [[5,2],[7,0],[9,1],[11,3]])R(c,x-1,top+y,3,2,a)}
 else{R(c,4,top+2,8,h-2,lf);R(c,5,top+1,6,1,lf);R(c,3,top+4,10,h-5,dk);if(st>=4)for(const [x,y] of [[5,top+3],[9,top+4],[7,top+6],[10,top+7],[4,top+6]])R(c,x,y,2,2,a)}}
SP.farm=o=>{const C=cropOf(o),st=C?cropStage2(o):-1,wet=isWet(o);return ['fm'+(o.c||'')+st+(wet?1:0)+(o.rg?1:0),16,16,c=>{
 R(c,1,2,14,13,wet?'#4a2f1c':'#7a5230');for(let y=3;y<14;y+=3)R(c,2,y,12,1,wet?'#3a2414':'#5e3e22');R(c,1,2,14,1,wet?'#5a3a24':'#8e6238');if(wet)R(c,3,12,2,1,'#6a8ab0');
 if(C)cropDraw(c,C,st,wet,o.rg)}]};
// "needs water" and "ready" markers drawn over plots near the player
function farmList(list,x0,x1,y0,y1){if(mode!=='play'||!world)return;for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(W-1,Math.ceil(x1));x++){const o=world.objs[I(x,y)];if(o&&o.t==='farm'&&o.c&&(cropStage2(o)>=4||!isWet(o)))list.push([y+.99,6,I(x,y)])}}
function farmMark(c,i){const o=world.objs[i];if(!o||o.t!=='farm')return;const x=i%W,y=(i/W)|0,st=cropStage2(o);
 if(st>=4){if(Math.sin(T*3+x+y)>.4){R(c,x*16+12,y*16+1,2,2,'#fff6a0');R(c,x*16+3,y*16+4,1,1,'#fff6a0')}}else if(!isWet(o)){const b=Math.round(Math.sin(T*3+x));R(c,x*16+12,y*16-2+b,2,2,'#6ab0ff');R(c,x*16+11,y*16+b,4,3,'#6ab0ff')}}
// ---- tilling with a hoe: press action facing open ground
function facingTile(){const d=DIRS[p.dir];return {x:Math.floor(p.x+d[0]),y:Math.floor(p.y-.18+d[1])}}
function canTill(x,y){if(!inb(x,y))return 'Too far.';const i=I(x,y),g=world.g[i];if(world.objs[i])return null;if(world.floors&&world.floors[i])return 'Not on a floor.';
 if(solidAt(x,y)||WATERG[g])return 'You can\'t farm here.';const rg=regionAt(x+.5,y+.5);if(WD().noBuild&&WD().noBuild.includes(rg))return 'Farming is not allowed in this area.';
 if(typeof FALLS!=='undefined'&&FALLS&&FALLS.has&&FALLS.has(i))return 'You can\'t farm here.';return ''}
function till(){const f=facingTile(),why=canTill(f.x,f.y);if(why===null)return false;if(why){toast(why,'bad');p.cd=.4;return true}
 const tier=bestTier('hoe');const i=I(f.x,f.y);const o=world.objs[i]={t:'farm',sf:soilFactor(f.x,f.y)};encTill(o,f.x,f.y);if(mp.active&&acct.user){o.ow=acct.user.uid;o.on=mp.name||''}
 swingAnim('hoe');p.cd=tier>=2?.25:.45;p.energy=Math.max(0,p.energy-.4);emit((f.x+.5)*16,(f.y+.6)*16,'dust',8);SFX.chop&&SFX.chop();s.stats.tilled=(s.stats.tilled||0)+1;if(mp.active)gCommit([i]);return true}
{const _da=doAction;doAction=function(){if(p.cd>0||dead||build||fishing)return _da();const t=target;
 if(bestTier('hoe')){const f=facingTile(),fi=inb(f.x,f.y)?I(f.x,f.y):-1;
  // till the open ground you face, even when standing on (or next to) farmland that would otherwise be the target
  if(fi>=0&&canTill(f.x,f.y)===''&&(!t||(t.kind==='obj'&&t.o&&t.o.t==='farm'&&t.i!==fi))){till();return}
  if(!t&&till())return}
 return _da()}}
// ---- planting, watering, harvesting
const FARM={sel:null};
function seedsHere(){return Object.keys(ITEMS).filter(id=>ITEMS[id].crop&&CROPS[ITEMS[id].crop]&&invCount(id)>0)}
function cropOkHere(cid){const C=CROPS[cid];return !C.w||C.w.includes(world.id)}
function plant(i,sid){const cid=ITEMS[sid].crop,C=CROPS[cid];if(!cropOkHere(cid)){toast(C.n+' only grows in '+C.w.map(w=>WORLDS[w].n).join(', ')+'.','bad');return false}
 if(invCount(sid)<1)return false;p.cd=.35;
 objTxn(i,q=>{if(q.t!=='farm'||q.c)return false;q.c=cid;q.gp=0;q.lu=Date.now();delete q.rg}).then(r=>{if(!r){toast('Something is already growing there.','bad');return}
  if(bestTier('trowel')&&Math.random()<.2)floatText(((i%W)+.5)*16,((i/W)|0)*16,'Seed saved','#c8f0a0');else invRemove(sid,1);FARM.sel=sid;emit(((i%W)+.5)*16,(((i/W)|0)+.6)*16,'leaf',4);SFX.pick();s.stats.planted=(s.stats.planted||0)+1;uiDirty()});return true}
function seedPicker(i){const L=seedsHere();if(!L.length){toast('You have no seeds. Buy some at a general store or find them on wild plants.','bad');return}
 dlg({title:'Plant a crop',body:'<p>Choose seeds to plant. The last seeds you pick are planted next time you tend empty farmland.</p>',buttons:L.map(sid=>{const C=CROPS[ITEMS[sid].crop],ok=cropOkHere(ITEMS[sid].crop);return {label:ITEMS[sid].n+' ×'+invCount(sid)+(ok?'':' (not here)'),fn:()=>{plant(i,sid)}}}).concat([{label:'Cancel'}])})}
function waterArea(i){const tier=bestTier('wcan'),r=tier>=2?2:1,dur=Math.round((tier>=2?30*60000:FARM_WET)*(1+encLv('ws','farm')*.1)),FG=encLv('fg','farm'),now=Date.now(),cx=i%W,cy=(i/W)|0,ch=[];
 for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(!inb(x,y))continue;const k=I(x,y),o=world.objs[k];if(!o||o.t!=='farm'||!farmUse(o,k))continue;
  objTxn(k,q=>{if(q.t!=='farm')return false;if(q.c)cropSettle(q,now);q.wu=now+dur;if(FG)q.fg=FG;else delete q.fg});ch.push(k);emit((x+.5)*16,(y+.4)*16,'splash',3)}
 swingAnim('wcan');p.cd=.45;SFX.splash&&SFX.splash();toast('Watered '+ch.length+' plot'+(ch.length===1?'':'s')+' for '+Math.round(dur/60000)+' minutes.','good');return ch.length}
function harvestApply(q,bonus,res){const C=cropOf(q);if(q.t!=='farm'||!C||cropStage2(q)<4)return false;
 res.prod=C.prod;res.n=C.y[0]+Math.floor(Math.random()*(C.y[1]-C.y[0]+1))+(bonus&&Math.random()<.3?1:0);res.seed=C.seed;res.sd=0;res.g=C.g;
 if(C.re){q.gp=0;q.lu=Date.now();q.rg=1}else{q.c=null;delete q.gp;delete q.lu;delete q.rg;res.sd=Math.random()<.7?1+(Math.random()<.35?1:0):0}}
function harvestOne(i,bonus){const x=i%W,y=(i/W)|0,res={};
 return objTxn(i,q=>{for(const k in res)delete res[k];return harvestApply(q,bonus,res)}).then(r=>{if(!r||!res.n){if(mp.active&&!r)toast('Another player got there first.','bad');return 0}
  gainOrDrop(res.prod,res.n,x,y);encHarvest(res,x,y);if(res.sd)later(()=>gainOrDrop(res.seed,res.sd,x,y-.5),.25);emit((x+.5)*16,(y+.4)*16,'leaf',8);s.stats.harvested=(s.stats.harvested||0)+1;addXP(Math.max(2,Math.round(res.g/2)));uiDirty();return res.n})}
function harvest(i){const tier=bestTier('sickle'),list=[i];if(tier){const cx=i%W,cy=(i/W)|0;for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){const k=I(x,y);if(k!==i&&inb(x,y)){const o=world.objs[k];if(o&&o.t==='farm'&&cropStage2(o)>=4&&farmUse(o,k))list.push(k)}}}
 swingAnim(tier?'sickle':undefined);SFX.pick();p.cd=.4;return Promise.all(list.map(k=>harvestOne(k,!!tier))).then(a=>a.reduce((x,y)=>x+y,0))}
function farmInfo(i){const o=world.objs[i],C=cropOf(o);if(!o)return;const mine=true;
 let b='<p><b>Soil:</b> '+SOIL_N(o.sf||1)+' · '+(isWet(o)?'watered ('+Math.ceil((o.wu-Date.now())/60000)+' min left)':'<span style="color:var(--coral)">dry — grows at half speed</span>')+'</p>';
 if(C){const pct=cropPct(o),st=cropStage2(o),rate=cropRate(o)*(isWet(o)?1:.5),left=Math.max(0,(cropNeed(o)-cropGrowth(o))/(rate||1)/60000);
  b+='<p><b>Crop:</b> '+esc(C.n)+(o.rg?' (regrowing)':'')+'</p><p><b>Stage:</b> '+['Seed planted','Small sprout','Young plant','Growing plant','Ready to harvest'][st]+' · '+Math.round(pct*100)+'%</p>'+(st<4?'<p><b>Ready in:</b> about '+Math.ceil(left)+' min at the current watering</p>':'')+
   (C.w?'':'<p class="stock">Climate here: '+Math.round((CLIMATE[world.id]||1)*100)+'% speed</p>')+(C.re?'<p class="stock">Regrows after harvest.</p>':'<p class="stock">Replant after harvest; usually returns seeds.</p>')}
 else b+='<p>Empty farmland. '+(seedsHere().length?'Press action to plant.':'You have no seeds.')+'</p>';
 const btn=[];if(C&&cropStage2(o)<4&&bestTier('wcan'))btn.push({label:'Water',primary:1,fn:()=>waterArea(i)});if(!C&&seedsHere().length)btn.push({label:'Plant…',primary:1,fn:()=>seedPicker(i)});
 if(C&&cropStage2(o)<4&&mine)btn.push({label:'Clear crop',fn:()=>{objTxn(i,q=>{if(q.t!=='farm'||!q.c)return false;q.c=null;delete q.gp;delete q.lu;delete q.rg}).then(r=>{if(r)toast('Crop cleared.')})}});
 btn.push({label:'Close'});
 dlg({title:C?C.n:'Farmland',body:b,buttons:btn})}
function farmPlots(i){const seen=new Set([i]),q=[i];while(q.length&&seen.size<400){const k=q.shift(),x=k%W,y=(k/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=I(x+dx,y+dy);const o=world.objs[n];if(inb(x+dx,y+dy)&&!seen.has(n)&&o&&o.t==='farm'){seen.add(n);q.push(n)}}}return [...seen]}
function farmShare(i){const me=acct.user.uid,online=Object.keys(mp.others||{}).filter(u=>u!==me);const plots=farmPlots(i);
 if(!online.length){dlg({title:'Share this farm',body:'<p>Players appear here while they are on this server.</p>',buttons:[{label:'Close'}]});return}
 dlg({title:'Share this farm',body:'<p>Let a player plant, water and harvest all '+plots.length+' connected plots of this farm. It stays yours; you can take it back by tilling new plots or in the chest access lists.</p>',buttons:online.map(u=>({label:vname(u,(mp.others[u]||{}).n),fn:()=>aclAllow(u,plots)})).concat([{label:'Cancel'}])})}
{const _ia=interact;interact=function(t){const o=t&&t.o;
 if(t&&t.kind==='obj'&&o&&o.t==='gdrop'){
  const items=(o.items||[]).filter(Boolean);p.cd=.3;
  if(!mp.active){for(const q of items){const a=gain(q.id,q.n,t.x,t.y);q.n-=a}o.items=o.items.map(q=>q&&q.n>0?q:null);if(!o.items.some(Boolean))world.objs[t.i]=null;SFX.pick();return}
  let got=[];objTxn(t.i,q=>{got=[];const its=(q.items||[]);const room=items.map(z=>({id:z.id,n:Math.min(z.n,bagRoom(z.id))}));for(const r of room){if(r.n<=0)continue;const k=its.findIndex(z=>z&&z.id===r.id);if(k<0)continue;const take=Math.min(its[k].n,r.n);its[k].n-=take;if(!its[k].n)its[k]=null;got.push([r.id,take])}if(!got.length)return false;if(!its.some(Boolean))return '0'})
   .then(r=>{if(r)for(const [id,n] of got)gain(id,n,t.x,t.y);else toast('Your bag is full.','bad');SFX.pick()});return}
 if(t&&t.kind==='obj'&&o&&o.t==='farm'){
  const st=cropStage2(o);
  if(st>=4){harvest(t.i);return}
  if(st<0){const sid=FARM.sel&&invCount(FARM.sel)>0&&cropOkHere(ITEMS[FARM.sel].crop)?FARM.sel:null;if(sid){plant(t.i,sid);return}seedPicker(t.i);return}
  if(!isWet(o)&&bestTier('wcan')){waterArea(t.i);return}
  farmInfo(t.i);return}
 return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'&&t.o){const o=t.o;
  if(o.t==='gdrop'){const q=(o.items||[]).filter(Boolean);return 'Pick up '+(q.length?q.map(z=>z.n+' '+ITEMS[z.id].n).slice(0,2).join(', '):'items')}
  if(o.t==='farm'){const C=cropOf(o),st=cropStage2(o);
   if(!C){const sid=FARM.sel&&invCount(FARM.sel)>0?FARM.sel:seedsHere()[0];return sid?'Plant '+ITEMS[sid].n:'Empty farmland (no seeds)'}
   if(st>=4)return 'Harvest '+C.n;return (!isWet(o)&&bestTier('wcan')?'Water ':'Check ')+C.n+' ('+Math.round(cropPct(o)*100)+'%'+(isWet(o)?'':', dry')+')'}}
 return _pf(t)}}
// multiplayer: a ripe crop is claimed on the server first, so only one player gets it
{const _nc=mpNeedsClaim;mpNeedsClaim=function(o){if(o&&(o.t==='farm'||o.t==='gdrop'))return false;return _nc(o)}} // farms use their own transactions
// removing farmland
{const _pu=pickUp;pickUp=function(){const t=target;if(t&&t.kind==='obj'&&t.o&&(t.o.t==='farm'||t.o.t==='gdrop')){const o=t.o;if(t.o.t==='gdrop'){interact(t);return}
  if(o.c){toast('Harvest or clear the crop first (check it with action).','bad');return}
  objTxn(t.i,q=>{if(q.t!=='farm'||q.c)return false;return '0'}).then(r=>{if(r)toast('Farmland removed.');else if(mp.active)toast('Someone just planted here.','bad')});return}_pu()}}
// rain waters your farms nearby (and snow in Cryolune)
let rainFarmT=0;
setInterval(()=>{if(mode!=='play'||!s||!world)return;const wk=s.weather&&s.weather.k;if(!['rain','storm','snow','blizzard'].includes(wk)||rainI<.3)return;if(isDarkHere&&isDarkHere())return;
 const now=Date.now(),cx=Math.floor(p.x),cy=Math.floor(p.y),ch=[];for(let y=cy-24;y<=cy+24;y++)for(let x=cx-24;x<=cx+24;x++){if(!inb(x,y))continue;const k=I(x,y),o=world.objs[k];if(!o||o.t!=='farm'||!farmUse(o,k))continue;if((o.wu||0)>now+10*60000)continue;objTxn(k,q=>{if(q.t!=='farm')return false;if(q.c)cropSettle(q,now);q.wu=now+25*60000});ch.push(k)}
 if(ch.length){if(!rainFarmT||now-rainFarmT>120000){rainFarmT=now;toast('The rain waters your farm.','good')}}},15000);
// ---- Farm tab
function renderFarm(){const cats={};for(const id in CROPS){if(id==='sweetpotato')continue;const C=CROPS[id];(cats[C.cat]=cats[C.cat]||[]).push(id)}
 const plots=world.objs.reduce((a,o,i)=>o&&o.t==='farm'?a.concat(i):a,[]),grow=plots.filter(i=>world.objs[i].c&&cropStage2(world.objs[i])<4).length,ripe=plots.filter(i=>cropStage2(world.objs[i])>=4).length,dry=plots.filter(i=>world.objs[i].c&&!isWet(world.objs[i])&&cropStage2(world.objs[i])<4).length;
 const sd=seedsHere();
 let h='<div class="card"><h3>Farms in '+esc(WORLDS[world.id]?WORLDS[world.id].n:world.id)+'</h3><p>'+plots.length+' plots · '+grow+' growing · <b>'+ripe+' ready</b> · '+(dry?'<span style="color:var(--coral)">'+dry+' need water</span>':'all watered')+'</p>'+
  '<p style="color:var(--mute);font-size:13px">Hoe: face open ground and press action. Then press action on farmland to plant, water or harvest. Rain waters farms nearby. Dry crops grow at half speed and never die.</p></div>';
 h+='<div class="card"><h3>Seeds to plant</h3>'+(sd.length?'<div style="display:flex;flex-wrap:wrap;gap:6px">'+sd.map(id=>'<button class="btn sm'+(FARM.sel===id?'':' alt')+'" data-fsel="'+id+'"><img class="ficon" src="'+iconURL(id)+'" alt="">'+esc(ITEMS[id].n)+' ×'+invCount(id)+(cropOkHere(ITEMS[id].crop)?'':' ✕')+'</button>').join('')+'</div><p style="color:var(--mute);font-size:13px">The highlighted seeds are planted when you tend empty farmland. ✕ = does not grow in this world.</p>':'<p>No seeds yet. General stores sell them, and wild plants sometimes drop them.</p>')+'</div>';
 if(typeof renderAnimalsCard==='function')h+=renderAnimalsCard();
 h+='<div class="card"><h3>Crop guide</h3>'+Object.keys(cats).map(k=>'<p style="margin:6px 0 2px"><b>'+esc(k)+'</b></p><p style="margin:0;font-size:13px">'+cats[k].map(id=>{const C=CROPS[id];return '<img class="ficon" src="'+iconURL(C.prod)+'" alt="">'+esc(C.n)+' '+C.g+'m'+(C.re?' ↻':'')}).join(' · ')+'</p>').join('')+'<p style="color:var(--mute);font-size:12px">Minutes with watered soil; ↻ regrows after harvest. World crops grow only in their world.</p></div>';
 return h}
$('pBody').addEventListener('click',e=>{const b=e.target.closest('[data-fsel]');if(!b)return;FARM.sel=b.dataset.fsel;renderPanel()});
