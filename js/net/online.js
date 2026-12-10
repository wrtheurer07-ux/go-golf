// Fairway Legends — Online rooms, lobby, chat and live feed.
'use strict';
/* ===================== ONLINE ===================== */
const NET={ws:null,on:false,host:false,myId:null,code:null,members:[],roster:[],queue:[],prof:0,lastAim:0};
function defaultAddr(){return location.protocol.startsWith('http')?location.host:(localStorage.getItem('fl_server')||'localhost:8080')}
function netSend(o){if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(o))}
function netStatus(t){$('#on-status').textContent=t||''}
function netConnect(cb){
  if(NET.ws&&NET.ws.readyState===1){cb();return}
  if(NET.ws&&NET.ws.readyState===0)return;
  let addr=$('#on-addr').value.trim()||defaultAddr();localStorage.setItem('fl_server',addr);
  addr=addr.replace(/^https?:\/\//,'').replace(/\/$/,'');
  const url=(addr.startsWith('ws')?addr:((location.protocol==='https:'?'wss://':'ws://')+addr))+(addr.endsWith('/ws')?'':'/ws');
  netStatus('Connecting to '+url+' …');let ws;
  try{ws=new WebSocket(url)}catch(e){netStatus('Could not connect: '+e.message);return}
  NET.ws=ws;ws.onopen=()=>{netStatus('Connected.');cb()};
  ws.onerror=()=>netStatus(`Could not reach a server at ${addr}. Is "node server.js" running there?`);
  ws.onclose=()=>{const was=NET.code;NET.ws=null;NET.code=null;if(NET.on){NET.on=false;banner('Disconnected','Lost connection to the server',3000);setTimeout(()=>showMsg('Disconnected','The connection to the server was lost.',()=>{G.phase='idle';G.hd=null;show('scr-online');renderOnline()}),800)}else if(was){renderOnline();netStatus('Disconnected from server.')}};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(er){return}onNet(m)};
}
function myGolfer(){const p=PROFILES[NET.prof];return{name:p.name,look:p.look,bag:p.bag,gear:p.gear,hcp:hcpOf(p)}}
function netHello(){if(NET.host){const me=NET.roster.find(r=>r.id===NET.myId);if(me)Object.assign(me,myGolfer());broadcastLobby()}else netSend({t:'hello',golfer:myGolfer()})}
function broadcastLobby(){if(!NET.host)return;NET.roster=NET.roster.filter(r=>NET.members.some(m=>m.id===r.id));if(S.cpus>4-NET.roster.length)S.cpus=Math.max(0,4-NET.roster.length);netSend({t:'lobby',roster:NET.roster,settings:matchSettings()});renderOnline()}
function onNet(m){
  switch(m.t){
    case'room':NET.chat=[];NET.unread=0;NET.code=m.code;NET.myId=m.you;NET.host=m.host;NET.roster=m.host?[{id:m.you,...myGolfer()}]:[];NET.members=NET.members.length?NET.members:[{id:m.you}];if(!m.host)netHello();renderOnline();if(m.host&&SOC.pendingInvite){const u=SOC.pendingInvite;SOC.pendingInvite=null;socSendInvite(u,m.code)}break;
    case'members':chatMembers(NET.members,m.members||[]);NET.members=m.members;if(NET.host)broadcastLobby();else renderOnline();break;
    case'error':netStatus('⚠️ '+m.msg);SFX.err();break;
    case'hello':if(NET.host){const i=NET.roster.findIndex(r=>r.id===m.from);const e={id:m.from,...sanitizeGolfer(m.golfer)};if(i>=0)NET.roster[i]=e;else NET.roster.push(e);broadcastLobby()}break;
    case'lobby':if(!NET.host){NET.roster=(m.roster||[]).map(r=>({id:r.id,...sanitizeGolfer(r)}));Object.assign(S,m.settings||{});renderOnline()}break;
    case'start':if(!NET.host)startOnlineMatch(m);break;
    case'aim':onRemoteAim(m);break;
    case'shot':NET.queue.push(m);tryQueue();break;
    case'cpuify':cpuify(m.ctl);break;
    case'emote':showEmote(String(m.name||'').slice(0,20),String(m.e||'').slice(0,8));break;
    case'chat':addChat(String(m.name||'Golfer').slice(0,20),String(m.text||'').slice(0,160),'chat',false);break;
    case'tolobby':if(!NET.host&&NET.on){NET.on=false;$('#modal').classList.add('hidden');G.phase='idle';G.hd=null;G.finalCanvases=null;show('scr-online');renderOnline()}break;
    case'left':if(NET.on&&NET.host){netSend({t:'cpuify',ctl:m.id});cpuify(m.id)}break;
    case'host_left':NET.code=null;NET.host=false;if(NET.on){NET.on=false;showMsg('Host left','The host left, so the match has ended.',()=>{G.phase='idle';G.hd=null;show('scr-online');renderOnline()})}else{renderOnline();netStatus('The host closed the room.')}break;
  }
}
function sanitizeGolfer(g){g=g||{};const pr=fixProfile({name:String(g.name||'Golfer').slice(0,14),look:g.look,bag:g.bag,gear:g.gear,coins:0,owned:[]});
  // remote golfers may use anything they own; validate shape only
  const look={...pr.look,...(g.look||{})};for(const k in ACC)if(!ACC[k].some(a=>a[0]===look[k]))look[k]=freeOf(k)[0];for(const k in LIST_KEYS)if(!LIST_KEYS[k].includes(look[k]))look[k]=pr.look[k];
  for(const k in look)if(typeof look[k]!=='string')look[k]=pr.look[k]??'#ffffff';
  const bag={...DEFAULT_BAG};for(const c in bag){const v=+(g.bag||{})[c];if(BRANDS[c][v])bag[c]=v}
  const gear={...DEFAULT_GEAR};const gg=g.gear||{};if(FLEX[gg.flex])gear.flex=gg.flex;if(LOFT[gg.loft])gear.loft=gg.loft;if(BALL_GEAR[+gg.ball])gear.ball=+gg.ball;
  const hcp=typeof g.hcp==='number'&&isFinite(g.hcp)?clamp(r1(g.hcp),-20,54):null;
  return{name:pr.name,look,bag,gear,hcp}}
