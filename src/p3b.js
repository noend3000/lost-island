
/* ================= ICE BIOME GEN ================= */
function genIce(seed){
 const g=new Uint8Array(W*H),reg=new Uint8Array(W*H),objs=new Array(W*H).fill(null),floors=new Array(W*H).fill(null);
 const isW=i=>WATERG[g[i]]===1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x+.5-70)/64,dy=(y+.5-50)/46,d=Math.sqrt(dx*dx+dy*dy),h=1-d+(fbm(x*.07,y*.07,seed)-.5)*.5;g[I(x,y)]=(h>.07&&x>2&&y>2&&x<W-3&&y<H-3)?G.SNOW:G.IWATER}
 const oc=new Uint8Array(W*H),st=[0];oc[0]=1;
 while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;for(const [ax,ay] of DIRS){const nx=x+ax,ny=y+ay;if(!inb(nx,ny))continue;const j=I(nx,ny);if(!oc[j]&&g[j]===G.IWATER){oc[j]=1;st.push(j)}}}
 for(let i=0;i<W*H;i++)if(g[i]===G.IWATER&&!oc[i])g[i]=G.SNOW;
 const md=(x,y)=>((x+.5-30)/26)**2+((y+.5-22)/18)**2;
 const ld=(x,y)=>((x+.5-80)/15)**2+((y+.5-52)/10)**2;
 const gd=(x,y)=>((x+.5-118)/14)**2+((y+.5-66)/13)**2;
 const inV=(x,y)=>x>=26&&x<=48&&y>=60&&y<=78,inT=(x,y)=>x>=96&&x<=122&&y>=10&&y<=36,inC=(x,y)=>x>=14&&x<=40&&y>=5&&y<=24;
 // mountains
 for(let y=0;y<44;y++)for(let x=0;x<62;x++){const d=md(x,y),i=I(x,y);if(d<1&&!isW(i))g[i]=(d>=.86&&!(Math.abs(x-30)<=1&&y>=30)&&!(Math.abs(y-22)<=1&&x>=50))?G.ICLIFF:G.SROCK}
 // ice caves
 for(let y=5;y<=24;y++)for(let x=14;x<=40;x++)g[I(x,y)]=G.ICWALL;
 for(let y=5;y<=24;y++)for(let x=14;x<=40;x++){if(((x+.5-27)/10)**2+((y+.5-14)/6)**2<1)g[I(x,y)]=G.ICAVE;if(((x+.5-16)/3)**2+((y+.5-9)/2.2)**2<1)g[I(x,y)]=G.ICAVE}
 for(const x of [18,19,20])g[I(x,9)]=G.ICAVE;for(let y=19;y<=24;y++)g[I(27,y)]=G.ICAVE;for(let y=25;y<=26;y++)for(let x=26;x<=28;x++)g[I(x,y)]=G.SROCK;
 // frozen lake
 for(let y=38;y<=66;y++)for(let x=60;x<=100;x++){if(ld(x,y)<1)g[I(x,y)]=G.FROZEN}
 for(const [hx,hy] of [[74,49],[86,55],[80,58],[78,47]])for(let y=hy-2;y<=hy+2;y++)for(let x=hx-2;x<=hx+2;x++)if((x+.5-hx)**2+(y+.5-hy)**2<2.2)g[I(x,y)]=G.IWATER;
 // village
 for(let y=60;y<=78;y++)for(let x=26;x<=48;x++){g[I(x,y)]=(y===69||y===70||x===37)?G.VFLOOR:G.SNOW}
 // glacier
 for(let y=50;y<=82;y++)for(let x=102;x<=134;x++)if(gd(x,y)<1)g[I(x,y)]=G.GLACIER;
 // temple
 for(let y=10;y<=36;y++)for(let x=96;x<=122;x++)g[I(x,y)]=G.ITFLOOR;
 for(let y=12;y<=33;y++)for(let x=98;x<=120;x++)if(y===12||y===33||x===98||x===120)g[I(x,y)]=G.ITWALL;
 for(let y=13;y<=21;y++)for(let x=103;x<=115;x++)if(y===13||y===21||x===103||x===115)g[I(x,y)]=G.ITWALL;
 g[I(109,33)]=G.ITFLOOR;g[I(109,21)]=G.ITFLOOR;
 // connect: make sure land path from temple to forest
 for(let y=36;y<=44;y++)for(let x=107;x<=111;x++)if(isW(I(x,y)))g[I(x,y)]=G.SNOW;
 for(let x=100;x<=106;x++)for(let y=56;y<=62;y++)if(isW(I(x,y)))g[I(x,y)]=G.SNOW;
 for(let x=48;x<=56;x++)for(let y=68;y<=71;y++)if(isW(I(x,y)))g[I(x,y)]=G.SNOW;
 // arctic tundra
 for(let y=68;y<=96;y++)for(let x=82;x<=128;x++){if((x<=106||y>=80)&&g[I(x,y)]===G.SNOW)g[I(x,y)]=G.TUNDRA}
 // regions
 const cen={};let land=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i];let r=0;
  if(gg===G.TUNDRA)r=8;else if(inC(x,y)&&(gg===G.ICAVE||gg===G.ICWALL))r=3;else if(inT(x,y))r=6;else if(gd(x,y)<1&&gg===G.GLACIER)r=7;else if(ld(x,y)<1.2&&(gg===G.FROZEN||gg===G.SNOW||gg===G.IWATER))r=4;else if(inV(x,y))r=5;else if(md(x,y)<1&&!isW(i))r=2;else if(!isW(i))r=1;
  reg[i]=r;if(r&&!SOLIDG[gg]){land++;const c=cen[r]||(cen[r]=[0,0,0]);c[0]+=x;c[1]+=y;c[2]++}}
 // scatter
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=I(x,y),gg=g[i],r=hash(x,y,seed+77),v=Math.floor(hash(x,y,seed+78)*6),rg=reg[i];let t=null;
  if(rg===5||rg===6)continue;
  if(gg===G.SNOW){const dn=rg===4?.4:1;if(r<.14*dn)t='spine';else if(r<.19)t='ffern';else if(r<.215)t='fbush';else if(r<.235)t='pebble';else if(r<.25)t='srock';else if(r<.258)t='icrys'}
  else if(gg===G.SROCK){if(r<.06)t='srock';else if(r<.085)t='iron';else if(r<.105)t='forenode';else if(r<.115)t='gold';else if(r<.135)t='icrys';else if(r<.165)t='pebble';else if(r<.19)t='spine'}
  else if(gg===G.ICAVE){if(r<.05)t='icrys';else if(r<.08)t='ashardnode';else if(r<.105)t='gold';else if(r<.135)t='forenode'}
  else if(gg===G.GLACIER){if(r<.03)t='fgemnode';else if(r<.08)t='icrys';else if(r<.11)t='cspire';else if(r<.12)t='forenode'}
  else if(gg===G.FROZEN){if(r<.01)t='icrys'}
  else if(gg===G.TUNDRA){if(r<.05)t='lichenp';else if(r<.07)t='pebble';else if(r<.09)t='srock';else if(r<.1)t='bones';else if(r<.108)t='fossil';else if(r<.115)t='spine'}
  if(t){const o={t,v};if(t==='fbush')o.b=1;objs[i]=o}}
 const put=(x,y,o)=>{objs[I(x,y)]=o};
 const clear=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y))objs[I(x,y)]=null};
 const poi={};
 // corridors clear
 for(let y=17;y<=27;y++)objs[I(27,y)]=null;for(let y=26;y<=44;y++)for(let x=29;x<=31;x++)if(inb(x,y)&&g[I(x,y)]!==G.ICLIFF)objs[I(x,y)]=null;
 for(let x=48;x<=60;x++)for(let y=21;y<=23;y++)objs[I(x,y)]=null;
 poi.cave=[27,24];put(24,15,{t:'note',n:9});clear(16,9,2);for(const x of [18,19,20])objs[I(x,9)]=null;put(15,9,{t:'ichest',loot:'tr',v:3});put(17,10,{t:'ashardnode'});
 // village
 for(const [x,y,v] of [[30,64,0],[44,64,1],[30,75,1],[44,75,0],[33,61,0],[41,61,1]])put(x,y,{t:'hut',v});
 put(31,66,{t:'ichest',loot:'supply'});put(45,66,{t:'ichest',loot:'supply'});put(45,77,{t:'ichest',loot:'supply'});
 put(39,72,{t:'vfire'});put(35,67,{t:'npc',who:'maren'});put(42,72,{t:'npc',who:'lia'});put(33,72,{t:'merchant',shop:'crystal'});put(40,67,{t:'merchant',shop:'general'});
 put(28,70,{t:'snowman'});put(47,71,{t:'snowman'});put(31,77,{t:'note',n:11});poi.village=[37,69];
 // temple
 put(109,33,{t:'igate'});put(109,21,{t:'iseal'});poi.seal=I(109,21);poi.sanctum=[104,14,114,20];
 poi.peds=[];for(const [x,y] of [[101,26],[109,25],[117,26]]){put(x,y,{t:'pedestal',lit:0});poi.peds.push(I(x,y))}
 put(109,29,{t:'imural'});for(const [x,y] of [[100,14],[118,14],[100,31],[118,31],[106,35],[112,35],[105,15],[113,15]])put(x,y,{t:'ibrazier'});
 put(102,22,{t:'statue'});put(116,22,{t:'statue'});poi.temple=[109,34];
 // glacier
 clear(124,70,2);put(124,70,{t:'ichest',loot:'gkey'});poi.glacier=[118,66];poi.lake=[80,52];
 // treasure + relics
 const near=(cx,cy,o,rg)=>{for(let r=0;r<12;r++)for(let k=0;k<24;k++){const x=cx+Math.round(Math.cos(k*.9+r)*r),y=cy+Math.round(Math.sin(k*.9+r)*r);if(!inb(x,y))continue;const i=I(x,y);if(!SOLIDG[g[i]]&&!objs[i]&&(!rg||reg[i]===rg)&&!SOLIDG[g[I(x,Math.min(H-1,y+1))]]){objs[i]=o;return [x,y]}}return null};
 near(58,74,{t:'ichest',loot:'tr',v:1},1);near(20,34,{t:'ichest',loot:'tr',v:2},2);near(128,74,{t:'ichest',loot:'tr',v:7},7);near(92,60,{t:'ichest',loot:'tr',v:4},4);
 [[64,62,1],[42,30,2],[17,8,3],[82,45,4],[27,77,5],[104,29,6],[126,60,7]].forEach(([x,y,rg],k)=>near(x,y,{t:'relic',k},rg));
 // spawn + portal
 let sy=H-1;while(sy>0&&WATERG[g[I(70,sy)]])sy--;
 const spawn={x:70.5,y:sy-2.5};clear(70,sy-3,3);
 put(72,sy-5,{t:'portal'});objs[I(72,sy-4)]=null;poi.portal=[72,sy-5];put(67,sy-4,{t:'note',n:8});
 for(const k in cen){const c=cen[k];cen[k]=[c[0]/c[2],c[1]/c[2]]}
 return {id:'ice',seed,g,reg,objs,floors,explored:new Uint8Array(W*H),spawn,poi,cen,land};
}
/* island additions: portal + trading post, placed without touching existing ground */
function ensureIsland(w){const objs=w.objs,g=w.g;let portal=-1,mer=[];
 for(let i=0;i<objs.length;i++){const o=objs[i];if(!o)continue;if(o.t==='portal')portal=i;else if(o.t==='merchant')mer.push(i)}
 const free=(x,y)=>inb(x,y)&&!SOLIDG[g[I(x,y)]]&&(!objs[I(x,y)]||['_re','flower','tallgrass','pebble','fern','stump','driftwood'].includes(objs[I(x,y)].t))&&w.reg[I(x,y)]>0&&w.reg[I(x,y)]<4;
 if(portal<0){const [wx,wy]=w.poi.wreck;outer:for(let r=2;r<14;r++)for(let k=0;k<32;k++){const x=wx+Math.round(Math.cos(k/5)*r)+3,y=wy+Math.round(Math.sin(k/5)*r)-2;if(free(x,y)&&free(x,y+1)&&free(x-1,y+1)&&free(x+1,y+1)){objs[I(x,y)]={t:'portal'};objs[I(x,y+1)]=null;portal=I(x,y);break outer}}}
 if(portal>=0)w.poi.portal=[portal%W,(portal/W)|0];
 if(!mer.length){const sx=Math.round(w.spawn.x),sy=Math.round(w.spawn.y);outer2:for(let r=4;r<20;r++)for(let k=0;k<40;k++){const x=sx-8+Math.round(Math.cos(k/6.4)*r),y=sy-8+Math.round(Math.sin(k/6.4)*r*.7);let ok=true;for(let dx=0;dx<=4&&ok;dx++)for(let dy=0;dy<=1&&ok;dy++)if(!free(x+dx,y+dy))ok=false;if(ok){['smith','general','crystal'].forEach((sh,j)=>{objs[I(x+j*2,y)]={t:'merchant',shop:sh};objs[I(x+j*2,y+1)]=null;mer.push(I(x+j*2,y))});objs[I(x+1,y)]=null;objs[I(x+3,y)]=null;break outer2}}}
 if(mer.length)w.poi.trade=[mer[0]%W,(mer[0]/W)|0];}
