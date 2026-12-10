// Fairway Legends — Match state.
'use strict';
/* ===================== GAME STATE ===================== */
const G={players:[],hole:0,hd:null,holes:PINES_HOLES,course:COURSES[0],theme:THEMES.pines,wind:{x:0,y:0,mph:0,ang:0},windNow:{x:0,y:0,mph:0,ang:0},cur:0,phase:'idle',club:0,aim:-Math.PI/2,shot:{...DEF_SHOT},
  meter:{phase:0,v:0,power:0},anim:null,cam:{x:150,y:200,s:1},camT:{x:150,y:200,s:1},view:false,focus:null,order:[],shotFrom:null,trail:[],time:0,seed:1,shotSeq:0,weather:'Sunny',greenFR:3.2,wet:false,windMul:1,assist:true,diff:'Pro',opts:{},
  sw:{mode:'idle',t0:0},pending:null,parts:[],clouds:[],birds:[],tumbles:[],streaks:[],rain:[],lastAim:0,remoteAuth:null,spect:null,puttPreview:null,finalCanvases:null};
const isLocal=p=>NET.on?p.ctl===NET.myId:!p.cpu;
function makePlayer(g,cpu,prof,ctl){return{name:g.name,look:{...g.look},bag:{...g.bag},gear:{...DEFAULT_GEAR,...(g.gear||{})},cpu,prof,ctl,scores:[],earned:0,ball:{x:0,y:0},lie:'tee',strokes:0,holed:false,onTee:true,
  st:{fir:0,firN:0,gir:0,putts:0,longest:0,pens:0,birdies:0,eagles:0,aces:0}}}
function applySettings(m){G.course=courseById(m.course);G.holes=getCourseHoles(G.course.id).slice(0,MATCH_OPTS.holes.includes(+m.holes)?+m.holes:9);G.theme=THEMES[G.course.theme];G.opts={tees:m.tees||'Middle',pins:m.pins||'Medium'};
  const r=mulberry32(G.seed);G.weather=m.weather==='Random'?pickR(r,['Sunny','Sunny','Overcast','Rain','Windy']):(MATCH_OPTS.weather.includes(m.weather)?m.weather:'Sunny');
  G.wet=G.weather==='Rain';G.greenFR=(GREEN_FR[m.greens]||3.2)*(G.wet?1.15:1);
  G.windMul=({Calm:.3,Normal:1,Strong:1.6}[m.windSet]||1)*(G.weather==='Windy'?1.45:1)*(G.theme.windMul||1);G.assist=m.assist!=='Off';G.diff=DIFF[m.diff]?m.diff:'Pro';G.scoring=m.scoring==='Net'?'Net':'Gross';G.match={tees:G.opts.tees,pins:G.opts.pins,greens:m.greens,windSet:m.windSet,assist:m.assist}}
function startLocalMatch(){
  NET.on=false;G.tour=null;G.seed=Math.floor(Math.random()*1e9);applySettings(matchSettings());
  G.players=PROFILES.slice(0,S.humans).map((g,i)=>{const p=makePlayer(g,false,i);p.hcp=hcpOf(g);return p});
  const roster=[...CPU_ROSTER].sort(()=>Math.random()-.5);
  for(let i=0;i<S.cpus;i++){const p=makePlayer(roster[i],true,-1);p.hcp=CPU_HCP[G.diff];G.players.push(p)}
  beginMatch();
}
function startOnlineMatch(m){
  NET.on=true;NET.queue=[];G.tour=null;G.seed=m.seed;Object.assign(S,m.settings);applySettings(m.settings);
  G.players=m.players.map(pd=>{const g=sanitizeGolfer(pd);const me=pd.ctl===NET.myId;const p=makePlayer(g,pd.ctl==='cpu',me?NET.prof:-1,pd.ctl);p.hcp=pd.ctl==='cpu'?CPU_HCP[G.diff]:me?hcpOf(PROFILES[NET.prof]):g.hcp;return p});
  beginMatch();
}
function beginMatch(){G.order=G.players.map((_,i)=>i);G.hole=0;G.shotSeq=0;G.finalCanvases=null;$('#modal').classList.add('hidden');show('scr-game');resize();renderEmotes();startHole(0)}
const curP=()=>G.players[G.cur];
function startHole(i){
  G.hole=i;G.hd=prepHole(G.holes[i],G.theme,5,G.opts);const h=G.hd;
  const r=mulberry32(G.seed*97+i*13+1);
  const calm=r()<.15;const mph=Math.round((calm?r()*3:3+r()*16)*G.windMul);const wa=r()*TAU;
  G.wind={mph,ang:wa,x:Math.cos(wa)*mph,y:Math.sin(wa)*mph};G.windNow={...G.wind};
  G.players.forEach(p=>{p.ball={x:h.tee[0]+(r()-.5)*4,y:h.tee[1]+1};p.lie='tee';p.strokes=0;p.holed=false;p.onTee=true;p.picked=false;p.girHole=false;p.hcoins=0;p.hputts=0});
  G.clouds=Array.from({length:G.weather==='Sunny'?4:10},()=>({x:Math.random()*W,y:Math.random()*h.H,r:30+Math.random()*45,k:Math.random()}));
  G.parts=[];G.birds=[];G.tumbles=[];G.streaks=[];
  frameBox(0,0,W,h.H,4);G.cam={...G.camT};
  G.phase='intro';G.anim=null;G.trail=[];G.sw={mode:'idle',t0:G.time};
  $('#h-num').textContent=i+1;$('#h-name').textContent=h.name;$('#h-info').textContent=`${G.tour?'🏆 '+G.tour.name+' · ':''}${G.course.name} · Par ${h.par} · ${h.yards} yds`;
  drawWindDial();renderLB();
  banner(`Hole ${i+1} of ${G.holes.length}`,`${h.name} · Par ${h.par} · ${h.yards} yds · ${weatherIcon()} ${G.weather}`,2200);
  setTimeout(()=>whenUnpaused(nextTurn),2300);
}
const weatherIcon=()=>({Sunny:'☀️',Overcast:'☁️',Rain:'🌧️',Windy:'💨'}[G.weather]||'');
