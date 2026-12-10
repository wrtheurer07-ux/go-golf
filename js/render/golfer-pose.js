// Fairway Legends — Golfer skeleton, poses, swing keyframes and club drawing.
'use strict';
/* ===================== GOLFER ANIMATION ===================== */
const KN=['t','a','cock','hipX','lean','turn','R','kLd','kT','heel','look','bend'];
const KF_FULL=[
 [0,   0,    .12, 0,  0,   0,   54, 0, 0, 0, 0, 1],
 [.2,  .75,  .32,-2,  0,   .3,  53, 2, 0, 0, 0, 1],
 [.45, 2.2,  1.4,-4, -.03, .85, 47, 6, 0, 0, 0,.95],
 [.57, 1.1,  1.35,3,  0,   .35, 51, 2, 1, 0, 0,.97],
 [.65,-.04,  .04, 5,  .02,-.12, 55, 0, 2, .15,.2, 1],
 [.76,-1.25,-.35, 7,  .06,-.55, 52, 0, 4, .55,.6,.7],
 [1,  -2.45,-1.45,9,  .13,-.9,  46, 0, 7, 1, 1,.12]];
const KF_PUTT=[
 [0,0,0,0,0,0,55,0,0,0,0,1.2],
 [.45,.34,0,-.4,0,.04,55,0,0,0,0,1.2],
 [.65,0,0,0,0,0,55,0,0,0,0,1.2],
 [1,-.4,0,.4,0,-.04,55,0,0,0,.5,1.2]];
function kf(K,t){t=clamp(t,0,1);let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const A=K[i],B=K[i+1];const u=smooth(clamp((t-A[0])/(B[0]-A[0]),0,1));const P={};KN.forEach((k,j)=>{P[k]=lerp(A[j],B[j],u)});return P}
function mixP(A,B,u){const P={...B};KN.forEach(k=>{P[k]=lerp(A[k],B[k],u)});return P}
function poseIdle(t,putt){const P=kf(putt?KF_PUTT:KF_FULL,0);const w=Math.sin(t*9)*Math.pow(Math.max(0,Math.sin(t*1.9)),6)*(putt?.06:.2);P.a+=w;P.cock+=w*.8;P.slump=Math.sin(t*2.1)*.6;P.look=Math.pow(Math.max(0,Math.sin(t*.9)),10)*.9;return P}
function poseBack(v,putt){const P=kf(putt?KF_PUTT:KF_FULL,.45*clamp(v,0,1));if(v>1){P.a+=(v-1)*2;P.cock+=(v-1)*1.5;P.turn+=(v-1)}return P}
function poseThrough(u,back,power,putt){
  const K=putt?KF_PUTT:KF_FULL,imp=.32;u=clamp(u,0,1);back=back||poseBack(power,putt);
  if(u<imp){const k=u/imp,I=kf(K,.65),P=mixP(back,I,k*k);P.cock=lerp(back.cock,I.cock,Math.pow(k,3.5));P.lag=putt?0:Math.sin(k*Math.PI)*clamp(power,0,1);return P}
  const s=putt?clamp(power*1.3,.2,1):.4+.6*clamp(power,0,1.1);const P=kf(K,.65+(u-imp)/(1-imp)*.35);
  ['a','cock','hipX','lean','turn','kT','heel','look'].forEach(k=>P[k]*=s);P.bend=1+(P.bend-1)*s;P.lag=0;return P}
