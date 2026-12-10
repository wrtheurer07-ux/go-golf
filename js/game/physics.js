// Fairway Legends — Terrain lookups and ball physics.
'use strict';
/* ===================== TERRAIN & PHYSICS ===================== */
const PUTT_MAX=30,CUP_R=.24,CUP_SPEED=4.2;
const FR={tee:7,fairway:7,cut:10,fringe:9,green:3.2,rough:16,bunker:45,plugged:60,trees:30,path:4.5};
const BOUNCE={tee:1,fairway:1,cut:.75,fringe:.75,green:.62,rough:.45,bunker:.06,trees:.25,path:1.3};
const LIE={tee:{dist:1,err:.9},fairway:{dist:1,err:1},cut:{dist:.95,err:1.12},fringe:{dist:.97,err:1},green:{dist:.9,err:1.1},rough:{dist:.86,err:1.35},bunker:{dist:.7,err:1.6},plugged:{dist:.5,err:2.2},trees:{dist:.65,err:1.9},path:{dist:.97,err:1.15}};
const LIE_NAME={tee:'Tee box',fairway:'Fairway',cut:'First cut',fringe:'Fringe',green:'Green',rough:'Rough',bunker:'Bunker',plugged:'Plugged (fried egg!)',trees:'Under a tree',path:'Cart path'};
const frOf=t=>t==='green'?G.greenFR:(FR[t]??7)*(G.wet?1.3:1);
function treeAt(x,y,k=.75){for(const t of G.hd.trees){const dx=x-t.x,dy=y-t.y;if(dx*dx+dy*dy<(t.r*k)**2)return t}return null}
function treeHit3(x,y,z){for(const t of G.hd.trees){const dx=x-t.x,dy=y-t.y,d2=dx*dx+dy*dy;if(d2<(t.r*.9)**2&&z<t.h&&(z>=t.lo||d2<(t.r*.22)**2))return t}return null}
function terrainAt(x,y){
  const h=G.hd;if(x<0||y<0||x>W||y>h.H)return'ob';
  if(inEll(x,y,h.green))return'green';
  if(inEll(x,y,h.green,3))return'fringe';
  for(const b of h.bunkers)if(inEll(x,y,b))return'bunker';
  for(const w of h.water)if(inEll(x,y,w))return'water';
  for(const w of h.water)if(w.ocean&&inEll(x,y,w,7))return'bunker';
  if(treeAt(x,y))return'trees';
  if(Math.abs(x-h.tee[0])<7&&Math.abs(y-h.tee[1])<6)return'tee';
  let fd=1e9;for(const f of h.fairways){const d=distToPoly(x,y,f.pts)-f.w/2;if(d<fd)fd=d}
  if(fd<0)return'fairway';if(fd<3.5)return'cut';
  if(distToPoly(x,y,h.cart)<1.7)return'path';
  return'rough';
}
function clubCarry(p,ci,shot){const c=CLUBS[ci];if(c.cat==='putter')return PUTT_MAX;shot=shot||G.shot||DEF_SHOT;const lie=abOf(p,c)==='lie'&&p.lie!=='tee'?'fairway':p.lie,st=statsFor(p,c.cat),L=LIE[lie]||LIE.fairway,fx=fitFx(p,c),ST=SHOT_TYPES[shot.type]||SHOT_TYPES.Full;
  let carry=c.carry*st.distMul*L.dist*fx.dist*ST.carry;
  if(lie==='bunker'&&c.cat==='wedges')carry=c.carry*st.distMul*.9*ST.carry;
  if(lie==='plugged'&&c.cat==='wedges')carry=c.carry*st.distMul*.6*ST.carry;
  if(c.id==='DR'&&p.lie!=='tee')carry*=.93;if(shot.spin===1)carry*=1.02;if(G.wet)carry*=.97;return carry}
