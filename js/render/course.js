// Fairway Legends — Camera and course rendering.
'use strict';
/* ===================== CAMERA & RENDER ===================== */
const cv=$('#cv-course'),ctx=cv.getContext('2d');let CW=800,CH=600,DPR=1;
// Sizes the canvases to their on-screen size. Runs when the play area itself changes size (window resize,
// phone rotation, the HUD moving), not only on window resize, so the course never stretches.
function resize(){DPR=Math.min(window.devicePixelRatio||1,dprCap());const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;CW=r.width;CH=r.height;
  const w=Math.round(CW*DPR),h=Math.round(CH*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const m=$('#cv-meter'),mr=m.getBoundingClientRect(),mw=Math.round(mr.width*DPR),mh=Math.round(mr.height*DPR);if(mw&&(m.width!==mw||m.height!==mh)){m.width=mw;m.height=mh}
  if(G.hd&&G.phase!=='flight')frameTurn()}
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(()=>resize()).observe($('#game-wrap'));
const VH=()=>Math.max(120,CH-96);
function frameBox(x0,y0,x1,y1,pad){const w=x1-x0+pad*2,h=y1-y0+pad*2;let s=Math.min(Math.max(CW,200)/w,VH()/h,26);if(!isFinite(s)||s<=0)s=1;G.camT={x:(x0+x1)/2,y:(y0+y1)/2,s}}
function frameTurn(){const p=curP(),h=G.hd;if(!p||!h)return;if(G.view){frameBox(0,0,W,h.H,4);return}
  const b=p.ball,d=dist(b,h.pin);let f=h.pin;if(d>270&&G.focus)f=G.focus;
  const dd=dist(b,f),pad=Math.max(G.club===PUTTER?3:14,dd*.2);
  frameBox(Math.min(b.x,f.x),Math.min(b.y,f.y),Math.max(b.x,f.x),Math.max(b.y,f.y),pad)}
const w2s=(x,y)=>[(x-G.cam.x)*G.cam.s+CW/2,(y-G.cam.y)*G.cam.s+VH()/2];
const s2w=(x,y)=>[(x-CW/2)/G.cam.s+G.cam.x,(y-VH()/2)/G.cam.s+G.cam.y];
const SUN={x:.75,y:.55};
function drawTree(c,t,x,y,R,swx,swy){
  const k=t.k,col=t.c;
  if(t.type==='rock'){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+R*.35,y+R*.3,R*1.05,R*.85,.6,0,TAU);c.fill();
    const pts=[];for(let i=0;i<7;i++){const a=i/7*TAU+k*3,rd=R*(.75+((k*97*(i+1))%1)*.3);pts.push([x+Math.cos(a)*rd,y+Math.sin(a)*rd])}
    const g=c.createLinearGradient(x-R,y-R,x+R,y+R);g.addColorStop(0,shade(col,.25));g.addColorStop(1,shade(col,-.35));c.fillStyle=g;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
    c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=Math.max(.5,R*.06);c.beginPath();c.moveTo(x-R*.3,y-R*.2);c.lineTo(x+R*.2,y+R*.1);c.stroke();return}
  const sl=t.h*.09*G.cam.s;c.fillStyle='rgba(0,0,0,.25)';
  if(t.type==='cactus'){c.save();c.translate(x,y);c.rotate(Math.atan2(SUN.y,SUN.x));rr(c,0,-R*.35,sl*1.6+R,R*.7,R*.35);c.fill();c.restore()}
  else{c.beginPath();c.ellipse(x+SUN.x*sl*.6,y+SUN.y*sl*.6,R+sl*.35,R*.9,Math.atan2(SUN.y,SUN.x),0,TAU);c.fill()}
  x+=swx;y+=swy;
  if(t.type==='pine'){for(let L=0;L<3;L++){const sc=[1,.72,.45][L],cl=[shade(col,-.2),col,shade(col,.18)][L];c.fillStyle=cl;c.beginPath();for(let i=0;i<18;i++){const a=i/18*TAU+k*6+L*.2,rd=(i%2?.62:1)*R*sc;c.lineTo(x+Math.cos(a)*rd-L*R*.05,y+Math.sin(a)*rd-L*R*.06)}c.closePath();c.fill()}circ(c,x-R*.12,y-R*.14,R*.1,shade(col,.3))}
  else if(t.type==='gorse'){circ(c,x,y,R,shade(col,-.25));for(let i=0;i<9;i++){const a=i/9*TAU+k*6;circ(c,x+Math.cos(a)*R*.5,y+Math.sin(a)*R*.5,R*.45,i%2?col:shade(col,.1))}for(let i=0;i<10;i++){const a=i*2.4+k*7,d=R*((i*.31+k)%1)*.85;circ(c,x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(.6,R*.1),'#f6d743')}}
  else if(t.type==='cactus'){const ar=k*6;for(const s of[0,2.6]){const ax=x+Math.cos(ar+s)*R*.85,ay=y+Math.sin(ar+s)*R*.85;c.strokeStyle=shade(col,-.1);c.lineWidth=R*.45;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(ax,ay);c.stroke();circ(c,ax,ay,R*.3,shade(col,.08))}
    const g=c.createRadialGradient(x-R*.15,y-R*.15,0,x,y,R*.6);g.addColorStop(0,shade(col,.25));g.addColorStop(1,shade(col,-.2));circ(c,x,y,R*.58,g);
    c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=Math.max(.5,R*.05);for(let i=0;i<8;i++){const a=i/8*TAU;c.beginPath();c.moveTo(x+Math.cos(a)*R*.15,y+Math.sin(a)*R*.15);c.lineTo(x+Math.cos(a)*R*.55,y+Math.sin(a)*R*.55);c.stroke()}
    if(k>.6)circ(c,x,y,R*.16,'#f472b6')}
  else if(t.type==='palm'){for(let i=0;i<9;i++){const a=i/9*TAU+k*6,ex=x+Math.cos(a)*R*1.05,ey=y+Math.sin(a)*R*1.05,px=-Math.sin(a)*R*.26,py=Math.cos(a)*R*.26,mx=(x+ex)/2,my=(y+ey)/2;
      c.fillStyle=i%2?col:shade(col,-.15);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx+px,my+py,ex,ey);c.quadraticCurveTo(mx-px,my-py,x,y);c.fill();c.strokeStyle=shade(col,.25);c.lineWidth=Math.max(.5,R*.04);c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke()}
    circ(c,x,y,R*.2,'#6b4a2b');for(let i=0;i<3;i++){const a=i*2.1+k;circ(c,x+Math.cos(a)*R*.14,y+Math.sin(a)*R*.14,R*.09,'#4a3216')}}
  else{circ(c,x,y,R,shade(col,-.28));for(let i=0;i<7;i++){const a=i/7*TAU+k*6;circ(c,x+Math.cos(a)*R*.45,y+Math.sin(a)*R*.45,R*.55,i%2?col:shade(col,-.08))}
    for(let i=0;i<4;i++){const a=i*1.7+k*4;circ(c,x-R*.28+Math.cos(a)*R*.18,y-R*.3+Math.sin(a)*R*.18,R*.3,shade(col,.14))}circ(c,x-R*.4,y-R*.45,R*.14,shade(col,.32));
    if(t.type==='blossom'){for(let i=0;i<9;i++){const a=i*2.4+k*9,d=R*(.2+((i*.37+k)%1)*.6);circ(c,x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(.6,R*.07),i%3?'#ffffff':'#d9467a')}}}
}
function render(){
  const c=ctx,h=G.hd,T=G.theme;c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle=T.bg;c.fillRect(0,0,CW,CH);if(!h)return;
  const s=G.cam.s,[ox,oy]=w2s(0,0);
  c.imageSmoothingEnabled=true;c.drawImage(h.tex,ox,oy,W*s,h.H*s);
  c.strokeStyle='rgba(255,255,255,.35)';c.setLineDash([6,6]);c.lineWidth=1.5;c.strokeRect(ox,oy,W*s,h.H*s);c.setLineDash([]);
  for(const w of h.water){const[wx,wy]=w2s(w.x,w.y);const R=Math.max(w.rx,w.ry)*s;if(wx+R<0||wx-R>CW||wy+R<0||wy-R>CH)continue;
    c.save();c.beginPath();c.ellipse(wx,wy,w.rx*s,w.ry*s,w.r||0,0,TAU);c.clip();
    const n=Math.min(60,Math.round(w.rx*w.ry/25));c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=Math.max(1,s*.15);
    for(let i=0;i<n;i++){const bx=((i*73.13)%1)*2-1,by=((i*41.71)%1)*2-1;const ph=G.time*.6+i;const px=w.x+bx*w.rx+Math.sin(ph)*1.5+G.windNow.x*.02*((G.time*3+i)%10),py=w.y+by*w.ry+Math.cos(ph*.7)*.8;
      if(terrainAt(px,py)!=='water')continue;const[sx,sy]=w2s(px,py);c.globalAlpha=.15+.25*Math.max(0,Math.sin(G.time*2+i*1.7));const L=s*(1+(i%3)*.5);c.beginPath();c.moveTo(sx-L,sy);c.quadraticCurveTo(sx,sy-L*.35,sx+L,sy);c.stroke()}
    c.globalAlpha=1;
    if(T.koi&&!w.ocean)for(let i=0;i<3;i++){const a=G.time*.25*(i%2?1:-1)+i*2.1,fx=w.x+Math.cos(a)*w.rx*.5,fy=w.y+Math.sin(a)*w.ry*.5,hd=a+(i%2?Math.PI/2:-Math.PI/2);const[sx,sy]=w2s(fx,fy);
      c.save();c.translate(sx,sy);c.rotate(hd);c.globalAlpha=.85;c.fillStyle=i===1?'#ffffff':'#ff7b29';ell(c,0,0,s*1.1,s*.4);c.fill();c.fillStyle=i===1?'#ff7b29':'#ffffff';ell(c,s*.2,0,s*.35,s*.25);c.fill();
      c.beginPath();c.moveTo(-s*1,0);c.lineTo(-s*1.6,-s*.4*Math.sin(G.time*8+i)-s*.3);c.lineTo(-s*1.6,s*.3);c.closePath();c.fill();c.restore()}
    c.restore()}
  if(s>5.5){c.save();const g=h.green;const[gx,gy]=w2s(g.x,g.y);ell(c,gx,gy,(g.rx+3)*s,(g.ry+3)*s);c.clip();const ph=(G.time*1.2)%1;c.lineWidth=Math.max(1,s*.12);
    for(let yy=g.y-g.ry-2;yy<=g.y+g.ry+2;yy+=3)for(let xx=g.x-g.rx-2;xx<=g.x+g.rx+2;xx+=3){const sv=slopeAt(h,xx,yy),sa=Math.atan2(sv.y,sv.x),sm=hyp(sv.x,sv.y);const off=ph*3,[ax,ay]=w2s(xx+Math.cos(sa)*off,yy+Math.sin(sa)*off),L=s*(.35+sm*.6);
      c.strokeStyle=`rgba(255,255,255,${.1+sm*.3})`;c.save();c.translate(ax,ay);c.rotate(sa);c.beginPath();c.moveTo(-L,-L*.7);c.lineTo(0,0);c.lineTo(-L,L*.7);c.stroke();c.restore()}c.restore()}
  for(const t of G.tumbles){const[x,y]=w2s(t.x,t.y),R=t.r*s,hop=Math.abs(Math.sin(G.time*5+t.r))*R*.6;circ(c,x+R*.3,y+R*.25,R,'rgba(0,0,0,.2)');c.save();c.translate(x,y-hop);c.rotate(t.rot);c.strokeStyle='#a0763d';c.lineWidth=Math.max(.6,s*.08);
    for(let i=0;i<7;i++){c.beginPath();c.ellipse(0,0,R,R*.5,i*.45,0,TAU);c.stroke()}c.restore()}
  const sway=Math.min(1,G.windNow.mph/16),wu={x:Math.cos(G.windNow.ang),y:Math.sin(G.windNow.ang)};
  for(const t of h.trees){const[tx,ty]=w2s(t.x,t.y),R=t.r*s;if(tx<-R*3||ty<-R*3||tx>CW+R*3||ty>CH+R*3)continue;
    const amp=(t.type==='rock'||t.type==='cactus'||t.type==='gorse')?0:R*.06*sway*(t.type==='palm'?1.8:1),o=Math.sin(G.time*1.8+t.k*20)*amp+amp*.8;drawTree(c,t,tx,ty,R,wu.x*o,wu.y*o)}
  for(const cl of G.clouds){const[x,y]=w2s(cl.x,cl.y),R=cl.r*s;if(x<-R*2||y<-R*2||x>CW+R*2||y>CH+R*2)continue;
    for(let i=0;i<3;i++){const ox2=(i-1)*R*.55,oy2=Math.sin(i*2+cl.k*6)*R*.2,rr2=R*(i===1?1:.7);const g=c.createRadialGradient(x+ox2,y+oy2,0,x+ox2,y+oy2,rr2);g.addColorStop(0,'rgba(10,25,10,.13)');g.addColorStop(1,'rgba(10,25,10,0)');c.fillStyle=g;c.beginPath();c.arc(x+ox2,y+oy2,rr2,0,TAU);c.fill()}}
  const[px,py]=w2s(h.pin.x,h.pin.y);
  c.fillStyle='#0a0a0a';c.beginPath();c.arc(px,py,Math.max(2.2,CUP_R*s),0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=1;c.stroke();
  const pole=clamp(s*5,16,46);
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.moveTo(px,py);c.lineTo(px+SUN.x*pole*.8,py+SUN.y*pole*.8);c.stroke();
  const pg=c.createLinearGradient(px-1,0,px+1,0);pg.addColorStop(0,'#ffffff');pg.addColorStop(1,'#b8b8b8');c.strokeStyle=pg;c.lineWidth=2.2;c.beginPath();c.moveTo(px,py);c.lineTo(px,py-pole);c.stroke();
  const wd=G.windNow.mph,fl=clamp(pole*.55,10,26),dir=Math.cos(G.windNow.ang)>=0?1:-1,droop=1-Math.min(1,wd/12);
  const fy=(u,top)=>py-pole+(top?0:fl*.5*(1-u*.6))+u*droop*fl*.7+Math.sin(G.time*(4+wd*.4)-u*5)*u*2.5*(.3+wd/15);
  const fgr=c.createLinearGradient(px,0,px+dir*fl,0);fgr.addColorStop(0,'#c1121f');fgr.addColorStop(1,'#ff4d5a');c.fillStyle=fgr;c.beginPath();c.moveTo(px,py-pole);
  for(let k=0;k<=10;k++){const u=k/10;c.lineTo(px+dir*fl*u*(1-droop*.5),fy(u,true))}for(let k=10;k>=0;k--){const u=k/10;c.lineTo(px+dir*fl*u*(1-droop*.5),fy(u,false))}c.closePath();c.fill();
  c.fillStyle='#fff';c.font=`800 ${Math.max(8,fl*.38)}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(G.hole+1,px+dir*fl*.4,fy(.4,true)+fl*.22);
  circ(c,px,py-pole,1.8,'#f2c14e');
  const p=curP();
  if(p&&(G.phase==='aim'||G.phase==='meter'||G.phase==='cpu'||G.phase==='remote')){
    const b=p.ball,isP=G.club===PUTTER,[bx,by]=w2s(b.x,b.y);
    if(isP){const L=Math.min(PUTT_MAX,dist(b,h.pin)+3),[sx2,sy2]=w2s(b.x+Math.cos(G.aim)*L,b.y+Math.sin(G.aim)*L);c.setLineDash([4,4]);c.lineDashOffset=-G.time*20;c.strokeStyle=isLocal(p)?'rgba(255,255,255,.9)':'rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.moveTo(bx,by);c.lineTo(sx2,sy2);c.stroke();c.setLineDash([]);
      if(G.assist&&isLocal(p)&&G.phase==='aim'){if(!G.puttPreview||G.puttPreview.aim!==G.aim){const pw=clamp((dist(b,h.pin)+1)/PUTT_MAX,.01,1);const sim=runShot(p,PUTTER,G.aim,pw,0,{});G.puttPreview={aim:G.aim,pts:sim.pts}}
        const pp=G.puttPreview.pts,n=Math.floor(pp.length*.5);c.fillStyle='rgba(255,240,150,.85)';for(let i=0;i<n;i+=Math.max(2,Math.floor(n/14))){const[x,y]=w2s(pp[i].x,pp[i].y);c.beginPath();c.arc(x,y,Math.max(1.5,s*.08),0,TAU);c.fill()}}}
    else{const carry=clubCarry(p,G.club),sh=G.shot.shape||0,hand=p.look.hand==='Left'?-1:1,lat=sh*.06*carry*hand,dx=Math.cos(G.aim),dy=Math.sin(G.aim);
      c.setLineDash([8,6]);c.lineDashOffset=-G.time*20;c.strokeStyle=isLocal(p)?'rgba(255,255,255,.9)':'rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();
      for(let i=0;i<=24;i++){const t=i/24,tc=Math.pow(t,1.7),[x,y]=w2s(b.x+dx*carry*t-dy*lat*tc,b.y+dy*carry*t+dx*lat*tc);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.setLineDash([]);
      const[sx2,sy2]=w2s(b.x+dx*carry-dy*lat,b.y+dy*carry+dx*lat);const R=Math.max(6,clamp(carry*.05,3,12)*s),pu=1+Math.sin(G.time*4)*.06;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.arc(sx2,sy2,R*pu,0,TAU);c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(sx2,sy2,R*.55,0,TAU);c.stroke();circ(c,sx2,sy2,3,'#fff');
      label(c,`${Math.round(carry)}y carry`,sx2,sy2-R-10)}
    const dpin=dist(b,h.pin);label(c,isP?`${(dpin*3).toFixed(0)} ft`:`${Math.round(dpin)}y`,px,py-pole-12,'#f2c14e');
  }
  G.players.forEach(q=>{if(q.holed||q===p)return;drawBall(c,q,q.ball,0);const[x,y]=w2s(q.ball.x,q.ball.y);label(c,q.name.split(' ')[0],x,y-14,'#ddd',10)});
  if(p&&!p.holed){
    const stand=G.shotFrom||p.ball,a=G.shotFrom?G.lastAim:G.aim;drawTopGolfer(c,p,stand,a,currentPose(),clubType(G.club));
    if(G.trail.length>1)drawTrailLine(c,G.trail.map(q=>{const[x,y]=w2s(q.x,q.y);return[x,y-q.z*s*.35]}),p.look.trail,G.time,Math.max(1.5,s*.25));
    drawBall(c,p,p.ball,p.ball.z||0);
  }else if(p&&p.holed&&G.sw.mode==='celebrate'){drawTopGolfer(c,p,G.shotFrom||h.pin,G.lastAim,currentPose(),clubType(G.club))}
  drawParts(c);
  for(const b of G.birds){for(let i=0;i<b.n;i++){const ox2=-Math.sign(b.vx)*Math.ceil(i/2)*14,oy2=(i%2?1:-1)*Math.ceil(i/2)*10,x=b.x+ox2,y=b.y+oy2,fl2=Math.sin(G.time*11+i+b.ph)*5;
    c.fillStyle='rgba(0,0,0,.15)';c.fillRect(x+30,y+40,5,2);c.strokeStyle=T.amb==='gulls'?'#f8f8f8':'#1d2a1d';c.lineWidth=2;c.beginPath();c.moveTo(x-7,y+fl2);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+3,y-3,x+7,y+fl2);c.stroke()}}
  const ux=Math.cos(G.windNow.ang),uy=Math.sin(G.windNow.ang);c.strokeStyle='rgba(255,255,255,.09)';c.lineWidth=1.3;c.beginPath();for(const st of G.streaks){c.moveTo(st.x,st.y);c.lineTo(st.x-ux*st.l,st.y-uy*st.l)}c.stroke();
  if(G.weather==='Rain'){c.fillStyle='rgba(20,35,60,.2)';c.fillRect(0,0,CW,CH);c.strokeStyle='rgba(200,220,255,.35)';c.lineWidth=1;c.beginPath();for(const d of G.rain){c.moveTo(d.x,d.y);c.lineTo(d.x-G.windNow.x*.6,d.y-14)}c.stroke()}
  else if(G.weather==='Overcast'){c.fillStyle='rgba(50,60,70,.16)';c.fillRect(0,0,CW,CH)}
  else if(G.weather==='Sunny'){const sg=c.createRadialGradient(0,0,0,0,0,Math.max(CW,CH));sg.addColorStop(0,'rgba(255,240,190,.1)');sg.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=sg;c.fillRect(0,0,CW,CH)}
  const vg=c.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*.35,CW/2,CH/2,Math.max(CW,CH)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=vg;c.fillRect(0,0,CW,CH);
  drawMinimap(c);
}
function drawMinimap(c){const h=G.hd;if(!h||CW<640)return;const mw=96,ms=mw/W,mh=h.H*ms,x0=CW-mw-12,y0=12;
  c.save();c.globalAlpha=.92;c.fillStyle='rgba(0,0,0,.45)';rr(c,x0-5,y0-5,mw+10,mh+10,8);c.fill();c.drawImage(h.tex,x0,y0,mw,mh);
  c.fillStyle='rgba(20,60,20,.8)';for(const t of h.trees)c.fillRect(x0+t.x*ms-.8,y0+t.y*ms-.8,1.6,1.6);
  const[vx0,vy0]=s2w(0,0),[vx1,vy1]=s2w(CW,CH);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.strokeRect(x0+clamp(vx0,0,W)*ms,y0+clamp(vy0,0,h.H)*ms,(clamp(vx1,0,W)-clamp(vx0,0,W))*ms,(clamp(vy1,0,h.H)-clamp(vy0,0,h.H))*ms);
  circ(c,x0+h.pin.x*ms,y0+h.pin.y*ms,2.2,'#e63946');
  G.players.forEach(q=>{if(!q.holed)circ(c,x0+q.ball.x*ms,y0+q.ball.y*ms,2.2,q.look.ball)});c.restore()}
const TRAIL_GLYPH={Thunder:1,Snowfall:1,Hearts:1,Bats:1,Confetti:1,Bubbles:1,'Music Notes':1,Money:1,Stars:1,'Shooting Stars':1,'Crown Jewels':1,Glitch:1,Sakura:1,'Rocket Fuel':1,'Gold Dust':1,Ember:1,'8-Bit':1,Sprinkles:1,Leaves:1,Feathers:1,Prism:1,'Chrome Sparks':1,'Gold Rush':1};
function trailGlyph(c,st,x,y,s,i,t){
 if(st==='Thunder'){if(i%3===0){c.fillStyle='#fde047';c.beginPath();c.moveTo(x+s*.3,y-s*1.2);c.lineTo(x-s*.5,y+s*.1);c.lineTo(x,y+s*.1);c.lineTo(x-s*.3,y+s*1.2);c.lineTo(x+s*.6,y-s*.2);c.lineTo(x+s*.1,y-s*.2);c.closePath();c.fill()}else circ(c,x,y,s*.75,i%2?'rgba(129,140,248,.75)':'rgba(224,231,255,.9)')}
 else if(st==='Snowfall'){c.strokeStyle='#e0f2fe';c.lineWidth=Math.max(.6,s*.22);flakeP(c,x,y,s)}
 else if(st==='Hearts'){heartP(c,x,y,s*.8);c.fillStyle=i%2?'#f43f5e':'#f9a8d4';c.fill()}
 else if(st==='Bats'){batP(c,x,y,s*.9,Math.sin(t*14+i)*.25);c.fillStyle='#1e1b2e';c.fill()}
 else if(st==='Confetti'){c.save();c.translate(x,y);c.rotate(i+t*4);c.fillStyle=`hsl(${(i*57)%360},90%,60%)`;c.fillRect(-s*.6,-s*.25,s*1.2,s*.5);c.restore()}
 else if(st==='Music Notes'||st==='Money'){c.font=`${s*2.1}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(st==='Money'?(i%2?'💵':'💰'):(i%2?'🎵':'🎶'),x,y)}
 else if(st==='Chrome Sparks'){starP(c,x,y,s,s*.32,4);c.fillStyle=i%2?'#e2e8f0':'#ffffff';c.fill()}
 else if(st==='Gold Rush'){circ(c,x,y,s*.85,'#d4a017');circ(c,x,y,s*.62,'#f2c14e');c.fillStyle='rgba(255,255,255,.7)';ell(c,x-s*.2,y-s*.25,s*.22,s*.12,-.5);c.fill()}
 else if(st==='Leaves'){c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=['#65a30d','#ca8a04','#ea580c'][i%3];c.beginPath();c.ellipse(0,0,s,s*.45,0,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=Math.max(.3,s*.08);c.beginPath();c.moveTo(-s,0);c.lineTo(s,0);c.stroke();c.restore()}
 else if(st==='Feathers'){c.save();c.translate(x,y);c.rotate(Math.sin(t*3+i)*.8+.6);c.fillStyle=i%2?'#f8fafc':'#e0e7ff';c.beginPath();c.ellipse(0,0,s*1.2,s*.4,0,0,TAU);c.fill();c.strokeStyle='#94a3b8';c.lineWidth=Math.max(.3,s*.08);c.beginPath();c.moveTo(-s*1.3,0);c.lineTo(s*1.1,0);c.stroke();c.restore()}
 else if(st==='Prism'){circ(c,x,y,s*.8,`hsla(${(i*30+t*200)%360},95%,72%,.85)`);circ(c,x,y,s*.3,'#ffffff')}
 else if(st==='Ember'){circ(c,x,y,s*.9,i%3?'rgba(220,38,38,.7)':'#fb923c');circ(c,x,y,s*.35,'#fde68a')}
 else if(st==='8-Bit'){c.fillStyle=`hsl(${(i*40+t*150)%360},95%,60%)`;c.fillRect(x-s*.6,y-s*.6,s*1.2,s*1.2)}
 else if(st==='Sprinkles'){c.save();c.translate(x,y);c.rotate(i*1.7);c.fillStyle=['#f43f5e','#facc15','#38bdf8','#a3e635'][i%4];c.fillRect(-s*.8,-s*.22,s*1.6,s*.44);c.restore()}
 else if(st==='Glitch'){c.fillStyle=i%2?'#22d3ee':'#e879f9';const o=Math.sin(t*30+i)>.6?s:0;c.fillRect(x-s*.6+o,y-s*.6,s*1.2,s*1.2)}
 else if(st==='Sakura'){c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=i%2?'#f9a8d4':'#fbcfe8';c.beginPath();c.ellipse(0,0,s,s*.5,0,0,TAU);c.fill();c.restore()}
 else if(st==='Rocket Fuel'){circ(c,x,y,s*1.1,i%3?'rgba(148,163,184,.55)':'#fb923c');circ(c,x,y,s*.45,'#fde047')}
 else if(st==='Gold Dust'){starP(c,x,y,s*.9,s*.3,4);c.fillStyle=i%3?'#fde047':'#c084fc';c.fill()}
 else if(st==='Shooting Stars'){const h=(i*25+t*160)%360;c.strokeStyle=`hsla(${h},95%,70%,.55)`;c.lineWidth=s*.35;c.beginPath();c.moveTo(x-s*2.4,y+s*1.2);c.lineTo(x,y);c.stroke();starP(c,x,y,s*1.1,s*.45,5);c.fillStyle=`hsl(${h},95%,75%)`;c.fill();circ(c,x,y,s*.3,'#fff')}
 else if(st==='Crown Jewels'){if(i%4===0){starP(c,x,y,s*1.1,s*.5,4);c.fillStyle='#fde047';c.fill()}else{const col=['#dc2626','#16a34a','#2563eb'][i%3];c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.75,y);c.lineTo(x,y+s);c.lineTo(x-s*.75,y);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#fde047';c.lineWidth=s*.2;c.stroke();circ(c,x-s*.2,y-s*.3,s*.18,'rgba(255,255,255,.8)')}}
 else if(st==='Stars'){starP(c,x,y,s*.95);c.fillStyle=i%3?'#fde047':'#fff7c2';c.fill()}
 else if(st==='Bubbles'){c.strokeStyle='rgba(186,230,253,.9)';c.lineWidth=Math.max(.5,s*.15);c.beginPath();c.arc(x,y,s*.7,0,TAU);c.stroke();circ(c,x-s*.25,y-s*.25,s*.15,'rgba(255,255,255,.9)')}}
function drawTrailLine(c,pts,style,t,lw){
  if(pts.length<2)return;c.lineCap='round';c.lineJoin='round';
  if(style==='Rainbow'){for(let i=1;i<pts.length;i++){c.strokeStyle=`hsla(${(i*14+t*200)%360},90%,62%,${i/pts.length})`;c.lineWidth=lw*1.8;c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke()}return}
  if(style==='Fire'||style==='Comet'){const cols=style==='Fire'?[[lw*3.5,'rgba(255,90,0,.25)'],[lw*2,'rgba(255,150,0,.55)'],[lw*.9,'rgba(255,240,150,.9)']]:[[lw*4,'rgba(120,180,255,.2)'],[lw*2.2,'rgba(165,243,252,.5)'],[lw*.9,'rgba(255,255,255,.95)']];for(const[w,col]of cols){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}return}
  if(style==='Lightning'){c.strokeStyle='rgba(180,200,255,.35)';c.lineWidth=lw*3;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.strokeStyle='#fffbe0';c.lineWidth=lw*.9;c.beginPath();pts.forEach((q,i)=>{const j=(i%2?1:-1)*lw*2*Math.sin(t*40+i);i?c.lineTo(q[0]+j,q[1]-j):c.moveTo(q[0],q[1])});c.stroke();return}
  if(style==='Candy Cane'){for(let i=1;i<pts.length;i++){c.strokeStyle=(Math.floor(i/2+t*6)%2)?'#dc2626':'#f8fafc';c.lineWidth=lw*1.6;c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke()}return}
  if(TRAIL_GLYPH[style]){c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=lw*.7;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();const n=pts.length,step=Math.max(2,Math.round(n/40));for(let i=n-1;i>=0;i-=step){const q=pts[i],a=i/n,sz=lw*(1.6+a*1.4);c.globalAlpha=Math.min(1,a*1.5);trailGlyph(c,style,q[0]+Math.sin(i*1.7+t*3)*lw,q[1]+Math.cos(i*2.3+t*2)*lw,sz,i,t)}c.globalAlpha=1;return}
  for(let i=1;i<pts.length;i++){c.strokeStyle=style==='Sparkle'?`rgba(255,247,194,${i/pts.length*.8})`:`rgba(255,255,255,${i/pts.length*.6})`;c.lineWidth=lw;c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke()}
}
function label(c,t,x,y,col='#fff',fs=12){c.font=`700 ${fs}px system-ui,sans-serif`;const w=c.measureText(t).width+10;c.fillStyle='rgba(0,0,0,.6)';rr(c,x-w/2,y-fs/2-4,w,fs+8,6);c.fill();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
function drawBallAt(c,x,y,r,col,des){if(des&&BALL_BASE[des])col=BALL_BASE[des];const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.35,col);g.addColorStop(1,shade(col,-.35));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.8;c.stroke();
  if(des&&des!=='Plain'){c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();ballDesign(c,des,x,y,r);c.restore();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.8;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();return}
  if(r>3.5){c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<5;i++){const a=i*1.3;c.beginPath();c.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.12,0,TAU);c.fill()}}}
