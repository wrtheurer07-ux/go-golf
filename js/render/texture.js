// Fairway Legends — Grass and terrain textures.
'use strict';
/* ===================== TEXTURE ===================== */
function buildTexture(h,T,PX=5){
  const c=document.createElement('canvas');c.width=Math.ceil(W*PX);c.height=Math.ceil(h.H*PX);const x=c.getContext('2d');x.scale(PX,PX);
  const r=mulberry32(h.seed*7+3),hi=PX>=3;
  x.fillStyle=T.rough;x.fillRect(0,0,W,h.H);
  for(let i=0;i<W*h.H/900;i++){const px=r()*W,py=r()*h.H,rad=10+r()*30,dark=r()<.5;const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,dark?'rgba(0,0,0,.08)':'rgba(255,255,220,.06)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2)}
  for(let yy=0;yy<h.H;yy+=16){x.fillStyle=(yy/16)%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.03)';x.fillRect(0,yy,W,16)}
  if(hi){x.lineWidth=.22;for(const col of['rgba(0,0,0,.13)','rgba(255,255,255,.08)']){x.strokeStyle=col;x.beginPath();for(let i=0;i<W*h.H/8;i++){const px=r()*W,py=r()*h.H;x.moveTo(px,py);x.lineTo(px+(r()-.5)*.8,py-.5-r()*.7)}x.stroke()}}
  if(T.decor==='flowers'||T.decor==='tropic'){const cols=T.decor==='tropic'?['#ff4f8b','#ffb703','#ff6b35','#ffffff']:['#ffffff','#ffe066','#c9a7ff','#ff9ec4'];for(let i=0;i<70;i++){const px=r()*W,py=r()*h.H,col=pickR(r,cols);for(let k=0;k<6;k++)circ(x,px+(r()-.5)*3,py+(r()-.5)*3,.3,col)}}
  if(T.decor==='scrub'){for(let i=0;i<150;i++){const px=r()*W,py=r()*h.H,rs=.7+r()*1.1;circ(x,px+.5,py+.4,rs,'rgba(60,40,10,.25)');circ(x,px,py,rs,pickR(r,['#7d8a45','#6b7a3a','#8b9450']));circ(x,px-.25*rs,py-.3*rs,rs*.45,'rgba(255,255,200,.18)')}
    for(let i=0;i<70;i++){circ(x,r()*W,r()*h.H,.3+r()*.4,'#a07a52')}}
  if(T.decor==='fescue'){x.lineWidth=.25;for(let i=0;i<500;i++){const px=r()*W,py=r()*h.H;x.strokeStyle=pickR(r,['#c9b76a','#b4a458','#d8c98a']);x.beginPath();for(let k=0;k<5;k++){const ox=px+(r()-.5)*2;x.moveTo(ox,py);x.quadraticCurveTo(ox+.6,py-1,ox+1.1,py-1.8)}x.stroke()}}
  if(T.decor==='petals'){for(let i=0;i<700;i++)circ(x,r()*W,r()*h.H,.22,pickR(r,['#f7bcd2','#fde2ec','#ee93b5']))}
  if(T.decor==='leaves'){for(let i=0;i<900;i++){x.fillStyle=pickR(r,['#d9622b','#e8a33d','#c0392b','#b5651d','#f2c14e']);ell(x,r()*W,r()*h.H,.45,.25,r()*3);x.fill()}}
  if(T.decor==='heather'){for(let i=0;i<90;i++){const px=r()*W,py=r()*h.H,rs=3+r()*6;for(let k=0;k<rs*6;k++)circ(x,px+(r()-.5)*rs*2,py+(r()-.5)*rs*1.4,.35+r()*.3,pickR(r,['#8e5a9b','#a46bb0','#7a4a86','#b88bc4']))}}
  const stroke=(ctx,pts,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()};
  stroke(x,h.cart,4.2,'rgba(0,0,0,.18)');stroke(x,h.cart,3.4,T.path);stroke(x,h.cart,.25,'rgba(255,255,255,.25)');
  h.fairways.forEach(f=>{stroke(x,f.pts,f.w+12,'rgba(0,0,0,.06)');stroke(x,f.pts,f.w+7,T.cut);stroke(x,f.pts,f.w+1.2,shade(T.fair,-.18))});
  const fc=document.createElement('canvas');fc.width=c.width;fc.height=c.height;const fx=fc.getContext('2d');fx.scale(PX,PX);
  h.fairways.forEach(f=>stroke(fx,f.pts,f.w,T.fair));
  fx.globalCompositeOperation='source-atop';
  for(let yy=0;yy<h.H;yy+=10){fx.fillStyle=(yy/10)%2?'rgba(255,255,255,.08)':'rgba(0,0,0,.05)';fx.fillRect(0,yy,W,10)}
  for(let xx=0;xx<W;xx+=10){fx.fillStyle=(xx/10)%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.02)';fx.fillRect(xx,0,10,h.H)}
  x.drawImage(fc,0,0,W,h.H);
  const[tx,ty]=h.tee;x.fillStyle='rgba(0,0,0,.2)';rr(x,tx-7.5,ty-5.2,16.5,14,3);x.fill();x.fillStyle=T.cut;rr(x,tx-8,ty-7,16,14,3);x.fill();x.fillStyle=shade(T.fair,.06);rr(x,tx-7,ty-6,14,12,2);x.fill();
  for(let i=0;i<4;i++){x.fillStyle=i%2?'rgba(255,255,255,.08)':'rgba(0,0,0,.04)';x.fillRect(tx-7,ty-6+i*3,14,3)}
  [[-5,-3],[5,-3]].forEach(([a,b])=>{circ(x,tx+a+.2,ty+b+.3,1,'rgba(0,0,0,.3)');circ(x,tx+a,ty+b,.95,'#e63946');circ(x,tx+a-.3,ty+b-.3,.3,'#fff')});
  h.water.forEach(w=>{
    if(w.ocean){x.fillStyle=T.sand[0];ell(x,w.x,w.y,w.rx+7,w.ry+7,w.r||0);x.fill();x.fillStyle=T.sand[1];ell(x,w.x,w.y,w.rx+2.5,w.ry+2.5,w.r||0);x.fill();
      for(let i=0;i<200;i++){const a=r()*TAU;circ(x,w.x+Math.cos(a)*(w.rx+2+r()*5),w.y+Math.sin(a)*(w.ry+2+r()*5),.15,'rgba(120,100,60,.3)')}}
    else{x.fillStyle=T.shore;ell(x,w.x,w.y,w.rx+1.8,w.ry+1.8,w.r||0);x.fill()}
    const g=x.createRadialGradient(w.x,w.y,1,w.x,w.y,Math.max(w.rx,w.ry));g.addColorStop(0,T.water[1]);g.addColorStop(.75,shade(T.water[0],-.1));g.addColorStop(1,T.water[0]);
    x.fillStyle=g;ell(x,w.x,w.y,w.rx,w.ry,w.r||0);x.fill();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=.4;ell(x,w.x,w.y,w.rx-.4,w.ry-.4,w.r||0);x.stroke();
    if(T.lily&&!w.ocean){x.save();ell(x,w.x,w.y,w.rx-1,w.ry-1,w.r||0);x.clip();for(let i=0;i<Math.min(14,w.rx*w.ry/60);i++){const a=r()*TAU,d=.75+r()*.2;const px=w.x+Math.cos(a)*w.rx*d,py=w.y+Math.sin(a)*w.ry*d,rs=.8+r()*.8;x.fillStyle=pickR(r,['#4f9a3a','#5aa844','#3f8a32']);x.beginPath();x.moveTo(px,py);x.arc(px,py,rs,r()*TAU,r()*TAU+5.6);x.closePath();x.fill();if(r()<.3)circ(x,px,py,.35,pickR(r,['#ffd1e1','#fff']))}x.restore()}
  });
  h.bunkers.forEach(b=>{
    x.fillStyle=shade(T.rough,b.pot?-.3:-.15);ell(x,b.x,b.y,b.rx+(b.pot?1.8:1.3),b.ry+(b.pot?1.8:1.3),b.r||0);x.fill();
    const g=x.createRadialGradient(b.x+.6,b.y+.6,1,b.x,b.y,Math.max(b.rx,b.ry));g.addColorStop(0,T.sand[0]);g.addColorStop(1,T.sand[1]);
    x.fillStyle=g;ell(x,b.x,b.y,b.rx,b.ry,b.r||0);x.fill();
    x.save();ell(x,b.x,b.y,b.rx,b.ry,b.r||0);x.clip();
    x.strokeStyle='rgba(140,110,60,.18)';x.lineWidth=.25;const ra=r()*TAU;x.beginPath();
    for(let k=-14;k<=14;k+=1.1){const cx=b.x+Math.cos(ra+1.57)*k,cy=b.y+Math.sin(ra+1.57)*k;x.moveTo(cx-Math.cos(ra)*16,cy-Math.sin(ra)*16);x.quadraticCurveTo(cx+Math.cos(ra+1.57)*1.2,cy+Math.sin(ra+1.57)*1.2,cx+Math.cos(ra)*16,cy+Math.sin(ra)*16)}x.stroke();
    x.strokeStyle=`rgba(0,0,0,${b.pot?.3:.16})`;x.lineWidth=b.pot?1.6:2.2;ell(x,b.x-.9,b.y-.7,b.rx,b.ry,b.r||0);x.stroke();
    for(let i=0;i<b.rx*b.ry;i++){x.fillStyle='rgba(120,90,40,.15)';x.fillRect(b.x+(r()-.5)*2*b.rx,b.y+(r()-.5)*2*b.ry,.3,.3)}
    x.restore();
  });
  const G0=h.green;
  x.fillStyle='rgba(0,0,0,.08)';ell(x,G0.x+.5,G0.y+.6,G0.rx+3.6,G0.ry+3.6);x.fill();
  x.fillStyle=T.fringe;ell(x,G0.x,G0.y,G0.rx+3,G0.ry+3);x.fill();
  const gg=x.createRadialGradient(G0.x-2,G0.y-2,2,G0.x,G0.y,G0.rx);gg.addColorStop(0,T.green[0]);gg.addColorStop(1,T.green[1]);
  x.fillStyle=gg;ell(x,G0.x,G0.y,G0.rx,G0.ry);x.fill();
  x.save();ell(x,G0.x,G0.y,G0.rx,G0.ry);x.clip();
  for(let i=-40;i<40;i+=2.5){x.fillStyle=Math.round(i/2.5)%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.035)';x.beginPath();x.moveTo(G0.x+i,G0.y-30);x.lineTo(G0.x+i+2.5,G0.y-30);x.lineTo(G0.x+i+14.5,G0.y+30);x.lineTo(G0.x+i+12,G0.y+30);x.fill()}
  for(let gy=G0.y-G0.ry;gy<G0.y+G0.ry;gy+=1.5)for(let gx=G0.x-G0.rx;gx<G0.x+G0.rx;gx+=1.5){const s=slopeAt(h,gx,gy),v=(s.x*(gx-G0.x)+s.y*(gy-G0.y))*.012;x.fillStyle=v>0?`rgba(0,30,0,${Math.min(.12,v)})`:`rgba(255,255,220,${Math.min(.12,-v)})`;x.fillRect(gx,gy,1.5,1.5)}
  x.restore();
  x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=.3;ell(x,G0.x,G0.y,G0.rx,G0.ry);x.stroke();
  return c;
}