function celebratePose(style,t){
  const P=kf(KF_FULL,0);P.mouth='open';P.bend=.1;P.R=54;
  if(style==='Arms Up'){const b=Math.abs(Math.sin(t*6));P.jump=-b*12;P.hands={lead:[6,-58],trail:[-6,-58]};P.clubHand='lead';P.clubAng=Math.PI+Math.sin(t*6)*.3;P.kLd=-b*3;P.kT=b*3}
  else if(style==='Shimmy'){const s=Math.sin(t*10);P.hipX=s*6;P.lean=Math.sin(t*10+1)*.05;P.hands={lead:[10,22+s*14],trail:[-10,22-s*14]};P.clubHand='lead';P.clubAng=-1.5+Math.sin(t*5)*.4;P.kLd=3+s*3;P.kT=3-s*3;P.jump=-Math.abs(Math.sin(t*10))*3;P.look=(s+1)/2}
  else if(style==='Club Twirl'){P.hands={lead:[24,10],trail:[-6,52]};P.clubHand='lead';P.clubAng=t*13;P.jump=-Math.abs(Math.sin(t*6.5))*4;P.look=1}
  else if(style==='Bow'){const b=(Math.sin(t*2.4-1.2)+1)/2;P.bend=.1+b*1.9;P.headDown=b>.5?1:0;P.mouth=b>.5?null:'open';P.hands={lead:[-12,40],trail:[12,40]};P.clubHand='lead';P.clubAng=.5}
  else if(style==='Hat Tip'){const tip=Math.max(0,Math.sin(t*3));P.hands={lead:[-12,-34-tip*4],trail:[-2,56]};P.clubHand='trail';P.clubAng=.15;P.mouth=null;P.look=.4;P.hatLift=tip*4}
  else if(style==='Dab'){const b=Math.min(1,(t%1.6)*5);P.hands={lead:[40*b+6*(1-b),-32*b+40*(1-b)],trail:[34*b-6*(1-b),-22*b+40*(1-b)]};P.clubHand='lead';P.clubAng=Math.PI*1.25;P.headDown=b>.7?1:0;P.look=1;P.mouth=b>.7?null:'open';P.lean=-.04*b}
  else if(style==='Robot'){const ph=Math.floor(t*3.5)%4,pos=[[[30,0],[-14,40]],[[14,-30],[-30,0]],[[30,0],[-30,0]],[[14,40],[-14,-30]]][ph];P.hands={lead:pos[0],trail:pos[1]};P.clubHand='lead';P.clubAng=[-.2,Math.PI,-.2,.1][ph];P.look=[0,1,0,-1][ph]*.8;P.mouth=null;P.hipX=[0,2,0,-2][ph]}
  else if(style==='Salute'){const q=Math.min(1,(t%2.5)*3);P.hands={lead:[6,54],trail:[-12+q*18,30-q*66]};P.clubHand='lead';P.clubAng=-.15;P.mouth=null;P.look=.3}
  else if(style==='Make It Rain'){const ph=(t*3)%1,up=ph<.5;P.hands={lead:[6,54],trail:[up?-24:-4,up?-30:-10]};P.clubHand='lead';P.clubAng=-.15;P.mouth='open';P.look=-.4;P.jump=-Math.abs(Math.sin(t*6))*2}
  else if(style==='Wave'){const w=Math.sin(t*9);P.hands={lead:[6,54],trail:[-16+w*7,-44]};P.clubHand='lead';P.clubAng=-.15;P.look=.5;P.mouth='open'}
  else if(style==='Jumping Jacks'){const q=(Math.sin(t*8)+1)/2;P.hands={lead:[12+q*18,40-q*96],trail:[-12-q*18,40-q*96]};P.clubHand='lead';P.clubAng=-.2+q*(Math.PI+.2);P.jump=-q*10;P.kLd=4-q*3;P.kT=4-q*3;P.mouth='open'}
  else if(style==='Spin'){const a=t*7,cs=Math.cos(a);P.hands={lead:[30*cs,-6],trail:[-30*cs,-6]};P.clubHand='lead';P.clubAng=t*10;P.look=Math.sin(a);P.hipX=Math.sin(a)*3;P.jump=-Math.abs(Math.sin(t*3.5))*5;P.mouth='open'}
  else if(style==='Flex'){const q=(Math.sin(t*5)+1)/2;P.hands={lead:[10,-24-q*5],trail:[-10,-24-q*5]};P.clubHand='trail';P.clubAng=Math.PI*.85;P.mouth='open';P.jump=-q*2;P.fist=true}
  else{const pump=Math.abs(Math.sin(t*7));P.hands={lead:[6,54],trail:[0,-20-pump*20]};P.clubHand='lead';P.clubAng=-.15;P.kT=2;P.lean=-.03;P.fist=true;P.jump=-pump*2}
  return P}
function sadPose(t){const P=kf(KF_FULL,0);P.a=0;P.cock=.02;P.R=56;P.mouth='frown';P.headDown=1;P.slump=4;P.bend=.6;P.headShake=t<1.6?Math.sin(t*9)*2.5*(1-t/1.6):0;return P}
const dirA=a=>({x:-Math.sin(a),y:Math.cos(a)});
function ik(s,h,L1,L2){let dx=h.x-s.x,dy=h.y-s.y,d=hyp(dx,dy)||.01;const mx=L1+L2-.3;if(d>mx){h={x:s.x+dx/d*mx,y:s.y+dy/d*mx};dx=h.x-s.x;dy=h.y-s.y;d=mx}
  const a=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a)),cx=s.x+dx*a/d,cy=s.y+dy*a/d,px=-dy/d,py=dx/d;
  const e1={x:cx+px*hh,y:cy+py*hh},e2={x:cx-px*hh,y:cy-py*hh};return{h,e:e1.y>e2.y?e1:e2}}