function renderOnline(){
  if(!$('#scr-online').classList.contains('active'))return;
  if(!$('#on-addr').value)$('#on-addr').value=defaultAddr();
  ensureProfiles(1);NET.prof=Math.min(NET.prof,PROFILES.length-1);
  seg($('#on-golfer'),PROFILES.map((_,i)=>i),NET.prof,i=>{NET.prof=i;renderOnline();if(NET.code)netHello()},()=>false,i=>PROFILES[i].name);
  const inRoom=!!NET.code;$('#on-connect').hidden=inRoom;$('#on-lobby').hidden=!inRoom;
  if(!inRoom)return;
  $('#on-roomcode').textContent=NET.code;$('#on-hostnote').textContent=NET.host?'You are the host. Share this code with friends.':'Waiting for the host to start…';
  const ro=$('#on-roster');ro.innerHTML=NET.roster.map((r,i)=>`<div class="rcard"><canvas width="90" height="110" data-r="${i}"></canvas><b>${esc(r.name)}</b>${r.id===NET.myId?' (you)':''}${i===0?'<div class="note">Host</div>':''}</div>`).join('')+(S.cpus?`<div class="rcard" style="display:flex;flex-direction:column;justify-content:center;color:#9db5a3">+ ${S.cpus} CPU<br>${S.diff}</div>`:'');
  ro.querySelectorAll('canvas[data-r]').forEach(cv=>{const r=NET.roster[+cv.dataset.r];drawGolfer(cv.getContext('2d'),r.look,45,106,.55,poseIdle(1,false),'driver')});
  const hostPr=PROFILES[NET.prof];
  renderMatchSettings($('#on-settings'),NET.host,NET.host?id=>owns(hostPr,id):()=>true,{cpus:true,maxCpus:Math.max(0,4-NET.roster.length),onChange:()=>broadcastLobby()});
  $('#on-start').hidden=!NET.host;renderLobbyInvites();
  renderEmotes();
}
$('#btn-online').onclick=()=>{ac();show('scr-online');renderOnline()};
$('#on-back').onclick=()=>{if(NET.code){netSend({t:'leave'});NET.code=null;NET.host=false}show('scr-title')};
$('#on-edit').onclick=()=>{S.idx=NET.prof;S.customReturn='scr-online';openCustom();show('scr-custom')};
$('#on-create').onclick=()=>netConnect(()=>netSend({t:'create',name:PROFILES[NET.prof].name}));
$('#on-join').onclick=()=>{const code=$('#on-code').value.trim().toUpperCase();if(code.length!==4){netStatus('Enter the 4-letter room code.');return}netConnect(()=>netSend({t:'join',code,name:PROFILES[NET.prof].name}))};
$('#on-leave').onclick=()=>{netSend({t:'leave'});NET.code=null;NET.host=false;renderOnline();netStatus('You left the room.')};
$('#on-start').onclick=()=>{if(!NET.host)return;const seed=Math.floor(Math.random()*1e9);
  const roster=[...CPU_ROSTER].sort(()=>Math.random()-.5).slice(0,Math.min(S.cpus,4-NET.roster.length));
  const players=NET.roster.map(r=>({name:r.name,look:r.look,bag:r.bag,gear:r.gear,hcp:r.hcp,ctl:r.id})).concat(roster.map(c=>({name:c.name,look:c.look,bag:c.bag,gear:c.gear,ctl:'cpu'})));
  const msg={t:'start',seed,settings:matchSettings(),players};netSend({t:'started',v:true});netSend(msg);startOnlineMatch(msg)};
