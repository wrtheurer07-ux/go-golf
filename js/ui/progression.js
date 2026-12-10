// Fairway Legends — XP, levels, Fairway Pass, Lucky Spin, daily rewards, challenges, achievements, collection book.
'use strict';
/* ===================== PROGRESSION: XP, LEVELS, DAILY REWARDS, CHALLENGES, ACHIEVEMENTS, MYSTERY BOXES ===================== */
const ACE_COINS=10000;
const xpNeed=l=>150+l*75;
function levelOf(xp){let l=1;while(xp>=xpNeed(l)){xp-=xpNeed(l);l++}return{l,into:xp,need:xpNeed(l)}}
const LEVEL_ITEMS={2:['acc:title:Weekend Warrior'],5:['acc:pet:Duck'],8:['acc:club:Neon'],10:['acc:title:Rising Star'],12:['acc:holeout:Pizza Party'],15:['acc:holeout:Rainbow Stars'],20:['acc:club:Diamond','acc:title:Club Pro'],25:['acc:design:Gold'],30:['acc:pet:Unicorn','acc:title:Living Legend'],40:['acc:pet:Golden Dragon']};
const levelCoins=l=>l*25;
const todayKey=()=>new Date().toLocaleDateString('en-CA');
const dayDiff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const RARITY=[['Common','#9ca3af'],['Rare','#3b82f6'],['Epic','#a855f7'],['Legendary','#f59e0b'],['Mythic','#ff4fd8']];
function accEntry(id){const[t,k,v]=id.split(':');return t==='acc'?ACC[k]?.find(a=>a[0]===v):null}
function rarityOf(e){if(!e)return 0;if(e[4]==='M')return 4;if(e[4]==='L')return 3;if(e[3]==='box'||String(e[3]).startsWith('shop:'))return 3;if(e[3])return 2;const p=e[1];return p>=1500?3:p>=700?2:p>=300?1:0}
function unlockText(u,e){if(!u)return'';if(u==='pass')return'🎟️ Fairway Pass reward (free, earned by playing)';if(u==='box')return e&&e[4]==='M'?'💎 Mythic drop · Mystery Boxes or the Vault':'🎁 Mystery Box only';if(u.startsWith('book:'))return`📖 Collect ${u.slice(5)} cosmetics`;if(u.startsWith('shop:'))return"💳 Founder's Pack (Coin Store)";if(u.startsWith('lvl:'))return`⭐ Reach level ${u.slice(4)}`;const a=ACH.find(x=>'ach:'+x.id===u);return a?`🏅 Achievement: ${a.name}`:'Locked'}
function grant(pr,id){if(!pr.owned.includes(id))pr.owned.push(id)}

// Slide-in notices (bottom left), shown on any screen.
// Pop-up notifications are queued: up to 3 at once on desktop, 1 on phones. Tap one to dismiss it.
const NOTE_Q=[];
function notify(icon,title,sub){NOTE_Q.push({icon,title,sub});if(NOTE_Q.length>8){const extra=NOTE_Q.splice(7);NOTE_Q.push({icon:'✨',title:`${extra.length} more rewards`,sub:'Check your Collection and Achievements.'})}pumpNotes()}
function pumpNotes(){let box=$('#notes');if(!box){box=document.createElement('div');box.id='notes';document.body.appendChild(box)}
  const max=(IS_TOUCH||innerWidth<720)?1:3;
  while(NOTE_Q.length&&box.querySelectorAll('.note-card:not(.out)').length<max){const n=NOTE_Q.shift(),d=document.createElement('div');d.className='note-card';d.title='Tap to dismiss';
    d.innerHTML=`<span class="ic">${n.icon}</span><b>${n.title}</b><br>${n.sub||''}`;d.onclick=()=>dismissNote(d);box.appendChild(d);d._t=setTimeout(()=>dismissNote(d),NOTE_Q.length?3400:5200)}}
function dismissNote(d){if(d.classList.contains('out'))return;clearTimeout(d._t);d.classList.add('out');setTimeout(()=>{d.remove();pumpNotes()},380)}

function addXP(pr,n){if(n>0){n=Math.round(n*xpMult());passAdd(pr,n)}pr.xp+=n;const L=levelOf(pr.xp).l;
  while(pr.level<L){pr.level++;const lv=pr.level,coins=levelCoins(lv),items=LEVEL_ITEMS[lv]||[];pr.coins+=coins;pr.career.earned+=coins;items.forEach(id=>grant(pr,id));
    if(lv%5===0)liveEvent(pr,{type:'level',level:lv});notify('⭐',`${esc(pr.name)} reached level ${lv}!`,`+${coins} 🪙${items.length?' · Unlocked '+items.map(id=>`<b>${esc(id.split(':')[2])}</b>`).join(', '):''}`);SFX.cheer()}}

/* ---------- Double XP weekends ---------- */
const xpMult=()=>{const d=new Date().getDay();return d===0||d===6?2:1};

