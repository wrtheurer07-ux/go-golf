// Fairway Legends — Turn flow: shots, scoring, hole and round end.
'use strict';
/* ===================== TURN FLOW ===================== */
function nextTurn(){
  const h=G.hd;if(!h)return;const active=G.players.filter(p=>!p.holed);
  if(!active.length){endHole();return}
  let p=G.order.map(i=>G.players[i]).find(q=>!q.holed&&q.onTee);
  if(!p)p=active.reduce((a,b)=>dist(b.ball,h.pin)>dist(a.ball,h.pin)?b:a);
  const prev=G.cur;G.cur=G.players.indexOf(p);
  // gusts: deterministic per shot so online players stay in sync
  const gr=mulberry32(G.seed*131+G.hole*977+G.shotSeq*7+3),gm=G.wind.mph*(.78+gr()*.45),ga=G.wind.ang+(gr()-.5)*.4;
  G.windNow={mph:Math.round(gm),ang:ga,x:Math.cos(ga)*gm,y:Math.sin(ga)*gm};
  const plan=caddie(p);G.club=plan.ci;G.focus=plan.target;G.aim=angTo(p.ball,plan.target);G.shot={...DEF_SHOT};G.view=false;
  if(isLocal(p)&&plan.ci!==PUTTER){const t=runShot(p,G.club,G.aim,1,0,{shot:G.shot});if(t.res.treeHit){const t2=runShot(p,G.club,G.aim,1,0,{shot:{type:'Punch',shape:0,spin:0}});if(!t2.res.treeHit)G.shot.type='Punch'}}
  G.meter={phase:0,v:0,power:0};G.trail=[];G.shotFrom=null;G.sw={mode:'idle',t0:G.time};G.pending=null;G.spect=null;G.puttPreview=null;
  frameTurn();drawWindDial();renderHUD();renderLB();
  if(isLocal(p)){G.skipCpu=false;G.phase='aim';renderHUD();const humans=G.players.filter(q=>isLocal(q)).length;if(humans>1&&prev!==G.cur)banner(`${p.name}'s shot`,'Pass the device!',1300);else if(NET.on&&prev!==G.cur)banner('Your shot!','',1000)}
  else if(p.cpu&&(!NET.on||NET.host)){G.phase='cpu';const m=cpuMode(p);setTimeout(()=>whenUnpaused(()=>cpuShot(p)),m==='Skip'?40:m==='Fast'?300:1100)}
  else{G.phase='remote';tryQueue()}
}
const cpuMode=p=>p&&p.cpu&&(!NET.on||NET.host)?(G.skipCpu?'Skip':S.cpuView||'Watch'):'Watch';
function fastForward(){const A=G.anim;if(!A)return;const n=A.pts.length;G.trail=A.pts.slice(Math.max(0,n-30));if(n)A.player.ball={...A.pts[n-1]};G.anim=null;G.sw={mode:'idle',t0:G.time};finishShot(A)}
function skipCpuNow(){const p=curP();if(!p||!p.cpu||(NET.on&&!NET.host))return;G.skipCpu=true;SFX.click();
  if(G.phase==='cpu')cpuShot(p);
  else if(G.phase==='meter'&&G.meter.auto){const a=G.meter.auto;G.meter.phase=3;G.phase='swing';G.pending=null;executeShot(a.power,a.err);fastForward()}
  else if(G.phase==='swing'&&G.pending){const pd=G.pending;G.pending=null;executeShot(pd.power,pd.err);fastForward()}
  else if(G.phase==='flight')fastForward();
  renderHUD()}
