// Fairway Legends — Accounts, cloud saves, coin store, redeem codes.
'use strict';
const CLOUD={cfg:null,timer:null,last:new Map()};
async function storeCfg(force){if(CLOUD.cfg&&!force)return CLOUD.cfg;try{const r=await api('shop/config');CLOUD.cfg=r.err?{enabled:false,accounts:false,packs:[],offline:true}:r}catch(e){CLOUD.cfg={enabled:false,accounts:false,packs:[],offline:true}}return CLOUD.cfg}
const acctOf=pr=>pr&&pr.acct&&pr.acct.token?pr.acct:null;
function cloudBody(pr){const{acct,...rest}=pr;return rest}
function scheduleCloud(){if(!PROFILES.some(acctOf))return;clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(()=>cloudSaveAll(),4000)}
function authLost(pr){if(!pr.acct)return;pr.acct.token=null;saveProfiles();notify('☁️',`${esc(pr.name)}: please sign in again`,'Your saved progress is safe. Sign in to keep syncing.');renderHub()}
async function cloudSaveAll(force){let ok=true;for(const pr of PROFILES){const a=acctOf(pr);if(!a)continue;const body=cloudBody(pr),js=JSON.stringify(body);if(!force&&CLOUD.last.get(a.user)===js)continue;
  try{const r=await api('acct/save',{user:a.user,token:a.token,profile:body});if(r.err){ok=false;if(r.code==='auth')authLost(pr);continue}CLOUD.last.set(a.user,js);pr.acct.at=r.at;try{localStorage.setItem(PKEY,JSON.stringify(PROFILES))}catch(e){}}catch(e){ok=false}}return ok}
addEventListener('pagehide',()=>{if(!navigator.sendBeacon)return;for(const pr of PROFILES){const a=acctOf(pr);if(!a)continue;const body=cloudBody(pr),js=JSON.stringify(body);if(CLOUD.last.get(a.user)===js)continue;
  navigator.sendBeacon(apiBase()+'/api/acct/save',new Blob([JSON.stringify({user:a.user,token:a.token,profile:body})],{type:'application/json'}))}});
function applyGrants(pr,list){pr.iap=pr.iap||[];const fresh=(list||[]).filter(g=>!pr.iap.includes(g.id));
  let reveal=null;
  for(const g of fresh){if(g.mythBox){const pool=mythPaidPool(pr);if(pool.length){const x=pick(pool);grant(pr,x.id);g.items=[x.id];reveal={id:x.id,k:x.k,v:x.v,r:4}}else g.coins=(g.coins||0)+5000}
    pr.iap.push(g.id);pr.coins=Math.max(0,pr.coins+(g.coins||0));(g.items||[]).forEach(id=>grant(pr,id));if(g.all)unlockAll(pr);
    (g.take||[]).forEach(id=>{pr.owned=pr.owned.filter(x=>x!==id);const[,k,v]=id.split(':');if(ACC[k]&&pr.look[k]===v)pr.look[k]=freeOf(k)[0]});
    if(g.trade){notify('🤝',esc(g.name),[g.coins?`${g.coins>0?'+':''}${g.coins.toLocaleString()} 🪙`:'',g.items&&g.items.length?'Got '+g.items.map(i=>`<b>${esc(i.split(':')[2])}</b>`).join(', '):'',g.take&&g.take.length?'Sent '+g.take.map(i=>esc(i.split(':')[2])).join(', '):''].filter(Boolean).join(' · ')||'Nothing changed hands.');continue}
    notify(g.code?'🎟️':'💳',`${esc(g.name)} ${g.code?'redeemed':'delivered'}!`,[g.coins?`+${g.coins.toLocaleString()} 🪙`:'',g.items&&g.items.length?g.items.map(i=>`<b>${esc(i.split(':')[2])}</b>`).join(', '):'',g.all?'<b>Everything in the game is unlocked!</b>':''].filter(Boolean).join(' · '))}
  if(fresh.length){saveProfiles();checkAch(pr);if(fresh.some(g=>!g.trade)){SFX.coin();confettiDom()}else SFX.click();renderTitleWallet()}
  if(reveal){liveEvent(pr,{type:'mythic',item:reveal.v,how:'box'});setTimeout(()=>mythicReveal(pr,reveal,'🌈',()=>{if($('#scr-shop').classList.contains('active'))renderShop()}),400)}return fresh}
