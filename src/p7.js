
// ================= ACCOUNTS & CLOUD SAVES (Firebase Auth + Firestore) =================
const FBV='13.5.1',FBB='https://www.gstatic.com/firebasejs/'+FBV+'/';
const ACFG=window.LI_FIREBASE_CONFIG,AOPT=Object.assign({usernameLogin:true},window.LI_ACCOUNT_OPTIONS||{});
function readKey0(k){try{return localStorage.getItem(k)}catch(e){return null}}
const acct={on:!!(ACFG&&ACFG.apiKey&&ACFG.projectId),ready:false,user:null,profile:null,lastSync:0,lastPush:0,syncing:false,syncErr:'',pendingReg:false,busy:false};
const DEVICE=(()=>{let d=readKey0('li-device');if(!d){d='d'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('li-device',d)}catch(e){}}return d})();
let fbA=null,fbF=null,fAuth=null,fDb=null;
if(settings.showName===undefined)settings.showName=true;
const dref=(c,id)=>fbF.doc(fDb,c,id);
const readKey=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const writeKey=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const dropKey=k=>{try{localStorage.removeItem(k)}catch(e){}};
const parseSave=t=>{if(!t)return null;try{return JSON.parse(t)}catch(e){return null}};
const fmtPlay=sec=>{const m=Math.floor((sec||0)/60);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const ago=t=>{if(!t)return 'never';const d=(Date.now()-t)/1000;return d<10?'just now':d<60?Math.floor(d)+' seconds ago':d<3600?Math.floor(d/60)+' min ago':new Date(t).toLocaleString()};

async function fbInit(){if(!acct.on){acct.ready=true;menuChip();return}
 // if Firebase can't be reached (offline, blocked network), don't leave the menu stuck: fall back to this device's save
 setTimeout(()=>{if(!acct.ready){acct.ready=true;acct.syncErr='Account service unreachable. Playing on this device.';if(mode==='menu')refreshMenu();menuChip()}},8000);
 try{const [ap,au,fs]=await Promise.all([import(FBB+'firebase-app.js'),import(FBB+'firebase-auth.js'),import(FBB+'firebase-firestore.js')]);
  fbA=au;fbF=fs;const app=ap.initializeApp(ACFG);acct.app=app;fAuth=au.getAuth(app);fDb=fs.getFirestore(app);
  au.onAuthStateChanged(fAuth,u=>{onAuth(u).catch(e=>console.error(e))})}
 catch(e){console.error('Firebase failed to load',e);acct.on=false;acct.loadErr=true;acct.ready=true;if(mode==='menu')refreshMenu();menuChip()}}

async function onAuth(u){const first=!acct.ready;acct.ready=true;if(acct.pendingReg)return;
 if(!u){acct.user=null;acct.profile=null;SAVE_KEY=SAVE_BASE;menuChip();if(mode==='menu')refreshMenu();if(acctOpen())showAcct('guest');return}
 acct.user=u;SAVE_KEY=SAVE_BASE+':'+u.uid;if(first&&mode==='menu'){$('mContinue').disabled=true;$('mMeta').textContent='Loading your cloud save…'}
 try{const ps=await fbF.getDoc(dref('profiles',u.uid));acct.profile=ps.exists()?ps.data():{username:u.displayName||'Player'}}catch(e){acct.profile={username:u.displayName||'Player'}}
 await pullCloud();menuChip();if(mode==='menu')refreshMenu();if(acctOpen())showAcct('profile')}

function askChoice(title,body,a,b){return new Promise(res=>dlg({title,body,noEsc:1,buttons:[{label:a,primary:1,fn:()=>res(0)},{label:b,fn:()=>res(1)}]}))}
function saveSummary(sv){return sv?esc(sv.name||'Castaway')+', level '+(sv.lvl||1)+', '+fmtPlay(sv.play)+' played':'nothing'}

// decide what to load after logging in: account cloud save, this device's copy, or a guest island
async function pullCloud(){const u=acct.user;let cloud=null;
 try{const d=await fbF.getDoc(dref('saves',u.uid));if(d.exists())cloud=d.data();acct.syncErr=''}catch(e){acct.syncErr='Could not reach the cloud. Playing from this device; it will sync later.';console.warn(e);return}
 if(cloud&&cloud.settings){Object.assign(settings,cloud.settings);saveSettings();if(typeof applySettings==='function')applySettings()}
 const cs=cloud&&cloud.data?parseSave(cloud.data):null,localRaw=readKey(SAVE_KEY),local=parseSave(localRaw),guestRaw=readKey(SAVE_BASE),guest=parseSave(guestRaw);
 let pick=null;
 if(cs&&local)pick=(local.savedAt||0)>(cs.savedAt||0)?'local':'cloud';else if(cs)pick='cloud';else if(local)pick='local';
 if(guest){
  if(!pick){writeKey(SAVE_KEY,guestRaw);dropKey(SAVE_BASE);pick='local';toast('Your guest island moved into your account.','good')}
  else{const cur=pick==='cloud'?cs:local;
   const c=await askChoice('Which island do you want?','<p>This device has a guest island: '+saveSummary(guest)+'.</p><p>Your account already has: '+saveSummary(cur)+'.</p><p>Pick one to keep in your account. If you keep the account island, the guest island stays on this device as a guest save.</p>','Keep account island','Use guest island');
   if(c===1){writeKey(SAVE_KEY,guestRaw);dropKey(SAVE_BASE);pick='local'}}}
 acct.cloudAt=cs?(cloud.savedAt||cs.savedAt||0):0;
 if(pick==='cloud'){writeKey(SAVE_KEY,cloud.data);acct.lastSync=Date.now()}
 else if(pick==='local')await pushCloud(true);
 else acct.lastSync=Date.now()}

async function pushCloud(force){if(!acct.user||acct.syncing)return false;const raw=readKey(SAVE_KEY);if(!raw)return false;
 if(raw.length>950000){acct.syncErr='This save is too large for the cloud.';return false}
 acct.syncing=true;const uid=acct.user.uid;let ok=false;
 try{const sv=JSON.parse(raw),st=Object.assign({},settings);
  // never let a stale device overwrite newer progress made elsewhere
  let meta=null;try{const m=await fbF.getDoc(dref('savemeta',uid));if(m.exists())meta=m.data()}catch(e){}
  if(meta&&meta.device!==DEVICE&&(meta.savedAt||0)>(acct.cloudAt||0)){
   const full=await fbF.getDoc(dref('saves',uid)),fd=full.exists()?full.data():null;
   if(fd&&fd.data){const localChanged=(sv.savedAt||0)>(acct.cloudAt||0);let useCloud=true;
    if(localChanged)useCloud=(await askChoice('Progress on two devices','<p>This account was played on another device after this one last synced.</p><p>This device: '+saveSummary(sv)+'.</p><p>Other device: '+saveSummary(parseSave(fd.data))+'.</p>','Load other device','Keep this device'))===0;
    if(useCloud){writeKey(SAVE_KEY,fd.data);acct.cloudAt=fd.savedAt||0;acct.lastSync=Date.now();acct.syncErr='';
     if(mode==='play'){loadFrom(parseSave(fd.data));world.used=1;beginPlay();toast('Loaded your newer progress from another device.','good')}else refreshMenu();
     acct.syncing=false;acct.lastPush=Date.now();if(acctOpen()&&curView==='profile')renderProfile();return true}}}
  await fbF.setDoc(dref('saves',uid),{v:2,data:raw,savedAt:sv.savedAt||Date.now(),updatedAt:fbF.serverTimestamp(),level:sv.lvl||1,play:Math.floor(sv.play||0),world:sv.wid||'island',name:String(sv.name||'').slice(0,24),settings:st});
  await fbF.setDoc(dref('savemeta',uid),{savedAt:sv.savedAt||Date.now(),device:DEVICE});
  await fbF.setDoc(dref('profiles',uid),{level:sv.lvl||1,avatar:sv.app||null,playtime:Math.floor(sv.play||0),achievements:(sv.ach||[]).length,updatedAt:fbF.serverTimestamp()},{merge:true});
  if(acct.profile){acct.profile.level=sv.lvl||1;acct.profile.avatar=sv.app||null}
  acct.cloudAt=sv.savedAt||0;acct.lastSync=Date.now();acct.syncErr='';ok=true}
 catch(e){console.warn('cloud save failed',e);acct.syncErr='Last cloud save failed. Retrying automatically.'}
 acct.syncing=false;acct.lastPush=Date.now();if(acctOpen()&&curView==='profile')renderProfile();return ok}

// hook the existing save flow: local save first (unchanged), then cloud every ~45s / on pause, menu, tab hide
{const _save=saveGame;saveGame=function(){if(s)s.savedAt=Date.now();_save();if(acct.user&&Date.now()-acct.lastPush>45000)pushCloud()}}
{const _tm=toMenu;toMenu=function(){_tm();if(acct.user)pushCloud(true)}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&mode==='play'){saveGame();pushCloud(true)}});
$('psSave').onclick=async()=>{saveGame();$('pause').hidden=true;if(acct.user){const ok=await pushCloud(true);toast(ok?'Game saved to your account.':'Saved on this device. Cloud save failed, will retry.',ok?'good':'')}else toast('Game saved.','good')};