/* ---------- Fairway Pass: a free 40-tier season that resets on the 1st of each month ---------- */
const PASS_TIERS=40,PASS_XP=250,PASS_BONUS_XP=500,PASS_DUP=1000;
const PASS_REW=[{c:100},{b:1},{c:150},{c:200},{i:'acc:design:Thunderball'},{c:250},{b:1},{i:'acc:trail:Thunder'},{c:300},{i:'acc:glasses:Storm Eyes'},
 {c:300},{i:'acc:title:Season Legend'},{b:1},{c:400},{i:'acc:back:Storm Cloak'},{c:400},{pb:1},{i:'acc:pattern:Thunderstorm'},{c:500},{i:'acc:skinfx:Molten'},
 {c:500},{b:2},{c:600},{i:'acc:title:Stormbringer'},{i:'acc:pet:Storm Dragon'},{c:600},{pb:1},{c:750},{i:'acc:club:Stormbreaker'},{b:2},
 {c:800},{i:'acc:holeout:Thunderstrike'},{c:1000},{pb:1},{i:'acc:aura:Thunderstorm'},{c:1000},{i:'acc:skinfx:Galaxy'},{c:1500},{i:'acc:back:Phoenix Wings'},{i:'acc:hat:Storm Crown',c:2500}];
const monthKey=()=>todayKey().slice(0,7);
function passSt(pr){if(!pr.pass||pr.pass.s!==monthKey())pr.pass={s:monthKey(),xp:0,got:[],bonus:0,max:(pr.pass&&pr.pass.max)||0};return pr.pass}
const passTier=ps=>Math.min(PASS_TIERS,Math.floor(ps.xp/PASS_XP));
const passBonusAvail=ps=>Math.max(0,Math.floor((ps.xp-PASS_TIERS*PASS_XP)/PASS_BONUS_XP)-ps.bonus);
const passOpen=pr=>{const ps=passSt(pr),t=passTier(ps),o=[];for(let n=1;n<=t;n++)if(!ps.got.includes(n))o.push(n);return o};
function passAdd(pr,n){const ps=passSt(pr),t0=passTier(ps),b0=passBonusAvail(ps);ps.xp+=n;const t1=passTier(ps);ps.max=Math.max(ps.max||0,t1);
  if(t1>t0){const r=PASS_REW[t1-1];notify('🎟️',`Fairway Pass tier ${t1}!`,`${esc(pr.name)} unlocked ${r.i?`<b>${esc(r.i.split(':')[2])}</b>`:passRewText(r)}. Claim it from 🎟️ Fairway Pass on the home screen.`)}
  else if(passBonusAvail(ps)>b0)notify('🎁','Fairway Pass bonus!',`${esc(pr.name)} earned a bonus Mystery Box. Claim it from 🎟️ Fairway Pass.`)}
function passRewText(r){return[r.c&&!r.i?`${r.c.toLocaleString()} 🪙`:'',r.b?`${r.b} Mystery Box${r.b>1?'es':''}`:'',r.pb?'Premium Box':''].filter(Boolean).join(' + ')}
function passClaim(pr,n){const ps=passSt(pr);if(n>passTier(ps)||ps.got.includes(n))return null;ps.got.push(n);const r=PASS_REW[n-1],out={txt:[]};
  if(r.c){pr.coins+=r.c;pr.career.earned+=r.c;out.txt.push(`+${r.c.toLocaleString()} 🪙`)}
  if(r.b){pr.boxes=(pr.boxes||0)+r.b;out.txt.push(`${r.b} 🎁`)}
  if(r.pb){pr.pboxes=(pr.pboxes||0)+r.pb;out.txt.push('1 💎')}
  if(r.i){const[,k,v]=r.i.split(':');if(owns(pr,r.i)){pr.coins+=PASS_DUP;pr.career.earned+=PASS_DUP;out.txt.push(`+${PASS_DUP.toLocaleString()} 🪙 (already owned ${v})`)}else{grant(pr,r.i);out.item={id:r.i,k,v,r:rarityOf(accEntry(r.i))};out.txt.push(v)}}
  return out}