const mythPaidPool=pr=>mythAll().filter(x=>x.e[3]==='box'&&!pr.owned.includes(x.id));
function unlockAll(pr){for(const k in ACC)for(const e of ACC[k])if(e[1]!==0)grant(pr,`acc:${k}:${e[0]}`);for(const cat in BRANDS)BRANDS[cat].forEach((_,i)=>grant(pr,`club:${cat}:${i}`));BALL_GEAR.forEach((_,i)=>grant(pr,`ball:${i}`));COURSES.forEach(c=>grant(pr,'course:'+c.id))}
const redeemHTML=()=>`<div class="redeem"><b>🎟️ Redeem a code</b><input id="rd-code" placeholder="Enter your code" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="big" id="rd-go">Redeem</button></div>`;
async function redeemCode(pr){const a=acctOf(pr),inp=$('#rd-code'),code=inp.value.trim();if(!code){SFX.err();toast('Type a code first.');return}
  if(!a){toast('Make a free account first so your rewards are saved.');showAccount(pr);return}
  $('#rd-go').disabled=true;try{const r=await api('shop/redeem',{user:a.user,token:a.token,code});$('#rd-go').disabled=false;if(r.err){SFX.err();toast(r.err);if(r.code==='auth')authLost(pr);return}
    inp.value='';const got=applyGrants(pr,r.grants);if(r.again)toast('You already redeemed this code. Anything new in the game is now unlocked too.');renderShop()}
  catch(e){$('#rd-go').disabled=false;toast('Could not reach the server. Check your connection.')}}
function adoptCloud(pr,r,user,token){const np=fixProfile(r.profile);np.acct={user,token,at:r.at};const i=PROFILES.indexOf(pr);if(i>=0)PROFILES[i]=np;else PROFILES.push(np);CLOUD.last.set(user,JSON.stringify(cloudBody(np)));return np}
async function cloudBoot(){const cfg=await storeCfg();
  for(const pr of [...PROFILES]){const a=acctOf(pr);if(!a)continue;try{const r=await api('acct/load',{user:a.user,token:a.token});if(r.err){if(r.code==='auth')authLost(pr);continue}
    let cur=pr;if(r.profile&&r.at>(a.at||0)+1000)cur=adoptCloud(pr,r,a.user,a.token);else CLOUD.last.set(a.user,null);applyGrants(cur,r.grants)}catch(e){}}
  saveProfiles();
  const q=new URLSearchParams(location.search),pu=q.get('purchase');
  if(pu){history.replaceState(null,'',location.pathname);let pend={};try{pend=JSON.parse(localStorage.getItem('fl_pending')||'{}')}catch(e){}localStorage.removeItem('fl_pending');
    if(pu==='cancel')toast('Purchase canceled. You were not charged.');
    else{const pr=PROFILES.find(p=>acctOf(p)&&p.acct.user===pend.user),sid=q.get('sid');
      if(!pr||!sid)toast('Thanks! Sign in to the account you bought with to collect your purchase.');
      else{toast('Collecting your purchase…');for(let i=0;i<8;i++){try{const r=await api('shop/verify',{user:pr.acct.user,token:pr.acct.token,sid});if(r.err){toast(r.err);break}const got=applyGrants(pr,r.grants);
        if(!r.pending){if(!got.length)toast('That purchase was already delivered.');break}}catch(e){}await new Promise(ok=>setTimeout(ok,2500))}}}}
  if(liveOn())PROFILES.filter(p=>p.career.rounds>0).forEach(p=>leagueSync(p).catch(()=>{}));
  if($('#scr-title').classList.contains('active'))renderTitleWallet()}