// ---------- name tag above the player ----------
function nameTag(c,x,y,name){c.save();c.font='700 6px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(name).width+6;
 c.fillStyle='rgba(4,24,30,.72)';c.beginPath();if(c.roundRect)c.roundRect(x-w/2,y-4,w,8,3);else c.rect(x-w/2,y-4,w,8);c.fill();c.fillStyle='#f6dc9a';c.fillText(name,x,y+.3);c.restore()}
{const _dp=drawPlayer;drawPlayer=function(c){_dp(c);if(acct.user&&acct.profile&&acct.profile.username&&settings.showName!==false)nameTag(c,Math.round(p.x*16),Math.round(p.y*16)-27,acct.profile.username)}}

// ---------- UI ----------
let curView='guest';
const acctOpen=()=>!$('acct').hidden;
const DEF_APP={skin:1,hair:0,style:0,shirt:0,pants:0};
function avatarDraw(cv,app,arm){const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,cv.width,cv.height);try{const sp=charSprite(app||DEF_APP,0,0,arm||{});const sc=Math.max(1,Math.floor(Math.min(cv.width/sp.width,cv.height/sp.height)));x.drawImage(sp,(cv.width-sp.width*sc)/2,(cv.height-sp.height*sc)/2,sp.width*sc,sp.height*sc)}catch(e){}}
const armOf=sv=>sv&&sv.eq?{head:sv.eq.head,chest:sv.eq.chest,legs:sv.eq.legs,feet:sv.eq.feet}:{};
function menuChip(){const sv=readSave();
 // main-menu account box: Log In / Create Account for guests, or a retry if the account service can't be reached
 const box=$('mAuth');if(box){const err=acct.loadErr||(acct.ready&&acct.syncErr&&!acct.user&&acct.on===true&&!fbA);
  box.hidden=!(acct.user===null&&(acct.on||acct.loadErr));
  $('mAuthBtns').hidden=!!err||!acct.ready;$('mAuthRetry').hidden=!err;
  $('mAuthTxt').textContent=err?'Couldn\'t connect to the account service. Your network may be blocking it. You can keep playing as a guest.':!acct.ready?'Connecting to your account…':'Playing as guest. Log in or create a free account to save your island online.';
  if(acct.user)box.hidden=true;$('mFoot').textContent=acct.user?'Progress saves to your account and this browser.':'Progress saves automatically in this browser.'}
avatarDraw($('mAcctAv'),(acct.profile&&acct.profile.avatar)||(sv&&sv.app),armOf(sv));
 if(acct.user){$('mAcctName').textContent=acct.profile?acct.profile.username:'Player';$('mAcctSub').textContent=acct.syncErr?'Cloud sync paused':'Saved to your account'}
 else{$('mAcctName').textContent='Guest';$('mAcctSub').textContent=acct.on?(acct.ready?'Log in or create an account':'Connecting…'):'Saves on this device'}}
