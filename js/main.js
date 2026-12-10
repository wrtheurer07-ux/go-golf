// Fairway Legends — Avatar stage, main loop and start-up.
'use strict';
/* ===================== AVATAR STAGE ===================== */
const STAGE_BG={Classic:['#5bb262','#1c4a25'],Holiday:['#2b5c8f','#0b1628'],Spooky:['#4c2a73','#120a1f'],Sports:['#2f7a4f','#0c1f14'],Party:['#7c3aed','#1e0b3a'],Spring:['#9fd27f','#2f5a3a'],Tropical:['#4cc3f0','#0e5f74'],Fantasy:['#4338ca','#0f0a2a'],Cyber:['#0e7490','#0b0b1f'],Samurai:['#be123c','#1c0a0a'],Space:['#1e3a8a','#020617'],Royal:['#7e22ce','#1a0b2e'],Inferno:['#b91c1c','#1c0a05'],Arcade:['#4c1d95','#0b0b1f'],Candy:['#f9a8d4','#831843'],Jobs:['#64748b','#1e293b'],Luxe:['#a16207','#1c1405'],Armory:['#1e3a5f','#050b16'],Storm:['#4338ca','#0b0820'],Forms:['#0f766e','#020617']};
function miniStage(c,w,h,th){const B=STAGE_BG[th]||STAGE_BG.Classic,g=c.createRadialGradient(w/2,h*.4,4,w/2,h*.5,h*.85);g.addColorStop(0,B[0]);g.addColorStop(1,B[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
  const fy=h-10,sg=c.createRadialGradient(w/2,fy,2,w/2,fy,w*.45);sg.addColorStop(0,'rgba(255,255,255,.3)');sg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sg;c.beginPath();c.ellipse(w/2,fy,w*.45,h*.07,0,0,TAU);c.fill()}
function drawAvatarStage(c,w,h,L,t){const th=lookTheme(L),B=STAGE_BG[th];const g=c.createRadialGradient(w/2,h*.35,10,w/2,h*.5,h*.8);g.addColorStop(0,B[0]);g.addColorStop(1,B[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=mulberry32(7),fy=h-26;
  if(th==='Holiday'){for(let i=0;i<46;i++){const sp=14+r()*22,x=((r()*w+Math.sin(t*.8+i)*12)%w+w)%w,y=(r()*h+t*sp)%h;circ(c,x,y,.8+r()*1.8,'rgba(255,255,255,.85)')}c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(w/2,h+30,w*.9,70,0,0,TAU);c.fill()}
  else if(th==='Spooky'){circ(c,w*.8,h*.14,24,'#fef3c7');circ(c,w*.8+9,h*.14-6,22,B[0]);for(let i=0;i<5;i++){const x=(r()*w+t*(20+i*6))%(w+40)-20,y=h*.1+r()*h*.3+Math.sin(t*3+i)*6;batP(c,x,y,7+r()*4,Math.sin(t*14+i)*.3);c.fillStyle='#0b0612';c.fill()}}
  else if(th==='Sports'){for(const x of[w*.15,w*.5,w*.85]){const lg=c.createRadialGradient(x,18,1,x,18,60);lg.addColorStop(0,'rgba(255,255,230,.9)');lg.addColorStop(1,'rgba(255,255,230,0)');c.fillStyle=lg;c.fillRect(x-60,0,120,90);for(let k=-1;k<=1;k++)circ(c,x+k*7,18,2.6,'#fffbe6')}c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(w/2+k*40,fy-40);c.lineTo(w/2+k*80,h);c.stroke()}}
  else if(th==='Party'){for(let i=0;i<50;i++){const x=(r()*w+Math.sin(t+i)*10+w)%w,y=(r()*h+t*(30+r()*30))%h;c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=`hsl(${(i*47)%360},90%,62%)`;c.fillRect(-3,-1.5,6,3);c.restore()}const dg=c.createRadialGradient(w/2,0,2,w/2,0,40);dg.addColorStop(0,'rgba(255,255,255,.8)');dg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=dg;c.fillRect(w/2-40,0,80,40)}
  else if(th==='Spring'){for(let i=0;i<26;i++){const x=((r()*w+Math.sin(t+i)*20)%w+w)%w,y=(r()*h+t*(16+r()*12))%h;c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=i%3?'#fbcfe8':'#fff1f2';ell(c,0,0,3.4,1.8);c.fill();c.restore()}}
  else if(th==='Tropical'){const sg=c.createRadialGradient(w*.78,h*.16,4,w*.78,h*.16,46);sg.addColorStop(0,'#fff7c2');sg.addColorStop(.4,'#fde047');sg.addColorStop(1,'rgba(253,224,71,0)');c.fillStyle=sg;c.fillRect(0,0,w,h*.5);c.fillStyle='#f5deb3';c.beginPath();c.ellipse(w/2,h+40,w*.9,80,0,0,TAU);c.fill();c.fillStyle='#38bdf8';c.fillRect(0,fy-70,w,6);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(0,fy-70,w,1.5)}
  else if(th==='Fantasy'){for(let i=0;i<60;i++){const tw=.5+.5*Math.sin(t*3+i*1.7);circ(c,r()*w,r()*h*.8,.5+tw*1.4,`rgba(255,255,255,${.3+tw*.6})`)}const ng=c.createRadialGradient(w*.25,h*.25,2,w*.25,h*.25,90);ng.addColorStop(0,'rgba(236,72,153,.35)');ng.addColorStop(1,'rgba(236,72,153,0)');c.fillStyle=ng;c.fillRect(0,0,w,h)}
  else{c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<3;i++){const x=((r()*w+t*6*(i+1))%(w+120))-60,y=30+i*28;ell(c,x,y,34,10);c.fill();ell(c,x+20,y-6,22,9);c.fill()}}
  const bm=c.createLinearGradient(0,0,0,h);bm.addColorStop(0,'rgba(255,255,255,.14)');bm.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=bm;c.beginPath();c.moveTo(w/2-22,0);c.lineTo(w/2+22,0);c.lineTo(w/2+w*.42,fy);c.lineTo(w/2-w*.42,fy);c.fill();
  const sg=c.createRadialGradient(w/2,fy,4,w/2,fy,w*.46);sg.addColorStop(0,'rgba(255,255,255,.35)');sg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sg;c.beginPath();c.ellipse(w/2,fy,w*.46,26,0,0,TAU);c.fill();
  return th}
const _off={};
function drawGolferOutlined(c,id,w,h,dpr,L,cx,by,sc,P,ct,gh,ow=1.4){let o=_off[id];if(!o){o={a:document.createElement('canvas'),b:document.createElement('canvas')};_off[id]=o}
  const W1=Math.round(w*dpr),H1=Math.round(h*dpr);for(const k of['a','b'])if(o[k].width!==W1||o[k].height!==H1){o[k].width=W1;o[k].height=H1}
  c.fillStyle='rgba(0,0,0,.3)';ell(c,cx,by+1,40*sc,6*sc);c.fill();
  if(L.aura&&L.aura!=='None'){c.save();c.translate(cx,by);c.scale(sc,sc);drawAura(c,L);c.restore()}
  const a=o.a.getContext('2d'),b=o.b.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W1,H1);a.setTransform(dpr,0,0,dpr,0,0);GOLFER_NOSHADOW=true;try{drawGolfer(a,L,cx,by,sc,P,ct,gh)}finally{GOLFER_NOSHADOW=false}
  b.globalCompositeOperation='copy';b.drawImage(o.a,0,0);b.globalCompositeOperation='source-in';b.fillStyle='rgba(10,16,12,.92)';b.fillRect(0,0,W1,H1);b.globalCompositeOperation='source-over';
  c.save();c.scale(1/dpr,1/dpr);const d=ow*dpr*Math.max(.7,Math.min(1.6,sc));for(let k=0;k<8;k++){const an=k/8*TAU;c.drawImage(o.b,Math.cos(an)*d,Math.sin(an)*d)}c.drawImage(o.a,0,0);c.restore()}
const PV={mode:'swing',tmp:null,cam:null};
const PV_FOCUS={form:'pose',skinfx:'close',pet:'pose',club:'swing',hat:'close',glasses:'close',face:'close',hairStyle:'close',hair:'close',facial:'close',eyes:'close',skin:'close',hatColor:'close',neck:'pose',back:'pose',pattern:'pose',extra:'pose',top:'pose',sleeves:'pose',shirt:'pose',bottoms:'pose',pants:'pose',belt:'pose',socks:'pose',shoes:'pose',glove:'pose',build:'pose',height:'pose',celebrate:'celebrate'};
function pvFocus(key){const m=PV_FOCUS[key];if(m&&m!==PV.mode)PV.tmp={mode:m,until:G.time+4};else PV.tmp=null}
function renderPvSeg(){seg($('#pv-mode'),['swing','pose','close'],PV.mode,v=>{PV.mode=v;PV.tmp=null;renderPvSeg()},()=>false,o=>({swing:'🎬 Swing',pose:'🧍 Pose',close:'🔍 Close-up'})[o])}
function drawAvatarPreview(){const cv=$('#cv-preview'),W0=300,H0=380,dpr=cv.width/W0,c=cv.getContext('2d'),L=curPr().look,t=G.time;
  c.setTransform(dpr,0,0,dpr,0,0);const th=drawAvatarStage(c,W0,H0,L,t);
  const mode=PV.tmp&&t<PV.tmp.until?PV.tmp.mode:PV.mode;let P,gh=null;
  if(mode==='swing'){const pp=previewPose(t,L.celebrate);P=pp.P;gh=pp.gh}else if(mode==='celebrate')P=celebratePose(L.celebrate,t%4);else P=poseIdle(t,false);
  let tg={sc:1.42,by:H0-26};if(mode==='close'){const sk=skeleton(poseIdle(0,false),L),sc=3.2;tg={sc,by:H0*.46-sk.head.y*sc}}
  if(!PV.cam)PV.cam={...tg};PV.cam.sc+=(tg.sc-PV.cam.sc)*.18;PV.cam.by+=(tg.by-PV.cam.by)*.18;
  drawGolferOutlined(c,'pv',W0,H0,dpr,L,W0/2,PV.cam.by,PV.cam.sc,P,'driver',gh);
  if(th!=='Classic'){c.setTransform(dpr,0,0,dpr,0,0);label(c,`${ACC_THEMES[th]} ${th} look`,W0/2,16,'#fff',12)}}

/* ===================== LOOP ===================== */
function previewPose(t,style){const T=t%7.2;
  if(T<1.2)return{P:poseIdle(t,false)};if(T<2.1)return{P:poseBack((T-1.2)/.9,false)};if(T<2.35)return{P:poseBack(1,false)};
  if(T<4.4){const u=(T-2.35)/.75,P=poseThrough(u,poseBack(1,false),1,false);const gh=u>.12&&u<.6?[1,2,3,4].map(i=>poseThrough(u-i*.03,poseBack(1,false),1,false)):null;return{P,gh}}
  return{P:celebratePose(style,T-4.4)}}
let last=performance.now();
// One bad frame (a cosmetic drawing error, say) is logged and skipped instead of freezing the game.
function loop(now){requestAnimationFrame(loop);try{loopBody(now)}catch(e){if(!loop.err||now-loop.err>5000){loop.err=now;console.error('[frame]',e)}}}
function loopBody(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;const paused=gamePaused();if(!paused)G.time+=dt;
  if($('#scr-custom').classList.contains('active')&&PROFILES[S.idx])drawAvatarPreview();
  if($('#scr-shop').classList.contains('active'))drawShopPreviews(G.time);
  if($('#scr-custom').classList.contains('active')){const pr=curPr();if(pr)$$('#tab-look canvas[data-cp]').forEach(cv=>{const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,120);drawAccPreview(c,cv.dataset.cp,pr.look[cv.dataset.cp],G.time,pr)})}
  if($('#scr-game').classList.contains('active')){
    if(!paused){updateMeter(dt);
    if(G.phase==='swing'&&G.pending&&G.time-G.sw.t0>=swingDur(G.sw.putt)*.32){const pd=G.pending;G.pending=null;executeShot(pd.power,pd.err)}
    updateAnim(dt);updateParts(dt);updateAmbient(dt);}
    if(NET.on&&G.hd){const p=curP();if(p&&isLocal(p)&&(G.phase==='aim'||G.phase==='meter')&&G.time-NET.lastAim>.1){NET.lastAim=G.time;netSend({t:'aim',pi:G.cur,aim:G.aim,club:G.club,shot:G.shot,mp:G.phase==='meter'?G.meter.phase:0,mv:G.meter.v,mpow:G.meter.power})}}
    const k=1-Math.exp(-dt*3.2);G.cam.x=lerp(G.cam.x,G.camT.x,k);G.cam.y=lerp(G.cam.y,G.camT.y,k);G.cam.s=Math.exp(lerp(Math.log(G.cam.s),Math.log(G.camT.s),k));if(!isFinite(G.cam.s)||!isFinite(G.cam.x)||!isFinite(G.cam.y))G.cam={...G.camT};
    render();drawMeter();drawHudGolfer();
    if(G.finalCanvases)G.finalCanvases.forEach(cn=>{const c=cn.getContext('2d');c.clearRect(0,0,100,130);const p=G.players[+cn.dataset.pi];drawGolfer(c,p.look,50,124,.58,cn.dataset.win==='1'?celebratePose(p.look.celebrate,G.time):poseThrough(1,poseBack(1,false),1,false),'driver')});
  }
}
renderTitleWallet();
cloudBoot();
requestAnimationFrame(loop);

try{socLoop()}catch(e){}
