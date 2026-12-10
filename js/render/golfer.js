// Fairway Legends — Forms (whole-body transformations) and the main drawGolfer entry point.
'use strict';
const FORMS={'8-Bit':{k:'pixel'},'Shadow Walker':{k:'shadow',top:['#0c0818','#1e1b4b','#0c0818']},Tidal:{k:'water',top:['#7dd3fc','#0ea5e9','#0369a1']},'Living Flame':{k:'flame',top:['#fde047','#f97316','#dc2626']},
 'Neon Wireframe':{k:'wire',top:['#0b1d33','#22d3ee','#0b1d33']},Glitch:{k:'glitch',top:['#ff2a6d','#05d9e8','#1e1b4b']},'Cosmic Void':{k:'cosmic',top:['#1e1b4b','#05010f','#2e1065']},Phantom:{k:'phantom',top:['#e0e7ff','#c7d2fe','#a5b4fc']}};
let FORM_BUSY=false;const FCV={};
function fcv(n,w,h){let cv=FCV[n];if(!cv)cv=FCV[n]=document.createElement('canvas');if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
  const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.shadowBlur=0;x.shadowColor='transparent';x.imageSmoothingEnabled=true;x.clearRect(0,0,w,h);return x}
function fSil(x,src,w,h,fill){x.drawImage(src,0,0,w,h,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=fill;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
function fRecolor(x,src,w,h,fill){x.drawImage(src,0,0,w,h,0,0,w,h);x.globalCompositeOperation='color';x.fillStyle=fill;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(src,0,0,w,h,0,0,w,h);x.globalCompositeOperation='source-over'}
function fEdge(src,w,h,d,fill){const s=fcv('s',w,h);fSil(s,src,w,h,fill);const e=fcv('e',w,h);for(let k=0;k<8;k++){const a=k/8*TAU;e.drawImage(s.canvas,0,0,w,h,Math.cos(a)*d,Math.sin(a)*d,w,h)}
  e.globalCompositeOperation='destination-out';e.drawImage(src,0,0,w,h,0,0,w,h);e.globalCompositeOperation='source-over';return e.canvas}
function formTop(L,raw){const F=FORMS[raw&&raw.form];if(!F||!F.top)return L;const[a,b,d]=F.top;return{...L,skin:a,shirt:b,pants:d,shoes:d,hair:b,hatColor:b}}
function drawFormGolfer(c,L,cx,by,sc,P,ct,ghosts,F){
  const m=c.getTransform(),flip=L.hand==='Left'?-1:1;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const X of[cx-125*sc,cx+125*sc])for(const Y of[by-218*sc,by+22*sc]){const dx=m.a*X+m.c*Y+m.e,dy=m.b*X+m.d*Y+m.f;x0=Math.min(x0,dx);x1=Math.max(x1,dx);y0=Math.min(y0,dy);y1=Math.max(y1,dy)}
  x0=Math.floor(x0);y0=Math.floor(y0);const w=Math.min(1800,Math.ceil(x1-x0)+2),h=Math.min(1800,Math.ceil(y1-y0)+2);if(w<4||h<4||!isFinite(w+h))return;
  const ds=Math.hypot(m.a,m.b)*sc,Ls=skinLook(L);
  c.save();c.translate(cx,by);c.scale(sc*flip,sc);if(!GOLFER_NOSHADOW){c.fillStyle='rgba(0,0,0,.25)';ell(c,P.hipX*.3,1,40,6);c.fill();drawAura(c,Ls)}drawPet(c,Ls);c.restore();
  const o=fcv('o',w,h);o.setTransform(m.a,m.b,m.c,m.d,m.e-x0,m.f-y0);const ns=GOLFER_NOSHADOW;FORM_BUSY=true;GOLFER_NOSHADOW=true;
  try{drawGolfer(o,L,cx,by,sc,P,ct,ghosts)}finally{FORM_BUSY=false;GOLFER_NOSHADOW=ns}o.setTransform(1,0,0,1,0,0);
  const gs=(x,fn)=>{x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e-x0,m.f-y0);x.translate(cx,by);x.scale(sc*flip,sc);fn(x);x.restore()};
  let out;try{out=formFx(F,o.canvas,w,h,ds,gs,P,L,x0,y0)}catch(e){out={cv:o.canvas,dy:0}}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(out.cv,0,0,w,h,x0,y0+out.dy,w,h);c.restore()}