function showAcct(v){curView=v;document.querySelectorAll('#acct .av').forEach(e=>e.classList.toggle('on',e.dataset.v===v));
 $('aTitle').textContent={login:'Log in',register:'Create account',forgot:'Forgot password',guest:'Account',profile:'Player profile',busy:'Account'}[v];
 document.querySelectorAll('#acct .aerr,#acct .aok').forEach(e=>e.textContent='');document.querySelectorAll('#acct .inp').forEach(e=>e.classList.remove('bad'));
 if(v==='guest')renderGuest();if(v==='profile')renderProfile();
 if(v==='register')$('rNote').textContent=readKey(SAVE_BASE)?'Your current guest island moves into the new account, nothing is lost.':'Create an account to keep your island safe in the cloud and play on any device.';
 const sv=readSave();avatarDraw($('aArt'),(acct.profile&&acct.profile.avatar)||(sv&&sv.app),armOf(sv));
 $('aSideTxt').textContent=v==='profile'&&acct.profile?acct.profile.username:'Your island, on every device.';
 const f=document.querySelector('#acct .av.on input:not([type=checkbox])');if(f&&matchMedia('(pointer:fine)').matches)setTimeout(()=>f.focus(),30)}
function openAcct(){if(mode==='play')toMenu();$('acct').hidden=false;showAcct(acct.user?'profile':'guest')}
function closeAcct(){$('acct').hidden=true;menuChip()}
function statCards(sv){const n=sv?Object.keys((sv.wregs&&Object.values(sv.wregs).reduce((a,b)=>Object.assign(a,b),{}))||{}).length:0;
 return sv?[['Character',esc(sv.name||'Castaway')],['Level',sv.lvl||1],['Playtime',fmtPlay(sv.play)],['Gold',royalCoins()?'∞':(sv.coins||0).toLocaleString()],['Day',Math.floor((sv.time||0)/1440)+1],['Achievements',ACH.filter(a=>(sv.ach||[]).includes(a[0])).length+' / '+ACH.length]].map(a=>'<div><small>'+a[0]+'</small><b>'+a[1]+'</b></div>').join(''):'<div><small>Progress</small><b>No island yet</b></div>'}
