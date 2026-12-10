// Fairway Legends — Mystery boxes, vault and pity timer.
'use strict';
const BOXES=[{id:'std',name:'Mystery Box',price:600,icon:'🎁',odds:[55,30,11.5,3,.5],desc:'A random cosmetic you don\'t own yet. Mostly Common and Rare, with a small chance of Epic, Legendary, or even Mythic.'},
 {id:'pre',name:'Premium Box',price:2500,icon:'💎',odds:[0,0,65,30,5],desc:'Guaranteed Epic or better, with a 0.5% Mythic chance.'},
 {id:'lucky',name:'Lucky Dip',price:250,icon:'🍀',odds:[75,22,3,0,0],group:'classic',desc:'Cheap and cheerful. Mostly Common items, with a small shot at Rare or Epic.'},
 {id:'th:Forms',name:'Form Shifter',price:4000,icon:'🌀',theme:'Forms',legend:1,odds:[0,0,0,70,30],desc:'Forms only: whole-body transformations. 8-Bit, Shadow Walker, Tidal, or one of five Mythic Forms.'},
 {id:'th:Armory',name:'Armory Crate',price:3000,icon:'🪖',theme:'Armory',legend:1,odds:[0,0,0,80,20],desc:'Power armor only: Vanguard pieces (Legendary) or a holographic Spectre piece (Mythic).'},
 {id:'th:Jobs',name:'Career Crate',price:900,icon:'💼',theme:'Jobs',odds:[40,35,19,5,1],desc:'Only work-wear: fire helmets, scrubs, hard hats, pilot caps, lab coats and more.'},
 {id:'th:Luxe',name:'Luxe Vault',price:2500,icon:'💎',theme:'Luxe',odds:[0,15,50,34,1],desc:'Only solid gold and chrome: gold caps, chrome visors, Cuban links, gold wings and more.'},
 {id:'th:Holiday',name:'Holiday Box',price:900,icon:'🎄',theme:'Holiday',odds:[40,35,19,5,1],desc:'Only Holiday items: Santa hats, ugly sweaters, snowy trails and more.'},
 {id:'th:Spooky',name:'Spooky Box',price:900,icon:'🎃',theme:'Spooky',odds:[40,35,19,5,1],desc:'Only Spooky items: witch hats, bat wings, skull paint and more.'},
 {id:'th:Sports',name:'Game Day Box',price:900,icon:'🏈',theme:'Sports',odds:[40,35,19,5,1],desc:'Only Sports items: helmets, jerseys, medals and more.'},
 {id:'th:Party',name:'Party Box',price:900,icon:'🎉',theme:'Party',odds:[40,35,19,5,1],desc:'Only Party items: party hats, disco balls, confetti and more.'},
 {id:'th:Spring',name:'Spring Box',price:900,icon:'🌷',theme:'Spring',odds:[40,35,19,5,1],desc:'Only Spring items: bunny ears, butterfly wings, hearts and more.'},
 {id:'th:Tropical',name:'Tropical Box',price:900,icon:'🌴',theme:'Tropical',odds:[40,35,19,5,1],desc:'Only Tropical items: straw hats, surfboards, leis and more.'},
 {id:'th:Fantasy',name:'Fantasy Box',price:1500,icon:'🐉',theme:'Fantasy',odds:[20,30,30,16,4],desc:'Only Fantasy items: wizard hats, wings, dragons and the best Mythics.'},
 {id:'th:Cyber',name:'Cyber Crate',price:3000,icon:'🤖',theme:'Cyber',legend:1,odds:[0,0,0,80,20],desc:'Legendary Cyber set pieces only: helmet, visor, Plasma clubs, Glitch trail and more.'},
 {id:'th:Samurai',name:'Samurai Chest',price:3000,icon:'⛩️',theme:'Samurai',legend:1,odds:[0,0,0,80,20],desc:'Legendary Samurai set pieces only: Kabuto, Katana clubs, Sakura trail and more.'},
 {id:'th:Space',name:'Space Capsule',price:3000,icon:'🚀',theme:'Space',legend:1,odds:[0,0,0,80,20],desc:'Legendary Space set pieces only: Space Helmet, Meteorite clubs, Rocket Fuel trail and more.'},
 {id:'th:Royal',name:'Royal Treasury',price:3000,icon:'👑',theme:'Royal',legend:1,odds:[0,0,0,80,20],desc:'Legendary Royal set pieces only: Emperor Crown, Royal Scepter clubs, Gold Dust trail and more.'},
 {id:'th:Inferno',name:'Inferno Chest',price:3000,icon:'🔥',theme:'Inferno',legend:1,odds:[0,0,0,80,20],desc:'Legendary Inferno set pieces only: Flame Crown, Obsidian clubs, Magma ball, Ember trail and more.'},
 {id:'th:Arcade',name:'Arcade Cabinet',price:3000,icon:'🕹️',theme:'Arcade',legend:1,odds:[0,0,0,80,20],desc:'Legendary Arcade set pieces only: Gamer Headset, Arcade clubs, Pixel Heart ball, 8-Bit trail and more.'},
 {id:'th:Candy',name:'Candy Jar',price:3000,icon:'🍭',theme:'Candy',legend:1,odds:[0,0,0,80,20],desc:'Legendary Candy set pieces only: Cupcake Hat, Candy Swirl clubs, Gumball ball, Sprinkles trail and more.'},
 {id:'pet',name:'Pet Carrier',price:2000,icon:'🐾',cat:['pet'],odds:[0,0,60,35,5],desc:'A pet you don\'t own yet. It could even be a Mythic dragon!'},
 {id:'fx',name:'Effects Orb',price:2000,icon:'🔮',cat:['aura','trail','holeout','celebrate','skinfx'],odds:[0,25,45,25,5],desc:'Auras, skin effects, ball trails, hole-out effects and celebrations only.'},
 {id:'gear',name:'Club Locker',price:1200,icon:'🏌️',cat:['club','design'],odds:[15,30,35,17,3],desc:'Club finishes and golf ball designs only.'}];
