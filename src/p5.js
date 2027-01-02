
/* ================= UPDATE ================= */
function updWeather(dt){if(s.time>=s.weather.until){const r=Math.random(),ice=world.id==='ice',k=ice?(r<.35?'clear':r<.6?'cloudy':r<.9?'snow':'blizzard'):(r<.45?'clear':r<.72?'cloudy':r<.94?'rain':'storm');if(k!==s.weather.k&&k!=='clear'&&k!=='cloudy')toast({storm:'A storm rolls in. Find shelter!',rain:'It starts to rain. Stay near a fire or shelter to keep your energy.',snow:'Snow begins to fall. It is getting colder.',blizzard:'A blizzard! Get to a fire before you freeze.'}[k]);s.weather={k,until:s.time+120+Math.random()*300}}
 const tgt={rain:.7,storm:1,snow:.6,blizzard:1}[s.weather.k]||0;rainI+=(tgt-rainI)*Math.min(1,dt*.35);
 if(s.weather.k==='storm'&&Math.random()<dt*.07){flash=1;later(()=>SFX.thunder(),.3+Math.random()*1.2)}flash=Math.max(0,flash-dt*2.5)}
function scanEnv(){let fire=99,shel=99,wat=0,tot=0,tr=0,lava=99;const cx=Math.floor(p.x),cy=Math.floor(p.y);
 for(let y=cy-7;y<=cy+7;y++)for(let x=cx-7;x<=cx+7;x++){if(!inb(x,y))continue;const i=I(x,y),o=world.objs[i];tot++;if(WATERG[world.g[i]])wat++;if(world.g[i]===27)lava=Math.min(lava,Math.hypot(x+.5-p.x,y+.5-p.y));if(o){const d=Math.hypot(x+.5-p.x,y+.5-p.y);if(o.t==='campfire'||o.t==='vfire'){fire=Math.min(fire,d);shel=Math.min(shel,d)}else if(o.t==='shelter')shel=Math.min(shel,d);else if(['tree','jtree','palm','spine','bamboo','mangrove','moonwoodt','gshroom','shadetree'].includes(o.t))tr++}}
 env.fire=fire<2.7?1:fire<7?.4:0;env.fireD=fire;env.shelter=shel<3.3;env.water=wat/tot;env.forest=Math.min(1,tr/18);env.lavaD=lava}
function reveal(){const cave=isDarkHere(),r=(cave?Math.max(3,lightR()*.9):(night()&&!lightR()?5:7.5))+(s.eq.charm==='scompass'?3:0),cx=p.x,cy=p.y-.3;
 for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inb(x,y)&&(x+.5-cx)**2+(y+.5-cy)**2<=r*r)world.explored[I(x,y)]=1;
 const rg=regionAt(p.x,p.y-.1),L=regList();if(rg&&!L.includes(rg)){L.push(rg);banner('Area discovered',WD().regn[rg],WD().regd[rg]);SFX.discover();addXP(25);if(world.id!=='island')later(()=>gain('coins',world.id==='ice'?20:35),.6)}}
function respawnTick(){const objs=world.objs;for(let i=0;i<objs.length;i++){const o=objs[i];if(!o||o.at===undefined||s.time<o.at)continue;
 if(o.t==='stump'||o.t==='_re'){const x=i%W,y=(i/W)|0;if(Math.abs(x+.5-p.x)<1&&Math.abs(y+.5-p.y)<1.2)continue;if(world.floors[i])continue;const n={t:o.re,v:o.v};if(n.t==='cpalm')n.c=2;if(n.t==='bush')n.b=1;objs[i]=n}
 else if(o.t==='cpalm'){o.c=2;delete o.at}else if(o.t==='bush'||o.t==='fbush'){o.b=1;delete o.at}else if(o.t==='trap'){if(o.f<3)o.f++;o.at=s.time+150}}}
function update(dt){T+=dt;
 for(let k=laters.length-1;k>=0;k--){const l=laters[k];l.t-=dt;if(l.t<=0){laters.splice(k,1);l.fn()}}
 for(const q of parts){q.life+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=q.g*dt;if(q.z<0){q.z=0;q.vz*=-.3;q.vx*=.6;q.vy*=.6}}
 parts=parts.filter(q=>q.life<q.max);for(const f of floats){f.life-=dt;f.y-=dt*14}floats=floats.filter(f=>f.life>0);
 shake=Math.max(0,shake-dt);hurtFlash=Math.max(0,hurtFlash-dt);
 if(dead||frozen)return;
 s.play+=dt;const h0=hour();s.time+=dt*3;s.day=dayNum();if(h0<6&&hour()>=6)toast('Morning breaks. Day '+s.day+' on the island.','good');else if(h0<19.5&&hour()>=19.5)toast('Night is falling. Boars grow bolder in the dark.');
 updWeather(dt);
 let mx=joy.x,my=joy.y;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;if(keys.KeyW||keys.ArrowUp)my-=1;if(keys.KeyS||keys.ArrowDown)my+=1;
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}const moving=ml>.18;
 const run=(keys.ShiftLeft||keys.ShiftRight||runToggle)&&p.energy>8&&moving;
 const gHere=world.g[I(Math.floor(p.x),Math.floor(p.y-.1))],spd=(p.energy<5?2.3:run?5.4:3.5)*spdMul()*(s.temp<25&&WD().cold?.85:1)*(gHere===G.MUD?.72:1);
 if(moving){if(fishing){fishing=null;toast('You reel in your line.')}p.dir=Math.abs(mx)>Math.abs(my)?(mx<0?1:2):(my<0?3:0);moveP(mx*spd*dt,my*spd*dt);p.anim+=dt*(run?11:8);
  tm.step=(tm.step||0)-dt;if(tm.step<=0){const gg=world.g[I(Math.floor(p.x),Math.floor(p.y-.1))];SFX.step(gg);tm.step=run?.24:.34;if(gg===G.SAND)emit(p.x*16,p.y*16,'dust',2)}}else p.anim=0;
 // survival
 p.hunger=Math.max(0,p.hunger-dt*(run?.24:.16));
 let ed=dt*.05+(run?dt*.55:0);const wet=world.id==='island'&&rainI>.35&&!env.shelter&&!isDarkHere();if(wet)ed*=1.7;
 p.energy=clamp(p.energy-ed,0,maxEn());
 if(env.fire===1&&!moving){p.energy=Math.min(maxEn(),p.energy+dt*1.5);p.hp=Math.min(maxHp(),p.hp+dt*.4)}
 if(p.hunger<=0)p.hp-=dt*1.5;else if(p.hunger>55)p.hp=Math.min(maxHp(),p.hp+dt*.12);
 p.hp=Math.min(p.hp,maxHp());
 p.wet=wet;
 updTemp(dt);if(setBonus()==='crystal'&&p.hunger>20)p.hp=Math.min(maxHp(),p.hp+dt*.5);if(world.id==='wilds'&&regionAt(p.x,p.y)===3)p.hp=Math.min(maxHp(),p.hp+dt*.6);envFx(dt);
 if(p.hp<=0){p.hp=0;die();return}
 tm.env=(tm.env||0)+dt;if(tm.env>.5){tm.env=0;scanEnv()}
 target=computeTarget();
 if(actHeld)doAction();
 p.cd-=dt;p.act=Math.max(0,p.act-dt);p.inv-=dt;
 if(fishing){fishing.t+=dt;if(fishing.st==='wait'&&fishing.t>=fishing.bite){fishing.st='bite';fishing.w=.95;SFX.bite();emit((fishing.x+.5)*16,(fishing.y+.5)*16,'splash',5)}else if(fishing.st==='bite'){fishing.w-=dt;if(fishing.w<=0){toast('It got away…');fishing=null}}}
 for(const e of ents.slice())updEnt(e,dt);updProj(dt);bossTick();bossTick2();
 tm.rev+=dt;if(tm.rev>.2){tm.rev=0;reveal()}
 tm.re+=dt;if(tm.re>2){tm.re=0;respawnTick()}
 tm.q+=dt;if(tm.q>.5){tm.q=0;checkQuests()}
 tm.pop+=dt;if(tm.pop>2.5){tm.pop=0;ents=ents.filter(e=>{const d=Math.hypot(e.x-p.x,e.y-p.y);if(ENTD[e.t].boss)return true;return d<(e.t==='fish'?16:e.t==='butterfly'?18:ENTD[e.t].fly?24:42)&&!(e.t==='butterfly'&&night())});populate()}
 tm.pct+=dt;if(tm.pct>4){tm.pct=0;let n=0,nl=0;for(let i=0;i<W*H;i++)if(world.explored[i]&&world.reg[i]&&!SOLIDG[world.g[i]]){n++;if(i%W<LW&&i<LH*W)nl++}s.wxall=s.wxall||{};s.wxall[world.id]=Math.round(n/world.land*100);const pc=Math.round(nl/(world.legLand||world.land)*100);if(world.id==='island')s.expl=pc;else if(world.id==='ice')s.iexpl=pc;else s.wexpl[world.id]=pc}
 tm.save+=dt;if(tm.save>15)saveGame();
 if(env.fire&&Math.random()<dt*2)SFX.crackle(env.fire);
}