function renderGuest(){const sv=parseSave(readKey(SAVE_BASE));$('gStats').innerHTML=statCards(sv);
 $('gTxt').textContent=acct.on?'Your progress saves in this browser. Create a free account to back it up and play on other devices. Your island comes with you.':'Your progress saves in this browser.';
 const fail=acct.loadErr||(acct.ready&&!fbA&&acct.on);$('gBtns').hidden=!acct.on||fail;$('gOff').hidden=acct.on||acct.loadErr;$('gRetryBox').hidden=!fail;if(fail)$('gTxt').textContent='Couldn\'t connect to the account service. Your network may be blocking it. Your progress still saves in this browser.';if(acct.on&&!acct.ready)$('gTxt').textContent='Connecting to the account service…'}
function renderProfile(){const u=acct.user;if(!u)return;const sv=readSave(),pr=acct.profile||{};
 avatarDraw($('pAv'),pr.avatar||(sv&&sv.app),armOf(sv));$('pName').textContent=pr.username||u.displayName||'Player';$('pEmail').textContent=u.email||'';
 const ver=!!u.emailVerified;$('pVer').textContent=ver?'Email verified':'Email not verified';$('pVer').className='vbadge '+(ver?'ok':'no');$('pVwarn').hidden=ver;
 $('pStats').innerHTML=statCards(sv);const got=(sv&&sv.ach)||[];$('pAchN').textContent=ACH.filter(a=>got.includes(a[0])).length+' / '+ACH.length;
 $('pAch').innerHTML=ACH.map(a=>'<div class="'+(got.includes(a[0])?'got':'')+'" title="'+esc(a[2])+'">'+(got.includes(a[0])?'★ ':'☆ ')+esc(a[1])+'</div>').join('');
 $('pSync').textContent=acct.syncing?'Saving…':acct.syncErr||('Last synced '+ago(acct.lastSync));$('pShowName').checked=settings.showName!==false;$('pUid').textContent=u.uid}

