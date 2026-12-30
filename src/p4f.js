
/* ================= TREES: chopping, drops, saplings =================
   Only bare hands or an axe chop trees (bare hands are slower). After the last hit the whole tree disappears at once
   (no stump; the existing chop visuals and sounds are kept) and drops wood, species leaves and maybe a sapling.
   Saplings are planted like seeds (Build mode) and grow into the same species, in real time.
   Multiplayer: the felling hit is claimed on the server first (like chests), so each tree drops only once. */
const TREES={
 palm:{w:['wood',3,4],lf:'palmfrond',sz:1,grow:6,c:['#3f9e3a','#7fd06a','#8a6a3a']},
 cpalm:{w:['wood',3,4],lf:'palmfrond',sz:1,grow:8,c:['#3f9e3a','#7fd06a','#8a6a3a']},
 tree:{w:['wood',3,4],lf:'leaves',sz:1,grow:6,c:['#2f8a3a','#5cc05a','#6b4626']},
 jtree:{w:['wood',5,7],lf:'jleaf',sz:2,grow:12,c:['#1f6a30','#3fae4f','#5a3a20'],x:[['fiber',0,1]]},
 bamboo:{w:['bamboo',2,3],lf:'bleaf',sz:0,grow:3,c:['#6fae3a','#a8d870','#7a9a3a']},
 mangrove:{w:['wood',3,5],lf:'mleaf',sz:1,grow:8,c:['#3f7a4a','#6fae6a','#5a4a30'],x:[['herb',0,1]]},
 spine:{w:['swood',3,4],lf:'pneedle',sz:1,grow:8,c:['#2a5a4a','#4a8a6a','#5a4030']},
 charred:{w:['wood',2,3],lf:'ashleaf',sz:0,grow:6,c:['#5a4a40','#ff8a3a','#2a2020']},
 moonwoodt:{w:['moonwood',3,4],lf:'moonleaf',sz:1,grow:10,c:['#5a6ab0','#a8b8ff','#4a4a7a'],x:[['stardew',0,1]]},
 shadetree:{w:['shadewood',4,6],lf:'shadeleaf',sz:2,grow:12,c:['#3a2a5a','#7a5ab0','#2a1e3a']},
 ewoodt:{w:['ewood',4,6],lf:'eleaf',sz:2,grow:15,c:['#1f7a8a','#9ff0ff','#4a3a6a'],x:[['fairydust',0,1]]}};
const TREE_HP=[6,9,14],SAP_CHANCE=[.35,.3,.3];
const LEAF_N={palmfrond:'Palm Fronds',jleaf:'Jungle Leaves',bleaf:'Bamboo Leaves',mleaf:'Mangrove Leaves',pneedle:'Pine Needles',ashleaf:'Ash Leaves',moonleaf:'Moonwood Leaves',shadeleaf:'Shade Leaves',eleaf:'Enchanted Leaves'};
const LEAF_IDS=['leaves',...Object.keys(LEAF_N)];
for(const k in LEAF_N)ITEMS[k]={n:LEAF_N[k],k:'res',d:'Leaves from a tree. They count as Leaves in every recipe.'};
for(const k in TREES){const T=TREES[k],sid='sap_'+k,tn=OBJ[k].n;T.sap=sid;
 ITEMS[sid]={n:k==='bamboo'?'Bamboo Cutting':tn.replace(/ Tree$/,'')+(k==='tree'?' Sapling':' Sapling'),k:'place',place:'sapling',sapling:k,d:'Plant it in Build mode. It grows into a '+tn+' in about '+T.grow+' minutes.'};
 if(k==='tree')ITEMS[sid].n='Tree Sapling';
 VALUE[sid]=8;
 Object.assign(OBJ[k],{hp:TREE_HP[T.sz],tool:'axe',hand:1,stump:0,fx:'wood'});
 OBJ[k].drops=[[T.w[0],T.w[1],T.w[2]],[T.lf,T.sz===2?2:1,T.sz===2?3:2],...(T.x||[])]}
