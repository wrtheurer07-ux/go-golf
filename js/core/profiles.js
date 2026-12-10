// Fairway Legends — Golfer profiles, coins, saving, and handicaps.
'use strict';
/* ===================== PROFILES / ECONOMY ===================== */
const PKEY='fl_profiles_v2';
function itemPrice(id){const[t,a,b]=id.split(':');if(t==='club')return BRANDS[a]?.[+b]?.price??0;if(t==='course')return courseById(a).price;if(t==='ball')return BALL_GEAR[+a]?.price??0;if(t==='acc'){const e=ACC[a]?.find(z=>z[0]===b);return e?e[1]:0}return 0}
function owns(pr,id){return itemPrice(id)===0||pr.owned.includes(id)}
function newProfile(name,look,bag,grand){const p={name:name||'Player',look:{...randomLook(),...(look||{})},bag:{...DEFAULT_BAG,...(bag||{})},coins:500,owned:[]};if(grand)for(const cat in p.bag)p.owned.push(`club:${cat}:${p.bag[cat]}`);return fixProfile(p)}
function fixProfile(p){p.coins=p.coins??500;p.owned=p.owned||[];p.bag={...DEFAULT_BAG,...(p.bag||{})};p.gear={...DEFAULT_GEAR,...(p.gear||{})};
  const rl=randomLook();p.look={...rl,hand:'Right',...(p.look||{})};
  for(const k in LIST_KEYS)if(!LIST_KEYS[k].includes(p.look[k]))p.look[k]=k==='hand'?'Right':rl[k];
  p.career={rounds:0,best:{},longest:0,aces:0,eagles:0,birdies:0,earned:0,chipins:0,longPutt:0,underPar:0,bogeyFree:0,legendWins:0,courses:[],tours:0,tourWins:0,chDone:0,hotBest:0,...(p.career||{})};
  p.hist=Array.isArray(p.hist)?p.hist:[];p.tours=p.tours||{};p.ledger=p.ledger||{};p.claimed=p.claimed||[];p.state=p.state||'';
  p.xp=p.xp??(p.career.rounds*150);p.level=p.level||1;p.ach=p.ach||[];p.login={last:'',streak:0,run:0,best:0,...(p.login||{})};p.boxes=p.boxes||0;p.iap=p.iap||[];p.pboxes=p.pboxes||0;p.pity=p.pity||0;p.book=p.book||[];p.career.majorWins=p.career.majorWins||0;
  for(const cat in DEFAULT_BAG){if(!BRANDS[cat][p.bag[cat]]||!owns(p,`club:${cat}:${p.bag[cat]}`))p.bag[cat]=DEFAULT_BAG[cat]}
  if(!BALL_GEAR[p.gear.ball]||!owns(p,`ball:${p.gear.ball}`))p.gear.ball=0;
  if(!FLEX[p.gear.flex])p.gear.flex='Stiff';if(!LOFT[p.gear.loft])p.gear.loft='10.5°';
  for(const k in ACC){if(!ACC[k].some(a=>a[0]===p.look[k])||!owns(p,`acc:${k}:${p.look[k]}`))p.look[k]=freeOf(k)[0]}return p}
function loadProfiles(){try{let a=JSON.parse(localStorage.getItem(PKEY)||'null');if(!a){const old=JSON.parse(localStorage.getItem('fl_golfers')||'[]');a=old.map(o=>newProfile(o.name,o.look,o.bag,true))}return a.map(fixProfile)}catch(e){return[]}}
let PROFILES=loadProfiles();
function saveProfiles(){try{localStorage.setItem(PKEY,JSON.stringify(PROFILES))}catch(e){}try{scheduleCloud()}catch(e){}}
function ensureProfiles(n){while(PROFILES.length<n)PROFILES.push(newProfile('Player '+(PROFILES.length+1)));saveProfiles()}
/* ===================== HANDICAP ===================== */
// Each finished round gets a differential: strokes over par, scaled to 18 holes, minus the round's difficulty rating.
// A hole counts as at most par+3. The handicap index is the average of the best 8 of your last 10 differentials
// (best 80% when you have fewer than 10; at least 3 rounds are needed).
const CPU_HCP={Rookie:5,Pro:-3,Legend:-10};
const r1=v=>Math.round(v*10)/10;
function roundRating(m,weather,courseId){return r1(({Forward:-1.5,Back:1.5}[m.tees]||0)+({Easy:-1,Hard:1}[m.pins]||0)+({Slow:-.5,Fast:.5}[m.greens]||0)+({Calm:-1,Strong:1.5}[m.windSet]||0)+({Rain:.5,Windy:1}[weather]||0)+(m.assist==='Off'?1:0)+(courseById(courseId).mult-1)*3)}
function hcpInfo(pr){const R=(pr.hist||[]).slice(-10),n=R.length;if(n<3)return{idx:null,n,R,used:new Set(),k:0};
  const k=Math.max(1,Math.round(n*.8)),best=R.map((r,i)=>i).sort((a,b)=>R[a].diff-R[b].diff).slice(0,k);
  return{idx:clamp(r1(best.reduce((t,i)=>t+R[i].diff,0)/k),-20,54),n,R,used:new Set(best),k}}
const hcpOf=pr=>hcpInfo(pr).idx;
const fmtHcp=h=>h==null?'—':h<0?'+'+(-h).toFixed(1):h.toFixed(1);
const courseHcp=(h,holes)=>h==null?0:Math.round(h*holes/18);
function recordRound(pr,p){const H=G.holes,nH=H.length,par=H.reduce((a,h)=>a+h.par,0);
  const g=p.scores.reduce((a,x)=>a+x,0),adj=p.scores.reduce((a,x,i)=>a+Math.min(x,H[i].par+3),0),rating=roundRating(G.match,G.weather,G.course.id);
  pr.hist.push({d:Date.now(),c:G.course.id,h:nH,g,a:adj,par,r:rating,diff:r1((adj-par)*18/nH-rating),t:G.tour?G.tour.id:undefined});
  if(pr.hist.length>30)pr.hist=pr.hist.slice(-30)}
let toastT=null;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),2200)}
function confirmBox(html,yes){const md=$('#modal');md.classList.remove('hidden');md.innerHTML=`<div class="mbox" style="max-width:420px"><h2>Confirm purchase</h2><p>${html}</p><div class="row"><button class="ghost" id="cb-no">Cancel</button><button class="big" id="cb-yes">Buy</button></div></div>`;
  $('#cb-no').onclick=()=>md.classList.add('hidden');$('#cb-yes').onclick=()=>{md.classList.add('hidden');yes()}}
function itemLabel(id){const[t,a,b]=id.split(':');if(t==='club'){const x=BRANDS[a][+b];return`${x.brand} ${x.model}`}if(t==='course')return courseById(a).name;if(t==='ball')return BALL_GEAR[+a].name;return b}
function tryBuy(pr,id,done){const price=itemPrice(id);if(owns(pr,id)){done&&done();return}
  if(price==null){SFX.err();const ae=accEntry(id)||[];toast(unlockText(ae[3],ae));return}
  if(pr.coins<price){SFX.err();toast(`${pr.name} needs ${price-pr.coins} more 🪙 for ${itemLabel(id)}`);return}
  confirmBox(`Buy <b>${esc(itemLabel(id))}</b> for <b style="color:#ffd56b">${price} 🪙</b>?<br><span style="color:#9db5a3">${esc(pr.name)} has ${pr.coins} 🪙</span>`,()=>{pr.coins-=price;pr.owned.push(id);saveProfiles();SFX.coin();toast(`🎉 ${itemLabel(id)} unlocked!`);done&&done()})}