const usd=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const fresh=pr=>!acctOf(pr)&&pr.career.rounds===0&&(pr.xp||0)<200;
async function showAccount(pr){const cfg=await storeCfg(true);const md=$('#modal');md.classList.remove('hidden');const a=acctOf(pr),close=()=>{md.classList.add('hidden');renderTitleWallet();if($('#scr-shop').classList.contains('active'))renderShop()};
  if(!cfg.accounts){md.innerHTML=`<div class="mbox" style="max-width:460px"><h2>☁️ Accounts</h2><p class="note">${cfg.offline?'Accounts need the game server. Open the game from your server\'s web address to sign in.':'Accounts are turned off on this server until permanent storage is set up (see the README).'}</p><div class="row" style="justify-content:flex-end"><button class="big" id="ac-x">OK</button></div></div>`;$('#ac-x').onclick=close;return}
  if(a){md.innerHTML=`<div class="mbox acct" style="max-width:460px"><h2>☁️ ${esc(a.user)}</h2><p class="note"><b>${esc(pr.name)}</b> is saved to this account${a.at?` · last saved ${new Date(a.at).toLocaleString()}`:''}. Sign in on any device to play with the same coins, cosmetics and progress.</p>
    <div class="row"><button id="ac-save">💾 Save now</button><button class="ghost" id="ac-out">Sign out</button></div>
    <details style="margin-top:10px"><summary>Change password</summary><div class="acf"><input id="ac-op" type="password" placeholder="Current password" autocomplete="current-password"><input id="ac-np" type="password" placeholder="New password (6+ characters)" autocomplete="new-password"><button id="ac-cp">Change password</button></div></details>
    <div class="row" style="justify-content:flex-end"><button class="big" id="ac-x">Done</button></div></div>`;
    $('#ac-x').onclick=close;$('#ac-save').onclick=async()=>{const ok=await cloudSaveAll(true);toast(ok?'☁️ Saved!':'Could not save right now. We\'ll keep trying.');if(ok)showAccount(pr)};
    $('#ac-out').onclick=async()=>{await cloudSaveAll(true);api('acct/logout',{user:a.user,token:a.token}).catch(()=>{});delete pr.acct;saveProfiles();toast(`Signed out. ${pr.name} stays on this device.`);close()};
    $('#ac-cp').onclick=async()=>{const r=await api('acct/password',{user:a.user,token:a.token,pass:$('#ac-op').value,newPass:$('#ac-np').value});if(r.err){toast(r.err);return}pr.acct.token=r.token;saveProfiles();toast('🔒 Password changed. Other devices will need to sign in again.');showAccount(pr)};return}
  const mode=S.acMode||'new';
  md.innerHTML=`<div class="mbox acct" style="max-width:460px"><h2>☁️ ${mode==='new'?'Save your progress':'Sign in'}</h2>
    <div class="seg" style="margin-bottom:10px"><button class="${mode==='new'?'on':''}" data-m="new">Create account</button><button class="${mode==='in'?'on':''}" data-m="in">I have an account</button></div>
    <p class="note">${mode==='new'?`Saves <b>${esc(pr.name)}</b> (coins, cosmetics, level and stats) so you never lose them and can play on any device. Needed for the Coin Store. No email needed: just don't forget your password!`:`Loads your saved golfer onto this device.${fresh(pr)?'':` <b>${esc(pr.name)}</b> stays here as a separate golfer.`}`}</p>
    <form class="acf" id="ac-f"><input id="ac-u" placeholder="Username (3-16 letters or numbers)" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false"><input id="ac-p" type="password" placeholder="Password${mode==='new'?' (6+ characters)':''}" autocomplete="${mode==='new'?'new-password':'current-password'}">${mode==='new'?'<input id="ac-p2" type="password" placeholder="Type the password again" autocomplete="new-password">':''}
    <div class="note" id="ac-err" style="color:#fca5a5;min-height:1em"></div><div class="row" style="justify-content:flex-end"><button type="button" class="ghost" id="ac-x">Not now</button><button class="big" id="ac-go">${mode==='new'?'Create account':'Sign in'}</button></div></form>
    <p class="note" style="font-size:11.5px">Don't use your real name as your username.</p></div>`;
  md.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.acMode=b.dataset.m;showAccount(pr)});$('#ac-x').onclick=close;
  $('#ac-f').onsubmit=async e=>{e.preventDefault();const u=$('#ac-u').value.trim(),pw=$('#ac-p').value,err=t=>{$('#ac-err').textContent=t;SFX.err()};
    if(mode==='new'&&pw!==$('#ac-p2').value)return err('The two passwords don\'t match.');$('#ac-go').disabled=true;
    try{const r=await api(mode==='new'?'acct/register':'acct/login',{user:u,pass:pw});$('#ac-go').disabled=false;if(r.err)return err(r.err);
      if(mode==='new'){pr.acct={user:r.user,token:r.token,at:0};await cloudSaveAll(true);toast(`☁️ ${pr.name} is saved to ${r.user}!`);SFX.cheer()}
      else{let tgt=PROFILES.find(p=>p.acct&&p.acct.user.toLowerCase()===r.user.toLowerCase());
        if(r.profile){if(tgt)tgt=adoptCloud(tgt,r,r.user,r.token);else if(fresh(pr))tgt=adoptCloud(pr,r,r.user,r.token);else{tgt=adoptCloud(null,r,r.user,r.token)}}
        else{tgt=tgt||pr;tgt.acct={user:r.user,token:r.token,at:0};await cloudSaveAll(true)}
        S.hubProf=PROFILES.indexOf(tgt);applyGrants(tgt,r.grants);toast(`☁️ Welcome back, ${tgt.name}!`);SFX.cheer()}
      saveProfiles();close()}catch(x){$('#ac-go').disabled=false;err('Could not reach the server. Check your connection.')}};
  setTimeout(()=>$('#ac-u')&&$('#ac-u').focus(),50)}
