// Fairway Legends — Settings, title screen and match setup.
'use strict';
/* ===================== SETTINGS ===================== */
const MATCH_OPTS={holes:[5,9,12,18],tees:['Forward','Middle','Back'],pins:['Easy','Medium','Hard'],greens:['Slow','Medium','Fast'],weather:['Random','Sunny','Overcast','Rain','Windy'],windSet:['Calm','Normal','Strong'],assist:['On','Off']};
const GREEN_FR={Slow:4.2,Medium:3.2,Fast:2.4};
const S={scoring:'Gross',cpuView:'Watch',humans:1,cpus:2,diff:'Pro',course:'pines',holes:9,tees:'Middle',pins:'Medium',greens:'Medium',weather:'Random',windSet:'Normal',assist:'On',idx:0,shopWho:0,shopTab:'clubs',shopReturn:'scr-title',shopLock:false,customReturn:null};
const SETTING_KEYS=['scoring','cpuView','humans','cpus','diff','course','holes','tees','pins','greens','weather','windSet','assist'];
try{const sv=JSON.parse(localStorage.getItem('fl_settings')||'{}');for(const k of SETTING_KEYS)if(sv[k]!=null)S[k]=sv[k]}catch(e){}
function saveSettings(){const o={};for(const k of SETTING_KEYS)o[k]=S[k];try{localStorage.setItem('fl_settings',JSON.stringify(o))}catch(e){}}
const matchSettings=()=>({course:S.course,holes:S.holes,tees:S.tees,pins:S.pins,greens:S.greens,weather:S.weather,windSet:S.windSet,assist:S.assist,cpus:S.cpus,diff:S.diff,scoring:S.scoring});