for(const k in LEAF_N)VALUE[k]=1;
OBJ.cpalm=Object.assign(OBJ.cpalm,{hp:TREE_HP[1],tool:'axe',hand:1,fx:'wood',drops:[['wood',3,4],['palmfrond',1,2]]});
OBJ.sapling={n:'Sapling',act:'Check'};
// every kind of leaves counts as "Leaves" in recipes (crafting stays as it was)
{const _ic=invCount;invCount=function(id){if(id!=='leaves')return _ic(id);let n=0;for(const l of LEAF_IDS)n+=_ic(l);return n}}
{const _ir=invRemove;invRemove=function(id,n){if(id!=='leaves')return _ir(id,n);for(const l of LEAF_IDS){if(n<=0)break;const a=Math.min(n,_ic0(l));if(a>0){_ir(l,a);n-=a}}}}
function _ic0(id){let n=0;for(const sl of s.inv)if(sl&&sl.id===id)n+=sl.n;return n}
// icons
{const leafIc=(a,b)=>c=>{for(const [x,y,r] of [[6,9,3],[10,7,3],[9,11,2]]){EL(c,x,y,r+1,r,a);R(c,x-r,y,r*2,1,b)}R(c,3,13,3,1,b)},
  sapIc=(a,b,st)=>c=>{EL(c,8,13,5,2,'#6b4626');R(c,7,6,2,7,st);EL(c,5,6,3,2,a);EL(c,11,5,3,2,b);EL(c,8,3,2,2,a)};
 for(const k in TREES){const T=TREES[k];ICON['sap_'+k]=sapIc(T.c[0],T.c[1],T.c[2]);if(LEAF_N[T.lf]&&!ICON[T.lf])ICON[T.lf]=leafIc(T.c[0],T.c[1])}}
// how hard each hit is: bare hands 1, an axe 1 + its tier. Weapons and other tools never count.
function chopDmg(){const tier=bestTier('axe');return tier?1+tier:1}
function isChoppable(o){return !!(o&&TREES[o.t]&&(o.t!=='cpalm'||!(o.c>0)))}
function treeFinalHit(o){return isChoppable(o)&&(o.hp??OBJ[o.t].hp)-chopDmg()<=0}
function treeChop(t){const o=t.o,d=OBJ[o.t],T=TREES[o.t];
 if(p.energy<2){toast('Too exhausted. Eat something or rest by a fire.','bad');p.cd=.6;return}
 swingAnim(d.tool);p.cd=.32;p.energy=Math.max(0,p.energy-.6);
 o.hp=(o.hp??d.hp)-chopDmg();o.sh=.18;emit((t.x+.5)*16,(t.y+.6)*16,d.fx,4);SFX.chop();
 if(o.hp>0)return;
 // felled: the whole tree disappears now and drops its resources once
 const drops=[[T.w[0],T.w[1]+(o.v%2&&T.sz?1:0),T.w[2]+(o.v%2&&T.sz?1:0)],[T.lf,T.sz===2?2:1,T.sz===2?3:2],...(T.x||[])];let k=0;
 for(const [id,a,b] of drops){const n=rnd(a,b);if(n>0){const kk=k++;later(()=>gain(id,n,t.x,t.y-.6*kk),.12*kk);if(id==='wood')s.stats.wood+=n;if(id==='swood')s.stats.swood=(s.stats.swood||0)+n;if(ITEMS[id].biome)s.stats[id]=(s.stats[id]||0)+n}}
 if(Math.random()<SAP_CHANCE[T.sz]){const kk=k++;later(()=>gain(T.sap,1,t.x,t.y-.6*kk),.12*kk)}
 s.stats.trees=(s.stats.trees||0)+1;addXP(d.xp||[3,5,8][T.sz]);emit((t.x+.5)*16,(t.y+.5)*16,d.fx,12);emit((t.x+.5)*16,(t.y-.4)*16,'leaf',10);
 // invisible regrowth marker (no stump): the tree can grow back here later, as before
 world.objs[t.i]={t:'_re',re:o.t,v:o.v,at:s.time+(d.re||2400)*(.8+Math.random()*.4)};uiDirty()}
{const _ga=gather;gather=function(t){if(isChoppable(t.o))return treeChop(t);return _ga(t)}}
{const _ia=interact;interact=function(t){const o=t.o;
 if(o&&o.t==='cpalm'&&!(o.c>0)){p.cd=.1;return treeChop(t)}
 if(o&&o.t==='sapling'){p.cd=.4;const T=TREES[o.sp],pr=sapProg(o);toast(T?(OBJ[o.sp].n+' sapling: '+Math.round(pr*100)+'% grown, about '+Math.max(1,Math.ceil((1-pr)*T.grow))+' min to go.'):'A sapling.');return}
 return _ia(t)}}
{const _pf=promptFor;promptFor=function(t){if(t&&t.kind==='obj'){const o=t.o;if(o.t==='sapling'&&TREES[o.sp])return 'Young '+OBJ[o.sp].n+' ('+Math.round(sapProg(o)*100)+'% grown)';
  if(isChoppable(o)){const hits=Math.ceil((o.hp??OBJ[o.t].hp)/chopDmg());return 'Chop '+OBJ[o.t].n+(bestTier('axe')?'':' (bare hands)')+' · '+hits+' hit'+(hits>1?'s':'')}}return _pf(t)}}