function storeHTML(pr){const cfg=CLOUD.cfg;if(!cfg){storeCfg().then(()=>{if(S.shopTab==='store')renderShop()});return'<div class="note" style="margin-top:14px">Opening the Coin Store…</div>'}
  const rd=cfg.accounts?redeemHTML():'';
  if(!cfg.enabled)return rd+`<div class="legend" style="margin-top:12px">💳 The Coin Store isn't open on this server yet. You can still earn plenty of coins by playing: daily rewards, challenges, tournaments, and <b>10,000 🪙</b> for a hole in one!</div>`;
  const a=acctOf(pr),fp=cfg.packs.find(x=>x.id==='founder'),fOwn=pr.owned.includes('acc:title:Founder');
  return`${rd}${cfg.test?'<div class="legend st-test">🧪 <b>Test mode.</b> No real money is charged. Pay with card <b>4242 4242 4242 4242</b>, any future date and any 3-digit code.</div>':''}
  ${a?`<div class="legend" style="margin-top:10px">Buying for <b>${esc(pr.name)}</b> · account <b>${esc(a.user)}</b>. Coins arrive right after checkout and are saved to your account.</div>
    <label class="st-18"><input type="checkbox" id="st-18"> I'm 18 or older, or a parent or guardian said it's OK to buy this.</label>`
   :`<div class="legend st-need" style="margin-top:10px">☁️ <b>Make a free account first</b> so anything you buy is saved to your account and can never be lost. <button class="big" id="st-acct" style="margin-left:10px">Create account / Sign in</button></div>`}
  ${fp&&!fOwn?`<div class="vault st-founder"><canvas width="120" height="120" data-ap="aura|Founder"></canvas><div style="flex:1"><div class="vt">👑 ONE TIME ONLY</div><h2 style="margin:4px 0;color:#ffd56b">${esc(fp.name)}</h2><div class="note">${esc(fp.desc)}</div></div><button class="buy gold" data-pack="founder">${usd(fp.cents)}</button></div>`:''}
  ${mythBoxHTML(pr,cfg)}${setsHTML(pr,cfg)}
  <h3>🪙 Coin packs</h3><div class="cards st-packs">${cfg.packs.filter(x=>!x.items&&!x.mythBox).map(x=>`<div class="card st-pack">${x.best?`<span class="tagp own">${esc(x.best)}</span>`:''}<div class="st-ic">${x.icon}</div><div class="br" style="text-align:center">${esc(x.name)}</div><div class="st-coins">🪙 ${x.coins.toLocaleString()}</div><div class="st-bonus">${x.bonus?esc(x.bonus):'&nbsp;'}</div><button class="buy gold" data-pack="${x.id}">${usd(x.cents)}</button></div>`).join('')}</div>
  <p class="note st-fine">Coins and items only work inside Fairway Legends. They can't be traded or turned back into money. Payments are handled securely by Stripe, so your card details never touch the game server. Coin Mystery Boxes always show their odds. The paid Mythic Box always gives a Mythic you don't own, with every remaining Mythic equally likely.</p>`}
