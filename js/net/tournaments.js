// Fairway Legends — Tournaments and national rankings.
'use strict';
/* ===================== TOURNAMENTS & RANKINGS ===================== */
const US_STATES={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'Washington DC',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',INTL:'Outside the US'};
const LG={tab:'tours',prof:0,data:null,sort:'xp',filter:'',lbNet:{},busy:false,err:'',skew:0};
const TOUR_ICON={D:'☀️',W:'📅',M:'👑'};
const MONTH_N=['January','February','March','April','May','June','July','August','September','October','November','December'];
function tourName(tid){const t=tid[0];return t==='D'?'Daily Open':t==='W'?'Weekly Classic':`${MONTH_N[+tid.slice(7,9)-1]||''} Major`}
const ordinal=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
function fmtLeft(ms){if(ms<=0)return'closed';const m=Math.floor(ms/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d}d ${h}h`:h?`${h}h ${m%60}m`:`${m%60}m ${Math.floor(ms/1e3)%60}s`}
const srvNow=()=>Date.now()+LG.skew;
function apiBase(){if(location.protocol.startsWith('http'))return'';const a=(localStorage.getItem('fl_server')||'localhost:8080').replace(/^(https?|wss?):\/\//,'').replace(/\/(ws)?$/,'');
  return(/^(localhost|127\.|10\.|192\.168\.|\d+\.\d+\.\d+\.\d+)/.test(a)?'http://':'https://')+a}
async function api(path,body){const r=await fetch(apiBase()+'/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
  const j=await r.json().catch(()=>({err:'The server sent a bad response.'}));if(!r.ok&&!j.err)j.err='Server error '+r.status;return j}
const hexId=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
function onlineId(pr){if(!pr.online){pr.online={pid:hexId(12),key:hexId(24)};saveProfiles()}return{pid:pr.online.pid,key:pr.online.key}}
function leagueSync(pr){const h=hcpInfo(pr),entries={};for(const[tid,e]of Object.entries(pr.tours))if(e.sc)entries[tid]=e;
  const c=pr.career;return api('sync',{...onlineId(pr),name:pr.name,state:pr.state,hcp:h.idx,nr:h.n,entries,ledger:pr.ledger,stats:{xp:pr.xp,level:pr.level,rounds:c.rounds,aces:c.aces,eagles:c.eagles,birdies:c.birdies,longest:Math.round(c.longest||0)}})}
// Tournament results come back from the server once an event closes; prize coins are added once.
function claimLedger(pr,ledger){const msgs=[];
  for(const[tid,L]of Object.entries(ledger||{})){pr.ledger[tid]={pos:L.pos,field:L.field,g:L.g,pts:L.pts,coins:L.coins};
    if(!pr.claimed.includes(tid)){pr.claimed.push(tid);if(L.pos===1&&L.field>1){pr.career.tourWins++;if(tid.startsWith('M-'))pr.career.majorWins++}pr.coins+=L.coins;pr.career.earned+=L.coins;msgs.push(`<b>${esc(tourName(tid))}</b>: finished <b>${ordinal(L.pos)}</b> of ${L.field} → <span style="color:#ffd56b">+${L.coins} 🪙</span> · +${L.pts} ranking pts`)}}
  const old=Date.now()-80*864e5;for(const tid in pr.ledger)if(Date.parse(tid.slice(2,12).length===7?tid.slice(2)+'-01':tid.slice(2))<old)delete pr.ledger[tid];
  if(pr.claimed.length>300)pr.claimed=pr.claimed.slice(-300);checkAch(pr);saveProfiles();return msgs}
function openLeague(tab,prof){ac();ensureProfiles(1);if(tab)LG.tab=tab;if(prof!=null)LG.prof=prof;show('scr-league');renderLeague();if(LG.tab!=='hcp'||!LG.data)loadLeague()}
async function loadLeague(){const pr=PROFILES[LG.prof];if(!pr)return;LG.busy=true;renderLeague();
  try{const s=await leagueSync(pr);if(s.err)throw new Error(s.err);pr.tag=s.tag;
    const d=await api(`league?pid=${pr.online.pid}&sort=${LG.sort}&state=${LG.filter}`);if(d.err)throw new Error(d.err);
    LG.data=d;LG.skew=d.now-Date.now();LG.err='';
    for(const tid in pr.tours)if(!d.tours.some(t=>t.id===tid)&&Date.now()-pr.tours[tid].st>10*864e5)delete pr.tours[tid];
    const msgs=d.me?claimLedger(pr,d.me.ledger):[];saveProfiles();
    if(msgs.length){SFX.cheer();setTimeout(()=>SFX.coin(),400);const md=$('#modal');md.classList.remove('hidden');
      md.innerHTML=`<div class="mbox" style="max-width:520px"><h2>🏆 Tournament results are in!</h2><p style="line-height:1.8">${msgs.join('<br>')}</p><div class="row"><span class="note">${esc(pr.name)} now has 🪙 ${pr.coins.toLocaleString()}</span><button class="big" id="msg-ok">Nice!</button></div></div>`;$('#msg-ok').onclick=()=>md.classList.add('hidden')}
  }catch(e){LG.err=`Could not reach the tournament server (${e.message}). Tournaments and rankings need the online server, so open the game from its web address, for example your onrender.com link. Your handicap still works offline.`}
  LG.busy=false;renderLeague()}
function parFor(courseId,holes){return getCourseHoles(courseId).slice(0,holes).reduce((a,h)=>a+h.par,0)}
function renderLeague(){
  if(!$('#scr-league').classList.contains('active'))return;
  ensureProfiles(1);LG.prof=Math.min(LG.prof,PROFILES.length-1);const pr=PROFILES[LG.prof],d=LG.data;
  seg($('#lg-golfer'),PROFILES.map((_,i)=>i),LG.prof,i=>{LG.prof=i;LG.data=null;renderLeague();loadLeague()},()=>false,i=>PROFILES[i].name);
  $('#lg-state').innerHTML='<option value="">Choose…</option>'+Object.entries(US_STATES).map(([k,v])=>`<option value="${k}" ${pr.state===k?'selected':''}>${v}</option>`).join('');
  $$('#lg-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.lt===LG.tab));
  const me=d&&d.me,h=hcpInfo(pr);
  $('#lg-me').innerHTML=`<span class="chip">Handicap <b>${fmtHcp(h.idx)}</b></span>`+(me?`<span class="chip">National rank <b>${me.rank?'#'+me.rank:'—'}</b></span>${pr.state&&me.stateRank?`<span class="chip">${esc(pr.state)} rank <b>#${me.stateRank}</b></span>`:''}<span class="chip">Points <b>${me.pts}</b></span>`:'')+(d?`<span class="chip"><span class="livedot"></span> LIVE · <b>${d.online||0}</b> online · <b>${d.playing||0}</b> playing</span>`:'')+(LG.busy?'<span class="chip">⏳ syncing…</span>':'');
  const box=$('#lg-body');
  if(LG.tab==='hcp'){box.innerHTML=hcpHTML(pr);return}
  if(LG.err){box.innerHTML=`<div class="legend">⚠️ ${esc(LG.err)}</div>`;return}
  if(!d){box.innerHTML='<p class="note">Connecting to the league server… (a sleeping free server can take up to a minute to wake up)</p>';return}
  box.innerHTML=LG.tab==='tours'?toursHTML(pr,d):rankHTML(d);
  if(LG.tab==='tours'){
    box.querySelectorAll('canvas[data-course]').forEach(cv=>drawCoursePreview(cv,cv.dataset.course));
    box.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>playTour(d.tours.find(t=>t.id===b.dataset.play)));
    box.querySelectorAll('[data-lbmode]').forEach(b=>b.onclick=()=>{LG.lbNet[b.dataset.tid]=b.dataset.lbmode==='net';SFX.click();renderLeague()});
    box.querySelectorAll('details[data-tid]').forEach(e=>e.ontoggle=()=>{LG.open=LG.open||{};LG.open[e.dataset.tid]=e.open});
  }else{
    seg($('#lg-sort'),RANK_SORTS.map(x=>x[0]),LG.sort,v=>{LG.sort=v;loadLeague()},()=>false,o=>RANK_SORTS.find(x=>x[0]===o)[1]);
    const f=$('#lg-filter');f.innerHTML='<option value="">🇺🇸 All (national)</option>'+Object.entries(US_STATES).map(([k,v])=>`<option value="${k}" ${LG.filter===k?'selected':''}>${v}</option>`).join('');f.onchange=()=>{LG.filter=f.value;loadLeague()};
  }
}
function condChips(st){const w={Sunny:'☀️',Overcast:'☁️',Rain:'🌧️',Windy:'💨'}[st.weather]||'';
  return[`${st.tees} tees`,`${st.pins} pins`,`${st.greens} greens`,`${w} ${st.weather}`,`${st.windSet} wind`,st.assist==='Off'?'No caddie':'Caddie on'].map(x=>`<span class="chip">${x}</span>`).join('')}
function toursHTML(pr,d){
  const now=srvNow();
  const cards=d.tours.map(t=>{const cd=courseById(t.settings.course),par=parFor(cd.id,t.holes),net=!!LG.lbNet[t.id],loc=pr.tours[t.id];
    const maxPts=Math.round({D:25,W:75,M:200}[t.type]*Math.min(3,1+(Math.max(t.field,1)-1)/10));
    let act;
    if(t.mine&&t.mine.done)act=`<div class="tres">Your score<br><b>${toPar(t.mine.g-par)}</b> (${t.mine.g})<br>${ordinal(t.mine.pos)} of ${t.field} so far</div>`;
    else if(t.mine||loc)act=`<div class="tres">You started this round but did not finish it.<br><span class="note">One round per golfer.</span></div>`;
    else act=`<button class="big" data-play="${t.id}">⛳ Play now</button><div class="note" style="margin-top:6px">One round per golfer</div>`;
    let rows=t.leaderboard.map(r=>({...r,tp:(net?r.n:r.g)-par}));if(!net)rows=rows.concat((t.live||[]).map(r=>({...r,live:1})));rows.sort((a,b)=>a.tp-b.tp||(a.live?1:0)-(b.live?1:0));rows.forEach((r,i)=>r.np=i&&rows[i-1].tp===r.tp?rows[i-1].np:i+1);
    const lb=rows.length?`<table class="sc lgt"><tr><th>Pos</th><th class="nm">Golfer</th><th>State</th><th>HCP</th><th>Score</th><th>${net?'Net':'Thru'}</th></tr>${rows.map(r=>`<tr class="${r.me?'me':''} ${r.live?'live':''}"><td>${r.np===1?'🥇':''}${r.np}</td><td class="nm">${esc(r.name)} <span class="note">#${esc(r.tag)}</span></td><td>${esc(r.state||'')}</td><td>${r.live?'—':fmtHcp(r.hcp)}</td><td><b>${toPar(r.tp)}</b></td><td>${r.live?`<span class="livedot"></span> ${r.thru}`:net?r.n:`F <span class="note">(${r.g})</span>`}</td></tr>`).join('')}</table>${net&&(t.live||[]).length?'<p class="note">Rounds in progress show in the Gross view.</p>':''}`:'<p class="note">No scores yet. Be the first on the board!</p>';
    return`<div class="tcard t-${t.type}"><div class="thead"><canvas width="150" height="100" data-course="${cd.id}"></canvas>
      <div><div class="tname">${TOUR_ICON[t.type]} ${esc(t.name)}<small>${t.type==='D'?'today':t.type==='W'?'this week':'this month'}</small></div>
        <div class="note">${cd.name} · ${t.holes} holes · Par ${par}</div><div style="margin:4px 0">${condChips(t.settings)}</div>
        <div class="note">⏳ Closes in <b data-end="${t.end}">${fmtLeft(t.end-now)}</b> · ${t.field} finished · Prizes 🥇${t.prizes.coins[0]} 🥈${t.prizes.coins[1]} 🥉${t.prizes.coins[2]} · top 10: ${t.prizes.top10} · everyone: ${t.prizes.play} 🪙 · winner gets ${maxPts} pts</div></div>
      <div class="tact">${act}</div></div>
      <details data-tid="${t.id}" ${(LG.open&&LG.open[t.id])||(t.mine&&t.mine.done)?'open':''}><summary>Leaderboard (${t.field} finished${(t.live||[]).length?` · <span class="livedot"></span> ${t.live.length} on the course`:''})</summary><div class="tabs" style="margin-top:6px"><button data-tid="${t.id}" data-lbmode="gross" class="${net?'':'on'}">Gross</button><button data-tid="${t.id}" data-lbmode="net" class="${net?'on':''}">⚖️ Net (handicap)</button></div>${lb}</details></div>`}).join('');
  const up=d.upcoming.map(t=>`<span class="chip">${TOUR_ICON[t.type]} ${esc(t.name)} at ${courseById(t.settings.course).name} · starts in <b data-end="${t.start}">${fmtLeft(t.start-now)}</b></span>`).join('');
  const recent=d.recent.length?d.recent.map(r=>{const par=parFor(r.course,tourInfoHoles(r.type));return`<details data-tid="r-${r.id}" ${LG.open&&LG.open['r-'+r.id]?'open':''}><summary>${TOUR_ICON[r.type]} ${esc(r.name)} · ${courseById(r.course).name} · ${new Date(r.end-1).toLocaleDateString()} · ${r.field} golfers</summary><table class="sc lgt"><tr><th>Pos</th><th class="nm">Golfer</th><th>State</th><th>Score</th><th>Points</th><th>🪙</th></tr>${r.rows.map(x=>`<tr class="${x.me?'me':''}"><td>${x.pos===1?'🏆':''}${x.pos}</td><td class="nm">${esc(x.name)} <span class="note">#${esc(x.tag)}</span></td><td>${esc(x.state||'')}</td><td><b>${toPar(x.g-par)}</b> (${x.g})</td><td>${x.pts}</td><td style="color:#ffd56b">${x.coins}</td></tr>`).join('')}</table></details>`}).join(''):'<p class="note">No finished tournaments yet.</p>';
  return`<div class="legend">Everyone plays the <b>same course, wind and weather</b>. You get <b>one round</b> per tournament. Rankings use <b>gross</b> scores. When a tournament closes, every finisher earns <b>ranking points</b> and <b>coins</b>. Daily events close at midnight UTC, weekly ones on Sunday night, and Majors at the end of the month. This screen updates live.</div>
    ${d.feed&&d.feed.length?`<div class="feed"><div class="note" style="margin-bottom:4px"><span class="livedot"></span> <b>Live from the course</b>: big moments from everyone playing</div>${feedHTML(d.feed.slice(0,8))}</div>`:''}
    ${cards}<div style="margin-top:8px"><span class="note">Coming up:</span> ${up}</div><h3 style="margin:16px 0 4px">Recent results</h3>${recent}`}
const tourInfoHoles=type=>type==='D'?9:18;
const RANK_SORTS=[['xp','🌎 Overall'],['pts','🏆 Tournaments'],['hcp','⛳ Handicap'],['rounds','📅 Rounds'],['birdies','🐦 Birdies'],['aces','🎯 Aces'],['drive','💣 Longest drive']];
function rankHTML(d){const R=d.rankings,me=d.me,s=R.sort,col=k=>s===k?' class="hot"':'',lbl=(RANK_SORTS.find(x=>x[0]===s)||['',''])[1];
  const rows=R.list.map(r=>`<tr class="${r.me?'me':''}"><td><b>${r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:''}${r.rank}</b></td><td class="nm">${esc(r.name)} <span class="note">#${esc(r.tag)}</span></td><td>${esc(r.state||'—')}</td>${R.state?`<td>#${r.nat}</td>`:''}<td${col('xp')}><b>${r.level}</b> <span class="note">${(r.xp||0).toLocaleString()} XP</span></td><td${col('rounds')}>${r.rounds}</td><td${col('pts')}>${r.pts}</td><td${col('hcp')}>${fmtHcp(r.hcp)}</td><td${col('birdies')}>${r.birdies}</td><td${col('aces')}>${r.aces}</td><td${col('drive')}>${r.longest?r.longest+'y':'—'}</td></tr>`).join('');
  const empty={xp:'Nobody is on the board yet. Finish a round while connected to the server to show up here.',pts:'Nobody has tournament points yet. Points are awarded when a tournament closes.',hcp:'Nobody has a handicap yet. Finish 3 rounds to get one.'}[s]||'Nobody is on this board yet. Be the first!';
  const how={xp:'<b>Overall</b> ranks every golfer by level and XP, earned from <b>every round you play</b>: solo, local, online with friends, and tournaments.',pts:'Tournament points come from tournament finishes in the last 8 weeks, so stay active to keep your spot. Bigger fields are worth more points.',hcp:'Lowest handicap index, for golfers with at least 3 rounds.'}[s]||'Career totals from every round you play, in any mode.';
  return`<div class="row" style="justify-content:flex-start;margin-top:0;flex-wrap:wrap"><div class="seg" id="lg-sort"></div><select id="lg-filter"></select><span class="note">${R.total} on this board · ${R.players} registered golfers</span></div>
    ${me?`<div class="legend" style="margin:8px 0">You: <b>${me.sortRank?'#'+me.sortRank:'unranked'}</b> in ${lbl}${me.sortStateRank?` · <b>#${me.sortStateRank}</b> in your state`:''}${s!=='pts'?` · tournament rank <b>${me.rank?'#'+me.rank:'—'}</b>`:''}</div>`:''}
    ${rows?`<div style="overflow-x:auto"><table class="sc lgt rk"><tr><th>Rank</th><th class="nm">Golfer</th><th>State</th>${R.state?'<th>National</th>':''}<th${col('xp')}>Level</th><th${col('rounds')}>Rounds</th><th${col('pts')}>Tour pts</th><th${col('hcp')}>HCP</th><th${col('birdies')}>Birdies</th><th${col('aces')}>Aces</th><th${col('drive')}>Longest</th></tr>${rows}</table></div>`:`<p class="note">${empty}</p>`}
    <p class="note">${how} Pick a home state above to see state rankings.</p>`}
function hcpHTML(pr){const h=hcpInfo(pr);
  const rows=h.R.map((r,i)=>({r,i})).reverse().map(({r,i})=>`<tr><td>${new Date(r.d).toLocaleDateString()}</td><td class="nm">${r.t?'🏆 ':''}${courseById(r.c).name}</td><td>${r.h}</td><td>${r.g}${r.a!==r.g?` <span class="note">(${r.a} adj.)</span>`:''}</td><td>${toPar(r.g-r.par)}</td><td>${r.r>0?'+':''}${r.r}</td><td><b>${r.diff>0?'':''}${r.diff.toFixed(1)}</b></td><td>${h.used.has(i)?'✅':''}</td></tr>`).join('');
  return`<div class="lg-grid"><div style="text-align:center"><div class="note">Handicap index</div><div class="hcpbig">${fmtHcp(h.idx)}</div><div class="note">${h.idx==null?`${3-h.n} more round${3-h.n===1?'':'s'} needed`:`best ${h.k} of last ${h.n}`}</div></div>
    <div class="legend"><b>How it works.</b> Every round you finish (5+ holes, solo, local, online or a tournament) gets a <b>differential</b>: your score over par, scaled to 18 holes, minus the round's <b>difficulty rating</b>. Back tees, hard pins, fast greens, strong wind, rain, no caddie and premium courses make a round harder, so it counts for less. A hole counts as at most <b>triple bogey</b>. Your <b>handicap index</b> is the average of your <b>best 8 of your last 10</b> differentials. A "+" handicap means you usually beat par.<br>In <b>⚖️ Net</b> matches, each golfer gets strokes back equal to their handicap (scaled to the number of holes). Computer golfers play off Rookie ${fmtHcp(CPU_HCP.Rookie)}, Pro ${fmtHcp(CPU_HCP.Pro)} and Legend ${fmtHcp(CPU_HCP.Legend)}.</div></div>
    ${rows?`<h3 style="margin:14px 0 4px">Last ${h.n} rounds</h3><table class="sc lgt"><tr><th>Date</th><th class="nm">Course</th><th>Holes</th><th>Score</th><th>To par</th><th>Rating</th><th>Differential</th><th>Counts</th></tr>${rows}</table>`:'<p class="note">No rounds yet. Finish a round to start your handicap.</p>'}`}
function playTour(t){if(!t)return;const pr=PROFILES[LG.prof],cd=courseById(t.settings.course);const md=$('#modal');md.classList.remove('hidden');
  md.innerHTML=`<div class="mbox" style="max-width:460px"><h2>${TOUR_ICON[t.type]} ${esc(t.name)}</h2><p>${cd.name} · ${t.holes} holes · ${t.settings.weather}, ${t.settings.windSet.toLowerCase()} wind.</p><p><b>${esc(pr.name)}</b> gets <b>one round</b>. If you quit partway, you can't play this tournament again.</p><div class="row"><button class="ghost" id="tp-no">Not yet</button><button class="big" id="tp-yes">⛳ Tee off</button></div></div>`;
  $('#tp-no').onclick=()=>md.classList.add('hidden');
  $('#tp-yes').onclick=async()=>{$('#tp-yes').disabled=true;let r;try{r=await api('tstart',{...onlineId(pr),tid:t.id})}catch(e){r={err:'Could not reach the server.'}}
    if(r.err){md.classList.add('hidden');SFX.err();toast(r.err);loadLeague();return}
    pr.tours[t.id]={st:Date.now()};saveProfiles();startTourMatch(r.tour||t,LG.prof)}}
function startTourMatch(t,idx){NET.on=false;G.seed=t.seed;applySettings({...t.settings,scoring:'Gross'});const pr=PROFILES[idx];
  const p=makePlayer(pr,false,idx);p.hcp=hcpOf(pr);G.tour={id:t.id,name:t.name,type:t.type,prof:idx,hcp:p.hcp};G.tourLive=null;G.players=[p];beginMatch()}
function submitTour(T,p){const pr=PROFILES[T.prof];pr.tours[T.id]={st:(pr.tours[T.id]||{}).st||Date.now(),sc:p.scores.slice(),hcp:T.hcp,at:Date.now()};saveProfiles();
  const out=html=>{const e=$('#m-tour');if(e)e.innerHTML=html};
  api('tsubmit',{...onlineId(pr),tid:T.id,sc:p.scores,hcp:T.hcp,fpar:G.holes.reduce((a,h)=>a+h.par,0)}).then(r=>out(r.err?`⚠️ ${esc(r.err)}`:`🏆 Score posted to the <b>${esc(T.name)}</b>. You're <b>${ordinal(r.pos)} of ${r.field}</b> so far. Ranking points and prize coins arrive when it closes. Check back on the Tournaments screen.`))
    .catch(()=>out('⚠️ Could not reach the server. Your score is saved on this device and will be posted the next time you open Tournaments.'))}
$('#btn-league').onclick=()=>openLeague();
$('#lg-back').onclick=()=>show('scr-title');
$('#lg-refresh').onclick=()=>{SFX.click();loadLeague()};
$('#lg-state').onchange=e=>{const pr=PROFILES[LG.prof];pr.state=e.target.value;saveProfiles();loadLeague()};
$$('#lg-tabs button').forEach(b=>b.onclick=()=>{LG.tab=b.dataset.lt;SFX.click();renderLeague();if(LG.tab!=='hcp'&&!LG.data&&!LG.busy)loadLeague()});
setInterval(()=>{if($('#scr-league').classList.contains('active'))$$('#lg-body [data-end]').forEach(e=>e.textContent=fmtLeft(+e.dataset.end-srvNow()))},1000);