const ERR={'auth/invalid-credential':'That email/username and password don\'t match.','auth/wrong-password':'That email/username and password don\'t match.','auth/user-not-found':'That email/username and password don\'t match.','li/no-user':'That email/username and password don\'t match.',
 'auth/invalid-email':'That email address doesn\'t look right.','auth/email-already-in-use':'An account with that email already exists. Try logging in.','auth/weak-password':'Please choose a stronger password.',
 'auth/too-many-requests':'Too many attempts. Wait a few minutes and try again.','auth/network-request-failed':'No connection. Check your internet and try again.','li/name-taken':'That username is taken. Try another one.',
 'auth/operation-not-allowed':'Email/password sign-in isn\'t enabled in Firebase yet (site owner: turn it on in Authentication).','permission-denied':'The server refused this request. (Site owner: check that firestore.rules is deployed.)','unavailable':'The server can\'t be reached right now. Try again.'};
const errMsg=e=>ERR[e&&e.code]||('Something went wrong'+(e&&e.code?' ('+e.code+')':'')+'. Please try again.');
function formErr(v,msg,bad){const f=document.querySelector('#acct .av[data-v='+v+']');f.querySelector('.aerr').textContent=msg;(bad||[]).forEach(id=>$(id).classList.add('bad'))}
async function lookupEmail(id){id=id.trim();if(id.includes('@'))return id.toLowerCase();
 if(!AOPT.usernameLogin)throw {code:'li/email-only'};const d=await fbF.getDoc(dref('usernames',id.toLowerCase()));if(!d.exists()||!d.data().email)throw {code:'li/no-user'};return d.data().email}
ERR['li/email-only']='Please use your email address to log in.';
const NAME_RE=/^[A-Za-z0-9_]{3,16}$/;
function pwScore(p){let sc=0;if(p.length>=8)sc++;if(p.length>=12)sc++;if(/[a-z]/i.test(p)&&/\d/.test(p))sc++;if(/[^A-Za-z0-9]/.test(p))sc++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))sc++;return sc}
$('rPw').addEventListener('input',()=>{const sc=pwScore($('rPw').value);$('rMeter').style.width=(sc*20)+'%';$('rMeter').style.background=['#ff7a59','#ff7a59','#ffb04a','#ffcf4a','#9be07a','#7bd35e'][sc]});

async function doLogin(){if(acct.busy)return;const id=$('lId').value.trim(),pw=$('lPw').value;
 if(!id||!pw)return formErr('login','Enter your email or username and your password.',[!id&&'lId',!pw&&'lPw'].filter(Boolean));
 acct.busy=true;showAcct('busy');$('bTxt').textContent='Logging in…';
 try{const email=await lookupEmail(id);await fbA.setPersistence(fAuth,$('lRem').checked?fbA.browserLocalPersistence:fbA.browserSessionPersistence);
  $('bTxt').textContent='Loading your island…';await fbA.signInWithEmailAndPassword(fAuth,email,pw);$('lPw').value='';
  // onAuth does the cloud pull and switches to the profile
  let n=0;while(curView==='busy'&&n++<80)await new Promise(r=>setTimeout(r,100));toast('Welcome back, '+(acct.profile?acct.profile.username:'player')+'!','good')}
 catch(e){showAcct('login');$('lId').value=id;formErr('login',errMsg(e))}acct.busy=false}