function passClaimBonus(pr){const ps=passSt(pr),n=passBonusAvail(ps);if(!n)return 0;ps.bonus+=n;pr.boxes=(pr.boxes||0)+n;return n}
function showPass(pr,keep){const md=$('#modal');const old=md.querySelector('.mbox.passbox'),top=keep&&old?old.scrollTop:null;md.classList.remove('hidden');
  const ps=passSt(pr),tier=passTier(ps),done=tier>=PASS_TIERS,into=done?(ps.xp-PASS_TIERS*PASS_XP)%PASS_BONUS_XP:ps.xp-tier*PASS_XP,open=passOpen(pr),bon=passBonusAvail(ps);
  const end=new Date();end.setMonth(end.getMonth()+1,1);end.setHours(0,0,0,0);const mon=new Date().toLocaleDateString(undefined,{month:'long'});
  md.innerHTML=`<div class="mbox passbox"><div class="ps-head"><div><h2 style="margin:0">🎟️ Fairway Pass · ${esc(pr.name)}</h2><div class="note">⛈️ Storm Season · ${esc(mon)} · new season in ${fmtLeft(end-Date.now())}</div></div><button class="ghost" id="ps-x">✕</button></div>
   <div class="ps-prog"><div class="ps-tier">${tier}</div><div style="flex:1;min-width:180px"><div class="xpbar"><i style="width:${into/(done?PASS_BONUS_XP:PASS_XP)*100}%"></i></div><small>${done?`Pass complete! Every ${PASS_BONUS_XP} more XP earns a bonus 🎁 Mystery Box (${into}/${PASS_BONUS_XP})`:`${into}/${PASS_XP} XP to tier ${tier+1}`} · earn XP from holes, rounds, challenges, the daily reward and the Lucky Spin${xpMult()>1?' · <b style="color:#ffd56b">⚡ 2× XP this weekend</b>':''}</small></div>
   ${open.length||bon?`<button class="big gold" id="ps-all">Claim all (${open.length+bon})</button>`:''}</div>
   <div class="ps-grid">${PASS_REW.map((r,i)=>{const n=i+1,got=ps.got.includes(n),op=n<=tier&&!got,e=r.i&&accEntry(r.i),rk=e?rarityOf(e):-1;
     return`<div class="ps-t ${got?'got':''} ${op?'open':''} ${n>tier?'lock':''} ${rk===4?'myth':rk===3?'leg':''}" data-n="${n}"><small>Tier ${n}</small>${r.i?`<canvas width="120" height="120" data-pp="${esc(r.i)}"></canvas><b class="${rk===4?'mythtxt':''}">${esc(r.i.split(':')[2])}</b><em>${rk===4?'Mythic':'Legendary'} ${ACC_LABEL[r.i.split(':')[1]].replace(/s$/,'')}${r.c?` + ${r.c.toLocaleString()} 🪙`:''}</em>`:`<div class="ps-ic">${r.pb?'💎':r.b?'🎁':'🪙'}</div><b>${passRewText(r)}</b>`}<span>${got?'✓ Claimed':op?'Tap to claim!':'🔒 Locked'}</span></div>`}).join('')}</div>
   <p class="note">The Pass is free for everyone. ⛈️ Storm cosmetics can only be won here, and they're yours to keep. If you already own one, you get ${PASS_DUP.toLocaleString()} 🪙 instead. A new season starts on the 1st of every month.</p></div>`;
  const box=md.querySelector('.passbox');
  if(top!=null)box.scrollTop=top;else{const tg=md.querySelector('.ps-t.open')||md.querySelector(`.ps-t[data-n="${Math.min(PASS_TIERS,tier+1)}"]`);if(tg&&tier>4)tg.scrollIntoView({block:'center'})}
  $('#ps-x').onclick=()=>{md.classList.add('hidden');renderHub();renderTitleWallet()};
  md.querySelectorAll('.ps-t.open').forEach(el=>el.onclick=()=>{const r=passClaim(pr,+el.dataset.n);if(!r)return;saveProfiles();checkAch(pr);
    if(r.item){if(r.item.r===4)liveEvent(pr,{type:'mythic',item:r.item.v,how:'pass'});mythicReveal(pr,r.item,'🎟️',()=>showPass(pr,true))}else{SFX.coin();toast(`🎟️ ${r.txt.join(' · ')}`);showPass(pr,true)}});
  if($('#ps-all'))$('#ps-all').onclick=()=>{const all=[],items=[];for(const n of passOpen(pr)){const r=passClaim(pr,n);if(r){all.push(...r.txt);if(r.item)items.push(r.item)}}const b=passClaimBonus(pr);if(b)all.push(`${b} bonus 🎁`);
    saveProfiles();checkAch(pr);SFX.cheer();confettiDom();toast(`🎟️ Claimed: ${all.slice(0,6).join(' · ')}${all.length>6?` and ${all.length-6} more`:''}`);
    const best=items.sort((a,b)=>b.r-a.r)[0];if(best){if(best.r===4)liveEvent(pr,{type:'mythic',item:best.v,how:'pass'});mythicReveal(pr,best,'🎟️',()=>showPass(pr,true))}else showPass(pr,true)};
  const t0=performance.now(),cvs=[...md.querySelectorAll('canvas[data-pp]')],loop=()=>{if(!cvs.length||!document.body.contains(cvs[0])||md.classList.contains('hidden'))return;const t=(performance.now()-t0)/1000;
    cvs.forEach(cv=>{const[,k,v]=cv.dataset.pp.split(':'),c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,120);drawAccPreview(c,k,v,t,pr)});requestAnimationFrame(loop)};loop()}