function cpuify(ctl){if(!NET.on)return;G.players.forEach(p=>{if(p.ctl===ctl){p.cpu=true;p.ctl='cpu';p.name+=' (CPU)'}});renderLB();
  const p=curP();if(p&&p.ctl==='cpu'&&G.phase==='remote'&&NET.host){G.phase='cpu';setTimeout(()=>cpuShot(p),600)}}
function onRemoteAim(m){if(!NET.on||G.phase!=='remote'||m.pi!==G.cur)return;const chg=m.club!==G.club||JSON.stringify(m.shot)!==JSON.stringify(G.shot);
  if(!(m.club>=0&&m.club<CLUBS.length)||!isFinite(m.aim))return;G.aim=m.aim;G.club=m.club;G.shot=m.shot&&SHOT_TYPES[m.shot.type]?m.shot:{...DEF_SHOT};G.spect={phase:m.mp,v:m.mv,power:m.mpow};
  if(m.mp===1)G.sw={mode:'back',v:m.mv,t0:G.time};else if(m.mp===2)G.sw={mode:'hold',back:poseBack(m.mpow,G.club===PUTTER),t0:G.time};else if(G.sw.mode!=='idle')G.sw={mode:'idle',t0:G.time};if(chg)renderHUD()}
function tryQueue(){if(!NET.on||G.phase!=='remote')return;const i=NET.queue.findIndex(m=>m.seq===G.shotSeq&&m.pi===G.cur);if(i<0)return;const m=NET.queue.splice(i,1)[0];
  G.club=m.club;G.aim=m.aim;G.shot=m.shot&&SHOT_TYPES[m.shot.type]?m.shot:{...DEF_SHOT};G.remoteAuth=m.res;G.spect=null;renderHUD();const p=curP(),hw=statsFor(p,CLUBS[G.club].cat).hw;
  const disp=Math.abs(m.err)<=.06?m.err/.06*hw:Math.sign(m.err)*(hw+(Math.abs(m.err)-.06)/4.5);
  G.meter={phase:1,v:0,power:0,auto:{power:Math.min(m.power,1.1),acc:clamp(disp,-.18,.9),err:m.err},speed:meterSpeed(p)};G.phase='meter';G.sw={mode:'back',v:0,t0:G.time}}