async function doRegister(){if(acct.busy)return;const name=$('rUser').value.trim(),email=$('rEmail').value.trim().toLowerCase(),pw=$('rPw').value,pw2=$('rPw2').value;
 if(!NAME_RE.test(name))return formErr('register','Usernames are 3 to 16 characters: letters, numbers and _ only.',['rUser']);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return formErr('register','Enter a valid email address.',['rEmail']);
 if(pw.length<8||!/[a-z]/i.test(pw)||!/\d/.test(pw))return formErr('register','Passwords need at least 8 characters, with a letter and a number.',['rPw']);
 if(pw!==pw2)return formErr('register','The passwords don\'t match.',['rPw2']);
 acct.busy=true;acct.pendingReg=true;showAcct('busy');$('bTxt').textContent='Creating your account…';const lower=name.toLowerCase();let cred=null;
 try{const pre=await fbF.getDoc(dref('usernames',lower));if(pre.exists())throw {code:'li/name-taken'};
  await fbA.setPersistence(fAuth,fbA.browserLocalPersistence);
  cred=await fbA.createUserWithEmailAndPassword(fAuth,email,pw);const uid=cred.user.uid;
  const guestRaw=readKey(SAVE_BASE),gsv=parseSave(guestRaw);
  await fbF.runTransaction(fDb,async tx=>{const r=dref('usernames',lower),d=await tx.get(r);if(d.exists())throw {code:'li/name-taken'};
   const un={uid,name};if(AOPT.usernameLogin)un.email=email;tx.set(r,un);
   tx.set(dref('profiles',uid),{username:name,usernameLower:lower,level:(gsv&&gsv.lvl)||1,avatar:(gsv&&gsv.app)||null,playtime:Math.floor((gsv&&gsv.play)||0),achievements:((gsv&&gsv.ach)||[]).length,createdAt:fbF.serverTimestamp(),updatedAt:fbF.serverTimestamp()})});
  fbA.updateProfile(cred.user,{displayName:name}).catch(()=>{});
  fbA.sendEmailVerification(cred.user).catch(e=>console.warn(e));
  acct.user=cred.user;acct.profile={username:name,usernameLower:lower,level:(gsv&&gsv.lvl)||1,avatar:(gsv&&gsv.app)||null};SAVE_KEY=SAVE_BASE+':'+uid;
  if(guestRaw){$('bTxt').textContent='Moving your island into your account…';writeKey(SAVE_KEY,guestRaw);const ok=await pushCloud(true);if(ok)dropKey(SAVE_BASE)}
  else acct.lastSync=Date.now();
  acct.pendingReg=false;acct.busy=false;['rPw','rPw2'].forEach(i=>$(i).value='');refreshMenu();menuChip();showAcct('profile');
  toast('Account created! We sent a verification email to '+email+'.','good')}
 catch(e){if(cred&&e.code!=='auth/email-already-in-use'){try{await fbA.deleteUser(cred.user)}catch(e2){try{await fbA.signOut(fAuth)}catch(e3){}}}
  acct.pendingReg=false;acct.busy=false;acct.user=null;SAVE_KEY=SAVE_BASE;showAcct('register');formErr('register',errMsg(e),e.code==='li/name-taken'?['rUser']:e.code&&e.code.includes('email')?['rEmail']:[])}}

