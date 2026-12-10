// Fairway Legends — In-game HUD, banners, scorecard, final results and menu.
'use strict';
/* ===================== HUD ===================== */
function drawWindDial(){
  const c=$('#cv-wind').getContext('2d'),w=74;c.clearRect(0,0,w,w);
  c.fillStyle='#0b1a10';c.beginPath();c.arc(37,37,35,0,TAU);c.fill();c.strokeStyle='#3d6b4b';c.lineWidth=2;c.stroke();
  c.fillStyle='#9db5a3';c.font='9px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('GREEN ↑',37,10);
  const m=G.windNow.mph,a=G.windNow.ang,L=8+Math.min(1,m/18)*20;
  c.save();c.translate(37,39);c.rotate(a);c.strokeStyle=m>12?'#ff7a59':m>6?'#f2c14e':'#5fd17a';c.fillStyle=c.strokeStyle;c.lineWidth=4;c.lineCap='round';
  c.beginPath();c.moveTo(-L,0);c.lineTo(L-6,0);c.stroke();c.beginPath();c.moveTo(L+3,0);c.lineTo(L-8,-7);c.lineTo(L-8,7);c.closePath();c.fill();c.restore();
  $('#w-mph').textContent=`${m} mph ${weatherIcon()}`;
}
function windRel(){const a=G.aim,dx=Math.cos(a),dy=Math.sin(a),wn=G.windNow,alongW=wn.x*dx+wn.y*dy,cross=wn.x*-dy+wn.y*dx;
  if(wn.mph<1)return`Calm · ${G.weather}`;const parts=[];if(Math.abs(alongW)>=1)parts.push(alongW>0?`${Math.round(alongW)} helping`:`${Math.round(-alongW)} into you`);if(Math.abs(cross)>=1)parts.push(cross>0?`${Math.round(cross)} left→right`:`${Math.round(-cross)} right→left`);return parts.join(' · ')+` · gusting · ${G.weather}`}