function drawBall(c,p,b,z){const s=G.cam.s,[x,y]=w2s(b.x,b.y),r=Math.max(2.8,s*.3)*(1+z/45);
  if(z>.2){const sr=Math.max(2.5,s*.3);c.fillStyle=`rgba(0,0,0,${clamp(.35-z/120,.1,.35)})`;c.beginPath();c.ellipse(x+z*s*.12,y+z*s*.05,sr*(1+z/60),sr*.7*(1+z/60),0,0,TAU);c.fill()}
  else{c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+r*.35,y+r*.3,r,r*.7,0,0,TAU);c.fill()}
  drawBallAt(c,x,y-z*s*.35,r,p.look.ball,p.look.design)}
function drawTopGolfer(c,p,b,aim,P,ct){
  const s=G.cam.s,k=Math.max(s*1.25,20),[bx,by]=w2s(b.x,b.y),lefty=p.look.hand==='Left'?-1:1,pxv=-Math.sin(aim)*lefty,pyv=Math.cos(aim)*lefty;
  const L=formTop(skinLook(p.look),p.look),B=BUILD[L.build]||BUILD.Average,gx=bx-pxv*k*.95,gy=by-pyv*k*.95,J=P.jump||0,js=1-J/80;
  c.save();c.translate(gx,gy);c.rotate(aim);c.scale(1,lefty);
  c.fillStyle='rgba(0,0,0,.22)';ell(c,k*.18,k*.14,k*.55,k*.34);c.fill();
  {const A=AURA[L.aura];if(A){const t=T_(),pu=.6+Math.sin(t*3)*.4,cc=A.rb?`hsla(${(t*140)%360},95%,65%,`:hexRgba(A.c,1).replace(/,1\)$/,',');c.save();const rg=c.createRadialGradient(0,0,k*.1,0,0,k*1.05);rg.addColorStop(0,cc+(.55*pu)+')');rg.addColorStop(1,cc+'0)');c.fillStyle=rg;c.beginPath();c.arc(0,0,k*1.05,0,TAU);c.fill();
    if(A.m){c.setLineDash([k*.25,k*.18]);c.lineDashOffset=-t*k;c.strokeStyle=cc+'.9)';c.lineWidth=Math.max(1.5,k*.06);c.beginPath();c.arc(0,0,k*.8,0,TAU);c.stroke();c.setLineDash([])}c.restore()}}
  c.scale(js,js);const heel=P.heel||0;
  c.fillStyle=L.shoes;ell(c,k*.3,k*.05,k*.14,k*.08);c.fill();ell(c,-k*.3+heel*k*.12,k*.05,k*.14*(1-heel*.35),k*.08);c.fill();
  c.fillStyle=L.pants;ell(c,k*(P.hipX/60),k*.02,k*.3*B.waist,k*.14*B.waist);c.fill();
  let hx,hy,ca;
  if(P.hands){ca=Math.PI/2+P.clubAng*.62;hx=k*.38;hy=k*.18}
  else{const ha=Math.PI/2+P.a*.62,hr=k*.42*(P.R/52);hx=Math.cos(ha)*hr;hy=Math.sin(ha)*hr;ca=Math.PI/2+(P.a+P.cock)*.62}
  const cl=k*(ct==='putter'?.5:.56),tx=hx+Math.cos(ca)*cl,ty=hy+Math.sin(ca)*cl;
  c.strokeStyle='#cfd3d8';c.lineWidth=Math.max(1.2,k*.05);c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.lineTo(tx,ty);c.stroke();
  c.fillStyle=ct==='driver'||ct==='wood'?'#1f2937':'#9ca3af';ell(c,tx,ty,k*.09,k*.06,ca);c.fill();
  const tr=P.turn*.9;c.save();c.rotate(tr);
  const sx=k*.42*B.sh;c.strokeStyle=L.skin;c.lineWidth=k*.1*B.limb;c.beginPath();
  if(P.hands){c.moveTo(-sx,0);c.lineTo(-sx-k*.15,-k*.25);c.moveTo(sx,0);c.lineTo(sx+k*.05,k*.2)}else{const lx=hx*Math.cos(-tr)-hy*Math.sin(-tr),ly=hx*Math.sin(-tr)+hy*Math.cos(-tr);c.moveTo(-sx*.9,0);c.lineTo(lx,ly);c.moveTo(sx*.9,0);c.lineTo(lx,ly)}c.stroke();
  const sg=c.createLinearGradient(0,-k*.2,0,k*.2);sg.addColorStop(0,shade(L.shirt,.15));sg.addColorStop(1,shade(L.shirt,-.15));c.fillStyle=sg;ell(c,0,0,sx,k*.21*B.waist);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;c.stroke();
  c.restore();
  circ(c,hx,hy,k*.07,L.glove||'#fff');
  c.save();c.rotate(-(P.look||0)*.6);
  const HAT_TOP={Crown:'#f2c14e',Panama:'#efe3c2','Santa Hat':'#dc2626','Elf Hat':'#16a34a','Witch Hat':'#2b1b3d','Top Hat':'#111827','Straw Hat':'#e9c46a','Pirate Hat':'#111827','Viking Helmet':'#9ca3af',Leprechaun:'#15803d'},NOCOVER=['None','Headband','Antlers','Devil Horns','Bunny Ears','Flower Crown','Halo','Cat Ears'];
  const hc=!NOCOVER.includes(L.hat)?(HAT_TOP[L.hat]||L.hatColor):(L.hairStyle==='Bald'?L.skin:L.hair);
  if(L.hairStyle==='Afro'&&(L.hat==='None'||L.hat==='Headband'))circ(c,0,0,k*.25,L.hair);
  if(['Bucket','Fedora','Cowboy','Panama','Straw Hat','Witch Hat','Pirate Hat','Wizard Hat'].includes(L.hat))circ(c,0,0,k*.28,shade(HAT_TOP[L.hat]||L.hatColor,-.2));
  circ(c,0,0,k*.18,hc);
  if(['Cap','Visor','Flat Cap'].includes(L.hat)){c.fillStyle=shade(L.hatColor,-.25);ell(c,0,k*.2,k*.12,k*.07);c.fill()}
  if(L.hat==='Beanie'||L.hat==='Tam')circ(c,0,0,k*.06,L.hat==='Tam'?'#e63946':'#fff');
  c.restore();c.restore();
}
