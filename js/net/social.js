// Fairway Legends — Players online: presence, direct messages, invites.
'use strict';
/* ===================== PLAYERS ONLINE: see who's on, message them, invite them to a room, or trade ===================== */
const SOC={online:[],threads:{},unread:{},open:null,busy:false,last:0,err:'',pendingInvite:null,showAll:false,seen:new Set(),timer:null};
function socWho(){const pr=hubPr(),a=acctOf(pr);return a?{pr,a}:null}
function socStatus(){return $('#scr-game').classList.contains('active')&&G.hd?'playing':NET.code?'lobby':'home'}
async function socPing(){const w=socWho();if(!w||SOC.busy)return;SOC.busy=true;SOC.last=Date.now();
  try{const r=await api('social/ping',{user:w.a.user,token:w.a.token,lvl:w.pr.level,title:titleOf(w.pr.look),status:socStatus(),look:w.pr.look});
    if(r.err){SOC.err=r.err;if(r.code==='auth')authLost(w.pr)}else{SOC.err='';SOC.online=Array.isArray(r.online)?r.online:[];(r.inbox||[]).forEach(socInbox)}}
  catch(e){SOC.err='offline'}finally{SOC.busy=false;renderSocial()}}
function socLoop(){clearTimeout(SOC.timer);SOC.timer=setTimeout(()=>{if(!document.hidden)socPing();socLoop()},SOC.open?3000:15000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-SOC.last>5000)socPing()});
function socThreadPush(k,m){const th=SOC.threads[k]=SOC.threads[k]||[];if(th.slice(-8).some(x=>x.at===m.at&&x.from===m.from&&x.text===m.text))return;th.push(m);if(th.length>80)th.splice(0,th.length-80)}
function socInbox(m){if(!m||!m.id||SOC.seen.has(m.id))return;SOC.seen.add(m.id);const from=String(m.from||'').slice(0,16),k=from.toLowerCase();
  if(m.type==='dm'){socThreadPush(k,{from,text:String(m.text||'').slice(0,200),at:m.at});if(SOC.open===k)renderDM();else{SOC.unread[k]=(SOC.unread[k]||0)+1;notify('💬',esc(from),esc(String(m.text||'').slice(0,80)));SFX.click()}}
  else if(m.type==='invite'){const code=String(m.code||'').replace(/[^A-Z]/g,'').slice(0,4);if(code.length!==4)return;SFX.cheer();
    if($('#scr-game').classList.contains('active')&&G.hd)notify('⛳',`${esc(from)} invited you to play`,`Finish your round, then join from 🌐 Play Online with code <b>${code}</b>.`);else showInvite(from,code)}
  else if(m.type==='trade'){notify('🔁',`${esc(from)} sent you a trade offer`,'Open 🔁 Trades on the home screen to answer it.');try{tradePoll()}catch(e){}}}
function showInvite(from,code){const md=$('#modal');md.classList.remove('hidden');
  md.innerHTML=`<div class="mbox" style="max-width:400px;text-align:center"><div style="font-size:54px">⛳</div><h2 style="margin:4px 0">${esc(from)} invited you to play!</h2><p class="note">Join their online room <span class="kbd">${code}</span> and tee it up together.</p><div class="row" style="justify-content:center;gap:8px"><button class="big gold" id="iv-go">Join game</button><button class="ghost" id="iv-no">Not now</button></div></div>`;
  $('#iv-no').onclick=()=>md.classList.add('hidden');$('#iv-go').onclick=()=>{md.classList.add('hidden');socJoin(code)}}