function cpuShot(p){
  if(curP()!==p||G.phase!=='cpu')return;
  const D=DIFF[G.diff]||DIFF.Pro,plan=planShot(p,D.wind),isPutt=plan.ci===PUTTER;
  G.club=plan.ci;G.shot=plan.shot;G.aim=plan.ang;renderHUD();
  let pow=plan.pow,ang=plan.ang,err;
  if(isPutt){pow*=1+gauss()*D.putt;ang+=gauss()*D.puttAim*Math.PI/180*Math.min(1,.4+dist(p.ball,G.hd.pin)/12);err=gauss()*.04}
  else{pow*=1+gauss()*D.pow;ang+=gauss()*D.aim*Math.PI/180;err=clamp(gauss()*D.acc,-.54,.54)}
  pow=clamp(pow,.01,1);const mode=cpuMode(p);
  if(mode==='Skip'){G.aim=ang;G.phase='swing';G.pending=null;executeShot(pow,err);fastForward();return}
  setTimeout(()=>whenUnpaused(()=>{if(curP()!==p||G.phase!=='cpu')return;G.aim=ang;const hw=statsFor(p,CLUBS[G.club].cat).hw;
    const disp=Math.abs(err)<=.06?err/.06*hw:Math.sign(err)*(hw+(Math.abs(err)-.06)/4.5);
    G.meter={phase:1,v:0,power:0,auto:{power:pow,acc:clamp(disp,-.18,.9),err},speed:meterSpeed(p)*(cpuMode(p)==='Fast'?2.6:1)};G.phase='meter';G.sw={mode:'back',v:0,t0:G.time}}),mode==='Fast'?120:650);
}
function tempoLabel(v){return v<.66?'Slow':v<.8?'Medium':v<.95?'Quick':'Fast'}
function meterSpeed(p){const c=CLUBS[G.club];if(c.cat==='putter')return statsFor(p,'putter').meterSpeed;const fx=FLEX[(p.gear&&p.gear.flex)||'Stiff']||FLEX.Stiff;return statsFor(p,c.cat).meterSpeed*CAT_TEMPO[c.cat]*fx.tempo}
function meterPress(){
  const p=curP();if(!p||!isLocal(p))return;ac();
  if(G.phase==='aim'){G.phase='meter';G.meter={phase:1,v:0,power:0,speed:meterSpeed(p)};G.sw={mode:'back',v:0,t0:G.time};SFX.click();renderHUD()}
  else if(G.phase==='meter'&&!G.meter.auto){const m=G.meter;if(m.phase===1){m.power=m.v;m.phase=2;G.sw.mode='hold';SFX.click()}else if(m.phase===2)fireMeter()}
}
const hwFor=p=>statsFor(p,CLUBS[G.club].cat).hw+fitFx(p,CLUBS[G.club]).hw;
function errFromMeter(v,hw){let e;if(Math.abs(v)<=hw)e=v/hw*.06;else e=Math.sign(v)*(.06+(Math.abs(v)-hw)*4.5);return clamp(e,-1,1)}
function updateMeter(dt){
  const m=G.meter;if(G.phase!=='meter')return;
  if(m.phase===1){m.v+=1.05*m.speed*dt;if(m.auto&&m.v>=m.auto.power){m.v=m.auto.power;m.power=m.v;m.phase=2;G.sw.mode='hold'}else if(m.v>=1.1){m.v=1.1;m.power=1.1;m.phase=2;G.sw.mode='hold'}G.sw.v=m.phase===1?m.v:m.power}
  else if(m.phase===2){m.v-=1.3*m.speed*dt;if(m.auto&&m.v<=m.auto.acc){m.v=m.auto.acc;fireMeter()}else if(m.v<=-.18){m.v=-.18;fireMeter()}}
}
function fireMeter(){
  const p=curP(),m=G.meter;m.phase=3;let err,power=m.power;
  if(m.auto)err=m.auto.err;
  else{err=errFromMeter(m.v,hwFor(p));if(power>1)err=clamp(err*(1+(power-1)*7)+(Math.random()-.5)*(power-1)*1.4,-1,1)}
  const putt=G.club===PUTTER;
  G.sw={mode:'through',t0:G.time,power,putt,back:G.sw.back||poseBack(power,putt)};
  G.pending={power,err};G.phase='swing';if(!putt)SFX.whoosh();
}
const swingDur=putt=>putt?.6:.75;
function executeShot(power,err){
  const p=curP();const auth=G.remoteAuth;G.remoteAuth=null;
  const startStrokes=p.strokes;p.strokes++;p.onTee=false;
  const lie=p.lie;const shot=runShot(p,G.club,G.aim,power,err,{shot:G.shot});
  if(NET.on&&!auth){const r=shot.res;netSend({t:'shot',seq:G.shotSeq,pi:G.cur,club:G.club,aim:G.aim,shot:G.shot,power,err,res:{type:r.type,x:r.x,y:r.y,treeHit:!!r.treeHit,plugged:!!r.plugged,spinBack:!!r.spinBack,mis:r.mis||null,carry:r.carry||0}})}
  G.shotSeq++;
  G.anim={...shot,i:0,player:p,auth,lie,club:G.club,tee:startStrokes===0,shotType:G.shot.type};G.shotFrom={...p.ball};G.lastAim=G.aim;G.phase='flight';G.trail=[];
  const ct=CLUBS[G.club],mis=(auth||shot.res).mis;
  if(ct.cat==='putter')SFX.putt();else{if(mis==='thin')SFX.thin();else if(mis==='fat')SFX.fat();else SFX.hit(Math.min(1,power));
    const b=p.ball;if(lie==='bunker'||lie==='plugged'){burst(b.x,b.y,G.theme.sand[0],40,6,G.aim);SFX.sand()}else if(lie==='fairway'||lie==='rough'||lie==='fringe'||lie==='cut')divot(b.x,b.y,G.aim,lie==='rough'||mis==='fat');else if(lie==='tee')burst(b.x,b.y,'#ffffff',4,2,G.aim);
    ring(b.x,b.y,'rgba(255,255,255,.8)',2.5)}
  let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;for(const q of[shot.start,...shot.pts]){mnx=Math.min(mnx,q.x);mny=Math.min(mny,q.y);mxx=Math.max(mxx,q.x);mxy=Math.max(mxy,q.y)}
  frameBox(mnx,mny,mxx,mxy,Math.max(ct.cat==='putter'?4:14,(mxy-mny+mxx-mnx)*.1));
  renderHUD();
}
function updateAnim(dt){
  const A=G.anim;if(!A)return;
  const sp=(CLUBS[A.club].cat==='putter'?1.1:1.35)*(cpuMode(A.player)==='Fast'?3:1);
  const prevI=Math.floor(A.i);A.i+=dt*60*sp;
  const idx=Math.min(A.pts.length-1,Math.floor(A.i));
  for(let k=prevI+1;k<=idx;k++){const q=A.pts[k];if(!q)continue;G.trail.push(q);if(G.trail.length>45)G.trail.shift();
    if(k===A.treeIdx){SFX.tree();leaves(q.x,q.y)}
    if(k===A.landIdx&&k!==A.treeIdx){const t=terrainAt(q.x,q.y);if(t==='bunker'){burst(q.x,q.y,G.theme.sand[0],26,4);SFX.sand()}else if(t==='green'||t==='fringe')ring(q.x,q.y,'rgba(255,255,255,.5)',1.2);else if(t!=='water'&&t!=='ob')burst(q.x,q.y,t==='path'?'#cfc8b8':shade(G.theme.fair,-.1),8,2.5);if(G.wet&&t!=='water')ring(q.x,q.y,'rgba(200,220,255,.6)',1.5)}
    if(q.z>.5)trailFx(q,A.player.look.trail)}
  if(A.pts.length)A.player.ball={x:A.pts[idx].x,y:A.pts[idx].y,z:A.pts[idx].z};
  if(A.i>=A.pts.length-1){G.anim=null;finishShot(A)}
}
function finishShot(A){
  const p=A.player,h=G.hd,r=A.auth?{...A.res,...A.auth}:A.res;p.ball={x:p.ball.x,y:p.ball.y};G.phase='settle';
  let msg=null,sub='',dur=1500;const isPutt=CLUBS[A.club].cat==='putter',longPutt=isPutt&&dist(A.start,h.pin)>7;
  if(isPutt){p.st.putts++;p.hputts=(p.hputts||0)+1}
  if(r.type==='holed'){p.holed=true;p.ball={...h.pin};SFX.cup();
    const diff=p.strokes-h.par,names={'-3':'Albatross!','-2':'Eagle!','-1':'Birdie!','0':'Par','1':'Bogey','2':'Double Bogey','3':'Triple Bogey'};
    msg=p.strokes===1?'HOLE IN ONE!!':(names[diff]||(diff>0?`+${diff}`:'Amazing!'));sub=`${p.name} · ${p.strokes} stroke${p.strokes>1?'s':''}`;
    if(isPutt?p.strokes-1<=h.par-2:p.strokes<=h.par-1)p.girHole=true;
    if(p.strokes===1)p.st.aces++;else if(diff<=-2)p.st.eagles++;else if(diff===-1)p.st.birdies++;
    p.scores[G.hole]=p.strokes;
    p.fire=diff<0?(p.fire||0)+1:0;const fm=diff<0&&p.fire>=2&&p.strokes>1?Math.min(3,1+.5*(p.fire-1)):1;if(fm>1){sub+=` · 🔥 ON FIRE ×${fm}`;floatText(h.pin.x,h.pin.y-3,'🔥🔥🔥')}
    if(p.prof>=0&&(p.strokes===1||diff<=-2))liveEvent(PROFILES[p.prof],{type:p.strokes===1?'ace':diff<=-3?'albatross':'eagle',course:G.course.id,hole:G.hole+1});
    track(p,'holed',{isPutt,ft:dist(A.start,h.pin)*3,offGreen:!isPutt&&A.lie!=='green',onePutt:isPutt&&p.hputts===1,strokes:p.strokes,diff});
    if(p.prof>=0){const amt=Math.round(payout(p.strokes,h.par)*fm);p.hcoins=amt;p.earned+=amt;const pr=PROFILES[p.prof];pr.coins+=amt;pr.career.earned+=amt;if(p.strokes===1)pr.career.aces++;else if(diff<=-2)pr.career.eagles++;else if(diff===-1)pr.career.birdies++;saveProfiles();sub+=` · +${amt.toLocaleString()} 🪙`;floatText(h.pin.x,h.pin.y,`+${amt.toLocaleString()} 🪙`);setTimeout(()=>SFX.coin(),350)}
    if(diff<0||p.strokes===1||longPutt){SFX.cheer();holeFx(p.look.holeout||'Confetti',h.pin.x,h.pin.y,diff<=-2||p.strokes===1);G.sw={mode:'celebrate',style:p.look.celebrate,t0:G.time};dur=2600;
      if(p.strokes===1){holeFx('Fireworks',h.pin.x,h.pin.y,true);holeFx('Coin Shower',h.pin.x,h.pin.y,true);setTimeout(()=>SFX.cheer(),900);dur=4200}}
    else ring(h.pin.x,h.pin.y,'rgba(255,255,255,.7)',1.5)}
  else if(r.type==='water'){p.strokes++;p.st.pens++;SFX.splash();splash(r.x,r.y);const d=dropFrom(r.x,r.y,A.start.x,A.start.y);p.ball=d;p.lie=lieFrom(d);msg='Splash!';sub=`${p.name} · +1 penalty stroke, ball dropped`;G.sw={mode:'sad',t0:G.time}}
  else if(r.type==='ob'){p.strokes++;p.st.pens++;p.ball={...A.start};p.lie=A.lie;msg='Out of Bounds';sub=`${p.name} · stroke and distance`;G.sw={mode:'sad',t0:G.time}}
  else{p.ball={x:r.x,y:r.y};p.lie=lieFrom(r);
    if(r.mis==='fat'){msg='Chunked it!';sub='Hit it fat. The ball came up short'}else if(r.mis==='thin'){msg='Thinned it!';sub='Caught it thin. Low and running'}
    else if(r.treeHit){msg='Timber!';sub='Clipped a tree'}else if(p.lie==='plugged'){msg='Fried egg!';sub='Plugged in the bunker'}else if(p.lie==='bunker'){msg='In the sand';sub=''}else if(p.lie==='path'){msg='Cart path bounce!';sub=''}else if(r.spinBack){msg='Spun it back!';sub=''}
    if(r.abFx&&ABILITY[r.abFx]){const A2=ABILITY[r.abFx];msg=`${A2.icon} ${A2.name}!`;sub=A2.fx}
    if(p.lie==='green'&&p.strokes<=h.par-2)p.girHole=true;if(r.type==='stop')track(p,'shot',{from:A.lie,to:p.lie})}
  if(!isPutt&&r.type!=='holed'){const tot=dist(A.start,p.ball);if(r.type==='stop')showShotInfo(`<b>${CLUBS[A.club].name}</b>${A.shotType!=='Full'?' · '+A.shotType:''}<br>Carry ${Math.round(r.carry||0)}y · Total ${Math.round(tot)}y<br>Lie: ${LIE_NAME[p.lie]||p.lie}`);
    if(A.tee&&h.par>=4){p.st.firN++;if(r.type==='stop'&&p.lie==='fairway'){p.st.fir++;track(p,'fairway')}if(r.type==='stop'&&CLUBS[A.club].cat==='woods'){p.st.longest=Math.max(p.st.longest,tot);track(p,'drive',tot);if(p.prof>=0){const pr=PROFILES[p.prof];pr.career.longest=Math.max(pr.career.longest,tot);saveProfiles()}}}}
  else if(isPutt&&r.type!=='holed'){showShotInfo(`Putt left ${(dist(p.ball,h.pin)*3).toFixed(1)} ft`)}
  if(!p.holed&&p.strokes>=10){p.holed=true;p.picked=true;p.scores[G.hole]=10;msg='Picked up';sub=`${p.name} takes a 10 (max strokes reached)`}
  const cm=cpuMode(p);if(cm!=='Watch'){if(cm==='Skip'&&!p.holed&&r.type!=='water'&&r.type!=='ob')msg=null;dur=Math.min(dur,p.holed?1300:900)}
  if(msg)banner(msg,sub,dur);
  renderHUD();renderLB();
  setTimeout(()=>whenUnpaused(nextTurn),msg?dur+100:cm==='Skip'?220:cm==='Fast'?450:1000);
}
function payout(str,par){if(str===1)return ACE_COINS;const d=str-par;const b=d<=-3?70:d===-2?35:d===-1?16:d===0?8:d===1?4:2;return Math.round(b*G.course.mult)}
let infoT=null;function showShotInfo(html){const e=$('#shotinfo');e.innerHTML=html;e.classList.add('show');clearTimeout(infoT);infoT=setTimeout(()=>e.classList.remove('show'),4200)}
function dropFrom(px,py,tx,ty){const L=hyp(tx-px,ty-py)||1,ux=(tx-px)/L,uy=(ty-py)/L;let x=px,y=py;for(let i=0;i<300;i++){x+=ux;y+=uy;if(terrainAt(x,y)!=='water'){x+=ux*2;y+=uy*2;break}}return{x,y}}
function endHole(){
  G.phase='card';G.players.forEach(p=>{if(p.scores[G.hole]==null)p.scores[G.hole]=p.strokes;if(p.girHole)p.st.gir++});
  G.players.forEach(p=>{const d=p.scores[G.hole]-G.hd.par;if(d>=0)p.fire=0;track(p,'hole',{diff:d,score:p.scores[G.hole],fire:p.fire||0})});
  tourProgress();
  G.order=G.players.map((p,i)=>i).sort((a,b)=>G.players[a].scores[G.hole]-G.players[b].scores[G.hole]);
  renderLB();
  if(G.hole>=G.holes.length-1){showFinal();return}
  showCard(true);
}
