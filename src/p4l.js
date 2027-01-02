/* ===== Enchanting (part 2): Enchanting Table, Anvil, magic (mana and spells), HUD and bag display =====
   Costs are paid from the XP you have gathered toward your next level, so enchanting never lowers your
   level (your Level 100 Magic Island unlock is safe). The table offers levels I-VII; levels VIII-X come
   from the Anvil (combining equal books or items, or upgrading) and from rare books found in treasure. */
const ENC_MATS=[null,{crystal:1},{crystal:2},{crystal:2,runestone:1},{crystal:3,runestone:2},{runestone:3,ashard:1},{runestone:3,fireopal:1,ashard:1},
 {fireopal:2,essence:1},{fireopal:2,essence:2,starmetal:1},{essence:3,starmetal:2},{essence:4,starmetal:3,fireopal:3}];
const TABLE_MAXL=7;
function encCost(code,L,mul=1){const E=ENCH[code],r=E.r,m={};const k=1+Math.floor(r/2);for(const [id,n] of Object.entries(ENC_MATS[L]))m[id]=n*k;
 if(E.g==='magic'){m.mcrystal=(m.mcrystal||0)+Math.max(1,Math.ceil(L/3));if(L>=6)m.moonstone=Math.ceil(L/4)}
 return {xp:Math.round(10*L*L*(1+.35*r)*mul),lvl:Math.max(1,4*L+2*r),mats:m}}
const encMatsOK=m=>Object.entries(m).every(([id,n])=>invCount(id)>=n);
const encMatsHTML=m=>Object.entries(m).map(([id,n])=>{const ok=invCount(id)>=n;return '<span class="encm'+(ok?'':' no')+'"><img src="'+iconURL(id)+'" alt="">'+n+' '+esc(ITEMS[id].n)+' <small>('+invCount(id)+')</small></span>'}).join(' ');
function encCanPay(c){return s.lvl>=c.lvl&&(s.xp||0)>=c.xp&&encMatsOK(c.mats)}
function encWhyNot(c){if(s.lvl<c.lvl)return 'Needs Level '+c.lvl+'.';if((s.xp||0)<c.xp)return 'Needs '+c.xp+' XP toward your next level (you have '+Math.floor(s.xp||0)+').';if(!encMatsOK(c.mats))return 'Missing materials.';return ''}
function encPay(c){s.xp-=c.xp;for(const [id,n] of Object.entries(c.mats))invRemove(id,n)}
function encSave(){uiDirty();try{if(mp.active&&typeof mpSaveChar==='function')mpSaveChar(true);else{saveGame();if(typeof pushCloud==='function')pushCloud()}}catch(e){console.warn('save after enchanting',e)}}
// an item reference: a bag slot or an equipped slot
function refItem(ref){if(!ref)return null;if(ref.w==='inv'){const sl=s.inv[ref.i];return sl?{id:sl.id,e:sl.e||'',d:sl.d,n:sl.n}:null}
 const id=s.eq[ref.k];return id?{id,e:(s.eqe&&s.eqe[ref.k])||'',d:s.eqd[ref.k],n:1}:null}
function refSetE(ref,str){if(ref.w==='inv'){const sl=s.inv[ref.i];if(!sl)return false;if(str)sl.e=str;else delete sl.e;return true}
 s.eqe=s.eqe||{};if(!s.eq[ref.k])return false;if(str)s.eqe[ref.k]=str;else delete s.eqe[ref.k];return true}
const refKey=r=>r?(r.w==='inv'?'i'+r.i:'q'+r.k):'';
const refFromKey=k=>k?(k[0]==='i'?{w:'inv',i:+k.slice(1)}:{w:'eq',k:k.slice(1)}):null;
function encTargets(books){const out=[];s.inv.forEach((sl,i)=>{if(!sl)return;if(sl.id==='ebook'&&!books)return;if(canEnchantItem(sl.id)||sl.id==='book'&&books!==false)out.push({w:'inv',i})});
 for(const k of Object.keys(s.eq))if(s.eq[k]&&canEnchantItem(s.eq[k]))out.push({w:'eq',k});return out}
function encItemCard(ref,sel,extra){const it=refItem(ref);if(!it)return '';const I2=ITEMS[it.id],m=encParse(it.e);
 return '<button class="enci'+(sel?' on':'')+'" data-encsel="'+refKey(ref)+'"><img src="'+iconURL(it.id)+'" alt=""><span><b>'+esc(I2.n)+'</b>'+(ref.w==='eq'?' <small>(equipped)</small>':'')+(it.id==='book'?' <small>×'+it.n+'</small>':'')+
  '<br><small>'+(Object.keys(m).length?esc(encLine(it.e)):'No enchantments')+'</small>'+(extra||'')+'</span></button>'}
