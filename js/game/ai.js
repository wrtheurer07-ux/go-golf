// Fairway Legends — Computer golfers and caddie advice.
'use strict';
/* ===================== AI / CADDIE ===================== */
let pathCache=null;
function pathSamples(){if(pathCache&&pathCache.h===G.hd)return pathCache.s;const s=[],pp=G.hd.path;
  for(let i=0;i<pp.length-1;i++){const[a,b]=[pp[i],pp[i+1]],L=hyp(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=2)s.push({x:a[0]+(b[0]-a[0])*d/L,y:a[1]+(b[1]-a[1])*d/L})}
  pathCache={h:G.hd,s};return s}
function allowed(p,ci){const c=CLUBS[ci];if(c.cat==='putter')return false;if(c.id==='DR'&&p.lie!=='tee')return false;if((p.lie==='bunker'||p.lie==='plugged'||p.lie==='trees')&&c.cat==='woods')return false;return true}
function safeSpot(x,y){const t=terrainAt(x,y);if(t==='water'||t==='ob'||t==='trees')return 1000;let pen=0;for(let k=0;k<8;k++){const a=k/8*TAU,tt=terrainAt(x+Math.cos(a)*8,y+Math.sin(a)*8);if(tt==='water'||tt==='ob')pen+=60;else if(tt==='trees')pen+=12}return pen+(t==='bunker'?40:t==='rough'?20:t==='cut'?6:t==='path'?10:0)}
function caddie(p){
  const h=G.hd,b=p.ball,pin=h.pin,d=dist(b,pin);
  if(p.lie==='green'||(p.lie==='fringe'&&d<22)||(d<5&&p.lie!=='bunker'&&p.lie!=='plugged'))return{ci:PUTTER,target:{x:pin.x,y:pin.y},putt:true};
  const reach=CLUBS.map((c,ci)=>({ci,tot:clubTotal(p,ci,DEF_SHOT)})).filter(r=>allowed(p,r.ci));
  const can=reach.filter(r=>r.tot>=d*.97).sort((a,b)=>a.tot-b.tot);
  if(can.length)return{ci:can[0].ci,target:{x:pin.x,y:pin.y}};
  const best=reach.sort((a,b)=>b.tot-a.tot);
  let bestT=null,bestScore=1e9,bestCi=best[0].ci;
  for(const r of best.slice(0,4)){for(const s of pathSamples()){const ds=dist(b,s);if(ds>r.tot*.98||ds<r.tot*.55)continue;const dp=dist(s,pin);if(dp>d-10)continue;
    const sc=dp+safeSpot(s.x,s.y);if(sc<bestScore){bestScore=sc;bestT=s;bestCi=r.ci}}}
  if(!bestT){const a=angTo(b,pin),L=best[0].tot*.95;bestT={x:b.x+Math.cos(a)*L,y:b.y+Math.sin(a)*L};bestCi=best[0].ci}
  return{ci:bestCi,target:{x:bestT.x,y:bestT.y}};
}
function solve(p,ci,target,windRead,shot=DEF_SHOT){
  const isPutt=CLUBS[ci].cat==='putter';let tgt=target;
  if(isPutt){const a=angTo(p.ball,target);tgt={x:target.x+Math.cos(a)*.6,y:target.y+Math.sin(a)*.6}}
  const dT=dist(p.ball,tgt);let ang=angTo(p.ball,tgt),last=null;
  let pow=isPutt?clamp(dT/PUTT_MAX,.01,1):clamp(dT/clubTotal(p,ci,shot),.08,1);
  for(let k=0;k<8;k++){const r=runShot(p,ci,ang,pow,0,{windScale:windRead,shot});last=r;if(r.res.type==='holed')break;
    const e={x:r.res.x,y:r.res.y},dE=dist(p.ball,e);if(dE<.3){pow=clamp(pow*1.5,.01,1);continue}
    ang+=angDiff(angTo(p.ball,tgt),angTo(p.ball,e));pow=clamp(pow*dT/dE,.01,1)}
  return{ang,pow,treeHit:last?last.res.treeHit:false,res:last?last.res:null};
}
function planShot(p,windRead){
  const plan=caddie(p);let shot={...DEF_SHOT};let sv=solve(p,plan.ci,plan.target,windRead,shot);
  if(plan.ci!==PUTTER&&sv.treeHit){const s2={type:'Punch',shape:0,spin:0};const sv2=solve(p,plan.ci,plan.target,windRead,s2);if(!sv2.treeHit){shot=s2;sv=sv2}
    else{for(const ci of[3,4,5,6]){if(!allowed(p,ci))continue;const sv3=solve(p,ci,plan.target,windRead,s2);if(!sv3.treeHit){shot=s2;sv=sv3;plan.ci=ci;break}}}}
  return{...plan,shot,ang:sv.ang,pow:sv.pow};
}
function caddieAdvice(p){
  if(!G.assist||G.club===PUTTER)return'';
  const full=runShot(p,G.club,G.aim,1,0,{shot:G.shot}),calm=runShot(p,G.club,G.aim,1,0,{shot:G.shot,windScale:0});
  const dx=Math.cos(G.aim),dy=Math.sin(G.aim),vx=full.res.x-calm.res.x,vy=full.res.y-calm.res.y,alongD=vx*dx+vy*dy,crossD=vx*-dy+vy*dx;
  const parts=[];if(isFinite(alongD)&&Math.abs(alongD)>=2)parts.push(`wind ${alongD>0?'adds':'costs'} ~${Math.round(Math.abs(alongD))}y`);if(isFinite(crossD)&&Math.abs(crossD)>=2)parts.push(`pushes it ${Math.round(Math.abs(crossD))}y ${crossD>0?'right':'left'}`);
  let tip=`🧢 Caddie: full ${CLUBS[G.club].name} ${G.shot.type!=='Full'?G.shot.type.toLowerCase()+' ':''}goes ~${Math.round(dist(p.ball,full.res))}y total`;if(parts.length)tip+=`; ${parts.join(', ')}`;
  if(full.res.treeHit)tip+='. ⚠️ That line clips a tree. Try a Punch (2)';else if(full.res.type==='water')tip+='. ⚠️ Full power finds water';else if(full.res.type==='ob')tip+='. ⚠️ Full power goes out of bounds';
  return tip+'.'}