const boxFits=(b,x)=>b.theme?accTheme(x.k,x.v)===b.theme:b.cat?b.cat.includes(x.k):true;
const boxLeft=(pr,b)=>boxPool(pr).filter(x=>boxFits(b,x)).length;
const PITY=15,VAULT_PRICE=50000,MYTHIC_ODDS=0.5,MYTHIC_BOX_BUMP=500;
// Every coin box that can drop a Mythic: a 0.5% Mythic chance (the rest of the old chance moves to Legendary),
// and 500 coins added to its price, about what that extra 0.45% chance is worth with a Mythic valued at the Vault price.
BOXES.forEach(b=>{if(b.odds[4]>0){b.odds[3]=+(b.odds[3]+b.odds[4]-MYTHIC_ODDS).toFixed(2);b.odds[4]=MYTHIC_ODDS;b.price+=MYTHIC_BOX_BUMP}});
const weekKey=()=>{const d=new Date(),day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10)};
function vaultItem(){const box=mythAll().filter(x=>x.e[3]==='box');return box[hashStr('vault'+weekKey())%box.length]}
function buyVault(pr,done){const v=vaultItem();if(pr.owned.includes(v.id)){toast('You already own this week\'s Mythic!');return}
  if(pr.coins<VAULT_PRICE){SFX.err();toast(`${pr.name} needs ${(VAULT_PRICE-pr.coins).toLocaleString()} more 🪙 for ${v.v}`);return}
  confirmBox(`Buy the Mythic <b class="mythtxt">${esc(v.v)}</b> (${ACC_LABEL[v.k]}) for <b style="color:#ffd56b">${VAULT_PRICE.toLocaleString()} 🪙</b>?<br><span style="color:#9db5a3">${esc(pr.name)} has ${pr.coins.toLocaleString()} 🪙</span>`,()=>{pr.coins-=VAULT_PRICE;grant(pr,v.id);saveProfiles();checkAch(pr);mythicReveal(pr,{id:v.id,k:v.k,v:v.v,r:4},'🏛️',done);liveEvent(pr,{type:'mythic',item:v.v,how:'vault'})})}