/* ================= RENDER ================= */
const cv=$('cv'),ctx=cv.getContext('2d');
const view={ox:0,oy:0};
let cw=0,ch=0,k=3,cam={x:0,y:0},lc=mk(4,4),lx=lc.getContext('2d');
function resize(){const dpr=Math.min(window.devicePixelRatio||1,2.5);cw=Math.round(innerWidth*dpr);ch=Math.round(innerHeight*dpr);cv.width=cw;cv.height=ch;k=clamp(Math.round(Math.min(cw,ch)/235),2,8);lc.width=Math.ceil(cw/4);lc.height=Math.ceil(ch/4)}
function viewHour(){return mode==='play'?hour():17.9}
function darkness(){const h=viewHour();let d=0;if(h>=21||h<4.5)d=.82;else if(h>=18.5)d=(h-18.5)/2.5*.82;else if(h<6.5)d=(6.5-h)/2*.82;if(mode==='play'){d=Math.max(d,rainI*.28);if(isDarkHere())d=.94;const dm=(WD().dim||{})[regionAt(p.x,p.y)];if(dm)d=Math.max(d,dm)}return d}
function iflame(c,x,y){const f=Math.floor(hash(Math.floor(T*11),x,y)*3);R(c,x-3,y-3,6,3,'#3fa8e8');R(c,x-2,y-5-f,4,3,'#7fd0ff');R(c,x-1,y-7-f,2,3,'#e8faff')}
function portalFx(c,x,y){const cx=x*16+8,cy=y*16-4,on=mode==='play'&&s&&(mp.active?mpPortalAwake():(world.id!=='island'||iceUnlocked()));c.save();c.beginPath();c.ellipse(cx,cy,9,13,0,0,6.29);c.fillStyle=on?'#1a2a6a':'#2a2620';c.fill();if(on){for(let r=0;r<4;r++){c.strokeStyle=['#7fd0ff','#b98cff','#6ff3ff','#ffffff'][r];c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,9-r*2,13-r*3,0,T*2+r,T*2+r+4);c.stroke()}if(Math.random()<.2)emit(cx+(Math.random()-.5)*14,cy+8,'crystal',1)}c.restore()}
function flame(c,x,y,s){const f=Math.floor(hash(Math.floor(T*11),x,y)*3);R(c,x-3*s,y-3*s,6*s,3*s,'#ff5a1f');R(c,x-2*s,y-(5+f)*s,4*s,3*s,'#ff9a2a');R(c,x-1*s,y-(7+f)*s,2*s,3*s,'#ffd24a');R(c,x,y-(8+f)*s,1,1,'#fff6c0')}
function drawEnt(c,e){const x=Math.round(e.x*16),y=Math.round(e.y*16),f=Math.floor(e.anim*8)%2,hu=e.hurt>0;const dd=ENTD[e.t].draw;if(dd)return drawGeneric(c,e,dd,x,y,f,hu);
 if(e.t==='crab'){EL(c,x,y,5,1,'rgba(0,0,0,.2)');const col=hu?'#ffffff':'#e8553a';EL(c,x,y-3,4,2,col);R(c,x-3,y-6,1,2,'#222');R(c,x+2,y-6,1,2,'#222');R(c,x-7,y-5-f,2,2,'#ff6a4a');R(c,x+5,y-4-f,2,2,'#ff6a4a');for(const k2 of [-4,-2,1,3])R(c,x+k2,y-1+((k2+f)&1),1,1,'#b8402a')}
 else if(e.t==='boar'){const d=e.dir,b=e.mv?f:0;EL(c,x,y,8,2,'rgba(0,0,0,.22)');const bc=hu?'#ffffff':'#5a3a24';
  R(c,x-5,y-3,2,3-b,'#3e2716');R(c,x+3,y-3,2,2+b,'#3e2716');R(c,x-2,y-3,2,2+b,'#3e2716');R(c,x+1,y-3,2,3-b,'#3e2716');
  EL(c,x,y-7,8,4,bc);R(c,x-6,y-11,12,1,'#3e2716');R(c,x-4,y-12,7,1,'#3e2716');
  const hx=x+d*7;R(c,hx-3,y-10,6,6,bc);R(c,hx+(d>0?3:-5),y-8,2,3,'#c08070');R(c,hx+(d>0?2:-3),y-5,1,2,'#f4f1e6');R(c,hx+(d>0?1:-2),y-9,1,1,e.angry>0||night()?'#ff4a2a':'#111');R(c,hx-d*1-1,y-12,2,2,'#3e2716');R(c,x-d*8,y-9,1,2,'#3e2716')}
 else if(e.t==='monkey'){const j=e.mv?Math.round(Math.abs(Math.sin(e.anim*9))*2):0,d=e.dir;EL(c,x,y,4,1,'rgba(0,0,0,.2)');
  for(let t=0;t<5;t++)R(c,x-d*(4+t%3),y-4-t-j,1,1,'#6b4428');D(c,x,y-6-j,4,'#8a5a34');R(c,x-3,y-3-j,2,3,'#6b4428');R(c,x+1,y-3-j,2,3,'#6b4428');
  D(c,x+d,y-12-j,3,'#8a5a34');R(c,x+d-2,y-12-j,4,3,'#e0b888');R(c,x+d-1,y-12-j,1,1,'#222');R(c,x+d+1,y-12-j,1,1,'#222');R(c,x+d-4,y-13-j,1,2,'#e0b888');R(c,x+d+3,y-13-j,1,2,'#e0b888');if(e.fed>0)R(c,x+d*4,y-10-j,2,2,'#e2304e')}
 else if(e.t==='fish'){c.globalAlpha=.45;const dd=e.vx<0?1:-1;EL(c,x,y,4,1,'#073246');R(c,x+dd*5,y-1,2,3,'#073246');c.globalAlpha=1}
 else if(e.t==='bird'||e.t==='owl'){const h=26+Math.round(Math.sin(e.anim*2)*3);EL(c,x,y,3,1,'rgba(0,0,0,.15)');const C=[['#e2304e','#3fa7d6'],['#f4f1e6','#9a9aa5'],['#3fae5a','#ffd23f'],['#d9dee4','#8a929c']][e.v];R(c,x-2,y-h,5,3,C[0]);if(f){R(c,x-6,y-h-2,4,2,C[1]);R(c,x+3,y-h-2,4,2,C[1])}else{R(c,x-6,y-h+1,4,1,C[1]);R(c,x+3,y-h+1,4,1,C[1])}R(c,x+(e.vx>0?3:-2),y-h+1,1,1,'#ffb347')}
 else if(e.t==='butterfly'){const h=8+Math.round(Math.sin(e.anim*3)*3),col=['#ffd23f','#ff6fa5','#6fd6ff'][e.v],ww=Math.floor(e.anim*14)%2?2:1;R(c,x-ww,y-h,ww,2,col);R(c,x+1,y-h,ww,2,col);R(c,x,y-h,1,2,'#333')}
 else if(e.t==='wolf'){const d=e.dir,b=e.mv?f:0,bc=hu?'#ffffff':'#8a96a3';EL(c,x,y,8,2,'rgba(0,0,0,.2)');R(c,x-5,y-4,2,4-b,'#5f6a76');R(c,x+3,y-4,2,3+b,'#5f6a76');R(c,x-2,y-4,2,3+b,'#5f6a76');R(c,x+1,y-4,2,4-b,'#5f6a76');EL(c,x,y-7,7,3,bc);R(c,x-5,y-6,10,2,'#c9d0d8');const hx=x+d*7;R(c,hx-3,y-11,6,5,bc);R(c,hx+(d>0?2:-5),y-8,3,2,'#c9d0d8');R(c,hx-2,y-13,2,2,bc);R(c,hx+1,y-13,2,2,bc);R(c,hx+(d>0?1:-2),y-10,1,1,e.angry>0||night()?'#ffd24a':'#111');for(let t=0;t<4;t++)R(c,x-d*(7+t),y-9-t%2,2,2,'#a9b3be')}
 else if(e.t==='hare'){const j=e.mv?Math.round(Math.abs(Math.sin(e.anim*12))*3):0;EL(c,x,y,3,1,'rgba(0,0,0,.15)');EL(c,x,y-3-j,4,3,hu?'#ffd0d0':'#f4f8fc');R(c,x+e.dir*3-1,y-9-j,1,4,'#f4f8fc');R(c,x+e.dir*3+1,y-9-j,1,4,'#e6ecf2');R(c,x+e.dir*3,y-5-j,1,1,'#222');R(c,x-e.dir*4,y-4-j,2,2,'#ffffff')}
 else if(e.t==='yeti'){const b=e.mv?f:0,bc=hu?'#ffd0d0':'#eef2f6';EL(c,x,y,9,2,'rgba(0,0,0,.25)');R(c,x-6,y-6,5,6-b,'#d9e0e8');R(c,x+1,y-6,5,5+b,'#d9e0e8');EL(c,x,y-13,9,9,bc);R(c,x-12,y-17+b,4,10,'#d9e0e8');R(c,x+8,y-17-b,4,10,'#d9e0e8');R(c,x-4,y-22,8,6,'#7a8fa8');R(c,x-3,y-20,2,2,'#111');R(c,x+1,y-20,2,2,'#111');R(c,x-2,y-17,4,1,'#3a4a5a');for(let t=0;t<6;t++)R(c,x-7+t*3,y-22+(t%2),2,2,'#ffffff')}
 else if(e.t==='bat'){const h=10+Math.round(Math.sin(e.anim*4)*2),w2=Math.floor(e.anim*16)%2;EL(c,x,y,3,1,'rgba(0,0,0,.2)');R(c,x-2,y-h,4,3,hu?'#ffffff':'#2a3a5a');if(w2){R(c,x-7,y-h-2,5,2,'#3a5a8a');R(c,x+2,y-h-2,5,2,'#3a5a8a')}else{R(c,x-7,y-h+2,5,1,'#3a5a8a');R(c,x+2,y-h+2,5,1,'#3a5a8a')}R(c,x-1,y-h+1,1,1,'#7fd0ff');R(c,x+1,y-h+1,1,1,'#7fd0ff')}
 else if(e.t==='penguin'){const w2=e.mv?Math.round(Math.sin(e.anim*10)):0;EL(c,x,y,4,1,'rgba(0,0,0,.2)');EL(c,x+w2,y-6,4,6,'#1e2430');EL(c,x+w2+e.dir,y-5,3,4,'#f4f8fc');D(c,x+w2,y-12,3,'#1e2430');R(c,x+w2+e.dir*2,y-12,1,1,'#ffffff');R(c,x+w2+e.dir*3,y-11,2,1,'#ff9a2a');R(c,x-3,y-1,2,1,'#ff9a2a');R(c,x+1,y-1,2,1,'#ff9a2a');if(e.fed>0)R(c,x+e.dir*4,y-9,3,2,'#9fd3e6')}
 else if(e.t==='golem'){const b=e.mv?f:0,bc=hu?'#ffffff':'#7fd0e6';EL(c,x,y,9,2,'rgba(0,0,0,.25)');R(c,x-6,y-5,5,5-b,'#4fa8c8');R(c,x+1,y-5,5,4+b,'#4fa8c8');R(c,x-8,y-18,16,13,bc);R(c,x-8,y-18,16,2,'#c8f4fb');R(c,x-12,y-17+b,4,9,'#4fa8c8');R(c,x+8,y-17-b,4,9,'#4fa8c8');R(c,x-5,y-25,10,7,bc);R(c,x-3,y-22,2,2,'#b98cff');R(c,x+1,y-22,2,2,'#b98cff');R(c,x-2,y-29,2,4,'#b98cff');R(c,x+2,y-28,1,3,'#e8faff')}
 else if(e.t==='wisp'){const h=10+Math.round(Math.sin(e.anim*3)*2);c.globalAlpha=.35;D(c,x,y-h,5,'#7fd0ff');c.globalAlpha=1;D(c,x,y-h,3,hu?'#ffffff':'#bff4ff');R(c,x-1,y-h-1,2,2,'#ffffff');for(let t=1;t<4;t++)R(c,x-e.dir*t*2,y-h+t,2,1,'rgba(191,244,255,'+(.6-t*.15)+')')}
 else if(e.t==='colossus'){const b=e.mv?f:0,bc=hu?'#ffffff':'#9fd0f0',ph=e.hp<ENTD.colossus.hp*.5;EL(c,x,y,18,4,'rgba(0,0,0,.3)');R(c,x-12,y-12,9,12-b,'#5a8fc0');R(c,x+3,y-12,9,11+b,'#5a8fc0');R(c,x-16,y-40,32,28,bc);R(c,x-16,y-40,32,3,'#e8faff');R(c,x-24,y-38+b,8,22,'#7ab0d8');R(c,x+16,y-38-b,8,22,'#7ab0d8');R(c,x-25,y-18+b,10,6,'#5a8fc0');R(c,x+15,y-18-b,10,6,'#5a8fc0');R(c,x-9,y-54,18,14,bc);R(c,x-6,y-49,4,3,ph?'#ff5a5a':'#b98cff');R(c,x+2,y-49,4,3,ph?'#ff5a5a':'#b98cff');for(const [sx,sy,sh] of [[-14,-46,8],[-6,-62,8],[4,-60,6],[12,-46,7]])R(c,x+sx,y+sy,3,sh,'#e8faff');D(c,x,y-28,4,ph?'#ffb0b0':'#e8faff')}}
