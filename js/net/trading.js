// Fairway Legends — Player-to-player trading.
'use strict';
const TRADE={list:[],user:null,seen:new Set((()=>{try{return JSON.parse(localStorage.getItem('fl_tseen')||'[]')}catch(e){return[]}})())};
// Coin and box items trade; level, achievement, Collection Book and Founder rewards stay with the player who earned them.
const tradeable=id=>{const e=accEntry(id);return!!e&&e[1]!==0&&!/^(lvl|ach|book|shop|pass)/.test(String(e[3]||''))};
const tradeIncoming=()=>{const a=acctOf(hubPr());return a&&TRADE.user===a.user?TRADE.list.filter(t=>!t.mine&&t.status==='open').length:0};
const itemRank=id=>rarityOf(accEntry(id));
async function tradeSync(pr){const a=acctOf(pr),r=await api('shop/grants',{user:a.user,token:a.token});if(r.err){if(r.code==='auth')authLost(pr);throw new Error(r.err)}applyGrants(pr,r.grants);if(!(await cloudSaveAll(true)))throw new Error("Couldn't reach the server. Check your connection and try again.")}
async function tradeCall(pr,path,body){const a=acctOf(pr);await tradeSync(pr);const go=()=>api(path,{user:a.user,token:a.token,...body});let r=await go();
  if(r.code==='sync'){await tradeSync(pr);r=await go()}if(r.err){if(r.code==='auth')authLost(pr);throw new Error(r.code==='sync'?'Your game is still syncing. Try again in a moment.':r.err)}if(r.grants)applyGrants(pr,r.grants);return r}
async function tradePoll(){const pr=hubPr(),a=acctOf(pr);if(!a)return;try{const r=await api('trade/list',{user:a.user,token:a.token});if(r.err){if(r.code==='auth')authLost(pr);return}
  TRADE.list=r.trades;TRADE.user=a.user;applyGrants(pr,r.grants);
  r.trades.filter(t=>!t.mine&&t.status==='open'&&!TRADE.seen.has(t.id)).forEach(t=>{TRADE.seen.add(t.id);notify('🤝',`${esc(t.from)} sent you a trade offer`,'Open 🤝 Trades on the home screen to see it.')});
  try{localStorage.setItem('fl_tseen',JSON.stringify([...TRADE.seen].slice(-100)))}catch(e){}
  const b=$('#hub-trade');if(b)b.innerHTML='🤝 Trades'+(tradeIncoming()?' <span class="pip"></span>':'')}catch(e){}}
setInterval(()=>{if(!document.hidden&&!$('#scr-game').classList.contains('active'))tradePoll()},40000);setTimeout(tradePoll,4000);
function tradeItemsHTML(items,pick,sel){return items.map(id=>{const[,k,v]=id.split(':'),r=itemRank(id);return`<${pick?'button':'div'} class="tr-it ${sel&&sel.has(id)?'on':''} ${r===4?'myth':''}" ${pick?`data-ti="${esc(id)}"`:''}><canvas width="120" height="120" data-tp="${k}|${esc(v)}"></canvas><span>${esc(v)}</span><small class="${r===4?'mythtxt':''}" style="color:${RARITY[r][1]}">${RARITY[r][0]}</small></${pick?'button':'div'}>`}).join('')}
function tradeSideHTML(side){return`${side.items.length?`<div class="tr-items">${tradeItemsHTML(side.items)}</div>`:''}${side.coins?`<div class="tr-coins">🪙 ${side.coins.toLocaleString()} coins</div>`:''}${!side.items.length&&!side.coins?'<div class="note">Nothing</div>':''}`}
function drawTradeCanvases(root,pr){root.querySelectorAll('canvas[data-tp]').forEach(cv=>{if(cv.dataset.done)return;cv.dataset.done=1;const[k,v]=cv.dataset.tp.split('|');drawAccPreview(cv.getContext('2d'),k,v,0,pr)})}
function tradeCardHTML(t){const youGive=t.mine?t.give:t.get,youGet=t.mine?t.get:t.give,left=t.ends-Date.now(),hrs=Math.max(1,Math.round(left/36e5));
  const st=t.status==='open'?(t.mine?`Waiting for ${esc(t.to)} · ${hrs}h left`:`${hrs}h left to answer`):({accepted:'✅ Accepted',declined:'❌ Declined',canceled:'↩️ Canceled',expired:'⌛ Expired'})[t.status];
  return`<div class="tr-card"><div class="tr-top"><b>${t.mine?`To ${esc(t.to)}`:`From ${esc(t.from)}`}</b><span class="note">${st}</span></div>
   <div class="tr-sides"><div class="tr-side"><h4>You get</h4>${tradeSideHTML(youGet)}</div><div class="tr-side"><h4>You give</h4>${tradeSideHTML(youGive)}</div></div>
   ${t.status==='open'?`<div class="row" style="justify-content:flex-end;margin-top:8px">${t.mine?`<button class="ghost" data-tcancel="${t.id}">Cancel offer</button>`:`<button class="ghost" data-tdecline="${t.id}">Decline</button><button class="big" data-taccept="${t.id}">Accept</button>`}</div>`:''}</div>`}