function formFx(F,src,w,h,ds,gs,P,L,x0,y0){const t=T_(),f=fcv('f',w,h),k=F.k;let dy=0;
  if(k==='pixel'){const q=Math.max(3,Math.round(ds*3.4)),pw=Math.ceil(w/q),ph=Math.ceil(h/q),p=fcv('p',pw,ph);p.drawImage(src,0,0,w,h,0,0,pw,ph);f.imageSmoothingEnabled=false;for(let i=0;i<3;i++)f.drawImage(p.canvas,0,0,pw,ph,0,0,pw*q,ph*q);
    f.globalCompositeOperation='source-atop';f.fillStyle='rgba(0,0,0,.16)';for(let x=0;x<w;x+=q)f.fillRect(x,0,1,h);for(let y=0;y<h;y+=q)f.fillRect(0,y,w,1);f.globalCompositeOperation='source-over'}
  else if(k==='shadow'){gs(f,x=>{for(let i=0;i<12;i++){const ph=(t*.45+i/12)%1;x.globalAlpha=.4*(1-ph);circ(x,Math.sin(i*2.3+t)*26*(.4+ph),-20-ph*170,7+ph*14,i%2?'#1e1b4b':'#2e1065')}});
    const s=fcv('s2',w,h);fSil(s,src,w,h,'#0b0614');s.globalCompositeOperation='source-atop';s.globalAlpha=.14;s.drawImage(src,0,0,w,h,0,0,w,h);s.globalAlpha=1;s.globalCompositeOperation='source-over';
    f.shadowColor='#7c3aed';f.shadowBlur=10*ds;f.drawImage(s.canvas,0,0,w,h,0,0,w,h);f.shadowBlur=0;
    gs(f,x=>{const S=skeleton(P,skinLook(L));x.globalCompositeOperation='lighter';for(const e of[-4.5,4.5]){const ex=S.head.x+e+2,ey=S.head.y+1,g=x.createRadialGradient(ex,ey,0,ex,ey,5);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(196,181,253,.9)');g.addColorStop(1,'rgba(124,58,237,0)');x.fillStyle=g;x.beginPath();x.arc(ex,ey,5,0,TAU);x.fill()}})}
  else if(k==='flame'){const s=fcv('s2',w,h);fSil(s,src,w,h,'#dc2626');for(let i=4;i>=1;i--){f.globalAlpha=.22+.08*(4-i);f.drawImage(s.canvas,0,0,w,h,Math.sin(t*9+i*1.7)*i*.9*ds,-i*3.2*ds-Math.abs(Math.sin(t*7+i))*2*ds,w,h)}f.globalAlpha=1;
    const r=fcv('r',w,h),g=r.createLinearGradient(0,h,0,0);g.addColorStop(0,'#fff7ae');g.addColorStop(.35,'#fbbf24');g.addColorStop(.7,'#f97316');g.addColorStop(1,'#dc2626');fRecolor(r,src,w,h,g);
    r.globalCompositeOperation='source-atop';r.globalAlpha=.35;r.fillStyle=g;r.fillRect(0,0,w,h);r.globalAlpha=1;r.globalCompositeOperation='source-over';
    f.shadowColor='#f97316';f.shadowBlur=12*ds;f.drawImage(r.canvas,0,0,w,h,0,0,w,h);f.shadowBlur=0;
    gs(f,x=>{x.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const ph=(t*.9+i/14)%1;x.globalAlpha=Math.sin(ph*Math.PI);circ(x,Math.sin(i*2.9+t*2)*24,-10-ph*190,Math.max(.4,2.2-ph*1.4),i%3?'#fb923c':'#fde047')}})}
  else if(k==='water'){const g=f.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bae6fd');g.addColorStop(.5,'#38bdf8');g.addColorStop(1,'#0369a1');fRecolor(f,src,w,h,g);
    f.globalCompositeOperation='destination-in';f.fillStyle='rgba(0,0,0,.8)';f.fillRect(0,0,w,h);
    f.globalCompositeOperation='source-atop';f.strokeStyle='rgba(255,255,255,.4)';f.lineWidth=Math.max(1,1.1*ds);for(let i=0;i<9;i++){const yy=((i*h/9)+t*14*ds)%h;f.beginPath();for(let x=0;x<=w;x+=4){const y2=yy+Math.sin(x/(9*ds)+t*2+i)*2.2*ds;x?f.lineTo(x,y2):f.moveTo(x,y2)}f.stroke()}
    f.globalCompositeOperation='source-over';gs(f,x=>{x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=.7;for(let i=0;i<14;i++){const ph=(t*.35+i/14)%1;x.beginPath();x.arc(Math.sin(i*3.7)*12,-8-ph*165,1.2+(i%3)*.5,0,TAU);x.stroke()}});
    f.drawImage(fEdge(src,w,h,Math.max(1,ds*.9),'rgba(224,242,254,.9)'),0,0,w,h,0,0,w,h)}
  else if(k==='wire'){const hue=185+Math.sin(t*1.5)*25,col=`hsl(${hue},95%,60%)`;fSil(f,src,w,h,'rgba(6,18,36,.55)');
    f.globalCompositeOperation='source-atop';f.globalAlpha=.1;f.drawImage(src,0,0,w,h,0,0,w,h);f.globalAlpha=1;f.strokeStyle=`hsla(${hue},95%,60%,.32)`;f.lineWidth=1;const gz=Math.max(3,4*ds),off=(t*10*ds)%gz;
    for(let y=off;y<h;y+=gz){f.beginPath();f.moveTo(0,y);f.lineTo(w,y);f.stroke()}for(let x=0;x<w;x+=gz*1.5){f.beginPath();f.moveTo(x,0);f.lineTo(x,h);f.stroke()}
    f.fillStyle='rgba(255,255,255,.55)';f.fillRect(0,(t*70*ds)%(h+40)-20,w,Math.max(1.5,2*ds));f.globalCompositeOperation='source-over';
    const e=fEdge(src,w,h,Math.max(1.2,ds*1.1),col);f.shadowColor=col;f.shadowBlur=8*ds;f.drawImage(e,0,0,w,h,0,0,w,h);f.drawImage(e,0,0,w,h,0,0,w,h);f.shadowBlur=0}
  else if(k==='glitch'){const R=mulberry32(Math.floor(t*14)*977+13),jump=R()<.12?(R()-.5)*8*ds:0,r1=fcv('s2',w,h);fSil(r1,src,w,h,'#ff2a6d');const r2=fcv('r',w,h);fSil(r2,src,w,h,'#05d9e8');
    f.globalAlpha=.75;f.drawImage(r1.canvas,0,0,w,h,-2.2*ds+jump,0,w,h);f.drawImage(r2.canvas,0,0,w,h,2.2*ds+jump,0,w,h);f.globalAlpha=1;
    let y=0;while(y<h){const sh=Math.min(h-y,Math.max(2,(3+R()*10)*ds)),dx=R()<.28?(R()-.5)*10*ds:0;f.drawImage(src,0,y,w,sh,dx+jump,y,w,sh);y+=sh}
    f.globalCompositeOperation='source-atop';f.fillStyle='rgba(0,0,0,.18)';for(let yy=0;yy<h;yy+=Math.max(2,2*ds))f.fillRect(0,yy,w,1);if(R()<.2){f.fillStyle='rgba(5,217,232,.35)';f.fillRect(0,R()*h,w,4*ds)}f.globalCompositeOperation='source-over'}
  else if(k==='cosmic'){fSil(f,src,w,h,'#05010f');f.globalCompositeOperation='source-atop';
    const g1=f.createRadialGradient(w*(.35+Math.sin(t*.4)*.1),h*.35,0,w*.35,h*.35,h*.5);g1.addColorStop(0,'rgba(139,92,246,.75)');g1.addColorStop(1,'rgba(139,92,246,0)');f.fillStyle=g1;f.fillRect(0,0,w,h);
    const g2=f.createRadialGradient(w*.65,h*(.7+Math.cos(t*.3)*.08),0,w*.65,h*.7,h*.45);g2.addColorStop(0,'rgba(236,72,153,.55)');g2.addColorStop(1,'rgba(236,72,153,0)');f.fillStyle=g2;f.fillRect(0,0,w,h);
    const T=260,z0=Math.max(1,ds*.6);for(let i=0;i<90;i++){const sx=(((i*97.31+i*i*3.7)%T)-((x0+t*6)%T)+2*T)%T,sy=(((i*57.17+i*i*1.3)%T)-(y0%T)+2*T)%T;f.globalAlpha=.35+.65*(.5+.5*Math.sin(t*3+i));f.fillStyle=i%7?'#ffffff':'#fde68a';const z=(i%5?.8:1.6)*z0;
      for(let ox=sx;ox<w;ox+=T)for(let oy=sy;oy<h;oy+=T)f.fillRect(ox,oy,z,z)}
    f.globalAlpha=1;f.globalCompositeOperation='source-over';const e=fEdge(src,w,h,Math.max(1,ds),'#ddd6fe');f.shadowColor='#a78bfa';f.shadowBlur=10*ds;f.drawImage(e,0,0,w,h,0,0,w,h);f.shadowBlur=0}
  else if(k==='phantom'){dy=Math.sin(t*2)*3*ds;const r=fcv('r',w,h);fRecolor(r,src,w,h,'#c7d2fe');r.globalCompositeOperation='source-atop';r.fillStyle='rgba(224,231,255,.3)';r.fillRect(0,0,w,h);
    r.globalCompositeOperation='destination-in';const g=r.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.6,'rgba(0,0,0,.7)');g.addColorStop(.9,'rgba(0,0,0,0)');r.fillStyle=g;r.fillRect(0,0,w,h);r.globalCompositeOperation='source-over';
    f.globalAlpha=.22;f.drawImage(r.canvas,0,0,w,h,Math.sin(t*1.3)*5*ds,-2*ds,w,h);f.drawImage(r.canvas,0,0,w,h,-Math.sin(t*1.3)*5*ds,2*ds,w,h);f.globalAlpha=1;f.shadowColor='#c7d2fe';f.shadowBlur=10*ds;f.drawImage(r.canvas,0,0,w,h,0,0,w,h);f.shadowBlur=0}
  else f.drawImage(src,0,0,w,h,0,0,w,h);
  return{cv:f.canvas,dy}}
function drawGolfer(c,L,cx,by,sc,P,ct='driver',ghosts){if(!FORM_BUSY&&L&&FORMS[L.form]){drawFormGolfer(c,L,cx,by,sc,P,ct,ghosts,FORMS[L.form]);return}L=skinLook(L);
  const S=skeleton(P,L);CUR_FIN=L.club||'Stock';c.save();c.translate(cx,by);c.scale(sc*(L.hand==='Left'?-1:1),sc);
  if(!GOLFER_NOSHADOW){c.fillStyle='rgba(0,0,0,.25)';ell(c,P.hipX*.3,1,40*Math.max(.6,1+S.J/40),6);c.fill();drawAura(c,L)}
  if(!FORM_BUSY)drawPet(c,L);
  drawBackItem(c,L,S);
  if(ghosts)ghosts.forEach((g,i)=>{const gs=skeleton(g,L);c.globalAlpha=.16-i*.03;drawClub(c,gs.from,gs.ang,ct,0,S.hg)});c.globalAlpha=1;
  const behind=!P.hands&&Math.cos(S.ang)<-.3;
  if(behind)drawClub(c,S.from,S.ang,ct,P.lag||0,S.hg);
  drawLegs(c,L,S);drawTorso(c,L,S,P);
  limb(c,{x:S.head.x,y:S.head.y+8},{x:S.sh.x,y:S.sh.y-2},8.5,10,shade(L.skin,-.08));c.fillStyle='rgba(0,0,0,.14)';ell(c,S.head.x,S.head.y+10.5,6,2.2);c.fill();
  if(L.extra==='Gold Chain'){c.strokeStyle='#e8c35a';c.lineWidth=1.3;c.beginPath();c.arc(S.sh.x,S.sh.y-4,7.5,.25*Math.PI,.75*Math.PI);c.stroke()}
  drawNeckwear(c,L,S);
  drawHead(c,L,S.head,P);
  drawArm(c,L,S.shT,S.eT,S.hT,false,S);drawArm(c,L,S.shL,S.eL,S.hL,true,S);
  if(!behind)drawClub(c,S.from,S.ang,ct,P.lag||0,S.hg);
  const gl=L.glove||'#ffffff';
  if(P.hands){circ(c,S.hT.x,S.hT.y,P.fist?6:5.4,L.skin);if(P.fist){c.strokeStyle=shade(L.skin,-.3);c.lineWidth=.8;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(S.hT.x-3,S.hT.y+k*2);c.lineTo(S.hT.x+3,S.hT.y+k*2);c.stroke()}}
    circ(c,S.hL.x,S.hL.y,5.6,gl);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.6;c.beginPath();c.arc(S.hL.x,S.hL.y,5.6,0,TAU);c.stroke()}
  else{gripHand(c,S.hT,S.ang,L.skin,shade(L.skin,-.3));gripHand(c,S.hL,S.ang,gl,'rgba(0,0,0,.25)',1)}
  c.restore();
}