const _ol=new WeakMap();
function outlined(sp){let o=_ol.get(sp);if(o)return o;o=mk(sp.width+2,sp.height+2);const x=o.getContext('2d');x.drawImage(sp,0,1);x.drawImage(sp,2,1);x.drawImage(sp,1,0);x.drawImage(sp,1,2);x.globalCompositeOperation='source-in';x.fillStyle='rgba(20,14,10,.85)';x.fillRect(0,0,o.width,o.height);x.globalCompositeOperation='source-over';x.drawImage(sp,1,1);_ol.set(sp,o);return o}
function drawGeneric(c,e,dd,x,y,f,hu){const P=dd.c||['#888','#ccc','#444'],s2=dd.s||1,b=e.mv?f:0,dr=e.dir||1,K=dd.k,W2=hu?'#ffffff':P[0];
 const sh=(rx)=>EL(c,x,y,Math.round(rx*s2),2,'rgba(0,0,0,.22)');
 if(K==='quad'){sh(7);const bw=Math.round(7*s2),bh=Math.round(4*s2),by=y-Math.round(7*s2);for(const [lx,ph] of [[-bw+2,b],[-bw+5,1-b],[bw-5,b],[bw-2,1-b]])R(c,x+lx,y-Math.round(4*s2),2,Math.round(4*s2)-ph,P[2]);EL(c,x,by,bw,bh,W2);R(c,x-bw+2,by+bh-2,bw*2-4,1,P[1]);
  if(dd.panda){EL(c,x-dr*3,by,3,3,'#222');}const hx=x+dr*(bw+1);R(c,hx-3,by-5,6,6,W2);R(c,hx+(dr>0?2:-3),by-3,1,1,'#111');if(dd.panda){R(c,hx-3,by-6,2,2,'#222');R(c,hx+1,by-6,2,2,'#222');R(c,hx-2,by-3,2,2,'#222')}
  if(dd.ant){R(c,hx-2,by-10,1,5,P[2]);R(c,hx+1,by-10,1,5,P[2]);R(c,hx-4,by-9,2,1,P[2]);R(c,hx+2,by-9,2,1,P[2])}R(c,x-dr*(bw+1),by-2,2,2,P[2]);return}
 if(K==='snake'){sh(6);const n=Math.round(8*s2);for(let t=0;t<n;t++){const xx=x-dr*(t-n/2)*2,yy=y-3+Math.round(Math.sin(e.anim*8+t*.8)*1.5);R(c,xx,yy,3,Math.round(3*s2),t%2?P[1]:W2)}const hx=x+dr*(n+1);R(c,hx-2,y-5,4,Math.round(4*s2),W2);R(c,hx+(dr>0?1:-2),y-5,1,1,'#ff3a1a');if(dd.legs)for(const lx of [-4,4])R(c,x+lx,y-1,2,2,P[0]);return}
 if(K==='frog'){const j=e.mv?Math.round(Math.abs(Math.sin(e.anim*7))*3):0;EL(c,x,y,3,1,'rgba(0,0,0,.2)');EL(c,x,y-3-j,4,3,P[0]);R(c,x-3,y-6-j,2,2,P[1]);R(c,x+1,y-6-j,2,2,P[1]);R(c,x-2,y-6-j,1,1,'#111');R(c,x+2,y-6-j,1,1,'#111');return}
 if(K==='glow'){const h=8+Math.round(Math.sin(e.anim*3)*3);c.globalAlpha=.35;D(c,x,y-h,3,P[0]);c.globalAlpha=1;R(c,x,y-h,2,2,'#ffffff');return}
 if(K==='bug'){const h=10+Math.round(Math.sin(e.anim*5)*2);EL(c,x,y,3,1,'rgba(0,0,0,.2)');for(let t=0;t<4;t++)R(c,x-3+t*2,y-h,2,4,t%2?P[1]:(hu?'#fff':P[0]));c.globalAlpha=.6;R(c,x-3,y-h-3-f,4,2,'#ffffff');R(c,x+1,y-h-3-(1-f),4,2,'#ffffff');c.globalAlpha=1;R(c,x+dr*5,y-h+1,2,2,'#222');return}
 if(K==='imp'){const h=dd.wing?6+Math.round(Math.sin(e.anim*4)*2):0;EL(c,x,y,4,1,'rgba(0,0,0,.2)');if(dd.wing){R(c,x-8,y-h-12-f,5,4,P[1]);R(c,x+3,y-h-12-f,5,4,P[1])}R(c,x-3,y-h-11,6,7,W2);R(c,x-3,y-h-5,2,4,P[0]);R(c,x+1,y-h-5,2,4,P[0]);R(c,x-3,y-h-17,6,6,W2);R(c,x-2,y-h-15,1,1,'#fff');R(c,x+1,y-h-15,1,1,'#fff');R(c,x-3,y-h-19,1,2,P[1]);R(c,x+2,y-h-19,1,2,P[1]);return}
 if(K==='slime'){const sq=Math.round(Math.sin(e.anim*6)*1.5);EL(c,x,y,6,2,'rgba(0,0,0,.25)');EL(c,x,y-5,6+sq,5-sq,W2);R(c,x-3,y-8+sq,2,2,P[1]);R(c,x-2,y-6,1,1,'#111');R(c,x+2,y-6,1,1,'#111');return}
 if(K==='bat'){const h=10+Math.round(Math.sin(e.anim*4)*2),w2=Math.floor(e.anim*16)%2;EL(c,x,y,3,1,'rgba(0,0,0,.2)');R(c,x-2,y-h,4,3,W2);if(w2){R(c,x-7,y-h-2,5,2,P[0]);R(c,x+2,y-h-2,5,2,P[0])}else{R(c,x-7,y-h+2,5,1,P[0]);R(c,x+2,y-h+2,5,1,P[0])}R(c,x-1,y-h+1,1,1,P[1]);R(c,x+1,y-h+1,1,1,P[1]);return}
 if(K==='orb'){const h=9+Math.round(Math.sin(e.anim*3)*2);EL(c,x,y,3,1,'rgba(0,0,0,.2)');c.globalAlpha=.4;D(c,x,y-h,6,P[1]);c.globalAlpha=1;D(c,x,y-h,4,hu?'#ffffff':P[0]);R(c,x-2,y-h-1,1,2,P[1]);R(c,x+1,y-h-1,1,2,P[1]);for(let t=1;t<4;t++)R(c,x-dr*t*2,y-h+t+1,2,1,P[1]);return}
 if(K==='shroomkin'){const j=e.mv?Math.round(Math.abs(Math.sin(e.anim*8))*2):0;EL(c,x,y,4,1,'rgba(0,0,0,.2)');R(c,x-2,y-6-j,4,6,P[1]);EL(c,x,y-8-j,5,3,W2);R(c,x-3,y-9-j,1,1,'#fff');R(c,x+2,y-10-j,1,1,'#fff');R(c,x-1,y-5-j,1,1,'#222');R(c,x+1,y-5-j,1,1,'#222');if(e.fed>0)R(c,x+dr*4,y-7,2,2,'#d070c0');return}
 if(K==='spider'){EL(c,x,y,6,2,'rgba(0,0,0,.22)');for(let t=0;t<4;t++){const yy=y-4+t%2*b;R(c,x-8+t,yy-t,3,1,P[0]);R(c,x+5-t,yy-t,3,1,P[0])}EL(c,x,y-6,5,3,W2);D(c,x+dr*5,y-6,2,W2);R(c,x+dr*5,y-7,1,1,P[1]);R(c,x-2,y-8,3,2,P[1]);return}
 if(K==='golem'){sh(9);R(c,x-6,y-5,5,5-b,P[0]);R(c,x+1,y-5,5,4+b,P[0]);R(c,x-8,y-18,16,13,W2);R(c,x-8,y-18,16,2,'#ffffff40');R(c,x-12,y-17+b,4,9,P[0]);R(c,x+8,y-17-b,4,9,P[0]);R(c,x-5,y-25,10,7,W2);R(c,x-3,y-22,2,2,P[1]);R(c,x+1,y-22,2,2,P[1]);R(c,x-1,y-14,2,4,P[1]);return}
 if(K==='ray'){const h=30+Math.round(Math.sin(e.anim*1.5)*3);EL(c,x,y,5,1,'rgba(0,0,0,.12)');const w2=f?7:5;R(c,x-w2,y-h,w2*2,2,'#9fd8ff');R(c,x-3,y-h-1,6,4,'#6a8ae8');R(c,x+(e.vx>0?-7:5),y-h+1,3,1,'#6a8ae8');return}
 if(K==='giant'){const ph=e.hp<ENTD[e.t].hp*.5;EL(c,x,y,18,4,'rgba(0,0,0,.3)');R(c,x-12,y-12,9,12-b,P[0]);R(c,x+3,y-12,9,11+b,P[0]);R(c,x-16,y-40,32,28,hu?'#ffffff':P[1]);R(c,x-16,y-40,32,3,P[2]);R(c,x-14,y-36,28,22,P[0]);for(let t=0;t<5;t++)R(c,x-12+t*6,y-34+(t%2)*6,3,8,P[1]);R(c,x-24,y-38+b,8,22,P[0]);R(c,x+16,y-38-b,8,22,P[0]);R(c,x-25,y-18+b,10,6,P[1]);R(c,x+15,y-18-b,10,6,P[1]);R(c,x-9,y-54,18,14,P[0]);R(c,x-9,y-54,18,2,P[1]);R(c,x-6,y-49,4,3,ph?'#ffffff':P[2]);R(c,x+2,y-49,4,3,ph?'#ffffff':P[2]);if(dd.crown){for(const t of [-8,-3,2,7])R(c,x+t,y-60,2,6,'#e0b13a');R(c,x-8,y-56,17,2,'#e0b13a')}return}
 if(K==='roc'){const h=16+Math.round(Math.sin(e.anim*2)*3),fl=Math.floor(e.anim*6)%2;EL(c,x,y,14,3,'rgba(0,0,0,.25)');const wy=fl?y-h-14:y-h-4;R(c,x-26,wy,22,5,P[0]);R(c,x+4,wy,22,5,P[0]);R(c,x-26,wy,22,1,P[1]);R(c,x+4,wy,22,1,P[1]);EL(c,x,y-h-6,8,7,hu?'#fff':P[0]);EL(c,x,y-h-4,5,5,P[1]);D(c,x+dr*6,y-h-14,4,P[0]);R(c,x+dr*9-1,y-h-14,4,2,P[2]);R(c,x+dr*6,y-h-15,1,1,'#ff3a1a');R(c,x-3,y-h+1,2,4,P[2]);R(c,x+2,y-h+1,2,4,P[2]);return}}