async function showTrades(pr,tab){ac();const md=$('#modal'),a=acctOf(pr),close=()=>{md.classList.add('hidden');renderHub()};md.classList.remove('hidden');
  if(!a){md.innerHTML=`<div class="mbox" style="max-width:460px"><h2>🤝 Trading</h2><p>Trade cosmetics and coins with other players. You need a free account so every trade is saved safely.</p><div class="row"><button class="ghost" id="tr-x">Close</button><button class="big" id="tr-acct">☁️ Make an account</button></div></div>`;$('#tr-x').onclick=close;$('#tr-acct').onclick=()=>showAccount(pr);return}
  S.trTab=tab||S.trTab||'in';
  const shell=body=>`<div class="mbox trades"><div class="lk-head"><h2>🤝 Trades</h2><b style="color:#9db5a3">${esc(a.user)}</b><button class="ghost" id="tr-x" title="Close">✕</button></div>${body}</div>`;
  if(TRADE.user!==a.user){md.innerHTML=shell('<div class="note">Loading your trades…</div>');$('#tr-x').onclick=close}
  await tradePoll();if(md.classList.contains('hidden'))return;
  const L=TRADE.user===a.user?TRADE.list:[],inc=L.filter(t=>!t.mine&&t.status==='open'),out=L.filter(t=>t.mine&&t.status==='open'),hist=L.filter(t=>t.status!=='open'),cur={in:inc,out,hist}[S.trTab];
  md.innerHTML=shell(`<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:10px"><div class="seg">${[['in',`📥 Incoming${inc.length?' ('+inc.length+')':''}`],['out',`📤 Sent${out.length?' ('+out.length+')':''}`],['hist','🕘 History']].map(([k,n])=>`<button class="${S.trTab===k?'on':''}" data-tt="${k}">${n}</button>`).join('')}</div><button class="big" id="tr-new">➕ New trade</button></div>
   <div class="tr-list">${cur.length?cur.map(tradeCardHTML).join(''):`<div class="note" style="text-align:center;padding:24px 0">${S.trTab==='in'?'No offers waiting for you.':S.trTab==='out'?"You haven't sent any offers.":'No finished trades yet.'}</div>`}</div>
   <div class="note" style="margin-top:8px">Items and coins you offer are held until the other player answers, and come back if they decline or don't answer within 3 days. Trades are final once accepted. Level, achievement, Collection Book and Founder rewards can't be traded.</div>`);
  drawTradeCanvases(md,pr);$('#tr-x').onclick=close;$('#tr-new').onclick=()=>showTradeNew(pr);
  md.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{S.trTab=b.dataset.tt;SFX.click();showTrades(pr)});
  const act=(sel,path,msg,confirmTxt)=>md.querySelectorAll(`[${sel}]`).forEach(b=>b.onclick=async()=>{if(confirmTxt&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=confirmTxt;SFX.click();return}
    md.querySelectorAll('.tr-card button').forEach(x=>x.disabled=true);try{await tradeCall(pr,path,{id:b.getAttribute(sel)});toast(msg)}catch(e){SFX.err();toast(e.message)}showTrades(pr)});
  act('data-taccept','trade/accept','🤝 Trade complete!','Tap again to accept');act('data-tdecline','trade/decline','Offer declined.');act('data-tcancel','trade/cancel','Offer canceled. Your items are back.','Tap again to cancel')}
function showTradeNew(pr,who){const md=$('#modal'),a=acctOf(pr);
  md.innerHTML=`<div class="mbox trades"><div class="lk-head"><h2>➕ New trade</h2><button class="ghost" id="tr-x" title="Back">✕</button></div>
   <form id="tr-find" class="row" style="gap:6px;flex-wrap:wrap"><input id="tr-who" placeholder="Their username" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(who||'')}" style="flex:1;min-width:160px"><button class="big" type="submit">Find player</button></form>
   <div class="note" id="tr-msg" style="margin-top:8px">Type the username they use to sign in (the one shown on their ☁️ button).</div></div>`;
  $('#tr-x').onclick=()=>showTrades(pr);
  $('#tr-find').onsubmit=async e=>{e.preventDefault();const w=$('#tr-who').value.trim();if(!w)return;$('#tr-msg').textContent='Looking…';
    try{await tradeSync(pr);const r=await api('trade/inventory',{user:a.user,token:a.token,who:w});if(r.err){SFX.err();$('#tr-msg').textContent=r.err;return}tradeBuilder(pr,r.user,r.items)}catch(err){SFX.err();$('#tr-msg').textContent=err.message}};
  if(who)$('#tr-find').requestSubmit();else setTimeout(()=>$('#tr-who').focus(),50)}