function encListHTML(str){const m=encParse(str);const k=Object.keys(m);if(!k.length)return '<p class="encmute">No enchantments yet.</p>';
 return '<ul class="encl">'+k.map(c=>{const E=ENCH[c],L=m[c];return '<li><b style="color:'+ERARC[E.r]+'">'+esc(encName(c,L))+'</b> <small>'+GROUPN[E.g]+' · '+ERARN[E.r]+'</small><br><small>'+esc(E.ds(L))+'</small>'+(E.g==='magic'&&!magicOn()?'<br><small class="no">Inactive until you learn magic on Magic Island.</small>':'')+'</li>'}).join('')+'</ul>'}

// ---- offers: three choices, fixed until you enchant something (so closing and reopening does not reroll)
function encRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function encHash(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function encOffers(ref){const it=refItem(ref);if(!it)return [];if(s.eseed==null)s.eseed=Math.floor(Math.random()*1e9);
 const cur=encParse(it.e),book=it.id==='book'||it.id==='ebook',maxL=Math.max(1,Math.min(TABLE_MAXL,1+Math.floor(s.lvl/8))),rng=encRng(s.eseed^encHash(it.id));
 const full=Object.keys(cur).length>=ENC_PER_ITEM;
 const pool=ENCH_LIST.map(x=>x[0]).filter(c=>(book||encFits(c,it.id))&&(ENCH[c].g!=='magic'||magicOn())&&!Object.keys(cur).some(o=>o!==c&&encConflict(o,c))&&(cur[c]||0)<maxL&&(!full||cur[c]));
 const out=[],used=new Set();const lv=[Math.max(1,Math.round(maxL*.35)),Math.max(1,Math.round(maxL*.7)),maxL];
 for(let t=0;t<3&&pool.length;t++){const cand=pool.filter(c=>!used.has(c));if(!cand.length)break;const c=cand[Math.floor(rng()*cand.length)];used.add(c);
  let L=Math.max(1,lv[t]-(rng()<.35?1:0));if((cur[c]||0)>=L)L=Math.min(maxL,(cur[c]||0)+1);out.push({c,L,cost:encCost(c,L,t===2?1.15:1)})}return out}
let ENCUI={sel:null,tab:'table',src:null};
function openTable(){ENCUI.tab='table';if(!ENCUI.sel||!refItem(ENCUI.sel))ENCUI.sel=encTargets(true)[0]||null;renderEncDlg()}
function openAnvil(){ENCUI.tab='anvil';if(!ENCUI.sel||!refItem(ENCUI.sel))ENCUI.sel=encTargets(false)[0]||null;ENCUI.src=null;renderEncDlg()}
function renderEncDlg(msg){const sel=ENCUI.sel&&refItem(ENCUI.sel)?ENCUI.sel:null;ENCUI.sel=sel;const anvil=ENCUI.tab==='anvil';
 const list=encTargets(anvil?false:true);let h='<div class="encw">'+(msg?'<p class="encmsg">'+msg+'</p>':'')+
  '<p class="encmute">XP toward your next level: <b>'+Math.floor(s.xp||0)+'</b> (Level '+s.lvl+'). Enchanting spends this XP only, never your level.</p>'+
  '<div class="encg"><div class="encc"><h4>'+(anvil?'Item to work on':'Item to enchant')+'</h4>'+(list.length?list.map(r=>encItemCard(r,refKey(r)===refKey(sel))).join(''):'<p class="encmute">Nothing in your bag can be enchanted. Weapons, bows, armor, charms, tools and Books can.</p>')+'</div><div class="encc">';
 if(sel){const it=refItem(sel);h+='<h4>'+esc(ITEMS[it.id].n)+'</h4>'+encListHTML(it.e);h+=anvil?anvilBody(sel,it):tableBody(sel,it)}
 h+='</div></div></div>';
 const btns=[{label:'Close',primary:1}];if(!anvil&&!s.flags.mlearn)btns.unshift({label:'Magic',fn:()=>magicDlg()});if(!anvil&&s.flags.mlearn)btns.unshift({label:'Spells',fn:()=>magicDlg()});
 dlg({title:anvil?'Anvil':'Enchanting Table',body:h,buttons:btns});$('dialog').classList.add('encwide')}
function tableBody(sel,it){const offers=encOffers(sel);let h='<h4>Choose an enchantment</h4>';
 if(it.id==='book'&&bagFree()<1&&it.n>1)return h+'<p class="encmute no">Make room in your bag: an Enchanted Book needs its own slot.</p>';
 if(!offers.length)return h+'<p class="encmute">No more enchantments can be added here at your level. The Anvil can raise levels to X.</p>';
 h+=offers.map((o,k)=>{const E=ENCH[o.c],ok=encCanPay(o.cost),why=encWhyNot(o.cost);return '<div class="enco"><div><b style="color:'+ERARC[E.r]+'">'+esc(encName(o.c,o.L))+'</b> <small>'+GROUPN[E.g]+' · '+ERARN[E.r]+'</small><br><small>'+esc(E.ds(o.L))+'</small><br>'+
  '<small>Cost: <b>'+o.cost.xp+' XP</b> · needs Level '+o.cost.lvl+'</small><br>'+encMatsHTML(o.cost.mats)+(why?'<br><small class="no">'+esc(why)+'</small>':'')+'</div><button class="btn sm" data-encdo="'+k+'"'+(ok?'':' disabled')+'>Enchant</button></div>'}).join('');
 return h+'<p class="encmute">Levels above '+ROMAN[TABLE_MAXL]+' come from the Anvil and from rare books. Your table level grows with your character level (now up to '+ROMAN[Math.min(TABLE_MAXL,1+Math.floor(s.lvl/8))]+').</p>'}
const bagFree=()=>s.inv.filter(q=>!q).length;
function tableDo(k){const sel=ENCUI.sel,it=refItem(sel);if(!it)return;const o=encOffers(sel)[k];if(!o)return;if(!encCanPay(o.cost)){renderEncDlg(encWhyNot(o.cost));return}
 const m=Object.assign({},encParse(it.e));m[o.c]=Math.max(m[o.c]||0,o.L);const str=encStr(m);
 if(it.id==='book'){const sl=s.inv[sel.i];if(!sl||sl.id!=='book')return;if(sl.n>1&&bagFree()<1){renderEncDlg('Make room in your bag first.');return}
  encPay(o.cost);const slNow=s.inv[sel.i];if(!slNow||slNow.id!=='book'){renderEncDlg('Your book is gone.');return}
  if(slNow.n===1){s.inv[sel.i]={id:'ebook',n:1,e:str}}else{slNow.n--;invAdd('ebook',1,undefined,str);const j=s.inv.findIndex(q=>q&&q.id==='ebook'&&q.e===str);ENCUI.sel=j>=0?{w:'inv',i:j}:null}}
 else{encPay(o.cost);refSetE(sel,str)}
 s.eseed=Math.floor(Math.random()*1e9);SFX.lvl&&SFX.lvl();emit(p.x*16,(p.y-1)*16,'crystal',20);s.stats.enchants=(s.stats.enchants||0)+1;encSave();renderEncDlg('Enchanted with '+encName(o.c,o.L)+'!')}

// ---- Anvil: apply a book, combine two of the same item, upgrade one level, repair
function encMerge(targetId,a,b){const res=Object.assign({},encParse(a)),got=encParse(b),ch=[];const anyT=targetId==='ebook';
 for(const [c,L] of Object.entries(got)){if(!anyT&&!encFits(c,targetId))continue;if(Object.keys(res).some(o=>o!==c&&encConflict(o,c)))continue;const cur=res[c]||0;
  if(!cur&&Object.keys(res).length>=ENC_PER_ITEM)continue;const nl=cur===L&&L<ENC_MAXL?L+1:Math.max(cur,L);if(nl>cur){res[c]=nl;ch.push([c,nl])}}return {str:encStr(res),ch}}
function mergeCost(ch){let xp=0,lvl=1;const mats={ingot:1};for(const [c,L] of ch){const r=ENCH[c].r;xp+=Math.round(5*L*L*(1+.3*r));lvl=Math.max(lvl,4*L+2*r);if(L>=8)mats.starmetal=(mats.starmetal||0)+1;if(L>=10)mats.essence=(mats.essence||0)+1}return {xp,lvl,mats}}
function anvilSources(sel,it){const out=[];s.inv.forEach((sl,i)=>{if(!sl||!sl.e||(sel.w==='inv'&&sel.i===i))return;if(sl.id==='ebook'||sl.id===it.id)out.push({w:'inv',i})});return out}
function anvilBody(sel,it){let h='<h4>Apply a book or combine</h4>';const src=anvilSources(sel,it);
 if(!src.length)h+='<p class="encmute">Put an Enchanted Book'+(it.id!=='ebook'?' or another enchanted '+esc(ITEMS[it.id].n):'')+' in your bag to apply it here.</p>';
 else h+=src.map(r=>{const q=refItem(r),mg=encMerge(it.id,it.e,q.e),c=mergeCost(mg.ch),ok=mg.ch.length&&encCanPay(c);
  return '<div class="enco"><div><img class="encsi" src="'+iconURL(q.id)+'" alt=""> <b>'+esc(ITEMS[q.id].n)+'</b><br><small>'+esc(encLine(q.e))+'</small><br>'+
   (mg.ch.length?'<small>Result: <b>'+esc(mg.ch.map(([c2,L])=>encName(c2,L)).join(', '))+'</b></small><br><small>Cost: <b>'+c.xp+' XP</b> · needs Level '+c.lvl+'</small><br>'+encMatsHTML(c.mats)+(encWhyNot(c)?'<br><small class="no">'+esc(encWhyNot(c))+'</small>':'')
    :'<small class="no">Nothing here fits this item (wrong type, a conflict, or no higher level).</small>')+
   '</div><button class="btn sm" data-encmerge="'+refKey(r)+'"'+(ok?'':' disabled')+'>'+(q.id==='ebook'?'Apply':'Combine')+'</button></div>'}).join('');
 const m=encParse(it.e);if(Object.keys(m).length){h+='<h4>Upgrade a level</h4>'+Object.entries(m).map(([c,L])=>{if(L>=ENC_MAXL)return '<div class="enco"><div><b>'+esc(encName(c,L))+'</b> <small>is at the maximum level.</small></div></div>';
  const co=encCost(c,L+1,1.5),ok=encCanPay(co);return '<div class="enco"><div><b>'+esc(encName(c,L))+'</b> → <b style="color:'+ERARC[ENCH[c].r]+'">'+ROMAN[L+1]+'</b><br><small>Cost: <b>'+co.xp+' XP</b> · needs Level '+co.lvl+'</small><br>'+encMatsHTML(co.mats)+(encWhyNot(co)?'<br><small class="no">'+esc(encWhyNot(co))+'</small>':'')+'</div><button class="btn sm" data-encup="'+c+'"'+(ok?'':' disabled')+'>Upgrade</button></div>'}).join('')}
 const I2=ITEMS[it.id];if(I2.dur){const cur=it.d??I2.dur,co={xp:20,lvl:1,mats:{ingot:1}};h+='<h4>Repair</h4><div class="enco"><div>Durability <b>'+cur+'/'+I2.dur+'</b><br>'+encMatsHTML(co.mats)+' · 20 XP</div><button class="btn sm" data-encfix="1"'+(cur<I2.dur&&encCanPay(co)?'':' disabled')+'>Repair</button></div>'}
 return h}
function anvilMerge(key){const sel=ENCUI.sel,it=refItem(sel),sr=refFromKey(key),q=refItem(sr);if(!it||!q||!q.e)return;if(sr.w==='inv'&&sel.w==='inv'&&sr.i===sel.i)return;
 if(q.id!=='ebook'&&q.id!==it.id)return;const mg=encMerge(it.id,it.e,q.e);if(!mg.ch.length){renderEncDlg('Nothing to apply.');return}const c=mergeCost(mg.ch);if(!encCanPay(c)){renderEncDlg(encWhyNot(c));return}
 const src=s.inv[sr.i];if(!src||src.e!==q.e||src.id!==q.id){renderEncDlg('That item moved. Try again.');return}
 encPay(c);s.inv[sr.i]=null; // the book or second item is used up (it always sits alone in its slot)
 refSetE(sel,mg.str);SFX.lvl&&SFX.lvl();emit(p.x*16,(p.y-1)*16,'spark',18);encSave();renderEncDlg('Done: '+mg.ch.map(([c2,L])=>encName(c2,L)).join(', ')+'.')}
function anvilUp(c){const sel=ENCUI.sel,it=refItem(sel);if(!it)return;const m=Object.assign({},encParse(it.e)),L=m[c];if(!L||L>=ENC_MAXL)return;const co=encCost(c,L+1,1.5);if(!encCanPay(co)){renderEncDlg(encWhyNot(co));return}
 encPay(co);m[c]=L+1;refSetE(sel,encStr(m));SFX.lvl&&SFX.lvl();emit(p.x*16,(p.y-1)*16,'crystal',16);encSave();renderEncDlg(encName(c,L+1)+'!')}
function anvilFix(){const sel=ENCUI.sel,it=refItem(sel);if(!it)return;const I2=ITEMS[it.id];if(!I2.dur)return;const co={xp:20,lvl:1,mats:{ingot:1}};if(!encCanPay(co)){renderEncDlg(encWhyNot(co));return}
 encPay(co);if(sel.w==='inv')s.inv[sel.i].d=I2.dur;else s.eqd[sel.k]=I2.dur;SFX.click();encSave();renderEncDlg(I2.n+' repaired.')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#dBody button');if(!b||!s)return;const d=b.dataset;
 if(d.encsel!==undefined){ENCUI.sel=refFromKey(d.encsel);SFX.click();renderEncDlg();return}
 if(d.encdo!==undefined){tableDo(+d.encdo);return}if(d.encmerge!==undefined){anvilMerge(d.encmerge);return}if(d.encup!==undefined){anvilUp(d.encup);return}if(d.encfix!==undefined){anvilFix();return}
 if(d.spell!==undefined){closeDlg();castSpell(d.spell);return}if(d.mlearn!==undefined){learnMagic();return}});
{const _ia=interact;interact=function(t){const o=t&&t.o;if(t&&t.kind==='obj'&&o&&(o.t==='etable'||o.t==='anvil')){p.cd=.4;if(o.t==='etable')openTable();else openAnvil();return}return _ia(t)}}