function drawPlayer(c){const sp=charSprite(s.app,p.dir,p.anim?Math.floor(p.anim)%4:0,armorObj()),x=Math.round(p.x*16),y=Math.round(p.y*16);
 EL(c,x,y,5,2,'rgba(0,0,0,.25)');
 const d=DIRS[p.dir];const tool=p.act>0&&p.actTool?icon(p.actTool):null;
 const drawTool=()=>{const pr=1-p.act/.26,ang=(-1.3+pr*2.3)*(p.dir===1?-1:1);c.save();c.translate(x+d[0]*5+(p.dir===0?3:p.dir===3?-3:0),y-9+d[1]*2);c.rotate(ang+(p.dir===3?Math.PI:0));c.drawImage(tool,-3,-13,12,12);c.restore()};
 if(tool&&p.dir===3)drawTool();
 const bob=p.anim?(Math.floor(p.anim)%2?-1:0):(Math.sin(T*2.4)>.55?-1:0);if(!(p.inv>0&&Math.floor(T*20)%2))c.drawImage(outlined(sp),x-9,y-21+bob);
 if(tool&&p.dir!==3)drawTool();
 if(s.eq.light&&!tool){const tx=x+(p.dir===1?-6:p.dir===2?6:p.dir===0?5:-5),ty=y-10;R(c,tx,ty,1,5,'#7a5230');if(s.eq.light==='torch')flame(c,tx,ty,1);else{R(c,tx-1,ty-3,3,3,'#6ff3ff')}}}
