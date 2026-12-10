// Fairway Legends — Customize screen.
'use strict';
/* ===================== UI: CUSTOMIZE ===================== */
const curPr=()=>PROFILES[S.idx];
function openCustom(){const g=curPr();$('#custom-title').textContent=S.customReturn?'Your Golfer':`Player ${S.idx+1} of ${S.humans}`;$('#in-name').value=g.name;
  renderPvSeg();PV.tmp=null;
  $('#btn-custom-next').textContent=S.customReturn?'Done ✓':S.idx<S.humans-1?'Next Golfer →':'Start Match ⛳';renderLook();renderBag();updCoins()}
function updCoins(){const g=curPr();$('#custom-coins').textContent=`🪙 ${g.coins.toLocaleString()}`;const cr=g.career;$('#custom-career').innerHTML=cr.rounds?`Career: ${cr.rounds} rounds · longest drive ${Math.round(cr.longest)}y · ${cr.birdies} birdies · ${cr.eagles} eagles · ${cr.aces} aces`:'No rounds played yet'}
$('#in-name').oninput=e=>{curPr().name=e.target.value};
$('#btn-rand').onclick=()=>{const g=curPr(),keep={};for(const k in ACC)keep[k]=g.look[k];keep.hand=g.look.hand;g.look={...randomLook(),...keep};saveProfiles();renderLook()};
$('#btn-custom-shop').onclick=()=>openShop('style','scr-custom',S.idx,true);
$$('.tabs button[data-tab]').forEach(b=>b.onclick=()=>{$$('.tabs button[data-tab]').forEach(x=>x.classList.toggle('on',x===b));$('#tab-look').hidden=b.dataset.tab!=='look';$('#tab-bag').hidden=b.dataset.tab!=='bag'});
function renderLook(){
  const g=curPr(),el=$('#tab-look');const scroll=el.scrollTop;el.innerHTML='';const th=S.accTheme||'All';
  const sect=t=>{const d=document.createElement('div');d.className='sect';d.textContent=t;el.appendChild(d)};
  const grp=(label,key,opts,isColor)=>{const d=document.createElement('div');d.className='optgrp';d.innerHTML=`<div class="lbl">${label}</div>`;
    opts.forEach(o=>{const b=document.createElement('button');if(isColor){b.className='sw'+(g.look[key]===o?' on':'');b.style.background=o}else{b.className='tb'+(g.look[key]===o?' on':'');b.textContent=o}b.onclick=()=>{g.look[key]=o;pvFocus(key);SFX.click();saveProfiles();renderLook()};d.appendChild(b)});el.appendChild(d)};
  const accGrp=key=>{if(th!=='All'&&!ACC[key].some(a=>(a[2]||'Classic')===th))return;
    const items=ACC[key].filter(a=>th==='All'||(a[2]||'Classic')===th||a[0]===freeOf(key)[0]||g.look[key]===a[0]);
    const d=document.createElement('div');d.className='optgrp';d.innerHTML=(['design','holeout','title','club'].includes(key)?`<canvas class="mini-prev" width="120" height="120" data-cp="${key}"></canvas>`:'')+`<div class="lbl">${ACC_LABEL[key]}</div>`;
    items.forEach(([o,price,tm,un])=>{const id=`acc:${key}:${o}`,own=owns(g,id);const b=document.createElement('button');b.className='tb'+(g.look[key]===o?' on':'')+(own?'':' locked');b.textContent=(own?'':'🔒 ')+(tm?ACC_THEMES[tm]+' ':'')+o+(own?'':un?` · ${unlockText(un,ACC[key].find(a=>a[0]===o)).replace(/^\S+ /,'')}`:` · ${price}🪙`);if(ACC[key].find(a=>a[0]===o)?.[4]==='M')b.classList.add('mythb');
      b.onclick=()=>tryBuy(g,id,()=>{g.look[key]=o;pvFocus(key);saveProfiles();SFX.click();renderLook();updCoins()});d.appendChild(b)});el.appendChild(d)};
  const bar=document.createElement('div');bar.className='thbar';bar.innerHTML='<div class="lbl">Browse accessories by theme</div>';
  ['All',...Object.keys(ACC_THEMES)].forEach(t=>{const b=document.createElement('button');b.className='tb'+(th===t?' on':'');b.textContent=t==='All'?'✨ All':ACC_THEMES[t]+' '+t;b.onclick=()=>{S.accTheme=t;SFX.click();el.scrollTop=0;renderLook()};bar.appendChild(b)});el.appendChild(bar);
  if(th!=='All'){const sets=ACC_SETS.filter(st=>st.theme===th);if(sets.length){const d=document.createElement('div');d.className='optgrp';d.innerHTML='<div class="lbl">🎁 Theme sets: every piece at once, 30% off</div>';
    sets.forEach(st=>{const miss=setMissing(g,st).length,cost=setCost(g,st),on=wearingSet(g,st);const b=document.createElement('button');b.className='tb'+(on?' on':'')+(miss?' locked':'');b.textContent=on?`✓ ${st.name}`:miss?`🔒 ${st.name} set · ${cost}🪙`:`Wear ${st.name}`;b.title=Object.values(st.items).join(', ');
      b.onclick=()=>buySet(g,st,()=>{PV.tmp=null;SFX.click();renderLook();updCoins()});d.appendChild(b)});el.appendChild(d)}}
  if(th==='All'){
    sect('Body');grp('Swings','hand',HANDS);grp('Height','height',HEIGHTS);grp('Build','build',BUILDS);grp('Skin tone','skin',SKINS,1);accGrp('skinfx');accGrp('form');
    sect('Face & Hair');grp('Eye color','eyes',EYES,1);grp('Hair style','hairStyle',HAIRS);grp('Hair color','hair',HAIRC,1);grp('Facial hair','facial',FACIAL);
    sect('Clothing');grp('Top','top',TOPS);grp('Sleeves','sleeves',SLEEVES);grp('Shirt / vest color','shirt',COLORS,1);accGrp('pattern');grp('Bottoms','bottoms',BOTTOMS);grp('Pants / shorts / skirt color','pants',PANTS,1);grp('Belt','belt',BELTS,1);grp('Socks (with shorts or skirt)','socks',SOCKS,1);grp('Shoes','shoes',SHOES,1);grp('Glove','glove',GLOVES,1);
  }
  sect('Accessories');accGrp('hat');grp('Accent color (hats, bow tie, cape, flag, board…)','hatColor',COLORS,1);accGrp('glasses');accGrp('face');accGrp('neck');accGrp('back');accGrp('extra');if(th!=='All'){accGrp('pattern');accGrp('skinfx');accGrp('form')}
  sect('Ball & Flair');if(th==='All')grp('Ball color','ball',BALLS,1);accGrp('design');accGrp('trail');accGrp('holeout');accGrp('celebrate');
  sect('Gear & Companions');accGrp('club');accGrp('pet');accGrp('aura');accGrp('title');
  el.scrollTop=scroll;
}
function statBar(lbl,v){return`<div class="stat"><span>${lbl}</span><i><b class="${v>10?'over':''}" style="width:${Math.min(v,10)*10}%"></b></i>${v>10?`<em class="mythtxt">${v}</em>`:''}</div>`}
function clubCard(pr,cat,i,withBtn){const b=BRANDS[cat][i],id=`club:${cat}:${i}`,own=owns(pr,id),eq=pr.bag[cat]===i;
  return`<div class="card ${eq?'on':''} ${own?'':'locked'} ${b.m?'myth':''}" data-cat="${cat}" data-i="${i}"><span class="tagp ${own?'own':''}">${eq?'Equipped':own?'Owned':'🔒 '+b.price.toLocaleString()+' 🪙'}</span><div class="br">${b.m?'<span class="mythtxt">🌈 MYTHIC</span> · ':''}${b.ab?'<span style="color:#a5b4fc">⚡ ABILITY</span> · ':''}${b.brand}</div><div class="md ${b.m?'mythtxt':''}">${b.model}</div>`+
    (cat==='putter'?statBar('Accuracy',b.a)+statBar('Forgiveness',b.f)+statBar('Feel',b.c):statBar('Distance',b.d)+statBar('Accuracy',b.a)+statBar('Forgiveness',b.f)+statBar('Control',b.c))+(b.ab?`<div class="abil">${ABILITY[b.ab].icon} <b>${ABILITY[b.ab].name}</b><br>${ABILITY[b.ab].desc}</div>`:'')+`<div class="bl">Meter tempo: <b>${tempoLabel(bstats(b).meterSpeed)}</b></div>`+`<div class="bl">${b.blurb}</div>`+
    (withBtn?`<button class="buy ${own?'':'gold'}" ${eq?'disabled':''}>${eq?'Equipped ✓':own?'Equip':'Buy · '+b.price.toLocaleString()+' 🪙'}</button>`:'')+`</div>`}