const vaultLeft=()=>{const d=new Date(),day=(d.getUTCDay()+6)%7,end=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day+7);const h=Math.max(0,Math.floor((end-Date.now())/36e5));return h>=24?`${Math.floor(h/24)}d ${h%24}h`:`${h}h`};
function boxPool(pr){const out=[];for(const k in ACC)for(const e of ACC[k]){const id=`acc:${k}:${e[0]}`;if(owns(pr,id))continue;if((e[1]>0&&!e[3])||e[3]==='box')out.push({id,k,v:e[0],r:rarityOf(e)})}return out}
function rollBox(pr,box){const pool=boxPool(pr).filter(x=>boxFits(box,x));if(!pool.length)return null;
  const tiers=[0,1,2,3,4].filter(r=>box.odds[r]>0&&pool.some(x=>x.r===r));
  if(!tiers.length)return pick(pool);let tot=tiers.reduce((a,r)=>a+box.odds[r],0),x=Math.random()*tot,tier=tiers[0];for(const r of tiers){x-=box.odds[r];if(x<0){tier=r;break}}return pick(pool.filter(q=>q.r===tier))}
function openBox(pr,box,free,done){
  if(!free&&pr.coins<box.price){SFX.err();toast(`${pr.name} needs ${box.price-pr.coins} more 🪙`);return}
  const got=rollBox(pr,box);if(!got){toast('You already own every cosmetic that can drop from this box!');return}
  if(free==='pre')pr.pboxes--;else if(free)pr.boxes--;else pr.coins-=box.price;grant(pr,got.id);
  if(box.id==='pre')pr.pity=got.r===4?0:(pr.pity||0)+1;saveProfiles();checkAch(pr);
  if(got.r===4)liveEvent(pr,{type:'mythic',item:got.v,how:'box'});
  mythicReveal(pr,got,box.icon,done)}
function mythicReveal(pr,got,icon,done){const myth=got.r===4;
  const md=$('#modal');md.classList.remove('hidden');const[rn,rc]=RARITY[got.r];
  md.innerHTML=`<div class="mbox boxopen ${myth?'mythbox':''}" style="max-width:380px;text-align:center"><div class="bx-shake ${myth?'bx-myth':''}" id="bx">${icon}</div><div id="bx-res" hidden><div class="rar ${myth?'mythtxt':''}" style="color:${rc}">${myth?'✨ MYTHIC ✨':rn}</div><canvas id="bx-cv" width="200" height="200" class="${myth?'mythglow':''}" style="border-radius:14px;box-shadow:0 0 40px ${rc}"></canvas>
    <h2 style="margin:10px 0 2px">${esc(got.v)}</h2><div class="note">${ACC_LABEL[got.k]}${myth?' · one of the rarest items in the game':''}</div><div class="row" style="justify-content:center"><button id="bx-wear">Equip it</button><button class="big" id="bx-ok">Awesome!</button></div></div></div>`;
  noise(.6,500,.8,.25,'bandpass',2500);
  setTimeout(()=>{const b=$('#bx');if(!b)return;b.hidden=true;$('#bx-res').hidden=false;SFX.cheer();if(got.r>=2)setTimeout(()=>SFX.coin(),300);if(myth){confettiDom();setTimeout(()=>{SFX.cheer();confettiDom()},700);setTimeout(()=>SFX.coin(),500)}
    const cv=$('#bx-cv'),c=cv.getContext('2d'),t0=performance.now(),draw=()=>{if(!document.body.contains(cv))return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,200,200);c.save();c.scale(200/120,200/120);drawAccPreview(c,got.k,got.v,(performance.now()-t0)/1000,pr);c.restore();requestAnimationFrame(draw)};draw()},myth?2600:1400);
  const fin=()=>{md.classList.add('hidden');done&&done()};
  md.onclick=e=>{if(e.target.id==='bx-ok')fin();if(e.target.id==='bx-wear'){pr.look[got.k]=got.v;saveProfiles();toast(`${got.v} equipped!`);fin()}}}