/* ---------- Lucky Spin: one free spin a day, plus a bonus spin for finishing all daily challenges ---------- */
const SPIN=[{t:'50',c:50,w:20,col:'#1e3a8a'},{t:'100',c:100,w:18,col:'#7c3aed'},{t:'🎁 Box',b:1,w:10,col:'#047857'},{t:'200',c:200,w:13,col:'#b45309'},{t:'+200 XP',x:200,w:14,col:'#0e7490'},
 {t:'300',c:300,w:9,col:'#be123c'},{t:'💎 Box',pb:1,w:2.5,col:'#a21caf'},{t:'500',c:500,w:6,col:'#4338ca'},{t:'+500 XP',x:500,w:6,col:'#0f766e'},{t:'JACKPOT',c:5000,w:1.5,col:'#ca8a04'}];
function spinSt(pr){pr.spin=pr.spin||{day:'',extra:0,jack:0};return pr.spin}
const spinsLeft=pr=>{const s2=spinSt(pr);return(s2.day!==todayKey()?1:0)+(s2.extra||0)};
function spinPrize(r){return r.c?(r.c===5000?'💰 JACKPOT! 5,000 🪙':`+${r.c} 🪙`):r.x?`+${r.x} XP`:r.pb?'A free 💎 Premium Box!':'A free 🎁 Mystery Box!'}
function drawWheel(c,rot,t,hi){const N=SPIN.length,A=TAU/N;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,600,600);c.translate(300,300);
  c.fillStyle='#3b2a05';c.beginPath();c.arc(0,0,296,0,TAU);c.fill();
  for(let k=0;k<24;k++){const a=k/24*TAU,on=(Math.floor(t*6)+k)%2;circ(c,Math.cos(a)*284,Math.sin(a)*284,6,on?'#fff7c2':'#a16207')}
  c.save();c.rotate(rot);for(let i=0;i<N;i++){const a0=i*A-Math.PI/2,r=SPIN[i];c.beginPath();c.moveTo(0,0);c.arc(0,0,268,a0,a0+A);c.closePath();
    const g=c.createRadialGradient(0,0,40,0,0,268);g.addColorStop(0,shade(r.col,.25));g.addColorStop(1,r.col);c.fillStyle=g;c.fill();if(hi===i){c.fillStyle='rgba(255,255,255,.28)';c.fill()}c.strokeStyle='#fde68a';c.lineWidth=3;c.stroke();
    c.save();c.rotate(a0+A/2);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;
    const jp=r.c===5000;c.font=`900 ${jp?30:r.t.length>5?30:40}px system-ui`;c.translate(178,0);c.rotate(Math.PI/2);c.fillText(r.t,0,0);if(r.c&&!jp){c.font='26px system-ui';c.fillText('🪙',0,34)}if(jp){c.font='30px system-ui';c.fillText('💰',0,36)}c.restore()}
  c.restore();const hg=c.createRadialGradient(-10,-10,4,0,0,52);hg.addColorStop(0,'#fff7c2');hg.addColorStop(1,'#d4a017');c.fillStyle=hg;c.beginPath();c.arc(0,0,50,0,TAU);c.fill();c.strokeStyle='#7c5a06';c.lineWidth=4;c.stroke();
  c.font='44px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('⛳',0,2)}
function showSpin(pr){const md=$('#modal');md.classList.remove('hidden');let rot=0,busy=false,t0=performance.now(),hi=-1;
  const odds=SPIN.map(r=>`${r.t==='JACKPOT'?'Jackpot (5,000 🪙)':r.c?r.c+' 🪙':r.t} ${r.w}%`).join(' · ');
  const paint=()=>{md.innerHTML=`<div class="mbox" style="max-width:440px;text-align:center"><h2 style="margin-bottom:2px">🎡 Lucky Spin · ${esc(pr.name)}</h2><p class="note" style="margin:0">One free spin every day. Finish all three 🎯 daily challenges for a bonus spin.</p>
    <div class="wheelwrap"><canvas id="sp-cv" width="600" height="600"></canvas><div class="sp-ptr">▼</div></div><div class="sp-res" id="sp-res"></div>
    <div class="row" style="justify-content:center;gap:8px"><button class="big gold" id="sp-go"></button><button class="ghost" id="sp-x">Close</button></div><details class="note" style="margin-top:8px"><summary>Prize odds</summary>${odds}</details></div>`;
   const cv=$('#sp-cv'),c=cv.getContext('2d'),btn=$('#sp-go');
   const upd=()=>{const n=spinsLeft(pr);btn.disabled=busy||!n;btn.textContent=busy?'Spinning…':n?`SPIN!${n>1?` (${n})`:''}`:'Come back tomorrow'};upd();
   const loop=()=>{if(!document.body.contains(cv))return;drawWheel(c,rot,(performance.now()-t0)/1000,hi);requestAnimationFrame(loop)};loop();
   $('#sp-x').onclick=()=>{if(busy)return;md.classList.add('hidden');renderHub();renderTitleWallet()};
   btn.onclick=()=>{if(busy||!spinsLeft(pr))return;ac();const st=spinSt(pr);if(st.day!==todayKey())st.day=todayKey();else st.extra--;
     let x=Math.random()*100,idx=0;for(let i=0;i<SPIN.length;i++){x-=SPIN[i].w;if(x<0){idx=i;break}}const r=SPIN[idx];
     if(r.c){pr.coins+=r.c;pr.career.earned+=r.c}if(r.b)pr.boxes=(pr.boxes||0)+r.b;if(r.pb)pr.pboxes=(pr.pboxes||0)+r.pb;if(r.c===5000)st.jack=(st.jack||0)+1;saveProfiles();
     busy=true;hi=-1;$('#sp-res').textContent='';upd();const A=TAU/SPIN.length,start=rot,target=-(idx*A+A/2)+(Math.random()-.5)*A*.7,base=start-((start%TAU)+TAU)%TAU,end=base+TAU*6+((target%TAU)+TAU)%TAU,T0=performance.now(),D=4600;let lastSeg=-1;
     const anim=()=>{if(!document.body.contains(cv))return;const k=Math.min(1,(performance.now()-T0)/D),e=1-Math.pow(1-k,4);rot=start+(end-start)*e;const seg=Math.floor(rot/A);if(seg!==lastSeg){lastSeg=seg;SFX.click()}
       if(k<1){requestAnimationFrame(anim);return}busy=false;hi=idx;if(r.x){addXP(pr,r.x);checkAch(pr)}checkAch(pr);saveProfiles();$('#sp-res').textContent=spinPrize(r);
       if(r.c===5000||r.pb){SFX.cheer();confettiDom();setTimeout(confettiDom,500)}else{SFX.coin();if(r.c>=300||r.b)confettiDom()}upd();renderTitleWallet()};anim()}};
  paint()}

