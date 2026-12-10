// Fairway Legends — Particles and ambient effects (birds, rain, leaves).
'use strict';
/* ===================== PARTICLES & FX ===================== */
function addP(o){G.parts.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:9,life:1,max:1,size:.3,col:'#fff',kind:'dot',rot:0,vr:0,bounce:.3},o));if(G.parts.length>900)G.parts.shift()}
function burst(x,y,col,n,spd,dir){for(let i=0;i<n;i++){const a=dir!=null?dir+(Math.random()-.5)*1.6:Math.random()*TAU,v=Math.random()*spd;addP({x,y,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:2+Math.random()*spd*1.2,g:14,life:.6+Math.random()*.6,col:Math.random()<.3?shade(col,-.15):col,size:.18+Math.random()*.22})}}
function divot(x,y,dir,big){for(let i=0;i<(big?20:12);i++){const a=dir+(Math.random()-.5)*.9,v=2+Math.random()*7;addP({x,y,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:3+Math.random()*5,g:14,life:.8+Math.random()*.5,col:Math.random()<.5?shade(G.theme.fair,-.2):'#6b4a2b',size:.2+Math.random()*.3,kind:'rect',vr:(Math.random()-.5)*20})}}
function leaves(x,y){const cols=G.theme.amb==='petals'?['#f7bcd2','#ee93b5','#fde2ec']:G.theme.amb==='leaves'?['#d9622b','#e8a33d','#c0392b']:['#3f8f35','#5aa844','#2f6f2a','#9bc53d'];for(let i=0;i<20;i++){const a=Math.random()*TAU,v=Math.random()*3;addP({x,y,z:6+Math.random()*6,vx:Math.cos(a)*v+G.windNow.x*.08,vy:Math.sin(a)*v+G.windNow.y*.08,vz:Math.random()*2,g:2.2,life:2+Math.random(),col:pick(cols),size:.35,kind:'leaf',vr:(Math.random()-.5)*8,bounce:0})}}
function splash(x,y){for(let k=0;k<3;k++)setTimeout(()=>ring(x,y,'rgba(255,255,255,.75)',1+k*.6),k*180);for(let i=0;i<28;i++){const a=Math.random()*TAU,v=Math.random()*4;addP({x,y,z:.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:5+Math.random()*7,g:16,life:.9,col:Math.random()<.5?'#ffffff':'#bfe6ff',size:.22,bounce:0})}}
// Negative speed = a ring that collapses inward (Black Hole). It starts wide so it never shrinks past zero.
function ring(x,y,col,spd){addP({x,y,kind:'ring',life:1,col,vz:spd,g:0,size:spd<0?Math.max(.4,-spd*1.05):.2})}
function confetti(x,y,n){const cols=['#e63946','#f2c14e','#5fd17a','#3a86ff','#ff70a6','#ffffff'];for(let i=0;i<n;i++){const a=Math.random()*TAU,v=1+Math.random()*5;addP({x,y,z:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:8+Math.random()*10,g:7,life:2.2+Math.random(),col:pick(cols),size:.35,kind:'rect',vr:(Math.random()-.5)*16,bounce:0})}}
function floatText(x,y,t){addP({x,y,z:4,vz:3,g:0,life:2,kind:'text',text:t,col:'#ffd56b'})}
function trailFx(q,style){if(style==='Sparkle'&&Math.random()<.8)addP({x:q.x+(Math.random()-.5),y:q.y+(Math.random()-.5),z:q.z,vz:-1,g:0,life:.6,col:Math.random()<.5?'#fff7c2':'#ffffff',kind:'star',size:.5});
  else if(style==='Fire')for(let i=0;i<2;i++)addP({x:q.x,y:q.y,z:q.z,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:1+Math.random()*2,g:0,life:.45,col:pick(['#ffb703','#fb8500','#ff4d00']),size:.35,kind:'dot'});
  else if(style==='Comet'&&Math.random()<.9)addP({x:q.x,y:q.y,z:q.z,vx:(Math.random()-.5),vy:(Math.random()-.5),g:0,life:.8,col:pick(['#a5f3fc','#e0f2fe','#c4b5fd']),size:.45,kind:'star'});
  else if(style==='Rainbow'&&Math.random()<.4)addP({x:q.x,y:q.y,z:q.z,g:0,life:.5,col:`hsl(${(G.time*400)%360},90%,65%)`,size:.4,kind:'star'})}
function updateParts(dt){for(const p of G.parts){p.life-=dt;if(p.kind==='ring'){p.size=Math.max(0,p.size+p.vz*dt);continue}if(p.kind==='text'){p.z+=p.vz*dt;continue}
  if(p.kind==='leaf'||p.kind==='petal'){p.vx+=(G.windNow.x*.06-p.vx)*dt*.8;p.vy+=(G.windNow.y*.06-p.vy)*dt*.8;p.vz=-1.2+Math.sin(G.time*3+p.rot)*.8}
  else p.vz-=p.g*dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;
  if(p.z<0){p.z=0;if(p.bounce>0&&p.vz<-1){p.vz*=-p.bounce;p.vx*=.6;p.vy*=.6}else{p.vz=0;p.vx*=.9;p.vy*=.9;if(p.kind==='leaf'||p.kind==='petal')p.life=Math.min(p.life,.8)}}}
  G.parts=G.parts.filter(p=>p.life>0)}
