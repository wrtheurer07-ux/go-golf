// Fairway Legends — Pro Shop.
'use strict';
/* ===================== UI: SHOP ===================== */
function openShop(tab,ret,who,lock){S.shopTab=tab;S.shopReturn=ret;S.shopWho=who;S.shopLock=lock;show('scr-shop');renderShop()}
$('#shop-back').onclick=()=>{saveProfiles();if(S.shopReturn==='scr-custom'){show('scr-custom');openCustom()}else if(S.shopReturn==='scr-setup'){renderSetup();show('scr-setup')}else if(S.shopReturn==='scr-online'){show('scr-online');renderOnline()}else show(S.shopReturn)};
$$('#shop-tabs button').forEach(b=>b.onclick=()=>{S.shopTab=b.dataset.st;SFX.click();renderShop()});
function renderShop(){
  const pr=PROFILES[S.shopWho];
  if(S.shopLock)$('#shop-who').innerHTML=`<span style="color:#9db5a3">Shopping for <b style="color:#fff">${esc(pr.name)}</b></span>`;
  else seg($('#shop-who'),PROFILES.map((_,i)=>i),S.shopWho,i=>{S.shopWho=i;renderShop()},()=>false,i=>PROFILES[i].name);
  $('#shop-coins').textContent=`🪙 ${pr.coins.toLocaleString()}`;
  $$('#shop-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.st===S.shopTab));
  const el=$('#shop-body');let h='';
  if(S.shopTab==='clubs'){for(const cat of['woods','irons','wedges','putter'])h+=`<h3>${CAT_LABEL[cat]}</h3><div class="cards">`+BRANDS[cat].map((_,i)=>clubCard(pr,cat,i,true)).join('')+'</div>'}
  else if(S.shopTab==='balls'){h+=`<div class="legend" style="margin-top:10px">The ball matters. Tour balls <b>spin more</b> (they stop on greens), <b>fly through wind</b>, and some go <b>farther</b>.</div><div class="cards" style="margin-top:10px">`+BALL_GEAR.map((_,i)=>ballCard(pr,i,true)).join('')+'</div>'}
  else if(S.shopTab==='courses'){h+='<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));margin-top:10px">'+COURSES.map(cd=>{const id='course:'+cd.id,own=owns(pr,id);const pars=getCourseHoles(cd.id).map(x=>x.par);
    return`<div class="card ${own?'':'locked'}" data-course="${cd.id}"><span class="tagp ${own?'own':''}">${own?'Owned':'🔒 '+cd.price+' 🪙'}</span><canvas width="230" height="150" data-cprev="${cd.id}"></canvas><div class="br">${cd.name}</div><div class="md">18 holes · Par ${pars.reduce((a,b)=>a+b,0)} · coin payouts ×${cd.mult}${THEMES[cd.theme].windMul?' · extra wind':''}</div><div class="bl">${cd.desc}</div>${own?'':`<button class="buy gold">Buy · ${cd.price} 🪙</button>`}</div>`}).join('')+'</div>'}
  else if(S.shopTab==='boxes'){h+=boxesHTML(pr)}
  else if(S.shopTab==='store'){h+=storeHTML(pr)}
  else{const th=S.shopTheme||'All';h+='<div class="thchips">'+['All',...Object.keys(ACC_THEMES)].map(t=>`<button class="tb ${th===t?'on':''}" data-th="${t}">${t==='All'?'✨ All':ACC_THEMES[t]+' '+t}</button>`).join('')+'</div>';
    const sets=ACC_SETS.filter(st=>th==='All'||st.theme===th);
    if(sets.length)h+=`<h3>🎁 Theme Sets <span class="sub">every piece in one click · 30% off</span></h3><div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">`+sets.map(st=>{const i=ACC_SETS.indexOf(st),miss=setMissing(pr,st),cost=setCost(pr,st),on=wearingSet(pr,st);return`<div class="card ${on?'on':''} ${miss.length?'locked':''}" data-set="${i}"><span class="tagp ${miss.length?'':'own'}">${on?'On':miss.length?cost+' 🪙':'Owned'}</span><canvas width="180" height="170" data-setp="${i}"></canvas><div class="br">${ACC_THEMES[st.theme]} ${st.name}</div><div class="bl">${Object.values(st.items).join(' · ')}</div><button class="buy ${miss.length?'gold':''}" ${on?'disabled':''}>${on?'Wearing ✓':miss.length?'Buy set · '+cost+' 🪙':'Wear set'}</button></div>`}).join('')+'</div>';
    for(const key in ACC){const items=ACC[key].filter(a=>th==='All'||(a[2]||'Classic')===th);if(!items.length)continue;h+=`<h3>${ACC_LABEL[key]}</h3><div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">`+items.map(e=>{const[o,price,tm,un]=e,rk=rarityOf(e),id=`acc:${key}:${o}`,own=owns(pr,id),eq=pr.look[key]===o;
    return`<div class="card ${eq?'on':''} ${own?'':'locked'} ${rk===4?'myth':''}" data-acc="${key}" data-v="${o}"><span class="tagp ${own?'own':''}">${eq?'On':own?'Owned':un?'🔒':price+' 🪙'}</span><canvas width="120" height="120" data-ap="${key}|${o}"></canvas><div class="br" style="text-align:center">${tm?ACC_THEMES[tm]+' ':''}${esc(o)}<span class="rtag ${rk===4?'mythtxt':''}" style="color:${RARITY[rk][1]}">${RARITY[rk][0]}</span></div><button class="buy ${own||un?'':'gold'}" ${eq||(!own&&un)?'disabled':''}>${eq?'Wearing ✓':own?'Equip':un?esc(unlockText(un,e)):'Buy · '+price+' 🪙'}</button></div>`}).join('')+'</div>'}}
  el.innerHTML=h;
  el.querySelectorAll('[data-box]').forEach(b=>b.onclick=()=>openBox(pr,BOXES[+b.dataset.box],false,()=>renderShop()));if($('#bx-free'))$('#bx-free').onclick=()=>openBox(pr,BOXES[0],true,()=>renderShop());if($('#bx-pfree'))$('#bx-pfree').onclick=()=>openBox(pr,BOXES[1],'pre',()=>renderShop());if($('#vault-buy'))$('#vault-buy').onclick=()=>buyVault(pr,()=>renderShop());if(S.shopTab==='store')wireStore(pr,el);
  el.querySelectorAll('[data-cat]').forEach(cd=>{cd.querySelector('.buy').onclick=()=>{const cat=cd.dataset.cat,i=+cd.dataset.i;tryBuy(pr,`club:${cat}:${i}`,()=>{pr.bag[cat]=i;saveProfiles();renderShop()})}});
  el.querySelectorAll('[data-ball]').forEach(cd=>{cd.querySelector('.buy').onclick=()=>{const i=+cd.dataset.ball;tryBuy(pr,`ball:${i}`,()=>{pr.gear.ball=i;saveProfiles();renderShop()})}});
  el.querySelectorAll('[data-course]').forEach(cd=>{const b=cd.querySelector('.buy');if(b)b.onclick=()=>tryBuy(pr,'course:'+cd.dataset.course,()=>renderShop())});
  el.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{S.shopTheme=b.dataset.th;SFX.click();renderShop()});
  el.querySelectorAll('[data-set]').forEach(cd=>{cd.querySelector('.buy').onclick=()=>buySet(pr,ACC_SETS[+cd.dataset.set],()=>renderShop())});
  el.querySelectorAll('[data-acc]').forEach(cd=>{cd.querySelector('.buy').onclick=()=>{const k=cd.dataset.acc,v=cd.dataset.v;tryBuy(pr,`acc:${k}:${v}`,()=>{pr.look[k]=v;saveProfiles();renderShop()})}});
  el.querySelectorAll('canvas[data-cprev]').forEach(cv=>drawCoursePreview(cv,cv.dataset.cprev));
  drawShopPreviews(0);
}
const ANIM_PREV=['form','skinfx','hat','glasses','pattern','celebrate','trail','back','holeout','pet','club','title','design','aura'];
// Item previews show your golfer (skin, hair, clothes) with every cosmetic slot emptied, then only the item(s)
// being previewed, so a Form, armour, aura, pet or cape you're wearing never hides or clutters what you're looking at.
function showcaseLook(look,items){const L={...look};for(const k in ACC)L[k]=ACC[k][0][0];return Object.assign(L,items)}
function drawAccPreview(c,k,v,t,pr){const idle=poseIdle(0,false);
  if(k==='trail'){drawTrailPreview(c,v,t);return}
  if(k==='holeout'){drawHoleFxPreview(c,v,t);return}
  if(k==='title'){drawTitlePreview(c,v,pr.name,t);return}
  const L=showcaseLook(pr.look,{[k]:v});miniStage(c,120,120,accTheme(k,v));
  if(k==='design'){c.fillStyle='rgba(0,0,0,.25)';ell(c,64,100,30,7);c.fill();c.save();c.translate(60,62);c.rotate(Math.sin(t*1.5)*.3);drawBallAt(c,0,0,32,L.ball,v);c.restore()}
  else if(k==='celebrate')drawGolferOutlined(c,'shop',120,120,1,L,60,116,.58,celebratePose(v,t),'driver',null,1);
  else if(k==='club'){CUR_FIN=v;c.save();c.scale(1.2,1.2);drawClub(c,{x:12,y:10},-.42,'driver',0,1);drawClub(c,{x:44,y:8},-.62,'iron',0,.95);c.restore()}
  else if(k==='pet'){c.save();c.translate(60,104);c.scale(2.7,2.7);c.translate(50,0);drawPet(c,L);c.restore()}
  else if(k==='back'||k==='aura'||k==='form')drawGolferOutlined(c,'shop',120,120,1,L,60,113,.48,idle,'driver',null,1);
  else if(k==='neck')drawGolferOutlined(c,'shop',120,120,1,L,60,250,1.6,idle,'driver',null,1);
  else if(k==='pattern'||k==='extra')drawGolferOutlined(c,'shop',120,120,1,L,60,205,1.15,idle,'driver',null,1);
  else drawGolferOutlined(c,'shop',120,120,1,L,60,300,1.6,idle,'driver',null,1)}