/* ---------- daily login reward ---------- */
const DAILY_REWARDS=[25,40,50,75,100,125,250];
function dailyState(pr){const t=todayKey(),L=pr.login;if(L.last===t)return{claimed:true,day:L.streak};const gap=L.last?dayDiff(L.last,t):99;return{claimed:false,day:gap===1?L.streak%7+1:1}}
function claimDaily(pr){const st=dailyState(pr);if(st.claimed)return;const amt=DAILY_REWARDS[st.day-1],t=todayKey(),L=pr.login;
  L.run=L.last&&dayDiff(L.last,t)===1?(L.run||0)+1:1;L.best=Math.max(L.best||0,L.run);L.streak=st.day;L.last=t;
  pr.coins+=amt;pr.career.earned+=amt;let extra='';if(st.day===7){pr.boxes=(pr.boxes||0)+1;extra=' + a free 🎁 Mystery Box'}
  addXP(pr,25);checkAch(pr);saveProfiles();SFX.coin();return`+${amt} 🪙${extra}`}

/* ---------- daily challenges ---------- */
const CHALLENGES=[
 {id:'birdies',txt:'Make 2 birdies or better',goal:2,ev:'hole',f:d=>d.diff<0,coins:300},
 {id:'pars',txt:'Make par or better on 6 holes',goal:6,ev:'hole',f:d=>d.diff<=0,coins:250},
 {id:'holes',txt:'Play 18 holes (any rounds)',goal:18,ev:'hole',f:()=>true,coins:250},
 {id:'drive',txt:'Hit a drive 270+ yards',goal:1,ev:'drive',f:d=>d>=270,coins:300},
 {id:'fairways',txt:'Hit 5 fairways off the tee',goal:5,ev:'fairway',f:()=>true,coins:200},
 {id:'putt20',txt:'Sink a putt from 20+ feet',goal:1,ev:'holed',f:d=>d.isPutt&&d.ft>=20,coins:350},
 {id:'oneputt',txt:'Make 3 one-putts',goal:3,ev:'holed',f:d=>d.onePutt,coins:250},
 {id:'chipin',txt:'Hole out from off the green',goal:1,ev:'holed',f:d=>d.offGreen&&d.strokes>1,coins:600},
 {id:'sand',txt:'Hit from a bunker onto the green',goal:1,ev:'shot',f:d=>(d.from==='bunker'||d.from==='plugged')&&d.to==='green',coins:300},
 {id:'rounds',txt:'Finish 2 rounds',goal:2,ev:'round',f:()=>true,coins:250},
 {id:'even',txt:'Finish a round at even par or better',goal:1,ev:'round',f:d=>d.tp<=0,coins:450},
 {id:'win',txt:'Win a match against computer golfers',goal:1,ev:'round',f:d=>d.won&&d.cpus>0,coins:350},
 {id:'tour',txt:'Play a tournament round',goal:1,ev:'round',f:d=>d.tour,coins:400},
 {id:'eagle',txt:'Make an eagle (or a hole in one!)',goal:1,ev:'hole',f:d=>d.diff<=-2,coins:700},
 {id:'fire',txt:'Get on fire: 2 birdies in a row',goal:1,ev:'hole',f:d=>d.fire>=2,coins:450},
];
CHALLENGES.forEach(c=>c.coins=Math.round(c.coins*.2/5)*5);const CH_BONUS=150;
function hashStr(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function todaysChallenges(){const r=mulberry32(hashStr('ch'+todayKey())),pool=[...CHALLENGES],out=[];while(out.length<3){const i=Math.floor(r()*pool.length);out.push(pool.splice(i,1)[0])}return out}
function chState(pr){const t=todayKey();if(!pr.daily||pr.daily.date!==t)pr.daily={date:t,prog:{},done:[],bonus:false};return pr.daily}

/* ---------- achievements ---------- */
const ACH=[
 {id:'pass10',icon:'🎟️',name:'Season Ticket',desc:'Reach tier 10 of the Fairway Pass',coins:300,t:(c,p)=>((p.pass&&p.pass.max)||0)>=10},
 {id:'pass40',icon:'⛈️',name:'Storm Chaser',desc:'Reach tier 40 of a Fairway Pass season',coins:1500,t:(c,p)=>((p.pass&&p.pass.max)||0)>=40},
 {id:'jackpot',icon:'💰',name:'Jackpot!',desc:'Hit the jackpot on the Lucky Spin',coins:500,t:(c,p)=>((p.spin&&p.spin.jack)||0)>=1},
 {id:'round1',icon:'⛳',name:'Tee Time',desc:'Finish your first round',coins:200,t:c=>c.rounds>=1},
 {id:'round10',icon:'📅',name:'Regular',desc:'Finish 10 rounds',coins:1000,t:c=>c.rounds>=10},
 {id:'round50',icon:'🏌️',name:'Grinder',desc:'Finish 50 rounds',coins:4000,item:'acc:title:Grinder',t:c=>c.rounds>=50},
 {id:'birdie',icon:'🐦',name:'Tweet Tweet',desc:'Make a birdie',coins:150,t:c=>c.birdies>=1},
 {id:'birdie50',icon:'🦅',name:'Birdie Hunter',desc:'Make 50 birdies',coins:3000,item:'acc:title:Birdie Hunter',t:c=>c.birdies>=50},
 {id:'eagle',icon:'🦅',name:'Eagle Eye',desc:'Make an eagle',coins:750,t:c=>c.eagles>=1},
 {id:'ace',icon:'🎯',name:'Ace!',desc:'Make a hole in one',coins:2500,item:'acc:title:Ace',t:c=>c.aces>=1},
 {id:'drive300',icon:'💣',name:'Bomber',desc:'Hit a 300-yard drive',coins:750,item:'acc:title:Bomber',t:c=>c.longest>=300},
 {id:'putt30',icon:'🎳',name:'From Downtown',desc:'Sink a putt from 30+ feet',coins:750,t:c=>c.longPutt>=30},
 {id:'chipin',icon:'🪄',name:'Chip-In',desc:'Hole out from off the green',coins:500,t:c=>c.chipins>=1},
 {id:'under',icon:'📉',name:'Under Par',desc:'Finish a 9+ hole round under par',coins:1000,t:c=>c.underPar>=1},
 {id:'clean',icon:'🧼',name:'Clean Card',desc:'Finish a 9+ hole round without a bogey',coins:1500,t:c=>c.bogeyFree>=1},
 {id:'fire',icon:'🔥',name:'Heater',desc:'Make 3 birdies in a row',coins:1500,item:'acc:title:Heater',t:c=>c.hotBest>=3},
 {id:'legend',icon:'👑',name:'Legend Slayer',desc:'Win a match against Legend computer golfers',coins:2000,item:'acc:title:Legend Slayer',t:c=>c.legendWins>=1},
 {id:'courses',icon:'🗺️',name:'Globetrotter',desc:'Finish a round on all 7 courses',coins:3000,item:'acc:title:Globetrotter',t:c=>c.courses.length>=7},
 {id:'tour',icon:'🏆',name:'Tour Card',desc:'Play a tournament round',coins:500,t:c=>c.tours>=1},
 {id:'champ',icon:'🥇',name:'Champion',desc:'Win an online tournament',coins:5000,item:'acc:title:Champion',t:c=>c.tourWins>=1},
 {id:'streak7',icon:'📆',name:'Dedicated',desc:'Claim the daily reward 7 days in a row',coins:1000,item:'acc:pet:Golden Retriever',t:(c,p)=>(p.login.best||0)>=7},
 {id:'chall25',icon:'🎯',name:'Challenger',desc:'Complete 25 daily challenges',coins:2000,item:'acc:pet:Gopher',t:c=>c.chDone>=25},
 {id:'collect30',icon:'👗',name:'Fashionista',desc:'Own 30 cosmetics',coins:1500,item:'acc:title:Fashionista',t:(c,p)=>p.owned.filter(x=>x.startsWith('acc:')).length>=30},
 {id:'lvl10',icon:'⭐',name:'Rising Star',desc:'Reach level 10',coins:1000,t:(c,p)=>p.level>=10},
 {id:'rich',icon:'💰',name:'High Roller',desc:'Have 25,000 coins at once',coins:0,item:'acc:title:High Roller',t:(c,p)=>p.coins>=25000},
 // prestige: hard on purpose, and each one pays out a Mythic
 {id:'ace3',icon:'⚡',name:'Ace Machine',desc:'Make 3 holes in one',coins:10000,item:['acc:aura:Lightning','acc:title:Ace Machine'],myth:1,t:c=>c.aces>=3},
 {id:'flawless',icon:'💎',name:'Untouchable',desc:'Finish 5 rounds of 9+ holes without a bogey',coins:5000,item:'acc:title:Untouchable',myth:1,t:c=>c.bogeyFree>=5},
 {id:'chall100',icon:'🐐',name:'The GOAT',desc:'Complete 100 daily challenges',coins:10000,item:'acc:title:The GOAT',myth:1,t:c=>c.chDone>=100},
 {id:'streak30',icon:'🔥',name:'Rise of the Phoenix',desc:'Claim the daily reward 30 days in a row',coins:5000,item:'acc:pet:Phoenix',myth:1,t:(c,p)=>(p.login.best||0)>=30},
 {id:'major',icon:'👑',name:'Major Champion',desc:'Win a monthly Major tournament',coins:15000,item:['acc:title:Major Champion','acc:trail:Crown Jewels'],myth:1,t:c=>c.majorWins>=1},
 {id:'lvl40',icon:'🐲',name:'Dragon Master',desc:'Reach level 40',coins:8000,myth:1,t:(c,p)=>p.level>=40},
];
ACH.forEach(a=>a.coins=Math.round(a.coins*.2/25)*25);
function checkAch(pr){for(const a of ACH){if(pr.ach.includes(a.id)||!a.t(pr.career,pr))continue;pr.ach.push(a.id);pr.coins+=a.coins;pr.career.earned+=a.coins;const its=[].concat(a.item||[]);its.forEach(id=>grant(pr,id));addXP(pr,a.myth?500:100);
  notify(a.icon,`${a.myth?'<span class="mythtxt">MYTHIC</span> ':''}Achievement: ${a.name}`,`${esc(a.desc)}${a.coins?` · +${a.coins.toLocaleString()} 🪙`:''}${its.length?` · Unlocked <b>${its.map(id=>esc(id.split(':')[2])).join(' + ')}</b>`:''}`);SFX.cheer();if(a.myth)liveEvent(pr,{type:'mythic',item:a.name,how:'ach'})}
  checkBook(pr)}

/* ---------- collection book: milestones for owning cosmetics ---------- */
const BOOK=[{n:10,coins:500},{n:20,coins:1000,pbox:1},{n:35,coins:2000},{n:50,coins:3000,pbox:1},{n:65,coins:4000,pbox:2},{n:75,coins:5000,item:'acc:holeout:Golden Crowns'},{n:90,coins:6000,pbox:2},{n:100,coins:10000,item:'acc:aura:Celestial'},{n:125,coins:15000,pbox:3},{n:150,coins:25000,pbox:5}];
BOOK.forEach(m=>m.coins=Math.round(m.coins*.15/25)*25);
const accOwned=pr=>{let n=0;for(const k in ACC)for(const e of ACC[k])if(e[1]!==0&&pr.owned.includes(`acc:${k}:${e[0]}`))n++;return n};
const accTotal=()=>{let n=0;for(const k in ACC)for(const e of ACC[k])if(e[1]!==0)n++;return n};
const mythAll=()=>{const o=[];for(const k in ACC)for(const e of ACC[k])if(e[4]==='M')o.push({id:`acc:${k}:${e[0]}`,k,v:e[0],e});return o};
function checkBook(pr){pr.book=pr.book||[];const have=accOwned(pr);for(const m of BOOK){if(have<m.n||pr.book.includes(m.n))continue;pr.book.push(m.n);pr.coins+=m.coins;pr.career.earned+=m.coins;if(m.pbox)pr.pboxes=(pr.pboxes||0)+m.pbox;if(m.item)grant(pr,m.item);
  notify('📖',`Collection milestone: ${m.n} cosmetics!`,`+${m.coins.toLocaleString()} 🪙${m.pbox?` · ${m.pbox} free 💎 Premium Box${m.pbox>1?'es':''}`:''}${m.item?` · Unlocked <b class="mythtxt">${esc(m.item.split(':')[2])}</b>`:''}`);SFX.cheer();if(m.item)checkBook(pr)}}
function showBook(pr){checkBook(pr);saveProfiles();const md=$('#modal');md.classList.remove('hidden');const have=accOwned(pr),tot=accTotal(),next=BOOK.find(m=>have<m.n);
  const cats=Object.keys(ACC).map(k=>{const it=ACC[k].filter(e=>e[1]!==0),o=it.filter(e=>pr.owned.includes(`acc:${k}:${e[0]}`)).length;return`<div class="bk-cat"><span>${ACC_LABEL[k]}</span><div class="xpbar"><i style="width:${it.length?o/it.length*100:0}%"></i></div><b>${o}/${it.length}</b></div>`}).join('');
  const my=mythAll();
  md.innerHTML=`<div class="mbox" style="max-width:680px"><h2>📖 Collection Book · ${esc(pr.name)}</h2><p class="note">Every cosmetic you own counts. Hit a milestone to win coins, free 💎 Premium Boxes and Mythic rewards you can't get any other way.</p>
   <div class="bk-total"><b>${have}</b> / ${tot} collected<div class="xpbar big"><i style="width:${have/tot*100}%"></i></div>${next?`<small>Next reward at ${next.n}: ${next.coins.toLocaleString()} 🪙${next.pbox?` + ${next.pbox} 💎`:''}${next.item?` + <b class="mythtxt">${esc(next.item.split(':')[2])}</b>`:''} (${next.n-have} to go)</small>`:'<small>Every milestone claimed. Legend!</small>'}</div>
   <div class="bk-miles">${BOOK.map(m=>`<div class="bk-m ${pr.book.includes(m.n)?'done':have>=m.n?'ready':''} ${m.item?'myth':''}"><b>${m.n}</b><span>${m.item?'🌈':m.pbox?'💎'.repeat(Math.min(3,m.pbox)):'🪙'}</span></div>`).join('')}</div>
   <h3 style="margin:14px 0 6px">🌈 Mythics <span class="sub">${my.filter(x=>pr.owned.includes(x.id)).length}/${my.length}</span></h3>
   <div class="bk-myth">${my.map(x=>{const own=pr.owned.includes(x.id);return`<div class="bk-mi ${own?'own':''}" title="${esc(own?'Owned':unlockText(x.e[3],x.e))}"><canvas width="120" height="120" data-bkp="${x.k}|${esc(x.v)}"></canvas><div>${own?'':'🔒 '}${esc(x.v)}</div><small>${ACC_LABEL[x.k]}</small></div>`}).join('')}</div>
   <h3 style="margin:14px 0 6px">By category</h3><div class="bk-cats">${cats}</div>
   <div class="row" style="justify-content:flex-end"><button class="big" id="bk-ok">Close</button></div></div>`;
  const t0=performance.now(),draw=()=>{const cvs=md.querySelectorAll('canvas[data-bkp]');if(!cvs.length||md.classList.contains('hidden'))return;const t=(performance.now()-t0)/1000;cvs.forEach(cv=>{const[k,v]=cv.dataset.bkp.split('|'),c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,120);drawAccPreview(c,k,v,t,pr);if(!pr.owned.includes(`acc:${k}:${v}`)){c.fillStyle='rgba(5,10,8,.55)';c.fillRect(0,0,120,120)}});requestAnimationFrame(draw)};draw();
  $('#bk-ok').onclick=()=>{md.classList.add('hidden');renderHub()}}