function ballCard(pr,i,withBtn){const b=BALL_GEAR[i],id=`ball:${i}`,own=owns(pr,id),eq=pr.gear.ball===i;
  return`<div class="card ${eq?'on':''} ${own?'':'locked'}" data-ball="${i}"><span class="tagp ${own?'own':''}">${eq?'In bag':own?'Owned':'🔒 '+b.price+' 🪙'}</span><div class="br">${b.name}</div><div class="md">Golf ball</div>`+
    statBar('Distance',clamp(Math.round(5+(b.d-1)*200),1,10))+statBar('Greenside spin',clamp(Math.round(5+(1-b.roll)*25),1,10))+statBar('Wind',clamp(Math.round(5+(1-b.wind)*50),1,10))+`<div class="bl">${b.blurb}</div>`+
    (withBtn?`<button class="buy ${own?'':'gold'}" ${eq?'disabled':''}>${eq?'In bag ✓':own?'Use':'Buy · '+b.price+' 🪙'}</button>`:'')+`</div>`}
function renderBag(){
  const g=curPr(),el=$('#tab-bag');
  let h=`<div class="legend"><b>Club stats:</b> <b>Distance</b> = carry · <b>Accuracy</b> = less hook/slice on a miss · <b>Forgiveness</b> = wider sweet spot · <b>Control</b> = more spin, less roll and wind drift. Putter <b>Feel</b> = a slower meter.<br><b>Meter tempo:</b> high-Control, forgiving clubs swing the meter slower; hot Distance clubs swing it faster. Wedges swing slowest, and stiffer shafts speed it up.</div>
   <div class="sect">Club fitting (free)</div><div class="fgrid"><div class="field"><label>Shaft flex: Regular is easier with a slower meter, X-Stiff is longer but faster and less forgiving</label><div class="seg" id="fit-flex"></div></div><div class="field"><label>Driver loft: low flies flatter and rolls out, high launches and stops</label><div class="seg" id="fit-loft"></div></div></div>
   <div class="sect">Golf ball</div><div class="cards">${BALL_GEAR.map((_,i)=>ballCard(g,i,false)).join('')}</div>`;
  for(const cat of['woods','irons','wedges','putter'])h+=`<div class="sect">${CAT_LABEL[cat]}</div><div class="cards">`+BRANDS[cat].map((_,i)=>clubCard(g,cat,i,false)).join('')+'</div>';
  el.innerHTML=h;
  seg($('#fit-flex'),Object.keys(FLEX),g.gear.flex,v=>{g.gear.flex=v;saveProfiles();renderBag()});
  seg($('#fit-loft'),Object.keys(LOFT),g.gear.loft,v=>{g.gear.loft=v;saveProfiles();renderBag()});
  el.querySelectorAll('[data-cat]').forEach(cd=>cd.onclick=()=>{const cat=cd.dataset.cat,i=+cd.dataset.i;tryBuy(g,`club:${cat}:${i}`,()=>{g.bag[cat]=i;saveProfiles();SFX.click();renderBag();updCoins()})});
  el.querySelectorAll('[data-ball]').forEach(cd=>cd.onclick=()=>{const i=+cd.dataset.ball;tryBuy(g,`ball:${i}`,()=>{g.gear.ball=i;saveProfiles();SFX.click();renderBag();updCoins()})});
}
$('#btn-custom-back').onclick=()=>{saveProfiles();if(S.customReturn){show(S.customReturn);if(S.customReturn==='scr-title')renderHub();if(S.customReturn==='scr-online')renderOnline();return}if(S.idx>0){S.idx--;openCustom()}else{renderSetup();show('scr-setup')}};
$('#btn-custom-next').onclick=()=>{const g=curPr();g.name=(g.name||'').trim()||'Player '+(S.idx+1);saveProfiles();
  if(S.customReturn){show(S.customReturn);if(S.customReturn==='scr-title')renderHub();if(S.customReturn==='scr-online'){renderOnline();if(NET.code)netHello()}return}
  if(S.idx<S.humans-1){S.idx++;openCustom();return}startLocalMatch()};