function tradeBuilder(pr,them,theirItems){const md=$('#modal'),byRank=(x,y)=>itemRank(y)-itemRank(x)||x.localeCompare(y);
  const mineAll=pr.owned.filter(id=>id.startsWith('acc:')&&tradeable(id)&&!theirItems.includes(id)).sort(byRank),theirsAll=theirItems.filter(id=>tradeable(id)&&!pr.owned.includes(id)).sort(byRank);
  const T={give:new Set(),get:new Set(),gc:0,tc:0,qg:'',qt:''};
  const draw=()=>{const fm=(l,q)=>l.filter(id=>id.split(':')[2].toLowerCase().includes(q.toLowerCase()));
    md.innerHTML=`<div class="mbox trades"><div class="lk-head"><h2>🤝 Trade with ${esc(them)}</h2><button class="ghost" id="tr-x" title="Back">✕</button></div>
     <div class="tr-sides tr-pick">
      <div class="tr-side"><h4>You give <span class="note">${T.give.size}/12</span></h4><input class="tr-q" data-q="qg" placeholder="Search your items" value="${esc(T.qg)}"><div class="tr-col">${mineAll.length?tradeItemsHTML(fm(mineAll,T.qg),1,T.give):'<div class="note">Nothing you own can go to them yet.</div>'}</div>
       <label class="tr-cin">🪙 Coins <input type="number" min="0" max="${pr.coins}" step="100" id="tr-gc" value="${T.gc||''}" placeholder="0"> <span class="note">you have ${pr.coins.toLocaleString()}</span></label></div>
      <div class="tr-side"><h4>You get <span class="note">${T.get.size}/12</span></h4><input class="tr-q" data-q="qt" placeholder="Search their items" value="${esc(T.qt)}"><div class="tr-col">${theirsAll.length?tradeItemsHTML(fm(theirsAll,T.qt),1,T.get):`<div class="note">${esc(them)} has nothing tradeable that you don't own.</div>`}</div>
       <label class="tr-cin">🪙 Coins <input type="number" min="0" step="100" id="tr-tc" value="${T.tc||''}" placeholder="0"></label></div></div>
     <div class="row" style="justify-content:space-between;margin-top:10px;gap:8px;flex-wrap:wrap"><span class="note" id="tr-sum"></span><button class="big" id="tr-send">Send offer</button></div></div>`;
    drawTradeCanvases(md,pr);const sum=()=>{const n=T.give.size+T.get.size+(T.gc?1:0)+(T.tc?1:0);$('#tr-sum').textContent=n?`You give ${T.give.size} item${T.give.size===1?'':'s'}${T.gc?` + ${T.gc.toLocaleString()} coins`:''}, you get ${T.get.size} item${T.get.size===1?'':'s'}${T.tc?` + ${T.tc.toLocaleString()} coins`:''}.`:'Pick items or coins on either side.';$('#tr-send').disabled=!n};sum();
    $('#tr-x').onclick=()=>showTradeNew(pr,them);
    md.querySelectorAll('[data-ti]').forEach(b=>b.onclick=()=>{const id=b.dataset.ti,set=mineAll.includes(id)?T.give:T.get;if(set.has(id))set.delete(id);else{if(set.size>=12){SFX.err();toast('Up to 12 items on each side.');return}set.add(id)}b.classList.toggle('on',set.has(id));SFX.click();
      b.closest('.tr-side').querySelector('h4 .note').textContent=set.size+'/12';sum()});
    md.querySelectorAll('.tr-q').forEach(inp=>inp.oninput=()=>{T[inp.dataset.q]=inp.value;const pos=inp.selectionStart,k=inp.dataset.q;draw();const n=md.querySelector(`[data-q="${k}"]`);n.focus();n.setSelectionRange(pos,pos)});
    $('#tr-gc').oninput=e=>{T.gc=Math.max(0,Math.min(pr.coins,Math.floor(+e.target.value||0)));sum()};$('#tr-tc').oninput=e=>{T.tc=Math.max(0,Math.min(5e6,Math.floor(+e.target.value||0)));sum()};
    $('#tr-send').onclick=async()=>{const b=$('#tr-send');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to send';SFX.click();return}b.disabled=true;
      try{await tradeCall(pr,'trade/offer',{to:them,give:{items:[...T.give],coins:T.gc},get:{items:[...T.get],coins:T.tc}});SFX.coin();toast(`🤝 Offer sent to ${them}!`);S.trTab='out';showTrades(pr)}catch(e){SFX.err();toast(e.message);b.disabled=false;b.dataset.sure='';b.textContent='Send offer'}}};
  draw()}

/* ---------- accounts, cloud saves and the Coin Store ---------- */