function drawParts(c){const s=G.cam.s;for(const p of G.parts){const[x,y0]=w2s(p.x,p.y),y=y0-p.z*s*.35,a=clamp(p.life/(p.kind==='text'?.6:.35),0,1);if(x<-40||y<-40||x>CW+40||y>CH+40)continue;c.globalAlpha=a;
  if(p.kind==='ring'){c.strokeStyle=p.col;c.lineWidth=Math.max(1,s*.12);c.globalAlpha=clamp(p.life,0,1)*.8;c.beginPath();c.ellipse(x,y0,Math.max(0,p.size*s),Math.max(0,p.size*s*.8),0,0,TAU);c.stroke()}
  else if(p.kind==='emoji'){c.font=`${Math.max(18,p.size*s*3)}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.save();c.translate(x,y);c.rotate(p.rot*.15);c.fillText(p.text,0,0);c.restore()}
  else if(p.kind==='text'){c.font=`900 ${Math.max(14,s*1.4)}px system-ui`;c.textAlign='center';c.fillStyle='#000';c.fillText(p.text,x+1.5,y+1.5);c.fillStyle=p.col;c.fillText(p.text,x,y)}
  else{const r=Math.max(1.2,p.size*s);if(p.z>.3&&p.kind!=='star'){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+p.z*s*.12,y0,r,r*.6)}c.fillStyle=p.col;
    if(p.kind==='rect'||p.kind==='leaf'||p.kind==='petal'){c.save();c.translate(x,y);c.rotate(p.rot);if(p.kind!=='rect'){ell(c,0,0,r*1.3,r*.6);c.fill()}else c.fillRect(-r,-r*.5,r*2,r*Math.abs(Math.cos(p.rot*1.3))+.5);c.restore()}
    else if(p.kind==='star'){c.save();c.translate(x,y);c.rotate(G.time*4);c.beginPath();for(let k=0;k<8;k++){const rd=k%2?r*.35:r*1.4;c.lineTo(Math.cos(k*Math.PI/4)*rd,Math.sin(k*Math.PI/4)*rd)}c.closePath();c.fill();c.restore()}
    else{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}}c.globalAlpha=1}
function updateAmbient(dt){
  const h=G.hd,T=G.theme;if(!h)return;const wn=G.windNow;
  for(const cl of G.clouds){cl.x+=wn.x*.25*dt+1.5*dt;cl.y+=wn.y*.25*dt;if(cl.x>W+120)cl.x=-120;if(cl.x<-120)cl.x=W+120;if(cl.y>h.H+120)cl.y=-120;if(cl.y<-120)cl.y=h.H+120}
  if((T.amb==='birds'||T.amb==='gulls')&&G.weather!=='Rain'&&Math.random()<dt/14&&G.birds.length<2){const fromL=Math.random()<.5,n=3+Math.floor(Math.random()*4);G.birds.push({x:fromL?-60:CW+60,y:40+Math.random()*CH*.5,vx:(fromL?1:-1)*(70+Math.random()*40),vy:(Math.random()-.5)*20,n,ph:Math.random()*6})}
  G.birds.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});G.birds=G.birds.filter(b=>b.x>-120&&b.x<CW+120);
  if(T.amb==='tumble'&&wn.mph>4&&Math.random()<dt/9&&G.tumbles.length<2){const[vx0,vy0]=s2w(0,0),[vx1,vy1]=s2w(CW,CH);const wx=Math.sign(wn.x)||1;G.tumbles.push({x:wx>0?vx0-5:vx1+5,y:lerp(vy0,vy1,Math.random()),rot:0,r:1+Math.random()*.6})}
  G.tumbles.forEach(t=>{t.x+=wn.x*.35*dt;t.y+=wn.y*.35*dt;t.rot+=wn.mph*.25*dt*Math.sign(wn.x||1)});G.tumbles=G.tumbles.filter(t=>t.x>-30&&t.x<W+30&&t.y>-30&&t.y<h.H+30);
  if((T.amb==='petals'||T.amb==='leaves')&&Math.random()<dt*6){const[x0,y0]=s2w(0,0),[x1,y1]=s2w(CW,CH);addP({x:lerp(x0,x1,Math.random()),y:lerp(y0,y1,Math.random()),z:10+Math.random()*8,vx:wn.x*.06,vy:wn.y*.06,g:0,life:5,col:T.amb==='leaves'?pick(['#d9622b','#e8a33d','#c0392b','#f2c14e']):pick(['#f7bcd2','#fde2ec','#ee93b5']),size:.3,kind:'petal',rot:Math.random()*6,vr:3,bounce:0})}
  const want=Math.round(wn.mph*.9);while(G.streaks.length<want)G.streaks.push({x:Math.random()*CW,y:Math.random()*CH,l:20+Math.random()*40});if(G.streaks.length>want)G.streaks.length=want;
  const sp=40+wn.mph*10,ux=Math.cos(wn.ang),uy=Math.sin(wn.ang);
  G.streaks.forEach(s=>{s.x+=ux*sp*dt;s.y+=uy*sp*dt;if(s.x<-60||s.x>CW+60||s.y<-60||s.y>CH+60){s.x=ux>0?-50:CW+50;s.y=Math.random()*CH;if(Math.abs(uy)>Math.abs(ux)){s.y=uy>0?-50:CH+50;s.x=Math.random()*CW}}});
  if(G.weather==='Rain'){while(G.rain.length<220)G.rain.push({x:Math.random()*CW,y:Math.random()*CH,v:500+Math.random()*300});G.rain.forEach(d=>{d.y+=d.v*dt;d.x+=wn.x*6*dt;if(d.y>CH){d.y=-10;d.x=Math.random()*CW}if(d.x>CW)d.x-=CW;if(d.x<0)d.x+=CW})}else G.rain.length=0;
}