// ---- magic: learned on Magic Island by a player who personally reached Level 100 (multiplayer)
const SPELLS=[{id:'bolt',n:'Arcane Bolt',k:'1',mana:12,cd:.5,d:'A bolt of magic for 20 damage (Spell Power adds more).'},{id:'heal',n:'Heal',k:'2',mana:30,cd:6,d:'Restore 25 health (Regrowth heals more over time).'},
 {id:'blink',n:'Blink',k:'3',mana:20,cd:3,d:'Teleport up to 4 tiles forward (Teleportation goes further).'},{id:'shield',n:'Barrier',k:'4',mana:35,cd:20,d:'A shield that absorbs 30 damage for 8 seconds.'}];
const manaMax=()=>100+Math.min(100,encMagic('mb')*10);
function magicDlg(){if(!s.flags.mlearn){const ok=magicEligible(),here=world.id==='magic',c={mcrystal:3,moonstone:2};
  dlg({title:'Magic',body:'<div class="encw"><p>Magic uses mana and four spells: Arcane Bolt, Heal, Blink and Barrier. Magical enchantments (on staffs and charms) only work once you know magic.</p>'+
   '<p>To learn it you must <b>personally reach Level '+MAGIC_LVL+'</b> and be <b>on Magic Island</b> (multiplayer), then use an Enchanting Table there.</p>'+
   '<p>'+(ok?'✔ Your character is Level '+s.lvl+'.':'✖ '+esc(magicLockMsg()))+'<br>'+(here?'✔ You are on Magic Island.':'✖ You are not on Magic Island.')+'</p><p>Cost: '+encMatsHTML(c)+'</p>'+
   '<button class="btn" data-mlearn="1"'+(ok&&here&&encMatsOK(c)?'':' disabled')+'>Learn magic</button></div>',buttons:[{label:'Back',fn:()=>openTable()},{label:'Close',primary:1}]});return}
 dlg({title:'Spells',body:'<div class="encw">'+(magicOn()?'':'<p class="no">Your magic is asleep: spells and magical enchantments work only in multiplayer on a character that is Level '+MAGIC_LVL+' or higher.</p>')+
  '<p>Mana <b>'+Math.floor(s.mana||0)+'/'+manaMax()+'</b>. Cast with the number keys or the spell buttons.</p>'+SPELLS.map(sp=>'<div class="enco"><div><b>'+sp.k+' · '+sp.n+'</b> <small>'+sp.mana+' mana</small><br><small>'+sp.d+'</small></div><button class="btn sm" data-spell="'+sp.id+'"'+(magicOn()?'':' disabled')+'>Cast</button></div>').join('')+'</div>',buttons:[{label:'Close',primary:1}]})}