/* ---------- saplings ---------- */
function sapProg(o){const T=TREES[o.sp];if(!T||!o.pt)return 0;return Math.max(0,Math.min(1,(Date.now()-o.pt)/(T.grow*60000)))}
{const _cp=canPlace;canPlace=function(id,x,y){const it=ITEMS[id];if(!it||!it.sapling)return _cp(id,x,y);if(!inb(x,y)||world.floors[I(x,y)])return false;const g=world.g[I(x,y)];if(SOLIDG[g]||WATERG[g]||g===G.FALLS)return false;return _cp(id,x,y)}}
{const _pb=placeBuild;placeBuild=function(){const it=build&&ITEMS[build.id];if(!it||!it.sapling)return _pb();const t=buildTarget(),i=I(t.x,t.y);_pb();const o=world.objs[i];
  if(o&&o.t==='sapling'&&!o.sp){o.sp=it.sapling;o.pt=Date.now();delete o.r;toast('Planted. It grows into a '+OBJ[o.sp].n+' in about '+TREES[o.sp].grow+' minutes.','good')}}}
SP.sapling=o=>{const T=TREES[o.sp]||TREES.tree,st=Math.min(2,Math.floor(sapProg(o)*3));return ['sap'+(o.sp||'tree')+st,16,20,c=>{const [a,b,tr]=T.c;EL(c,8,18,4,1,'#5a3a20');
 if(st===0){R(c,7,13,2,5,tr);EL(c,5,13,2,1,a);EL(c,11,12,2,1,b)}
 else if(st===1){R(c,7,9,2,9,tr);EL(c,5,10,3,2,a);EL(c,11,9,3,2,b);EL(c,8,6,3,2,a)}
 else{R(c,7,6,2,12,tr);EL(c,8,6,6,4,a);EL(c,5,8,3,2,b);EL(c,11,5,3,2,b);R(c,6,4,1,1,'#ffffff')}}]};
// growth: any client that has the world open turns a grown sapling into its tree (same result for everyone)
setInterval(()=>{if(mode!=='play'||!world||!world.objs)return;const now=Date.now();
 for(let i=0;i<world.objs.length;i++){const o=world.objs[i];if(!o||o.t!=='sapling'||!TREES[o.sp]||!o.pt)continue;if(now-o.pt<TREES[o.sp].grow*60000)continue;
  const x=i%W,y=(i/W)|0;if(Math.abs(x+.5-p.x)<.9&&Math.abs(y+.5-p.y)<1.1)continue;
  const n={t:o.sp,v:(i*7+3)%4};if(n.t==='cpalm')n.c=2;world.objs[i]=n;emit((x+.5)*16,(y+.2)*16,'leaf',10);
  try{if(mp.active&&typeof mpDiff==='function')mpDiff(x,y,0)}catch(e){}}},2500);
// old saves: stumps left by earlier versions become invisible regrowth spots too
{const _ew=ensureWorld;ensureWorld=function(w){_ew(w);for(let i=0;i<w.objs.length;i++){const o=w.objs[i];if(o&&o.t==='stump'&&o.re&&TREES[o.re])w.objs[i]={t:'_re',re:o.re,v:o.v,at:o.at}}}}