/* ===================== CHAT (online rooms) ===================== */
NET.chat=[];NET.unread=0;
const EMOTES=['👏','🔥','😂','😱','🙏','⛳','🎉','😎','💪','🤞','😭','👀'];
const BAD_WORDS=/\b(fuck\w*|shit\w*|bitch\w*|asshole\w*|cunt\w*|dick\w*|bastard\w*|pussy|slut\w*|whore\w*)\b/gi;
const cleanChat=t=>t.replace(BAD_WORDS,w=>'*'.repeat(w.length));
function addChat(name,text,kind,mine){NET.chat.push({name,text:kind==='chat'?cleanChat(text):text,kind,mine});if(NET.chat.length>100)NET.chat.shift();
  if(!mine&&kind!=='sys'){SFX.pop();if(CHATUI.closed||$('#chat').classList.contains('min')||!$('#scr-game').classList.contains('active'))NET.unread++}renderChat()}
function chatHTML(){if(!NET.chat.length)return'<div class="cm sys">No messages yet. Say hi! (Enter to chat)</div>';
  return NET.chat.map(m=>m.kind==='sys'?`<div class="cm sys">${esc(m.text)}</div>`:m.kind==='emote'?`<div class="cm emo ${m.mine?'me':''}"><b>${esc(m.name)}</b> <span class="big-e">${esc(m.text)}</span></div>`:`<div class="cm ${m.mine?'me':''}"><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('')}
function renderChat(){for(const id of['chat-log','lobby-chat-log']){const el=document.getElementById(id);if(!el)continue;el.innerHTML=chatHTML();el.scrollTop=el.scrollHeight}
  if(!CHATUI.closed&&!$('#chat').classList.contains('min')&&$('#scr-game').classList.contains('active'))NET.unread=0;const u=$('#chat-unread');u.textContent=NET.unread||'';u.hidden=!NET.unread;const n=$('#chat-open-n');if(n){n.textContent=NET.unread||'';n.hidden=!NET.unread}}
function sendChat(inp){const text=inp.value.replace(/\s+/g,' ').trim().slice(0,160);inp.value='';if(!text||!NET.code)return;
  if(Date.now()-(NET.lastChat||0)<600){toast('Slow down a little!');return}NET.lastChat=Date.now();addChat(PROFILES[NET.prof].name,text,'chat',true);netSend({t:'chat',text})}
function sendEmote(e){if(!NET.code)return;const nm=PROFILES[NET.prof].name;addChat(nm,e,'emote',true);netSend({t:'emote',name:nm,e})}
function showEmote(name,e){addChat(name,e,'emote',false)}
function renderEmotes(){chatShow();$('#emo-row').hidden=true;
  for(const id of['chat-emo','lobby-emo']){const el=document.getElementById(id);if(!el)continue;el.innerHTML='';EMOTES.forEach(e=>{const b=document.createElement('button');b.type='button';b.textContent=e;b.title='Send '+e;b.onclick=()=>{b.blur();sendEmote(e)};el.appendChild(b)})}
  renderChat()}
function chatMembers(old,now){if(!NET.code)return;const was=new Map(old.map(m=>[m.id,m.name])),is=new Map(now.map(m=>[m.id,m.name]));
  for(const[id,n]of is)if(!was.has(id)&&id!==NET.myId&&old.length)addChat('',`${n} joined the room`,'sys');for(const[id,n]of was)if(!is.has(id))addChat('',`${n} left`,'sys')}
$('#chat-form').onsubmit=e=>{e.preventDefault();sendChat($('#chat-in'));$('#chat-in').blur()};
$('#lobby-chat-form').onsubmit=e=>{e.preventDefault();sendChat($('#lobby-chat-in'))};
/* in-game chat: drag the header to move it, – to shrink, ✕ to close (💬 or Enter brings it back). Position and closed state are remembered. */
const CHATUI=(()=>{try{return JSON.parse(localStorage.getItem('fl_chatui')||'{}')}catch(e){return{}}})();
const chatSave=()=>{try{localStorage.setItem('fl_chatui',JSON.stringify(CHATUI))}catch(e){}};
function chatPlace(){const ch=$('#chat'),wrap=$('#game-wrap');if(!ch||!wrap||CHATUI.fx==null)return;const W=wrap.clientWidth,H=wrap.clientHeight,w=ch.offsetWidth,h=ch.offsetHeight;if(!W||!H)return;
  const x=clamp(CHATUI.fx*W,0,Math.max(0,W-w)),y=clamp(CHATUI.fy*H,0,Math.max(0,H-Math.min(h,H)));ch.style.left=x+'px';ch.style.top=y+'px';ch.style.bottom='auto';if(!ch.classList.contains('min'))ch.style.height=Math.min(CHATUI.h||260,H-y)+'px'}
function chatShow(){const ch=$('#chat'),b=$('#chat-open');ch.hidden=!NET.on||!!CHATUI.closed;b.hidden=!NET.on||!CHATUI.closed;if(!ch.hidden)requestAnimationFrame(chatPlace);renderChat()}
function chatOpen(){CHATUI.closed=false;chatSave();$('#chat').classList.remove('min');$('#chat-min').textContent='–';NET.unread=0;chatShow()}
$('#chat-min').onclick=e=>{e.stopPropagation();const ch=$('#chat');ch.classList.toggle('min');$('#chat-min').textContent=ch.classList.contains('min')?'+':'–';if(ch.classList.contains('min'))ch.style.height='';else chatPlace();renderChat()};
$('#chat-x').onclick=e=>{e.stopPropagation();CHATUI.closed=true;chatSave();$('#chat-in').blur();chatShow()};
$('#chat-open').onclick=()=>chatOpen();
(()=>{const head=$('#chat-head');let d=null;
  head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const ch=$('#chat'),wrap=$('#game-wrap').getBoundingClientRect(),r=ch.getBoundingClientRect();d={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:r.left-wrap.left,oy:r.top-wrap.top,h:r.height,moved:false};head.setPointerCapture(e.pointerId)});
  head.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.hypot(dx,dy)<6)return;const ch=$('#chat'),wrap=$('#game-wrap');
    if(!d.moved){d.moved=true;ch.classList.add('dragging');if(!ch.classList.contains('min'))CHATUI.h=d.h}
    const W=wrap.clientWidth,H=wrap.clientHeight,x=clamp(d.ox+dx,0,Math.max(0,W-ch.offsetWidth)),y=clamp(d.oy+dy,0,Math.max(0,H-40));
    CHATUI.fx=x/W;CHATUI.fy=y/H;chatPlace()});
  const up=e=>{if(!d||e.pointerId!==d.id)return;const moved=d.moved;d=null;$('#chat').classList.remove('dragging');if(moved){chatSave();return}
    const ch=$('#chat');ch.classList.toggle('min');$('#chat-min').textContent=ch.classList.contains('min')?'+':'–';if(ch.classList.contains('min'))ch.style.height='';else chatPlace();renderChat()};
  head.addEventListener('pointerup',up);head.addEventListener('pointercancel',e=>{if(d&&e.pointerId===d.id){d=null;$('#chat').classList.remove('dragging')}});
  addEventListener('resize',()=>{if(!$('#chat').hidden)chatPlace()})})();
for(const id of['chat-in','lobby-chat-in'])$('#'+id).addEventListener('keydown',e=>{if(e.key==='Escape')e.target.blur();e.stopPropagation()});
window.addEventListener('keydown',e=>{if(e.key!=='Enter'||!NET.on||!$('#scr-game').classList.contains('active')||!$('#modal').classList.contains('hidden'))return;if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
  e.preventDefault();chatOpen();$('#chat-in').focus()});

/* ===================== LIVE: who's online, big moments, live tournament position ===================== */
const LIVE={online:0,playing:0,feed:[],ok:false};
const liveOn=()=>location.protocol.startsWith('http');
const liveWhere=()=>G.hd&&$('#scr-game').classList.contains('active')?(G.tour?'tour':NET.on?'online':'solo'):'menu';
async function livePing(){if(!liveOn())return;try{const r=await api('ping',{pid:onlineId(hubPr()).pid,where:liveWhere()});if(r.ok){Object.assign(LIVE,{online:r.online,playing:r.playing,feed:r.feed||[],ok:true});renderLiveBits()}}catch(e){}}
setInterval(livePing,25000);setTimeout(livePing,1200);
function agoS(ms){const s=Math.max(0,Math.round(ms/1000));return s<45?'just now':s<3600?Math.max(1,Math.floor(s/60))+'m ago':s<86400?Math.floor(s/3600)+'h ago':Math.floor(s/86400)+'d ago'}
function feedHTML(list){const now=srvNow();return list.map(f=>`<div class="feed-row ${f.me?'me':''}"><span>${f.icon}</span><span><b>${esc(f.name)}</b>${f.state?` <small>${esc(f.state)}</small>`:''} ${esc(f.txt)}</span><small>${agoS(now-f.at)}</small></div>`).join('')}
function renderLiveBits(){const el=$('#hub-live');if(!el||!LIVE.ok)return;const f=LIVE.feed[0];
  el.innerHTML=`<span class="livedot"></span> <b>${LIVE.online}</b> golfer${LIVE.online===1?'':'s'} online · <b>${LIVE.playing}</b> on the course${f?`<br>${f.icon} <b>${esc(f.name)}</b> ${esc(f.txt)} <small>${agoS(srvNow()-f.at)}</small>`:''}`;el.hidden=false}
function liveEvent(pr,o){if(!liveOn()||!pr)return;api('event',{...onlineId(pr),name:pr.name,...o}).catch(()=>{})}
function tourProgress(){if(!G.tour||G.hole>=G.holes.length-1)return;const p=G.players[0],pr=PROFILES[G.tour.prof],n=G.hole+1,T=G.tour;
  api('tprogress',{...onlineId(pr),tid:T.id,sc:p.scores.slice(0,n),par:G.holes.slice(0,n).reduce((a,h)=>a+h.par,0),fpar:G.holes.reduce((a,h)=>a+h.par,0)})
    .then(r=>{if(r.ok&&G.tour===T){G.tourLive={pos:r.pos,field:r.field};renderLB()}}).catch(()=>{})}
// Keep the Tournaments & Rankings screen live while it is open.
async function refreshLeague(){const pr=PROFILES[LG.prof];if(!pr||!pr.online||LG.busy)return;
  try{const d=await api(`league?pid=${pr.online.pid}&sort=${LG.sort}&state=${LG.filter}`);if(d.err)return;LG.data=d;LG.skew=d.now-Date.now();LG.updated=Date.now();
    const pn=$('#scr-league .panel'),st=pn.scrollTop;renderLeague();pn.scrollTop=st}catch(e){}}
setInterval(()=>{if(!$('#scr-league').classList.contains('active')||LG.tab==='hcp'||!LG.data||!$('#modal').classList.contains('hidden'))return;const a=document.activeElement;if(a&&a.tagName==='SELECT')return;refreshLeague()},8000);