/* ---------- event tracking (called from the game) ---------- */
function track(p,ev,d){if(!p||p.prof<0)return;const pr=PROFILES[p.prof];if(!pr)return;const c=pr.career;
  if(ev==='hole'){addXP(pr,10+(d.diff<0?20:0)+(d.diff<=-2?30:0)+(d.score===1?250:0));c.hotBest=Math.max(c.hotBest,d.fire||0)}
  if(ev==='holed'){if(d.isPutt)c.longPutt=Math.max(c.longPutt,Math.round(d.ft));if(d.offGreen&&d.strokes>1)c.chipins++}
  if(ev==='round'){if(d.holes>=9&&d.tp<0)c.underPar++;if(d.holes>=9&&d.bogeyFree)c.bogeyFree++;if(d.won&&d.cpus>0&&d.diffLevel==='Legend')c.legendWins++;if(!c.courses.includes(d.course))c.courses.push(d.course);if(d.tour)c.tours++;
    addXP(pr,50+(d.won&&d.players>1?50:0)+(d.tour?100:0))}
  const ds=chState(pr);
  for(const ch of todaysChallenges()){if(ch.ev!==ev||ds.done.includes(ch.id))continue;let ok=false;try{ok=ch.f(d)}catch(e){}if(!ok)continue;
    ds.prog[ch.id]=(ds.prog[ch.id]||0)+1;if(ds.prog[ch.id]>=ch.goal){ds.done.push(ch.id);c.chDone++;pr.coins+=ch.coins;c.earned+=ch.coins;addXP(pr,75);notify('🎯','Challenge complete!',`${esc(ch.txt)} · +${ch.coins} 🪙`);SFX.coin()}}
  if(ds.done.length===3&&!ds.bonus){ds.bonus=true;spinSt(pr).extra=(spinSt(pr).extra||0)+1;pr.coins+=CH_BONUS;c.earned+=CH_BONUS;addXP(pr,100);notify('🏅','All daily challenges done!',`Bonus +${CH_BONUS} 🪙 and a free 🎡 Lucky Spin. New challenges tomorrow.`)}
  checkAch(pr);saveProfiles()}

/* ---------- locker: swap your look from the home screen ---------- */