function learnMagic(){const c={mcrystal:3,moonstone:2};if(s.flags.mlearn)return;if(!magicEligible()){toast(magicLockMsg(),'bad');return}if(world.id!=='magic'){toast('Learn magic at an Enchanting Table on Magic Island.','bad');return}
 if(!encMatsOK(c)){toast('You need 3 Magic Crystals and 2 Moonstones.','bad');return}for(const [id,n] of Object.entries(c))invRemove(id,n);s.flags.mlearn=1;s.mana=manaMax();closeDlg();
 banner('Magic','You learned magic','Press 1-4 to cast Arcane Bolt, Heal, Blink and Barrier.');SFX.quest&&SFX.quest();emit(p.x*16,(p.y-1)*16,'crystal',40);encSave()}
const spellCd={};
function castSpell(id){const sp=SPELLS.find(x=>x.id===id);if(!sp||dead||mode!=='play')return;if(!magicOn()){toast(s.flags.mlearn?'Your magic only works in multiplayer on a Level '+MAGIC_LVL+'+ character.':'You have not learned magic yet. Learn it on Magic Island.','bad');return}
 if((spellCd[id]||0)>T){toast(sp.n+' is recharging.','bad');return}if((s.mana||0)<sp.mana){toast('Not enough mana.','bad');return}
 const pw=1+encMagic('sw')*.06,[fx,fy]=DIRS[p.dir|0]||[0,1];
 if(id==='bolt'){let a=Math.atan2(fy,fx);const e=ents.filter(e=>ENTD[e.t].hostile&&Math.hypot(e.x-p.x,e.y-p.y)<8).sort((a2,b)=>Math.hypot(a2.x-p.x,a2.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(e){const a2=Math.atan2(e.y-.4-(p.y-.5),e.x-p.x);if(Math.abs(((a2-a+Math.PI*3)%(Math.PI*2))-Math.PI)<.9)a=a2}
  proj.push({own:1,kind:'bolt',x:p.x,y:p.y-.5,vx:Math.cos(a)*9,vy:Math.sin(a)*9,life:.9,dmg:Math.round(20*pw),col:'#c58bff',pierce:0,hit:[],B:{}});SFX.shard&&SFX.shard()}
 else if(id==='heal'){const a=Math.max(0,Math.min(25,maxHp()-p.hp));p.hp+=a;const rw=encMagic('rw');if(rw)ENC.hot={n:rw*2,t:5};floatText(p.x*16,(p.y-1.6)*16,'+'+Math.round(a),'#9be36a');emit(p.x*16,(p.y-.6)*16,'heart',8)}
 else if(id==='blink'){const dist=4+encMagic('tp')*.4;let d=0;for(let k=.1;k<=dist;k+=.1){if(blocked(p.x+fx*k,p.y+fy*k))break;d=k}if(d<.5){toast('Something blocks the way.','bad');return}
  emit(p.x*16,(p.y-.6)*16,'crystal',14);p.x+=fx*d;p.y+=fy*d;emit(p.x*16,(p.y-.6)*16,'crystal',14);const sd=encMagic('sd');if(sd){ENC.shadowT=T+sd*.4;for(const e of ents)if(!ENTD[e.t].boss)e.angry=0}}
 else if(id==='shield'){ENC.shield=Math.round(30*pw);ENC.shieldT=T+8;emit(p.x*16,(p.y-.6)*16,'spark',16);toast('Barrier up: absorbs '+ENC.shield+' damage.','good')}
 s.mana-=sp.mana;spellCd[id]=T+sp.cd;uiDirty()}

// ---- per-frame effects (regeneration, endurance, mana, aura, treasure sense, magnet)
let encLast={x:0,y:0},encTm={ts:0,mg:0};
function encTick(dt){if(!s||dead)return;
 const rg=encArmor('rg');if(rg&&p.hp<maxHp())encHeal(Math.min(1.2,rg*.03)*dt);
 if(ENC.hot&&ENC.hot.t>0){ENC.hot.t-=dt;encHeal(ENC.hot.n/5*dt)}
 const moved=Math.hypot(p.x-encLast.x,p.y-encLast.y)>.001;encLast={x:p.x,y:p.y};
 const en=encFeet('en');if(en&&moved&&(keys.ShiftLeft||keys.ShiftRight||runToggle))p.energy=Math.min(maxEn(),p.energy+dt*.55*Math.min(.7,en*.07));
 if(s.flags.mlearn){const mm=manaMax();if(s.mana==null)s.mana=mm;if(magicOn())s.mana=Math.min(mm,s.mana+dt*(2+encMagic('mr')*.3));else s.mana=Math.min(s.mana,mm);
  const ga=encMagic('ga');if(ga&&s.mana>=dt*.5){let any=false;for(const e of ents.slice())if(ENTD[e.t].hostile&&Math.hypot(e.x-p.x,e.y-p.y)<1.8){any=true;e.gacc=(e.gacc||0)+ga*.6*dt;if(e.gacc>=1){const n=Math.floor(e.gacc);e.gacc-=n;encHurt(e,n,'#c58bff','spell')}}if(any)s.mana-=dt*.5}
  const ts=encMagic('ts');encTm.ts-=dt;if(ts&&encTm.ts<=0){encTm.ts=4;const r=10+ts*3;let best=null,bd=r;for(let y=Math.max(0,Math.floor(p.y-r));y<=Math.min(H-1,Math.ceil(p.y+r));y++)for(let x=Math.max(0,Math.floor(p.x-r));x<=Math.min(W-1,Math.ceil(p.x+r));x++){const o=world.objs[I(x,y)];
    if(o&&['chest','gchest','cchest','ichest','bchest','buried'].includes(o.t)&&!o.open){const d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<bd){bd=d;best=[x,y]}}}
   if(best){const a=Math.atan2(best[1]+.5-p.y,best[0]+.5-p.x),ar=['→','↘','↓','↙','←','↖','↑','↗'][((Math.round(a/(Math.PI/4))%8)+8)%8];ENC.tsMsg='Treasure '+ar+' '+Math.round(bd)+' tiles';floatText(p.x*16,(p.y-2)*16,ENC.tsMsg,'#ffd24a')}else ENC.tsMsg=''}}
 const mg=encLv('mg');encTm.mg-=dt;if(mg&&encTm.mg<=0){encTm.mg=.7;const r=1.5+mg*.3;for(let y=Math.floor(p.y-r);y<=Math.ceil(p.y+r);y++)for(let x=Math.floor(p.x-r);x<=Math.ceil(p.x+r);x++){if(!inb(x,y))continue;const i=I(x,y),o=world.objs[i];
   if(o&&o.t==='gdrop'&&(!mp.active||!o.ow||o.ow===acct.user.uid)&&(o.items||[]).some(Boolean)&&Math.hypot(x+.5-p.x,y+.5-p.y)<=r&&bagFree()>0){interact({kind:'obj',o,i,x,y});return}}}}
{const _u=update;update=function(dt){_u(dt);if(mode==='play'&&!frozen)try{encTick(dt)}catch(e){console.warn('enchant tick',e)}}}

// ---- leap (Jump Boost), spell keys
function encLeap(){const jb=encFeet('jb');if(!jb||dead||(ENC.leapT||0)>T)return;const ff=encFeet('ff'),cost=4*(1-Math.min(1,ff*.1));if(p.energy<cost){toast('Too tired to leap.','bad');return}
 const [fx,fy]=DIRS[p.dir|0]||[0,1],dist=1.2+jb*.18;let land=0;
 for(let k=.1;k<=dist+.001;k+=.1){const x=p.x+fx*k,y=p.y+fy*k,tx=Math.floor(x),ty=Math.floor(y-.2);if(!inb(tx,ty))break;const o=world.objs[I(tx,ty)],g=world.g[I(tx,ty)];
  if(o&&OBJ[o.t]&&OBJ[o.t].solid)break;if(SOLIDG[g]&&!WATERG[g])break;if(g===G.DEEP)break;if(!blocked(x,y))land=k}
 if(land<.3){toast('No place to land.','bad');return}emit(p.x*16,p.y*16,'dust',8);p.x+=fx*land;p.y+=fy*land;emit(p.x*16,p.y*16,'dust',8);p.energy-=cost;ENC.leapT=T+1.1;SFX.step&&SFX.step(G.GRASS)}
addEventListener('keydown',e=>{if(!s||mode!=='play'||e.target.tagName==='INPUT'||e.repeat)return;if(!$('dialog').hidden||!$('panel').hidden)return;
 if(e.code==='KeyV'){encLeap();return}const m=/^Digit([1-4])$/.exec(e.code);if(m&&s.flags.mlearn){const sp=SPELLS[+m[1]-1];castSpell(sp.id)}});

// ---- HUD: mana bar and spell buttons; bag and armor panels show enchantments
const encCss=document.createElement('style');encCss.textContent='.slot.ench{box-shadow:inset 0 0 0 2px #b98cff,0 0 6px #b98cff88}.encw{max-height:62vh;overflow:auto;font-size:14px}.encg{display:grid;grid-template-columns:minmax(180px,1fr) 2fr;gap:10px}@media(max-width:640px){.encg{grid-template-columns:1fr}}'+
 '.enci{display:flex;gap:6px;align-items:center;width:100%;text-align:left;margin:0 0 4px;padding:5px;border-radius:8px;border:1px solid #ffffff22;background:#ffffff0c;color:inherit;cursor:pointer}.enci.on{border-color:#b98cff;background:#b98cff22}.enci img,.encsi{width:24px;height:24px;image-rendering:pixelated}'+
 '.enco{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px;margin:0 0 6px;border-radius:8px;background:#ffffff0c}.encm{display:inline-flex;align-items:center;gap:2px;font-size:12px;margin-right:6px}.encm img{width:14px;height:14px;image-rendering:pixelated}.encm.no,.no{color:#ff8a8a}'+
 '.encl{margin:4px 0 8px;padding-left:16px}.encmute{color:var(--mute,#aab);font-size:13px}.encmsg{color:#ffd24a;font-weight:bold}.encc h4{margin:6px 0}#spellBar{display:flex;gap:4px;margin-top:4px}#spellBar button{font-size:11px;padding:2px 6px;border-radius:6px;border:1px solid #b98cff88;background:#2a1f3acc;color:#e8d8ff;cursor:pointer}';
document.head.appendChild(encCss);encCss.textContent+='#dialog.encwide .dwin{max-width:860px;width:min(860px,96vw)}#dialog.encwide .dbody{overflow:auto}';
{const _dl=dlg;dlg=function(o){$('dialog').classList.remove('encwide');return _dl(o)}}
{const tr=$('tempRow');if(tr){const d=document.createElement('div');d.className='bar';d.id='manaRow';d.hidden=true;d.innerHTML='<img id="icMn" alt=""><div class="tr"><div class="fi" id="fMn" style="background:#8a7dff"></div></div><span id="vMn"></span>';tr.after(d);
 const sb=document.createElement('div');sb.id='spellBar';sb.hidden=true;sb.innerHTML=SPELLS.map(sp=>'<button data-sb="'+sp.id+'" title="'+sp.n+' ('+sp.mana+' mana)">'+sp.k+' '+sp.n+'</button>').join('');d.after(sb);
 sb.addEventListener('click',e=>{const b=e.target.closest('button');if(b){e.stopPropagation();castSpell(b.dataset.sb)}})}}
{const _hud=hud;hud=function(){_hud();const r=$('manaRow');if(!r)return;const on=!!(s&&s.flags.mlearn);r.hidden=!on;$('spellBar').hidden=!on;if(!on)return;const mm=manaMax();
 if(!$('icMn').src)$('icMn').src=iconURL('mcrystal');$('fMn').style.width=Math.max(0,Math.min(100,(s.mana||0)/mm*100))+'%';$('vMn').textContent=Math.floor(s.mana||0);r.style.opacity=magicOn()?1:.5}}
{const _sh=slotHTML;slotHTML=function(sl,attr,on){const h=_sh(sl,attr,on);if(sl&&sl.e)return h.replace('class="slot','class="slot ench').replace('<button ','<button title="'+esc(ITEMS[sl.id].n+': '+encLine(sl.e))+'" ');return h}}
{const _ri=renderInv;renderInv=function(){let h=_ri();const sl=invSel!=null&&s.inv[invSel];
 if(sl&&(sl.e||sl.id==='ebook')){const k=h.indexOf('</div></div><div class="acts">');if(k>=0)h=h.slice(0,k)+'<div style="margin-top:4px"><b style="color:#c58bff">Enchantments</b>'+encListHTML(sl.e)+'</div>'+h.slice(k)}
 else if(sl&&ITEMS[sl.id].bow){const k=h.indexOf('</div></div><div class="acts">');if(k>=0)h=h.slice(0,k)+'<p>Arrows: <b>'+invCount('arrow')+'</b></p>'+h.slice(k)}return h}}
{const _ra=renderArmor;renderArmor=function(){let h=_ra();const rows=Object.keys(s.eq).filter(k=>s.eq[k]&&s.eqe&&s.eqe[k]).map(k=>'<p><img src="'+iconURL(s.eq[k])+'" alt="" style="width:18px;height:18px;image-rendering:pixelated;vertical-align:middle"> <b>'+esc(ITEMS[s.eq[k]].n)+'</b>: '+esc(encLine(s.eqe[k]))+'</p>').join('');
 const magic=s.flags.mlearn?'<p>Mana: <b>'+Math.floor(s.mana||0)+'/'+manaMax()+'</b>'+(magicOn()?'':' <span class="no">(asleep: needs multiplayer and Level '+MAGIC_LVL+'+)</span>')+'</p>':'';
 return h+'<div class="card" style="margin-top:10px"><h3>Equipped enchantments</h3>'+(rows||'<p class="encmute">None. Enchant gear at an Enchanting Table; apply books at an Anvil.</p>')+magic+'</div>'}}