function socJoin(code){ac();show('scr-online');renderOnline();if(NET.code===code)return;$('#on-code').value=code;netConnect(()=>netSend({t:'join',code,name:PROFILES[NET.prof].name}))}
async function socSendInvite(user,code){const w=socWho();if(!w)return;try{const r=await api('social/invite',{user:w.a.user,token:w.a.token,to:user,code});if(r.err){toast('⚠️ '+r.err);SFX.err()}else{toast(`⛳ Invite sent to ${user} (room ${code})`);SFX.coin()}}catch(e){toast('⚠️ Could not reach the server')}}
function socInvite(user){if(NET.code){socSendInvite(user,NET.code);return}SOC.pendingInvite=user;ac();show('scr-online');renderOnline();netConnect(()=>netSend({t:'create',name:PROFILES[NET.prof].name}));setTimeout(()=>{SOC.pendingInvite=null},15000)}
function socTrade(user){const pr=hubPr();$('#modal').classList.remove('hidden');showTradeNew(pr,user);setTimeout(()=>{const f=$('#tr-find');if(f){if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event('submit',{cancelable:true}))}},30)}
async function showDM(user){const w=socWho();if(!w)return;const k=user.toLowerCase();SOC.open=k;SOC.unread[k]=0;const md=$('#modal');md.classList.remove('hidden');
  md.innerHTML=`<div class="mbox dmbox"><div class="lk-head"><h2 style="margin:0">💬 ${esc(user)}</h2><span class="note" id="dm-st"></span><button class="ghost" id="dm-x" style="margin-left:auto">✕</button></div><div id="dm-log" class="dm-log"></div>
   <form id="dm-f" class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap"><input id="dm-in" maxlength="200" placeholder="Message ${esc(user)}…" autocomplete="off" style="flex:1;min-width:0"><button class="big" style="margin:0">Send</button></form>
   <div class="row" style="gap:6px;margin-top:8px;justify-content:flex-start"><button class="ghost" id="dm-inv">⛳ Invite to play</button><button class="ghost" id="dm-tr">🔁 Trade</button></div></div>`;
  const close=()=>{SOC.open=null;md.classList.add('hidden');socLoop();renderSocial()};$('#dm-x').onclick=close;
  $('#dm-inv').onclick=()=>{close();socInvite(user)};$('#dm-tr').onclick=()=>{SOC.open=null;socLoop();socTrade(user)};
  $('#dm-f').onsubmit=async e=>{e.preventDefault();const inp=$('#dm-in'),text=inp.value.trim();if(!text)return;inp.value='';
    try{const r=await api('social/dm',{user:w.a.user,token:w.a.token,to:user,text});if(r.err){toast('⚠️ '+r.err);SFX.err();inp.value=text;return}socThreadPush(k,{from:w.a.user,text:r.msg.text,at:r.msg.at});renderDM()}catch(er){toast('⚠️ Could not reach the server');inp.value=text}};
  renderDM();socLoop();if(matchMedia('(pointer:fine)').matches)setTimeout(()=>{const i=$('#dm-in');if(i)i.focus()},50);
  try{const r=await api('social/thread',{user:w.a.user,token:w.a.token,with:user});if(r.ok&&SOC.open===k){const loc=SOC.threads[k]||[];SOC.threads[k]=[];(r.msgs||[]).concat(loc).sort((a,b)=>a.at-b.at).forEach(m=>socThreadPush(k,m));renderDM();const st=$('#dm-st');if(st)st.textContent=r.online?'🟢 online':'⚪ offline'}}catch(e){}}
function renderDM(){const lg=$('#dm-log');if(!lg||!SOC.open)return;const w=socWho(),me=w?w.a.user.toLowerCase():'',th=SOC.threads[SOC.open]||[];
  lg.innerHTML=th.length?th.map(m=>`<div class="dm ${String(m.from).toLowerCase()===me?'me':''}"><span>${esc(m.text)}</span></div>`).join(''):'<div class="note" style="text-align:center;margin-top:20px">Say hi! Messages are kept until the server restarts.</div>';lg.scrollTop=lg.scrollHeight}