function rollFrac(p,ci,shot){const c=CLUBS[ci],st=statsFor(p,c.cat),fx=fitFx(p,c),ST=SHOT_TYPES[shot.type]||SHOT_TYPES.Full;return(c.roll*st.rollMul*ST.rollMul*fx.roll+ST.rollAdd)*SPIN_ROLL[(shot.spin||0)+1]}
function clubTotal(p,ci,shot){const c=CLUBS[ci];if(c.cat==='putter')return PUTT_MAX;shot=shot||DEF_SHOT;return clubCarry(p,ci,shot)*(1+rollFrac(p,ci,shot)*(G.wet?.7:1))}
function runShot(p,ci,ang,power,err,opt={}){
  const h=G.hd,c=CLUBS[ci],st=statsFor(p,c.cat),ws=opt.windScale??1,shot=opt.shot||DEF_SHOT,ST=SHOT_TYPES[shot.type]||SHOT_TYPES.Full,fx=fitFx(p,c),hand=p.look.hand==='Left'?-1:1;
  const sx=p.ball.x,sy=p.ball.y,pts=[],ab=abOf(p,c);ROLL_AB=ab;let abFx=null;
  const dx=Math.cos(ang),dy=Math.sin(ang),px=-dy,py=dx;let res,landIdx=-1,treeIdx=-1,mis=null;
  if(c.cat==='putter'){
    const a0=ang+err*.07*st.accMul*hand,v0=Math.sqrt(2*G.greenFR*Math.max(power,.004)*PUTT_MAX);
    res=rollSim(sx,sy,Math.cos(a0)*v0,Math.sin(a0)*v0,pts,0);
  }else{
    if(ab==='laser'){if(Math.abs(err)>.45)abFx='laser';err=0}
    if(err>.55)mis='thin';else if(err<-.55)mis='fat';
    const L=LIE[ab==='lie'&&p.lie!=='tee'?'fairway':p.lie]||LIE.fairway,carry0=clubCarry(p,ci,shot)*power*(mis==='fat'?.72:mis==='thin'?.9:1);
    const e=err*c.err*st.accMul*L.err*ST.err*fx.err*(c.id==='DR'&&p.lie!=='tee'?1.6:1);
    const wx=G.windNow.x*ws,wy=G.windNow.y*ws,alongW=wx*dx+wy*dy,cross=wx*px+wy*py,wsens=c.wind*st.windMul*ST.wind*fx.wind*(shot.spin===-1?1.1:shot.spin===1?.92:1)*(ab==='windproof'?0:1);
    const carry=Math.max(2,carry0+alongW*(alongW<0?.0095:.0065)*carry0*wsens);
    const lat=cross*.0055*carry0*wsens+e*carry0*.16*hand+(shot.shape||0)*.06*carry0*hand;
    const apex=c.apex*(.4+.6*power)*ST.apex*fx.apex*(shot.spin===1?.92:1)*(mis==='thin'?.45:1);
    const n=Math.max(26,Math.round((.9+carry0/210)*60*(ST.apex>1.3?1.2:1)));
    let treeHit=false;
    for(let i=1;i<=n;i++){
      const t=i/n,tc=Math.pow(t,1.7),x=sx+dx*carry*t+px*lat*tc,y=sy+dy*carry*t+py*lat*tc,z=4*apex*t*(1-t);
      pts.push({x,y,z});
      if(t>.04&&treeHit3(x,y,z)){if(ab==='ghost'){abFx='ghost';continue}treeHit=true;treeIdx=pts.length-1;break}
    }
    if(treeHit){const l=pts[pts.length-1];for(let k=1;k<=14;k++)pts.push({x:l.x-dx*k*.12,y:l.y-dy*k*.12,z:l.z*(1-k/14)})}
    landIdx=pts.length-1;
    const lp=pts[pts.length-1],terr=terrainAt(lp.x,lp.y);
    if(!treeHit&&hyp(lp.x-h.pin.x,lp.y-h.pin.y)<CUP_R*1.6){pts.push({x:h.pin.x,y:h.pin.y,z:0});res={type:'holed',dunk:true}}
    else if(terr==='water'&&ab==='skip'&&!treeHit){const sk=carry0*.24,nx=lp.x+dx*sk,ny=lp.y+dy*sk;for(let k=1;k<=10;k++){const f=k/10;pts.push({x:lp.x+dx*sk*f,y:lp.y+dy*sk*f,z:28*f*(1-f)})}const t2=terrainAt(nx,ny);abFx='skip';
      if(t2==='water'||t2==='ob')res={type:t2,x:nx,y:ny};else{const v=Math.sqrt(2*7*sk*.25)*(BOUNCE[t2]??.5);res=rollSim(nx,ny,dx*v,dy*v,pts,0)}}
    else if(terr==='water')res={type:'water',x:lp.x,y:lp.y};
    else if(terr==='ob')res={type:'ob',x:lp.x,y:lp.y};
    else{
      let vx=dx*carry+px*lat*1.7,vy=dy*carry+py*lat*1.7;const vm=hyp(vx,vy)||1;vx/=vm;vy/=vm;
      const homing=ab==='homing'&&!treeHit&&(terr==='green'||terr==='fringe');if(homing){const hx=h.pin.x-lp.x,hy=h.pin.y-lp.y,hd=hyp(hx,hy)||1;vx=hx/hd;vy=hy/hd;abFx='homing'}
      const bf=(BOUNCE[terr]??.5)*(G.wet?.65:1);
      const spinBack=!treeHit&&shot.spin===-1&&terr==='green'&&shot.type!=='Chip'&&(c.cat==='wedges'||c.id==='8I'||c.id==='9I');
      let v0;
      if(treeHit)v0=1.2;
      else if(spinBack)v0=-Math.sqrt(2*G.greenFR*Math.min(3.5,carry0*.03)/st.rollMul*.8);
      else v0=Math.sqrt(2*7*carry0*rollFrac(p,ci,shot)*(mis==='thin'?2:1)*(1+Math.max(0,alongW)*.02))*bf;
      if(homing)v0=Math.sqrt(2*G.greenFR*hyp(h.pin.x-lp.x,h.pin.y-lp.y))*1.04;
      res=rollSim(lp.x,lp.y,vx*v0,vy*v0,pts,homing?0:treeHit?0:apex*.07*bf);
      if(res.type==='stop'&&terr==='bunker'&&terrainAt(res.x,res.y)==='bunker'&&!treeHit&&apex>16&&hash01(res.x,res.y)<.28)res.plugged=true;
      res.spinBack=spinBack;
    }
    res.treeHit=treeHit;res.carry=hyp(lp.x-sx,lp.y-sy);
  }
  res.mis=mis;res.abFx=abFx;ROLL_AB=null;if(res.type==='holed'){res.x=h.pin.x;res.y=h.pin.y}
  return{pts,res,start:{x:sx,y:sy},landIdx,treeIdx};
}
let ROLL_AB=null;
function rollSim(x,y,vx,vy,pts,hop){
  const h=G.hd,dt=1/60;let i=0,inCup=false;
  while(i++<2400){
    const terr=terrainAt(x,y);
    if(terr==='water')return{type:'water',x,y};
    if(terr==='ob')return{type:'ob',x,y};
    if((terr==='green'||terr==='fringe')&&ROLL_AB!=='flat'){const s=slopeAt(h,x,y);vx+=s.x*dt;vy+=s.y*dt}
    let sp=hyp(vx,vy);const cx=h.pin.x-x,cy=h.pin.y-y,dc=hyp(cx,cy);
    if(dc<CUP_R){
      if(sp<CUP_SPEED*(ROLL_AB==='magnet'?2:1)){pts.push({x:h.pin.x,y:h.pin.y,z:0});return{type:'holed'}}
      if(!inCup){inCup=true;const s=Math.sign(vx*cy-vy*cx)||1,r=-s*.35,c=Math.cos(r),sn=Math.sin(r);const nx=(vx*c-vy*sn)*.55,ny=(vx*sn+vy*c)*.55;vx=nx;vy=ny;sp=hyp(vx,vy)}
    }else inCup=false;
    {const mg=ROLL_AB==='magnet',pull=mg?6:.8;if(dc<CUP_R*(mg?5.5:1.8)&&sp<(mg?6:2)&&dc>.01){vx+=cx/dc*pull*dt;vy+=cy/dc*pull*dt;sp=hyp(vx,vy)}}
    const ns=sp-frOf(terr)*dt;
    if(ns<=.04)return{type:'stop',x,y};
    vx*=ns/sp;vy*=ns/sp;
    if(ROLL_AB!=='ghost')for(const t of h.trees){const ddx=x+vx*dt-t.x,ddy=y+vy*dt-t.y;if(ddx*ddx+ddy*ddy<(t.r*(t.lo===0?.75:.22))**2){vx*=-.3;vy*=-.3;break}}
    x+=vx*dt;y+=vy*dt;
    const z=hop>0&&i<45?hop*Math.abs(Math.sin(i/45*Math.PI*2.5))*(1-i/45):0;
    pts.push({x,y,z});
  }
  return{type:'stop',x,y};
}
function lieFrom(r){let t=terrainAt(r.x,r.y);if(r.plugged&&t==='bunker')t='plugged';return LIE[t]?t:'rough'}