const HEIGHT={Short:.93,Average:1,Tall:1.07};
const BUILD={Slim:{sh:.9,waist:.85,limb:.88},Average:{sh:1,waist:1,limb:1},Athletic:{sh:1.12,waist:.95,limb:1.08},Heavy:{sh:1.1,waist:1.35,limb:1.15}};
function skeleton(P,L){
  const hg=HEIGHT[L.height]||1,B=BUILD[L.build]||BUILD.Average,J=P.jump||0,heel=P.heel||0,bend=P.bend??1;
  const hip={x:P.hipX,y:-92*hg+J+bend*3};
  const sh={x:P.hipX*.55-P.lean*60,y:hip.y-50*hg*(1-.13*bend)+(P.slump||0)};
  const w=19*B.sh*(1-.25*Math.abs(P.turn));
  const shT={x:sh.x-w,y:sh.y-P.turn*3},shL={x:sh.x+w,y:sh.y+P.turn*4};
  const head={x:sh.x*.45+(P.headShake||0),y:sh.y-7*hg*(1-.3*bend)-12.5+(P.headDown?3:0)+bend*1.5};
  const st=15*Math.max(.92,B.waist*.95);
  const footT={x:-st-3+heel*6,y:-3+J-heel*4},footL={x:st+3,y:-3+J};
  const hw=9*B.waist,hipT={x:hip.x-hw,y:hip.y},hipL={x:hip.x+hw,y:hip.y};
  const kneeT={x:lerp(hipT.x,footT.x,.5)-1+(P.kT||0),y:lerp(hipT.y,footT.y,.52)};
  const kneeL={x:lerp(hipL.x,footL.x,.5)+1-(P.kLd||0),y:lerp(hipL.y,footL.y,.52)};
  const L1=31*hg,L2=30*hg;let hL,hT,ang;
  if(P.hands){hL={x:shL.x+P.hands.lead[0],y:shL.y+P.hands.lead[1]};hT={x:shT.x+P.hands.trail[0],y:shT.y+P.hands.trail[1]};ang=P.clubAng}
  else{const R=P.R*hg;hL={x:sh.x-Math.sin(P.a)*R,y:sh.y+3+Math.cos(P.a)*R};ang=P.a+P.cock;const d=dirA(ang);hT={x:hL.x+d.x*8,y:hL.y+d.y*8}}
  const aL=ik(shL,hL,L1,L2),aT=ik(shT,hT,L1,L2);
  const from=P.hands&&P.clubHand==='trail'?aT.h:aL.h;
  return{hg,B,J,heel,hip,sh,shT,shL,head,footT,footL,hipT,hipL,kneeT,kneeL,hL:aL.h,hT:aT.h,eL:aL.e,eT:aT.e,from,ang};
}
const CLUB_LEN={driver:80,wood:78,iron:75,wedge:73,putter:70};
function drawClub(c,f,ang,ct,lag=0,hg=1){
  const F=clubFinish(),d=dirA(ang),len=CLUB_LEN[ct]*hg,tip={x:f.x+d.x*len,y:f.y+d.y*len},nx=-d.y,ny=d.x;
  const mx=(f.x+tip.x)/2+nx*lag*8,my=(f.y+tip.y)/2+ny*lag*8;
  c.lineCap='round';if(F.glow){c.save();c.shadowColor=F.glow;c.shadowBlur=9}
  c.strokeStyle=F.shaft||'#b9bfc6';c.lineWidth=2.4;c.beginPath();c.moveTo(f.x,f.y);c.quadraticCurveTo(mx,my,tip.x,tip.y);c.stroke();if(F.glow)c.restore();
  if(F.stripe){c.save();c.setLineDash([3,3]);c.strokeStyle=F.stripe;c.lineWidth=2.4;c.stroke();c.restore()}
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.8;c.stroke();
  c.strokeStyle=F.grip||'#1d1d1d';c.lineWidth=4.2;c.beginPath();c.moveTo(f.x-d.x*6,f.y-d.y*6);c.lineTo(f.x+d.x*14,f.y+d.y*14);c.stroke();
  c.save();c.translate(tip.x,tip.y);c.rotate(ang);if(F.glow){c.shadowColor=F.glow;c.shadowBlur=8}
  if(ct==='driver'||ct==='wood'){const W=F.wood||['#5b6577','#1f2937','#0b0f17'],s=ct==='driver'?1:.8,g=c.createLinearGradient(0,-6*s,0,6*s);g.addColorStop(0,W[0]);g.addColorStop(.5,W[1]);g.addColorStop(1,W[2]);c.fillStyle=g;rr(c,-3,-6*s,21*s,12*s,6*s);c.fill();c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.4)';rr(c,1,-4.6*s,13*s,2.2,1.1);c.fill();c.fillStyle='#e5e7eb';c.fillRect(14*s,-1,3,2)}
  else if(ct==='putter'){const Q=F.put||['#6b7280','#111827'],g=c.createLinearGradient(0,-4,0,4);g.addColorStop(0,Q[0]);g.addColorStop(1,Q[1]);c.fillStyle=g;rr(c,-5,-4,21,8,3);c.fill();c.shadowBlur=0;c.fillStyle='#f4f4f4';c.fillRect(-1,-.5,14,1);circ(c,13,0,1,'#e63946')}
  else{const I=F.iron||['#ffffff','#cbd2d9','#7b8794'],g=c.createLinearGradient(0,-6,0,5);g.addColorStop(0,I[0]);g.addColorStop(.5,I[1]);g.addColorStop(1,I[2]);c.fillStyle=g;c.beginPath();c.moveTo(-2,-3);c.lineTo(ct==='wedge'?13:15,ct==='wedge'?-7:-5.5);c.quadraticCurveTo(18,0,15,4.5);c.lineTo(-2,4.5);c.closePath();c.fill();c.shadowBlur=0;
    c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(1,-1.6+i*1.6);c.lineTo(13,-2.6+i*1.6);c.stroke()}}
  if(F.sparkle){const tw=(Math.sin(T_()*6)+1)/2;c.fillStyle=`rgba(255,255,255,${.4+tw*.6})`;starP(c,8,-3,2.6+tw*1.5,.8,4);c.fill()}
  c.restore();
}
// tapered limb with rounded joints and side lighting
let HOLO_HEX=null;
function limb(c,a,b,wa,wb,col,dark){const dx=b.x-a.x,dy=b.y-a.y,l=hyp(dx,dy)||1,nx=-dy/l,ny=dx/l,th=Math.atan2(ny,nx),th2=Math.atan2(-ny,-nx);
  const g=c.createLinearGradient(a.x+nx*wa/2,a.y+ny*wa/2,a.x-nx*wa/2,a.y-ny*wa/2);g.addColorStop(0,shade(col,.14));g.addColorStop(.5,col);g.addColorStop(1,dark||shade(col,-.24));
  const path=()=>{c.beginPath();c.moveTo(a.x+nx*wa/2,a.y+ny*wa/2);c.lineTo(b.x+nx*wb/2,b.y+ny*wb/2);c.arc(b.x,b.y,wb/2,th,th+Math.PI,true);c.lineTo(a.x-nx*wa/2,a.y-ny*wa/2);c.arc(a.x,a.y,wa/2,th2,th2+Math.PI,true);c.closePath()};
  if(BLUE_HOLO.size&&BLUE_HOLO.has(col)){c.fillStyle=g;path();c.fill();c.save();path();c.clip();const t=T_(),x0=Math.min(a.x,b.x)-wa,x1=Math.max(a.x,b.x)+wa,y0=Math.min(a.y,b.y)-wa,y1=Math.max(a.y,b.y)+wa;c.strokeStyle='rgba(224,242,254,.5)';c.lineWidth=.5;
    for(let y=y0+((t*12)%2.6);y<y1;y+=2.6){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}c.restore();c.strokeStyle='rgba(125,211,252,.7)';c.lineWidth=.6;path();c.stroke();return}
  if(HOLO_HEX&&col===HOLO_HEX){const h=(T_()*90+a.y*2)%360,hg=c.createLinearGradient(a.x,a.y,b.x,b.y);for(let i=0;i<=3;i++)hg.addColorStop(i/3,`hsl(${(h+i*70)%360},90%,74%)`);c.fillStyle=hg;path();c.fill();
    const sg=c.createLinearGradient(a.x+nx*wa/2,a.y+ny*wa/2,a.x-nx*wa/2,a.y-ny*wa/2);sg.addColorStop(0,'rgba(255,255,255,.55)');sg.addColorStop(.45,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(40,0,80,.22)');c.fillStyle=sg;path();c.fill();return}
  c.fillStyle=g;path();c.fill();if(LIMB_FX.k)limbFx(c,a,b,wa,col)}
const along=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