function socMount(){const el=$('#hub');if(!el)return;let sd=$('#hub-soc');if(!sd){sd=document.createElement('div');sd.id='hub-soc';sd.className='soc'}el.appendChild(sd);renderSocial();if(socWho()&&Date.now()-SOC.last>12000)socPing()}
function renderSocial(){renderLobbyInvites();const sd=$('#hub-soc');if(!sd)return;const w=socWho();
  if(!w){sd.innerHTML=`<div class="soc-h">🟢 Players online</div><div class="note">Sign in to your account (the ☁️ button above) to see who's online, invite them to a game, message them and trade.</div>`;return}
  const L=SOC.online,list=SOC.showAll?L:L.slice(0,6),st={home:'🏠 On the home screen',playing:'⛳ Playing a round',lobby:'🎮 In an online lobby'};
  sd.innerHTML=`<div class="soc-h">🟢 Players online <span class="note">${L.length?`${L.length} other${L.length>1?'s':''} · `:''}you're ${esc(w.a.user)}${SOC.err==='offline'?' · reconnecting…':''}</span></div>`+
   (L.length?`<div class="soc-list">${list.map(q=>{const k=q.user.toLowerCase(),u=SOC.unread[k]||0;return`<div class="soc-row"><canvas width="88" height="88" data-sa="${esc(k)}"></canvas><div class="soc-who"><b>${esc(q.user)}</b> <span class="lvl-s">Lv ${q.lvl}</span>${q.title?` <span class="${ttlCls(q.title)}">${esc(q.title)}</span>`:''}<br><small>${st[q.status]||st.home}</small></div><div class="soc-btns"><button class="ghost" data-sdm="${esc(q.user)}" title="Message">💬${u?`<span class="pip n">${u}</span>`:''}</button><button class="ghost" data-sinv="${esc(q.user)}" title="Invite to play">⛳</button><button class="ghost" data-str="${esc(q.user)}" title="Trade">🔁</button></div></div>`}).join('')}</div>${L.length>6?`<button class="ghost" id="soc-more" style="margin-top:6px">${SOC.showAll?'Show fewer':`Show all ${L.length}`}</button>`:''}`
   :`<div class="note">Nobody else is online right now. When a friend signs in, they'll show up here.</div>`);
  sd.querySelectorAll('[data-sdm]').forEach(b=>b.onclick=()=>{ac();showDM(b.dataset.sdm)});sd.querySelectorAll('[data-sinv]').forEach(b=>b.onclick=()=>socInvite(b.dataset.sinv));sd.querySelectorAll('[data-str]').forEach(b=>b.onclick=()=>{ac();socTrade(b.dataset.str)});
  if($('#soc-more'))$('#soc-more').onclick=()=>{SOC.showAll=!SOC.showAll;renderSocial()};
  sd.querySelectorAll('canvas[data-sa]').forEach(cv=>{const q=L.find(x=>x.user.toLowerCase()===cv.dataset.sa);if(!q)return;const c=cv.getContext('2d');c.fillStyle='#16301f';c.fillRect(0,0,88,88);try{const g=sanitizeGolfer({name:q.user,look:q.look});drawGolfer(c,g.look,44,214,1.25,poseIdle(0,false),'driver')}catch(e){}})}
function renderLobbyInvites(){const d=$('#on-invite');if(!d)return;const w=socWho();if(!w||!NET.code){d.innerHTML='';return}const L=SOC.online.filter(q=>q.status!=='playing');
  d.innerHTML=`<div class="soc-h" style="margin-top:10px">⛳ Invite players who are online</div>`+(L.length?`<div class="inv-chips">${L.slice(0,16).map(q=>`<button class="ghost" data-li="${esc(q.user)}">${esc(q.user)} · Lv ${q.lvl}</button>`).join('')}</div>`:'<div class="note">Nobody else is online right now.</div>');
  d.querySelectorAll('[data-li]').forEach(b=>b.onclick=()=>{socSendInvite(b.dataset.li,NET.code);b.disabled=true;b.textContent+=' ✓'})}