function boxCard(pr,b){const i=BOXES.indexOf(b),left=boxLeft(pr,b),pity=pr.pity||0;
  return`<div class="card boxcard ${left?'':'locked'}"><div style="font-size:58px;text-align:center">${b.icon}</div><div class="br" style="text-align:center">${b.name}</div><div class="bl">${b.desc}</div>
    <div class="odds">${RARITY.map(([n,c],r)=>b.odds[r]?`<span style="color:${c}" class="${r===4?'mythtxt':''}">${n} ${b.odds[r]}%</span>`:'').join(' ')}</div>
    <div class="note" style="text-align:center;margin:2px 0 6px">${left?`${left} item${left>1?'s':''} left to win`:'You own everything in this box!'}</div><button class="buy gold" data-box="${i}" ${left?'':'disabled'}>${left?`Open · ${b.price.toLocaleString()} 🪙`:'Complete ✓'}</button></div>`}
function boxCards(pr){const grid=list=>`<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr));margin-top:10px">${list.map(b=>boxCard(pr,b)).join('')}</div>`;
  return`<h3>🎁 Classic boxes</h3>${grid(BOXES.filter(b=>!b.theme&&!b.cat))}<h3>🌟 Legendary set boxes <span class="sub">the only way to win these sets with coins</span></h3>${grid(BOXES.filter(b=>b.legend))}<h3>🎨 Theme boxes <span class="sub">every item matches the theme</span></h3>${grid(BOXES.filter(b=>b.theme&&!b.legend))}<h3>✨ Specialty boxes</h3>${grid(BOXES.filter(b=>b.cat))}
  <p class="note">If you already own everything of one rarity in a box, its chance moves to the other rarities. You never get duplicates.</p>`}
function boxesHTML(pr){const v=vaultItem(),vown=pr.owned.includes(v.id),pity=pr.pity||0,my=mythAll(),myOwn=my.filter(x=>pr.owned.includes(x.id)).length;return`<div class="legend" style="margin-top:10px">Open a box to win a random cosmetic you don't own yet. You never get duplicates, and some items only come from boxes. 🎁 Free boxes come from day 7 of the daily reward. 💎 Free Premium Boxes come from Collection Book milestones.</div>
  <div class="vault"><canvas width="120" height="120" data-ap="${v.k}|${esc(v.v)}"></canvas><div style="flex:1"><div class="vt">🏛️ THE MYTHIC VAULT <span>new item every Monday · ${vaultLeft()} left</span></div><h2 class="mythtxt" style="margin:4px 0">${esc(v.v)}</h2><div class="note">${ACC_LABEL[v.k]} · Mythic · normally only from boxes</div>
    <div class="note" style="margin-top:4px">You own <b>${myOwn}</b> of ${my.length} Mythics</div></div><button class="buy ${vown?'':'gold'}" id="vault-buy" ${vown?'disabled':''}>${vown?'Owned ✓':`Buy · ${VAULT_PRICE.toLocaleString()} 🪙`}</button></div>
  ${pr.pboxes?`<div class="legend" style="margin-top:8px;border:1px solid #ff4fd8">${esc(pr.name)} has <b>${pr.pboxes}</b> free 💎 Premium Box${pr.pboxes>1?'es':''}! <button class="big" id="bx-pfree" style="margin-left:10px">Open free Premium Box</button></div>`:''}
  ${pr.boxes?`<div class="legend" style="margin-top:8px;border:1px solid var(--gold)">${esc(pr.name)} has <b>${pr.boxes}</b> free Mystery Box${pr.boxes>1?'es':''}! <button class="big" id="bx-free" style="margin-left:10px">Open free box</button></div>`:''}
  ${boxCards(pr)}
  <h3>🌈 Mythic drops</h3><div class="note">${my.filter(x=>x.e[3]==='box').map(x=>`<span class="${pr.owned.includes(x.id)?'':'mythtxt'}">${pr.owned.includes(x.id)?'✓ ':''}${esc(x.v)}</span> <span style="color:#9db5a3">(${ACC_LABEL[x.k]})</span>`).join(' · ')}</div>
  <h3>Box-only exclusives</h3><div class="note">${Object.keys(ACC).flatMap(k=>ACC[k].filter(e=>e[3]==='box'&&e[4]!=='M').map(e=>`${esc(e[0])} <span style="color:#9db5a3">(${ACC_LABEL[k]})</span>`)).join(' · ')}</div>
  <div class="note" style="margin-top:6px">${boxPool(pr).length} cosmetics left to win.</div>`}

/* ---------- title-screen hub ---------- */