const lookOfItems=items=>{const L={};(items||[]).forEach(id=>{const[t,k,v]=id.split(':');if(t==='acc')L[k]=v});return L};
function mythBoxHTML(pr,cfg){const mb=cfg.packs.find(x=>x.mythBox);if(!mb)return'';const n=mythPaidPool(pr).length;
  return`<div class="vault st-myth"><div class="st-ic" style="font-size:64px;margin:0 6px">🌈</div><div style="flex:1"><div class="vt">✨ GUARANTEED MYTHIC</div><h2 class="mythtxt" style="margin:4px 0">${esc(mb.name)}</h2><div class="note">${esc(mb.desc)}</div>
    <div class="note" style="margin-top:4px">${n?`<b>${n}</b> Mythics left for you. Each one is equally likely (1 in ${n}).`:'You own every Mythic it can give! Buying one now gives 5,000 coins instead.'}</div></div><button class="buy gold" data-pack="${mb.id}">${usd(mb.cents)}</button></div>`}
function setsHTML(pr,cfg){const sets=cfg.packs.filter(x=>x.id.startsWith('set:'));if(!sets.length)return'';
  return`<h3>🌟 Legendary Theme Sets <span class="sub">in the game these only come from boxes</span></h3><div class="cards st-sets">${sets.map(x=>{const own=x.items.every(id=>pr.owned.includes(id)),have=x.items.filter(id=>pr.owned.includes(id)).length;
    return`<div class="card st-set ${x.id.startsWith('set:all')?'st-all':''}"><canvas width="200" height="190" data-iset="${x.id}"></canvas><div class="br" style="text-align:center">${x.icon} ${esc(x.name)}</div><div class="bl">${esc(x.desc)}</div><div class="note" style="text-align:center">${x.items.length} items${have&&!own?` · you have ${have}`:''}</div><button class="buy ${own?'':'gold'}" ${own?'disabled':''} data-pack="${x.id}">${own?'Owned ✓':usd(x.cents)}</button></div>`}).join('')}</div>`}
function drawSetCanvases(t){const pr=PROFILES[S.shopWho],cfg=CLOUD.cfg;if(!pr||!cfg||!cfg.packs)return;$$('#shop-body canvas[data-iset]').forEach(cv=>{const R=cv.getBoundingClientRect();if(t>0&&(R.bottom<0||R.top>innerHeight))return;const x=cfg.packs.find(q=>q.id===cv.dataset.iset);if(!x)return;
  const c=cv.getContext('2d'),L=showcaseLook(pr.look,lookOfItems(x.id.startsWith('set:all')?x.items.filter(id=>id.includes('Emperor')||id.includes('Regal')||id.includes('Royal Lion')||id.includes('Royal Scepter')):x.items));c.setTransform(1,0,0,1,0,0);miniStage(c,cv.width,cv.height,x.theme||'Royal');drawGolferOutlined(c,'iset',cv.width,cv.height,1,L,cv.width/2+12,cv.height-10,.72,poseIdle(t,false),'driver',null,1)})}
function wireStore(pr,el){drawSetCanvases(0);if($('#rd-go')){$('#rd-go').onclick=()=>redeemCode(pr);$('#rd-code').onkeydown=e=>{if(e.key==='Enter')redeemCode(pr)}}el.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>buyPack(pr,b.dataset.pack,b));if($('#st-acct'))$('#st-acct').onclick=()=>showAccount(pr)}
async function buyPack(pr,id,btn){const a=acctOf(pr);if(!a){showAccount(pr);return}
  if(!$('#st-18')||!$('#st-18').checked){SFX.err();toast('Please tick the box first to confirm you\'re 18+ or have a parent\'s OK.');const l=$('.st-18');if(l){l.classList.remove('shake');void l.offsetWidth;l.classList.add('shake')}return}
  btn.disabled=true;const old=btn.textContent;btn.textContent='Opening checkout…';await cloudSaveAll(true);
  try{const r=await api('shop/checkout',{user:a.user,token:a.token,pack:id,ok18:true});if(r.err){toast(r.err);btn.disabled=false;btn.textContent=old;if(r.code==='auth'){authLost(pr);showAccount(pr)}return}
    localStorage.setItem('fl_pending',JSON.stringify({user:a.user,at:Date.now()}));location.href=r.url}
  catch(e){btn.disabled=false;btn.textContent=old;toast('Could not reach the store. Check your connection.')}}

/* ---------- mystery boxes ---------- */