function render(dt){const c=ctx;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#0f6ea2';c.fillRect(0,0,cw,ch);if(!world||!world.gc)return;
 const vw=cw/k,vh=ch/k;let tx,ty;
 if(mode==='play'){tx=p.x*16-vw/2;ty=p.y*16-10-vh/2}else{tx=W*8+Math.cos(T*.04)*W*3.2-vw/2;ty=H*8+Math.sin(T*.04)*H*2.4-vh/2}
 const ease=mode==='play'?Math.min(1,dt*9):1;cam.x+=(tx-cam.x)*ease;cam.y+=(ty-cam.y)*ease;
 if(Math.abs(cam.x-tx)>400)cam.x=tx;if(Math.abs(cam.y-ty)>400)cam.y=ty;
 cam.x=vw>W*16?(W*16-vw)/2:clamp(cam.x,0,W*16-vw);cam.y=vh>H*16?(H*16-vh)/2:clamp(cam.y,0,H*16-vh);
 let ox=Math.round(cam.x*k)/k,oy=Math.round(cam.y*k)/k;if(shake>0){ox+=Math.round((Math.random()-.5)*shake*10*k)/k;oy+=Math.round((Math.random()-.5)*shake*10*k)/k}
 view.ox=ox;view.oy=oy;
 c.setTransform(k,0,0,k,-ox*k,-oy*k);
 const x0=Math.max(0,Math.floor(ox/16)-1),y0=Math.max(0,Math.floor(oy/16)-1),x1=Math.min(W-1,Math.ceil((ox+vw)/16)+1),y1=Math.min(H-1,Math.ceil((oy+vh)/16)+3);
 const sx=Math.max(0,Math.floor(ox)),sy=Math.max(0,Math.floor(oy)),sw=Math.min(W*16-sx,Math.ceil(vw)+2),sh=Math.min(H*16-sy,Math.ceil(vh)+2);
 drawGround(c,world,sx,sy,sw,sh);
 // water shimmer
 const lavaL=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=I(x,y),g=world.g[i];
  if(g===27){const ph=T*1.5+hash(x,y,8)*6;c.fillStyle='rgba(255,230,120,'+(.25+.2*Math.sin(ph)).toFixed(2)+')';c.fillRect(x*16+((hash(x,y,9)*10)|0),y*16+((hash(x,y,10)*10)|0),4,3);c.fillStyle='rgba(255,90,20,'+(.15+.15*Math.sin(ph*.7)).toFixed(2)+')';c.fillRect(x*16,y*16,16,16);if(hash(x,y,11)<.12&&Math.sin(ph*2)>.95)emit((x+.5)*16,(y+.5)*16,'spark',1);if((x+y)%3===0)lavaL.push([(x+.5)*16,(y+.5)*16]);continue}
  if(g===44){c.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<3;k++){const yy=(T*40+k*6+hash(x,k,3)*16)%14;c.fillRect(x*16+3+k*4,y*16+yy,1,3)}continue}
  if(g===39){if(hash(x,y,6)<.22){const ph=(T*5+hash(x,y,5)*40)%30;c.fillStyle='rgba(255,255,255,.32)';c.fillRect(x*16+ph-8,y*16+5+((hash(x,y,7)*6)|0),9,2)}continue}
  if(!WATERG[g])continue;const m=world.shore[i];
  if(m){c.fillStyle='rgba(255,255,255,'+(.32+.28*Math.sin(T*2.2+x*.9+y*.4)).toFixed(2)+')';const o=Math.round(1+Math.sin(T*1.6+x+y));if(m&1)c.fillRect(x*16,y*16+15-o,16,1);if(m&8)c.fillRect(x*16,y*16+o,16,1);if(m&2)c.fillRect(x*16+o,y*16,1,16);if(m&4)c.fillRect(x*16+15-o,y*16,1,16)}
  const hv=hash(x,y,3);if(hv<.16){const ph=(T*.7+hash(x,y,4)*10)%3;if(ph<1){c.fillStyle='rgba(255,255,255,'+(Math.sin(ph*Math.PI)*.7).toFixed(2)+')';c.fillRect(x*16+Math.floor(hash(x,y,5)*12),y*16+Math.floor(hash(x,y,6)*13),3,1)}}}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(world.floors[I(x,y)])c.drawImage(floorSprite(),x*16,y*16);
 // collect
 const list=[],lights=[];
 for(const [lx2,ly2] of lavaL.slice(0,48))lights.push([lx2,ly2,2.3,'#ff8a3a']);
 for(let y=Math.max(0,y0-4);y<=Math.min(H-1,y1+4);y++)for(let x=Math.max(0,x0-5);x<=Math.min(W-1,x1+5);x++){const o=world.objs[I(x,y)];if(!o||o.t==='_re'||(o.t==='buried'&&!buriedOn(o)))continue;const d=OBJ[o.t];
  if(d&&d.light)lights.push([(x+.5)*16,(y+.3)*16,d.light[0],d.light[1]]);
  if(x>=x0-1&&x<=x1+1&&y>=y0&&y<=y1)list.push([y+(d&&d.flat?.05:1),0,I(x,y)])}
 if(mode==='play'){for(const e of ents)if(e.x>x0-2&&e.x<x1+2&&e.y>y0-2&&e.y<y1+3){list.push([ENTD[e.t].fly?999:e.t==='fish'?-1:e.y,1,e]);const L2=ENTD[e.t].light;if(L2)lights.push([e.x*16,(e.y-.6)*16,L2[0],L2[1]])}list.push([p.y,2,null]);mpList(list,x0,x1,y0,y1);golemList(list,x0,x1,y0,y1);igListAdd(list,x0,x1,y0,y1);farmList(list,x0,x1,y0,y1);aListAdd(list,x0,x1,y0,y1)}
 list.sort((a,b)=>a[0]-b[0]);
 for(const [,ty2,ref] of list){
  if(ty2===0){const o=world.objs[ref],sp=objSprite(o);if(!sp)continue;const x=ref%W,y=(ref/W)|0;let dx=x*16+8-sp.width/2;if(o.sh>0){dx+=Math.round(Math.sin(T*70)*o.sh*8);o.sh-=dt}c.drawImage(sp,Math.round(dx),(y+1)*16-sp.height);
   if(o.t==='campfire'){flame(c,x*16+8,y*16+12,1.5);if(Math.random()<dt*3)emit(x*16+8,y*16+8,'spark',1)}else if(o.t==='torchp')flame(c,x*16+8,y*16+1,1);else if(o.t==='brazier')flame(c,x*16+8,y*16+6,1);else if(o.t==='vfire'){flame(c,x*16+8,y*16+12,1.8);if(Math.random()<dt*3)emit(x*16+8,y*16+8,'spark',1)}else if(o.t==='ibrazier')iflame(c,x*16+8,y*16+6);else if(o.t==='smelter'){if(Math.random()<dt*1.2)emit(x*16+12,y*16-6,'smoke',1)}else if(o.t==='portal')portalFx(c,x,y);else if(o.t==='vent'){if(Math.random()<dt*2)emit(x*16+8,y*16+6,'smoke',1)}else if(o.t==='mbrazier'&&o.lit)iflame(c,x*16+8,y*16+4);else if(o.t==='waystone'&&o.on){c.fillStyle='rgba(127,208,255,'+(.16+.12*Math.sin(T*3)).toFixed(2)+')';c.fillRect(x*16+3,y*16-14,10,26)}else if(o.t==='fairyring'){if(Math.random()<dt*3)emit(x*16+8+(Math.random()-.5)*12,y*16+8,'heart',1)}else if(o.t==='pedestal'&&o.lit){c.fillStyle='rgba(160,230,255,'+(.25+.15*Math.sin(T*3)).toFixed(2)+')';c.fillRect(x*16+3,y*16-6,10,10)}else if(o.t==='pot'){flame(c,x*16+8,y*16+17,1);if(Math.random()<dt*1.5)emit(x*16+8,y*16+4,'smoke',1)}
   else if(o.t==='cchest'&&!o.open&&mode==='play'&&s.flags.levers){c.fillStyle='rgba(255,210,74,'+(.3+.2*Math.sin(T*4)).toFixed(2)+')';c.fillRect(x*16+2,y*16+1,12,14)}}
  else if(ty2===1)drawEnt(c,ref);else if(ty2===3)mpDrawOther(c,ref);else if(ty2===4)golemDraw(c,ref);else if(ty2===5)igDraw(c,ref);else if(ty2===6)farmMark(c,ref);else if(ty2===7)aDraw(c,ref);else drawPlayer(c)}
 // particles
 for(const q of proj){c.save();c.translate(q.x*16,(q.y-.2)*16);c.rotate(Math.atan2(q.vy,q.vx));R(c,-4,-1,8,2,q.col||'#bff4ff');R(c,2,-1,2,2,'#ffffff');c.restore()}
 for(const q of parts){const a=1-q.life/q.max;c.globalAlpha=Math.min(1,a*2);c.fillStyle=q.col;c.fillRect(Math.round(q.x),Math.round(q.y-q.z),q.w||q.sz,q.sz);if(q.glow){c.globalAlpha*=.3;c.fillRect(Math.round(q.x)-1,Math.round(q.y-q.z)-1,3,3)}}c.globalAlpha=1;
 if(mode==='play'){
  if(fishing){const d=DIRS[p.dir],hx=p.x*16+d[0]*7,hy=p.y*16-13,bx=(fishing.x+.5)*16,by=(fishing.y+.5)*16+(fishing.st==='bite'?2:Math.sin(T*3));c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.5;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+bx)/2,Math.max(hy,by)+6,bx,by);c.stroke();R(c,bx-1,by-1,3,3,'#e2304e');R(c,bx-1,by-1,3,1,'#fff');
   if(fishing.st==='bite'){c.font='700 12px "Pixelify Sans",sans-serif';c.fillStyle='#ffd24a';c.textAlign='center';c.fillText('!',p.x*16,p.y*16-24)}}
  // target highlight
  if(!build&&target&&target.kind!=='ent'&&(target.kind!=='water'||bestTier('rod'))){const tx2=target.x*16,ty2=target.y*16,a=.55+.3*Math.sin(T*6);c.fillStyle='rgba(255,255,255,'+a.toFixed(2)+')';for(const [ax,ay] of [[0,0],[13,0],[0,13],[13,13]]){c.fillRect(tx2+ax,ty2+ay,3,1);c.fillRect(tx2+ax+(ax?2:0),ty2+ay,1,3)}}
  if(!build&&target&&target.kind==='ent'){const e=target.e;c.fillStyle='rgba(255,220,120,.85)';c.fillRect(Math.round(e.x*16)-1,Math.round(e.y*16)-(e.t==='monkey'?22:e.t==='boar'?18:12),3,3)}
  if(build){const t=buildTarget(),it=ITEMS[build.id],ok=canPlace(build.id,t.x,t.y);c.globalAlpha=.65;
   const sp=it.floor?floorSprite():objSprite({t:it.place,r:build.r,tier:1,v:0,c:0,b:0,f:0});if(sp)c.drawImage(sp,t.x*16+8-sp.width/2,(t.y+1)*16-sp.height);c.globalAlpha=1;
   c.strokeStyle=ok?'#7bd35e':'#ff5d5d';c.lineWidth=1;c.strokeRect(t.x*16+.5,t.y*16+.5,15,15)}
  // fog of war
  c.fillStyle='#04161c';for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!world.explored[I(x,y)])c.fillRect(x*16-1,y*16-1,18,18);
 }
 // cloud shadows
 const wk=mode==='play'?s.weather.k:'clear';
 if(wk!=='clear'){c.fillStyle='rgba(0,10,30,.09)';for(let q=0;q<7;q++){const cx=((q*397+T*9)%(W*16+600))-300,cy=(q*311)%(H*16);c.beginPath();c.ellipse(cx,cy,140+q*20,70+q*9,0,0,6.28);c.fill()}}
 // lighting
 c.setTransform(1,0,0,1,0,0);
 const dk=darkness(),h=viewHour();
 const tint=h>16.5&&h<19.8?Math.max(0,1-Math.abs(h-18.1)/1.6):h>4.8&&h<7.2?Math.max(0,1-Math.abs(h-6)/1.2)*.7:0;
 if(tint>0){c.fillStyle='rgba(255,'+(h>12?110:150)+',70,'+(tint*.22).toFixed(3)+')';c.fillRect(0,0,cw,ch)}
 if(dk>.02){const L=lc.width,Hh=lc.height,sc=k/4;lx.globalCompositeOperation='source-over';lx.clearRect(0,0,L,Hh);lx.fillStyle=dk>.9?'rgba(3,2,8,'+dk+')':'rgba(6,12,38,'+dk.toFixed(3)+')';lx.fillRect(0,0,L,Hh);lx.globalCompositeOperation='destination-out';
  const hole=(wx,wy,r,fl)=>{const X=(wx-ox)*sc,Y=(wy-oy)*sc,Rr=r*16*sc*(1+fl);if(X<-Rr||Y<-Rr||X>L+Rr||Y>Hh+Rr)return;const gr=lx.createRadialGradient(X,Y,0,X,Y,Rr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=gr;lx.beginPath();lx.arc(X,Y,Rr,0,6.29);lx.fill()};
  for(const [x,y,r] of lights)hole(x,y,r,Math.sin(T*9+x)*.04);
  if(mode==='play'){const lr=lightR();hole(p.x*16,(p.y-.5)*16,lr?lr:isDarkHere()?1.4:2.2,lr?Math.sin(T*11)*.03:0)}
  c.imageSmoothingEnabled=true;c.drawImage(lc,0,0,L,Hh,0,0,L*4,Hh*4);c.imageSmoothingEnabled=false;
  c.globalCompositeOperation='lighter';for(const [x,y,r,col] of lights){if(mode==='play'&&!world.explored[I(Math.floor(x/16),Math.floor(y/16))])continue;const X=(x-ox)*k,Y=(y-oy)*k,Rr=r*10*k;if(X<-Rr||Y<-Rr||X>cw+Rr||Y>ch+Rr)continue;const gr=c.createRadialGradient(X,Y,0,X,Y,Rr);gr.addColorStop(0,col==='#7ff'?'rgba(80,200,255,'+(.22*dk).toFixed(3)+')':'rgba(255,140,50,'+(.25*dk).toFixed(3)+')');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(X-Rr,Y-Rr,Rr*2,Rr*2)}c.globalCompositeOperation='source-over'}
 // rain
 if(mode==='play'){const tn=(WD().tint||[])[regionAt(p.x,p.y)];if(tn){c.fillStyle=tn;c.fillRect(0,0,cw,ch)}
  if(world.id==='ice'&&regionAt(p.x,p.y)===8&&night())for(let b=0;b<3;b++){const hue=b===1?'190,120,255':'90,255,170',gr=c.createLinearGradient(0,0,0,ch*.45);gr.addColorStop(0,'rgba('+hue+','+(.12+.06*Math.sin(T*.7+b)).toFixed(3)+')');gr.addColorStop(1,'rgba('+hue+',0)');c.fillStyle=gr;c.beginPath();c.moveTo(0,0);for(let xx=0;xx<=cw+1;xx+=cw/20)c.lineTo(xx,ch*(.16+.1*Math.sin(xx/cw*6+T*.4+b*2)));c.lineTo(cw,0);c.closePath();c.fill()}
  if(world.id==='wilds'&&regionAt(p.x,p.y)===4){const gr=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.25,cw/2,ch/2,Math.max(cw,ch)*.7);gr.addColorStop(0,'rgba(10,0,20,0)');gr.addColorStop(1,'rgba(10,0,20,.4)');c.fillStyle=gr;c.fillRect(0,0,cw,ch)}}
 if(mode==='play'&&rainI>.03&&world.id==='ice'){const bz=s.weather.k==='blizzard';c.fillStyle='rgba(220,235,255,'+(rainI*(bz?.28:.12)).toFixed(3)+')';c.fillRect(0,0,cw,ch);c.fillStyle='rgba(255,255,255,.85)';const n=Math.floor(320*rainI),sz=Math.max(2,Math.round(k*.7));
  for(let q=0;q<n;q++){const sp=.5+hash(q,3,3),y=(hash(q,2,2)*ch+T*ch*(bz?.9:.25)*sp)%ch,x=((hash(q,1,1)*cw*1.3+Math.sin(T*1.3+q)*k*3-y*(bz?.6:.1)+T*(bz?160:15)*k)%(cw*1.1)+cw*1.1)%(cw*1.1);c.fillRect(x,y,sz,sz)}}
 else if(mode==='play'&&rainI>.03){c.fillStyle='rgba(30,50,80,'+(rainI*.18).toFixed(3)+')';c.fillRect(0,0,cw,ch);c.strokeStyle='rgba(190,220,255,'+(.25+rainI*.3).toFixed(2)+')';c.lineWidth=Math.max(1,k/3);c.beginPath();const n=Math.floor(260*rainI),len=5*k;
  for(let q=0;q<n;q++){const sp=.8+hash(q,3,3)*.5,y=(hash(q,2,2)*ch+T*ch*1.5*sp)%ch,x=((hash(q,1,1)*cw*1.3-y*.25+T*30)%(cw*1.1)+cw*1.1)%(cw*1.1);c.moveTo(x,y);c.lineTo(x-len*.25,y+len)}c.stroke()}
 if(flash>0){c.fillStyle='rgba(230,240,255,'+(flash*.55).toFixed(2)+')';c.fillRect(0,0,cw,ch)}
 if(hurtFlash>0){const gr=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.3,cw/2,ch/2,Math.max(cw,ch)*.7);gr.addColorStop(0,'rgba(255,0,0,0)');gr.addColorStop(1,'rgba(200,0,0,'+(hurtFlash*.8).toFixed(2)+')');c.fillStyle=gr;c.fillRect(0,0,cw,ch)}
 // floating texts
 if(floats.length){c.setTransform(k,0,0,k,-ox*k,-oy*k);c.font='600 7px "Pixelify Sans",sans-serif';c.textAlign='center';c.lineWidth=2;c.strokeStyle='rgba(0,0,0,.7)';c.lineJoin='round';
  for(const f of floats){c.globalAlpha=Math.min(1,f.life*1.5);c.strokeText(f.text,f.x,f.y);c.fillStyle=f.col;c.fillText(f.text,f.x,f.y);if(f.ic&&ITEMS[f.ic])try{c.drawImage(icon(f.ic),Math.round(f.x-c.measureText(f.text).width/2-10),Math.round(f.y-8),9,9)}catch(e){}}c.globalAlpha=1}
}