function renderHUD(){
  const p=curP();if(!p||!G.hd)return;const h=G.hd;
  $('#p-name').textContent=p.name+(p.cpu?' 🤖':NET.on&&!isLocal(p)?' 🌐':'')+(p.look.hand==='Left'?' (L)':'');
  const d=dist(p.ball,h.pin),brand=brandOf(p,CLUBS[G.club].cat);
  $('#p-info').innerHTML=`Stroke ${p.strokes+1} · Par ${h.par}<br>Lie: <b>${LIE_NAME[p.lie]||'—'}</b><br>To pin: <b>${G.club===PUTTER||d<40?(d*3).toFixed(0)+' ft':Math.round(d)+' yds'}</b><br><small>${esc(brand.brand+' '+brand.model)} · ${esc(BALL_GEAR[p.gear.ball]?.name||'')}</small>${brand.ab?`<br><small style="color:#c7d2fe">${ABILITY[brand.ab].icon} ${ABILITY[brand.ab].name}</small>`:''}${p.prof>=0?`<br><span class="coins" style="padding:1px 8px;font-size:12px">🪙 ${PROFILES[p.prof].coins.toLocaleString()}</span>`:''}`;
  $('#w-rel').textContent=windRel();
  const cd=$('#caddie'),tip=isLocal(p)&&G.phase==='aim'?caddieAdvice(p):'';cd.hidden=!tip;cd.textContent=tip;
  const mine=isLocal(p)&&G.phase==='aim';
  const mk=(el,opts,val,fn,lab,dis)=>{el.innerHTML='';opts.forEach(o=>{const b=document.createElement('button');b.textContent=lab(o);b.className=o===val?'on':'';b.disabled=!mine||dis(o);b.onclick=()=>{b.blur();fn(o);G.puttPreview=null;SFX.click();renderHUD()};el.appendChild(b)})};
  mk($('#sh-type'),SHOT_NAMES,G.shot.type,o=>G.shot.type=o,o=>o,o=>!shotAllowed(o,G.club));
  mk($('#sh-shape'),[-1,0,1],G.shot.shape,o=>G.shot.shape=o,o=>['Draw','Straight','Fade'][o+1],()=>G.club===PUTTER);
  mk($('#sh-spin'),[-1,0,1],G.shot.spin,o=>G.shot.spin=o,o=>['Back','Normal','Top'][o+1],()=>G.club===PUTTER);
  const el=$('#club-list');el.innerHTML='';
  CLUBS.forEach((c,ci)=>{const b=brandOf(p,c.cat);const row=document.createElement('div');row.className='club'+(ci===G.club?' on':'')+(ci!==PUTTER&&!allowed(p,ci)?' dis':'');
    row.innerHTML=`<span>${c.name}<small>${esc(b.brand)}</small></span><span>${c.cat==='putter'?'≤30y':Math.round(clubCarry(p,ci,shotAllowed(G.shot.type,ci)?G.shot:DEF_SHOT))+'y'}</span>`;
    row.onclick=()=>{if(!mine)return;setClub(ci)};el.appendChild(row)});
  const sb=$('#btn-swing'),canSkip=p.cpu&&(!NET.on||NET.host);sb.disabled=!isLocal(p)&&!canSkip;sb.textContent=canSkip?(G.skipCpu?'⏩ Skipping AI turns…':'⏭ Skip AI turns'):(IS_TOUCH?'Swing':'Swing (Space)');sb.classList.toggle('skip',!!canSkip);
}
function setClub(ci){G.club=ci;if(!shotAllowed(G.shot.type,ci))G.shot.type='Full';if(ci===PUTTER){G.shot.shape=0;G.shot.spin=0}G.puttPreview=null;SFX.click();renderHUD()}
function renderLB(){
  const rows=G.players.map(p=>{let tot=0,par=0,thru=0;p.scores.forEach((s,i)=>{if(s!=null){tot+=s;par+=G.holes[i].par;thru++}});return{p,tp:tot-par,tot,thru}}).sort((a,b)=>a.tp-b.tp||a.tot-b.tot);
  $('#lb').innerHTML=(G.tour&&G.tourLive?`<div class="lb-row tour-live"><span><span class="livedot"></span> ${esc(G.tour.name)}</span><span>${ordinal(G.tourLive.pos)} of ${G.tourLive.field}</span></div>`:'')+rows.map(r=>`<div class="lb-row ${r.p===curP()?'cur':''}"><span><span class="dot" style="background:${r.p.look.ball}"></span>${esc(r.p.name)}${r.p.cpu?' 🤖':''}${(r.p.fire||0)>=2?' 🔥':''}${titleOf(r.p.look)?`<span class="ttl">${esc(titleOf(r.p.look))}</span>`:''}</span><span><b>${toPar(r.tp)}</b> <small style="color:#9db5a3">thru ${r.thru}${r.p.holed||!G.hd?'':' · '+r.p.strokes}</small></span></div>`).join('');
}
function currentPose(){
  const sw=G.sw,t=G.time-sw.t0,putt=(sw.mode==='through')?sw.putt:G.club===PUTTER;
  if(sw.mode==='back'){const P=poseBack(sw.v||0,putt);sw.back=P;return P}
  if(sw.mode==='hold'){const P={...(sw.back||poseBack(1,putt))};P.a+=Math.sin(G.time*31)*.008;return P}
  if(sw.mode==='through')return poseThrough(t/swingDur(sw.putt),sw.back,sw.power,sw.putt);
  if(sw.mode==='celebrate')return celebratePose(sw.style,t);
  if(sw.mode==='sad')return sadPose(t);
  return poseIdle(G.time,putt);
}
function drawHudGolfer(){
  const c=$('#cv-hud-golfer').getContext('2d'),p=curP();c.clearRect(0,0,110,150);if(!p)return;
  const P=currentPose(),sw=G.sw;let ghosts=null;
  if(sw.mode==='through'&&!sw.putt){const u=(G.time-sw.t0)/swingDur(false);if(u>.12&&u<.6)ghosts=[1,2,3,4].map(i=>poseThrough(u-i*.03,sw.back,sw.power,false))}
  drawGolferOutlined(c,'hud',110,150,1,p.look,55,144,.68,P,clubType(G.club),ghosts,1.2);
}
function drawMeter(){
  const m=$('#cv-meter'),c=m.getContext('2d'),Wm=m.width/DPR,Hm=m.height/DPR;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,Wm,Hm);
  const p=curP();if(!p||!G.hd||!['aim','meter','cpu','remote'].includes(G.phase)){m.style.opacity=0;return}m.style.opacity=1;
  const x0=20,x1=Wm-20,by=40,bh=22,X=v=>x0+(v+.18)/1.28*(x1-x0),club=CLUBS[G.club],hw=hwFor(p);
  const M=G.phase==='remote'&&G.spect?{phase:G.spect.phase,v:G.spect.v,power:G.spect.power}:G.meter,active=G.phase==='meter'||(G.phase==='remote'&&G.spect&&G.spect.phase>0);
  c.fillStyle='rgba(5,15,8,.8)';rr(c,6,4,Wm-12,Hm-8,14);c.fill();
  c.fillStyle='#24312a';rr(c,X(-.18),by,X(0)-X(-.18),bh,6);c.fill();
  const g=c.createLinearGradient(X(0),0,X(1),0);g.addColorStop(0,'#2f8f4a');g.addColorStop(.6,'#f2c14e');g.addColorStop(1,'#ff8a3d');c.fillStyle=g;c.fillRect(X(0),by,X(1)-X(0),bh);
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(X(0),by,X(1)-X(0),bh*.35);
  c.fillStyle='#d62e2e';c.fillRect(X(1),by,X(1.1)-X(1),bh);
  c.fillStyle='rgba(255,80,80,.35)';c.fillRect(X(-.18),by,X(-hw-.11)-X(-.18),bh);
  c.fillStyle='#7dff9a';c.fillRect(X(-hw),by-4,X(hw)-X(-hw),bh+8);c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(X(-hw),by-4,X(hw)-X(-hw),bh+8);
  c.font='600 11px system-ui';c.textAlign='center';c.fillStyle='#cfe3d3';c.textBaseline='bottom';
  const full=clubCarry(p,G.club);
  [.25,.5,.75,1].forEach(v=>{c.fillStyle='rgba(0,0,0,.4)';c.fillRect(X(v)-1,by,2,bh);c.fillStyle='#cfe3d3';c.fillText(club.cat==='putter'?`${Math.round(v*PUTT_MAX*3)}ft`:`${Math.round(full*v)}y`,X(v),by-3)});
  if(M.phase>=2){c.fillStyle='#fff';c.fillRect(X(M.power)-2,by-6,4,bh+12)}
  if(active){c.fillStyle='#000';c.fillRect(X(M.v)-3,by-8,6,bh+16);c.fillStyle='#fff';c.fillRect(X(M.v)-1.5,by-7,3,bh+14)}
  c.textAlign='left';c.textBaseline='top';c.font='700 13px system-ui';c.fillStyle='#f2c14e';
  const b=brandOf(p,club.cat),sh=G.shot;c.fillText(`${club.name}${sh.type!=='Full'?' · '+sh.type:''}${sh.shape?' · '+(sh.shape<0?'Draw':'Fade'):''}${sh.spin?' · '+(sh.spin<0?'Backspin':'Topspin'):''} · ${b.brand}`,x0,8);
  c.textAlign='right';c.fillStyle='#cfe3d3';c.font='12px system-ui';
  c.fillText(!isLocal(p)?`${p.name} is lining up…`:G.phase==='aim'?(IS_TOUCH?'Tap here to start your swing':'SPACE / click: start swing'):M.phase===1?(IS_TOUCH?'Tap to set POWER':'Click to set POWER'):(IS_TOUCH?'Tap in the green sweet spot!':'Click in the green sweet spot!'),x1,9);
}