function drawShopPreviews(t){
  if(!$('#scr-shop').classList.contains('active'))return;if(S.shopTab==='store'&&t>0)drawSetCanvases(t);const pr=PROFILES[S.shopWho],idle=poseIdle(0,false);
  $$('#shop-body canvas[data-ap]').forEach(cv=>{const[k,v]=cv.dataset.ap.split('|');if(t>0){if(!ANIM_PREV.includes(k))return;const R=cv.getBoundingClientRect();if(R.bottom<0||R.top>innerHeight)return}
    const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,120);drawAccPreview(c,k,v,t,pr)});
  if(t===0)$$('#shop-body canvas[data-setp]').forEach(cv=>{const st=ACC_SETS[+cv.dataset.setp],c=cv.getContext('2d'),L=showcaseLook(pr.look,st.items);miniStage(c,cv.width,cv.height,st.theme);drawGolferOutlined(c,'shopset',cv.width,cv.height,1,L,cv.width/2,cv.height-8,.68,idle,'driver',null,1)});
}
function drawTrailPreview(c,style,t){c.fillStyle='#2f6f34';c.fillRect(0,0,120,120);const pts=[];for(let i=0;i<=30;i++){const u=i/30;pts.push({x:10+u*100,y:105-Math.sin(u*Math.PI)*80})}
  drawTrailLine(c,pts.map(p=>[p.x,p.y]),style,t,1.6);const e=pts[Math.floor((t*.6%1)*30)];drawBallAt(c,e.x,e.y,4,'#ffffff');if(style==='Sparkle'||style==='Fire'||style==='Comet'){for(let i=0;i<6;i++){const q=pts[Math.floor(((t*.6%1)*30+30-i*2)%30)];circ(c,q.x+Math.sin(t*9+i)*3,q.y+Math.cos(t*7+i)*3,1.4,style==='Fire'?'#ffb703':style==='Comet'?'#a5f3fc':'#fff7c2')}}}