async function doForgot(){if(acct.busy)return;const id=$('fId').value.trim();if(!id)return formErr('forgot','Enter your email or username.',['fId']);
 acct.busy=true;const f=document.querySelector('#acct .av[data-v=forgot]');f.querySelector('.aerr').textContent='';
 try{let email=null;try{email=await lookupEmail(id)}catch(e){if(e.code==='li/email-only')throw e}
  if(email)await fbA.sendPasswordResetEmail(fAuth,email);
  f.querySelector('.aok').textContent='If an account matches, a reset link is on its way. Check your inbox and spam folder.'}
 catch(e){if(e.code==='auth/user-not-found')f.querySelector('.aok').textContent='If an account matches, a reset link is on its way. Check your inbox and spam folder.';else formErr('forgot',errMsg(e))}
 acct.busy=false}

async function doLogout(){if(acct.busy)return;acct.busy=true;showAcct('busy');$('bTxt').textContent='Saving and logging out…';
 await pushCloud(true);try{await fbA.signOut(fAuth)}catch(e){}acct.busy=false;acct.user=null;acct.profile=null;SAVE_KEY=SAVE_BASE;refreshMenu();menuChip();showAcct('guest');toast('Logged out. Your island is safe in your account.','good')}

document.querySelectorAll('#acct .inp').forEach(i=>i.addEventListener('input',()=>{i.classList.remove('bad');const e=i.closest('.av').querySelector('.aerr');if(e)e.textContent=''}));
document.querySelectorAll('#acct form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();({login:doLogin,register:doRegister,forgot:doForgot})[f.dataset.v]()}));
$('acct').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();showAcct(g.dataset.go);if(g.dataset.go==='forgot'&&$('lId').value)$('fId').value=$('lId').value}
 const t=e.target.closest('.pwt');if(t){const i=$(t.dataset.for);i.type=i.type==='password'?'text':'password';t.textContent=i.type==='password'?'Show':'Hide'}
 if(e.target===$('acct')&&!acct.busy)closeAcct()});
$('aClose').onclick=()=>{if(!acct.busy)closeAcct()};
$('mLogin').onclick=()=>{auInit();openAcct();showAcct('login')};
$('mRegister').onclick=()=>{auInit();openAcct();showAcct('register')};
$('mRetry').onclick=$('gRetry').onclick=()=>location.reload();
$('mAcct').onclick=()=>{auInit();openAcct()};
$('psMenu').onclick=()=>toMenu();
$('psAcct').onclick=()=>{$('pause').hidden=true;openAcct()};
$('pLogout').onclick=doLogout;
$('pSyncNow').onclick=async()=>{$('pSync').textContent='Saving…';const ok=await pushCloud(true);if(!ok&&!readSave())$('pSync').textContent='Nothing to sync yet. Start an island first.';else renderProfile()};
$('pReset').onclick=async()=>{try{await fbA.sendPasswordResetEmail(fAuth,acct.user.email);toast('Password reset email sent to '+acct.user.email+'.','good')}catch(e){toast(errMsg(e))}};
$('pResend').onclick=async()=>{try{await fbA.sendEmailVerification(acct.user);toast('Verification email sent. Check your inbox and spam folder.','good')}catch(e){toast(errMsg(e))}};
$('pRecheck').onclick=async()=>{try{await fbA.reload(acct.user);acct.user=fAuth.currentUser||acct.user;renderProfile();toast(acct.user.emailVerified?'Email verified. Thanks!':'Not verified yet. Click the link in the email first.',acct.user.emailVerified?'good':'')}catch(e){toast(errMsg(e))}};
$('pShowName').onchange=()=>{settings.showName=$('pShowName').checked;saveSettings();if(acct.user)pushCloud(true)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&acctOpen()&&!acct.busy&&$('dialog').hidden){closeAcct();e.stopPropagation()}},true);
{const _rm=refreshMenu;refreshMenu=function(){_rm();if(acct.on&&!acct.ready){$('mContinue').disabled=true;$('mMeta').textContent='Connecting to your account…'}menuChip()}}
menuChip();fbInit();
window.__LIacct=acct;
window.__LIacct.save=()=>saveGame();window.__LIacct.push=()=>pushCloud(true);