/* ===================== UI: TITLE / SETUP ===================== */
function show(id){$$('.screen').forEach(s=>s.classList.toggle('active',s.id===id));if(id==='scr-title')renderTitleWallet()}
function seg(el,opts,val,fn,disabled=()=>false,label=o=>o){el.innerHTML='';opts.forEach(o=>{const b=document.createElement('button');b.textContent=label(o);b.className=o==val?'on':'';b.disabled=disabled(o);b.onclick=()=>{SFX.click();fn(o)};el.appendChild(b)})}
function renderTitleWallet(){renderHub();$('#title-wallet').innerHTML=PROFILES.map(p=>`<span class="coins">${esc(p.name)} · 🪙 ${p.coins.toLocaleString()}${p.career.rounds?` · ${p.career.rounds} rounds`:''}${hcpOf(p)!=null?` · HCP ${fmtHcp(hcpOf(p))}`:''}</span>`).join('')}
const previewCache={};
function drawCoursePreview(cv,id){
  const c=cv.getContext('2d'),T=THEMES[courseById(id).theme];
  let h=previewCache[id];if(!h){h=prepHole(getCourseHoles(id)[0],T,1);previewCache[id]=h}
  const s=Math.min(cv.width/W,cv.height/h.H)*1.25;c.fillStyle=T.bg;c.fillRect(0,0,cv.width,cv.height);
  c.save();c.translate(cv.width/2-W*s/2,cv.height/2-h.H*s/2);c.drawImage(h.tex,0,0,W*s,h.H*s);
  h.trees.forEach(t=>{circ(c,(t.x+.8)*s,(t.y+.6)*s,t.r*s,'rgba(0,0,0,.25)');circ(c,t.x*s,t.y*s,t.r*s,t.type==='rock'?'#8c867c':t.c)});
  c.fillStyle='#e63946';c.fillRect(h.pin.x*s,h.pin.y*s-6,4,3);c.fillStyle='#fff';c.fillRect(h.pin.x*s,h.pin.y*s-6,.8,6);c.restore();
}
// Shared match-settings panel (local setup and online lobby)
function renderMatchSettings(el,editable,ownFn,opt={}){
  const parOf=id=>getCourseHoles(id).slice(0,S.holes).reduce((a,h)=>a+h.par,0);
  el.innerHTML=`<div class="fgrid">
    ${opt.cpus?`<div class="field"><label>Computer opponents</label><div class="seg" data-k="cpus"></div></div><div class="field"><label>Computer difficulty</label><div class="seg" data-k="diff"></div></div><div class="field"><label>Computer turns (watch, speed up, or skip)</label><div class="seg" data-k="cpuView"></div></div>`:''}
    <div class="field"><label>Holes</label><div class="seg" data-k="holes"></div></div>
    <div class="field"><label>Tees (hole length)</label><div class="seg" data-k="tees"></div></div>
    <div class="field"><label>Pin placements &amp; green contours</label><div class="seg" data-k="pins"></div></div>
    <div class="field"><label>Green speed</label><div class="seg" data-k="greens"></div></div>
    <div class="field"><label>Weather</label><div class="seg" data-k="weather"></div></div>
    <div class="field"><label>Wind</label><div class="seg" data-k="windSet"></div></div>
    <div class="field"><label>Caddie tips &amp; putt preview</label><div class="seg" data-k="assist"></div></div>
    <div class="field"><label>Scoring (net uses each golfer's handicap)</label><div class="seg" data-k="scoring"></div></div>
  </div><div class="field"><label>Course</label><div class="course-cards"></div></div>`;
  const ch=k=>v=>{if(!editable)return;S[k]=v;saveSettings();opt.onChange&&opt.onChange();renderMatchSettings(el,editable,ownFn,opt)};
  const dis=()=>!editable;
  if(opt.cpus){seg(el.querySelector('[data-k=cpus]'),[0,1,2,3],S.cpus,ch('cpus'),v=>!editable||v>opt.maxCpus);seg(el.querySelector('[data-k=diff]'),['Rookie','Pro','Legend'],S.diff,ch('diff'),()=>!editable||S.cpus===0,o=>`${o} ×${DIFF[o].mult}`);seg(el.querySelector('[data-k=cpuView]'),['Watch','Fast','Skip'],S.cpuView,v=>{S.cpuView=v;saveSettings();renderMatchSettings(el,editable,ownFn,opt)},()=>S.cpus===0,o=>({Watch:'👀 Watch',Fast:'⏩ Fast',Skip:'⏭ Skip'})[o])}
  seg(el.querySelector('[data-k=holes]'),MATCH_OPTS.holes,S.holes,ch('holes'),dis);
  for(const k of['tees','pins','greens','weather','windSet','assist'])seg(el.querySelector(`[data-k=${k}]`),MATCH_OPTS[k],S[k],ch(k),dis);
  seg(el.querySelector('[data-k=scoring]'),['Gross','Net'],S.scoring,ch('scoring'),dis,o=>o==='Net'?'⚖️ Net (handicaps)':'Gross (strokes)');
  if(!ownFn('course:'+S.course)&&editable){S.course='pines'}
  const cc=el.querySelector('.course-cards');
  cc.innerHTML=COURSES.map(cd=>{const own=ownFn('course:'+cd.id);return`<div class="ccard ${cd.id===S.course?'on':''} ${own?'':'locked'}" data-c="${cd.id}"><canvas width="150" height="100"></canvas><b>${cd.name}</b><div style="color:#9db5a3;font-size:12px">Par ${parOf(cd.id)} · 🪙 ×${cd.mult}</div>${own?'':`<div class="lk">🔒 ${cd.price}</div>`}</div>`}).join('');
  cc.querySelectorAll('.ccard').forEach(cd=>{drawCoursePreview(cd.querySelector('canvas'),cd.dataset.c);cd.onclick=()=>{if(!editable)return;const id=cd.dataset.c;if(ownFn('course:'+id)){S.course=id;saveSettings();SFX.click();opt.onChange&&opt.onChange();renderMatchSettings(el,editable,ownFn,opt)}else{SFX.err();opt.onLocked?opt.onLocked(id):toast('Buy this course in the Pro Shop first')}}});
}
const anyOwns=id=>PROFILES.slice(0,S.humans).some(p=>owns(p,id));
function renderSetup(){
  ensureProfiles(S.humans);if(S.humans+S.cpus>4)S.cpus=4-S.humans;
  seg($('#seg-humans'),[1,2,3,4],S.humans,v=>{S.humans=v;saveSettings();renderSetup()});
  renderMatchSettings($('#setup-settings'),true,anyOwns,{cpus:true,maxCpus:4-S.humans,onLocked:()=>openShop('courses','scr-setup',0,false)});
}
$('#btn-play').onclick=()=>{ac();renderSetup();show('scr-setup')};
$('#btn-shop-title').onclick=()=>{ac();ensureProfiles(1);openShop('clubs','scr-title',0,false)};
$('#btn-setup-back').onclick=()=>show('scr-title');
$('#btn-setup-next').onclick=()=>{ensureProfiles(S.humans);S.idx=0;S.customReturn=null;openCustom();show('scr-custom')};