/* ===================== BANNER / MODALS ===================== */
let bannerT=null;
function banner(t,s,ms){const b=$('#banner');b.querySelector('.t').textContent=t;b.querySelector('.s').textContent=s||'';b.classList.add('show');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('show'),ms)}
function showMsg(title,text,ok){const md=$('#modal');md.classList.remove('hidden');md.innerHTML=`<div class="mbox" style="max-width:440px"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><span></span><button class="big" id="msg-ok">OK</button></div></div>`;$('#msg-ok').onclick=()=>{md.classList.add('hidden');ok&&ok()}}
function scoreCell(s,par){if(s==null)return'<td>·</td>';const d=s-par;const cls=d<=-2?'s-eag':d===-1?'s-bir':d===1?'s-bog':d>=2?'s-dbl':'';return`<td><span class="${cls}">${s}</span></td>`}
function cardTable(){
  const H=G.holes,split=H.length>9,showNet=G.scoring==='Net'||G.players.some(p=>!p.cpu&&p.hcp!=null);const sum=(arr,a,b)=>arr.slice(a,b).reduce((x,y)=>x+(y||0),0);
  const cols=(fn,sub)=>{let s='';H.forEach((h,i)=>{s+=fn(h,i);if(split&&i===8)s+=sub(0,9)});if(split)s+=sub(9,H.length);return s};
  let t='<table class="sc"><tr><th>Hole</th>'+cols((h,i)=>`<th>${i+1}</th>`,(a)=>`<th class="sub">${a===0?'Out':'In'}</th>`)+'<th>Total</th><th>To Par</th>'+(showNet?'<th>Net</th>':'')+'<th>🪙</th></tr>';
  const pars=H.map(h=>h.par);t+='<tr class="par"><td>Par</td>'+cols(h=>`<td>${h.par}</td>`,(a,b)=>`<td class="sub">${sum(pars,a,b)}</td>`)+`<td>${sum(pars,0,H.length)}</td><td></td>${showNet?'<td></td>':''}<td></td></tr>`;
  G.players.forEach(p=>{let tot=0,par=0,n=0;p.scores.forEach((s,i)=>{if(s!=null){tot+=s;par+=H[i].par;n++}});const net=tot-courseHcp(p.hcp,n);
    t+=`<tr><td><span class="dot" style="background:${p.look.ball}"></span>${esc(p.name)}${p.cpu?' 🤖':''}</td>`+cols((h,i)=>scoreCell(p.scores[i],h.par),(a,b)=>`<td class="sub">${sum(p.scores,a,b)||'–'}</td>`)+`<td><b>${tot||'–'}</b></td><td><b>${toPar(tot-par)}</b></td>${showNet?`<td title="Handicap ${fmtHcp(p.hcp)}">${n?toPar(net-par):'–'}</td>`:''}<td style="color:#ffd56b">${p.prof>=0?'+'+p.earned.toLocaleString():''}</td></tr>`});
  return t+'</table>';
}
let cardTimer=null;
function showCard(between){
  const md=$('#modal');md.classList.remove('hidden');clearInterval(cardTimer);
  md.innerHTML=`<div class="mbox"><h2>${between?`Hole ${G.hole+1} complete`:'Scorecard'}</h2>${cardTable()}<div class="row"><span class="note">${NET.on&&between?'Next hole starts automatically…':'Coins are saved to each golfer\'s wallet as you play.'}</span>${between?'<button class="big" id="m-next">Next Hole →</button>':'<button class="big" id="m-close">Close</button>'}</div></div>`;
  if(between){let done=false;const go=()=>{if(done)return;done=true;clearInterval(cardTimer);md.classList.add('hidden');startHole(G.hole+1)};$('#m-next').onclick=go;
    if(NET.on){let n=8;$('#m-next').textContent=`Next Hole (${n})`;cardTimer=setInterval(()=>{n--;const b=$('#m-next');if(b)b.textContent=`Next Hole (${n})`;if(n<=0)go()},1000)}}
  else $('#m-close').onclick=()=>md.classList.add('hidden');
}
function statsTable(){return`<table class="sc" style="margin-top:12px"><tr><th>Round stats</th><th>Fairways</th><th>Greens in reg.</th><th>Putts</th><th>Longest drive</th><th>Birdies+</th><th>Penalties</th></tr>`+
  G.players.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.st.fir}/${p.st.firN}</td><td>${p.st.gir}/${G.holes.length}</td><td>${p.st.putts}</td><td>${p.st.longest?Math.round(p.st.longest)+'y':'–'}</td><td>${p.st.birdies+p.st.eagles+p.st.aces}</td><td>${p.st.pens}</td></tr>`).join('')+'</table>'}
function showFinal(){
  const parT=G.holes.reduce((a,x)=>a+x.par,0),nH=G.holes.length;
  const net=G.scoring==='Net';
  const rows=G.players.map(p=>{const tot=p.scores.reduce((a,s)=>a+(s||0),0),nt=tot-courseHcp(p.hcp,nH);return{p,tot,tp:tot-parT,nt,ntp:nt-parT,bonus:0}}).sort((a,b)=>net?a.nt-b.nt||a.tot-b.tot:a.tot-b.tot);
  const mult=G.players.some(p=>p.cpu)?(DIFF[G.diff]||DIFF.Pro).mult:1,lenMul=nH/9;
  rows.forEach((r,i)=>{if(r.p.prof<0)return;let b;if(rows.length===1)b=r.tp<0?45:r.tp===0?25:15;else{b=[60,30,15,8][i];b+=rows.filter((o,j)=>j>i&&o.p.cpu).length*12}
    b=Math.round(b*mult*G.course.mult*lenMul);r.bonus=b;r.p.earned+=b;const pr=PROFILES[r.p.prof];pr.coins+=b;pr.career.earned+=b;pr.career.rounds++;recordRound(pr,r.p);const bk=String(nH);pr.career.best[bk]=Math.min(pr.career.best[bk]??999,r.tp)});saveProfiles();
  if(rows.length>1&&rows[0].p.prof>=0&&!G.tour)liveEvent(PROFILES[rows[0].p.prof],{type:'win',course:G.course.id,tp:rows[0].tp});
  setTimeout(()=>{if(liveOn())rows.forEach(r=>{if(r.p.prof>=0&&PROFILES[r.p.prof])leagueSync(PROFILES[r.p.prof]).catch(()=>{})})},1500);
  rows.forEach((r,i)=>track(r.p,'round',{holes:nH,tp:r.tp,won:i===0&&rows.length>1,players:rows.length,cpus:G.players.filter(q=>q.cpu).length,diffLevel:G.diff,course:G.course.id,tour:!!G.tour,bogeyFree:r.p.scores.every((x,j)=>x<=G.holes[j].par)}));
  const medals=['🥇','🥈','🥉','🎗️'];SFX.cheer();setTimeout(()=>SFX.coin(),400);
  const md=$('#modal');md.classList.remove('hidden');
  md.innerHTML=`<div class="mbox"><h2>🏆 ${G.tour?`${esc(G.tour.name)} complete!`:`${esc(rows[0].p.name)} wins at ${G.course.name}!`} <span class="note">(${G.tour?G.course.name+' · ':''}${nH} holes · ${G.weather}${net?' · net scoring':''})</span></h2>${G.tour?'<div class="legend" id="m-tour" style="margin-bottom:10px">Posting your score to the leaderboard…</div>':''}<div class="podium">${rows.map((r,i)=>`<div class="pod"><div class="pl">${medals[i]}</div><canvas width="100" height="130" data-pi="${G.players.indexOf(r.p)}" data-win="${i===0?1:0}"></canvas><div><b>${esc(r.p.name)}</b>${titleOf(r.p.look)?`<br><span class="ttl">${esc(titleOf(r.p.look))}</span>`:''}</div><div class="tp">${toPar(r.tp)}</div><div style="color:#9db5a3">${r.tot} strokes</div>${r.p.hcp!=null?`<div style="font-size:12px;color:${net?'#ffd56b':'#9db5a3'}">Net ${toPar(r.ntp)} · HCP ${fmtHcp(r.p.hcp)}</div>`:''}${r.p.prof>=0?(h=>`<div style="font-size:11px;color:#9db5a3">${h.idx==null?`HCP after ${3-h.n} more round${3-h.n===1?'':'s'}`:`New HCP ${fmtHcp(h.idx)}`}</div>`)(hcpInfo(PROFILES[r.p.prof])):''}${r.p.prof>=0?`<div style="font-size:11px;color:#c4b5fd">⭐ Level ${PROFILES[r.p.prof].level}</div>`:''}${r.p.prof>=0?`<div class="coins" style="margin-top:6px">+${r.p.earned.toLocaleString()} 🪙</div><div style="font-size:11px;color:#9db5a3">incl. ${r.bonus} finish bonus</div>`:''}</div>`).join('')}</div>${cardTable()}${statsTable()}
    <div class="row">${G.tour?`<button class="ghost" id="m-menu">Main Menu</button><button class="big" id="m-lb">🏆 Leaderboard</button>`:NET.on?`<button class="ghost" id="m-lobby">Back to Lobby</button>`:`<button class="ghost" id="m-menu">Main Menu</button><button id="m-shop">🛒 Pro Shop</button><button class="big" id="m-again">Play Again</button>`}</div></div>`;
  G.finalCanvases=[...md.querySelectorAll('canvas[data-pi]')];
  const close=()=>{md.classList.add('hidden');G.phase='idle';G.hd=null;G.finalCanvases=null};
  if(NET.on){$('#m-lobby').onclick=()=>{close();if(NET.host){netSend({t:'started',v:false});netSend({t:'tolobby'})}NET.on=false;show('scr-online');renderOnline()}}
  else if(G.tour){const T=G.tour;$('#m-menu').onclick=()=>{close();show('scr-title')};$('#m-lb').onclick=()=>{close();openLeague('tours',T.prof)};submitTour(T,G.players[0])}
  else{$('#m-menu').onclick=()=>{close();show('scr-title')};$('#m-shop').onclick=()=>{close();openShop('clubs','scr-title',0,false)};$('#m-again').onclick=()=>{md.classList.add('hidden');G.finalCanvases=null;startLocalMatch()}}
}
function showMenu(){const md=$('#modal');if(!NET.on&&G.hd)G.paused=true;md.classList.remove('hidden');
  md.innerHTML=`<div class="mbox" style="max-width:520px"><h2>${NET.on?'☰ Menu':'⏸ Paused'}${NET.on?' <span class="note">(online rounds keep going)</span>':''}</h2>
   <div class="legend"><b>Shot types</b>: Full · <b>Punch</b> (low, less wind, runs out, stays under branches) · <b>Chip</b> (bump-and-run, irons/wedges) · <b>Flop</b> (high, soft, wedges only).<br>
   <b>Shape</b>: Draw curves left, Fade curves right (reversed for lefties). <b>Spin</b>: Backspin stops the ball and can zip it back on greens with short irons and wedges. Topspin adds roll.<br>
   <b>Lies</b>: First cut, rough, bunker, plugged ("fried egg"), under a tree and cart path all change distance and accuracy. Mis-timed swings can be <b>thin</b> or <b>fat</b>.<br>
   <b>Wind</b> gusts between shots. <b>Rain</b> means softer, slower conditions.</div>
   <div class="field" style="margin-top:12px"><label>Computer turns</label><div class="seg" id="mn-cpu"></div></div>
   <div class="row" style="justify-content:flex-start"><button id="mn-settings">⚙️ Settings</button><button id="mn-keys">${IS_TOUCH?'❔ How to play':'⌨️ Controls'}</button></div>
   <div class="row"><button id="mn-sound">${MUTED?'🔇 Sound off':'🔊 Sound on'}</button><button id="mn-card">Scorecard</button><button class="ghost" id="mn-quit">Quit Match</button><button class="big" id="mn-resume">Resume</button></div></div>`;
  $('#mn-resume').onclick=()=>md.classList.add('hidden');$('#mn-card').onclick=()=>showCard(false);
  seg($('#mn-cpu'),['Watch','Fast','Skip'],S.cpuView,v=>{S.cpuView=v;saveSettings();renderHUD();showMenu()},()=>false,o=>({Watch:'👀 Watch',Fast:'⏩ Fast',Skip:'⏭ Skip'})[o]);
  $('#mn-sound').onclick=()=>{toggleMute();showMenu()};$('#mn-settings').onclick=()=>showSettings(showMenu);$('#mn-keys').onclick=()=>showKeys(showMenu);
  $('#mn-quit').onclick=()=>{if(G.tour&&!confirm('Quit your tournament round? Each golfer gets one round, so you will not be able to play this tournament again.'))return;md.classList.add('hidden');clearInterval(cardTimer);if(NET.on){netSend({t:'leave'});NET.code=null;NET.host=false;NET.on=false}G.phase='idle';G.hd=null;show('scr-title')}}
