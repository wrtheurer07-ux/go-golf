// Fairway Legends — Locker.
'use strict';
const LOCKER_TABS=[['hat','🧢 Hats'],['glasses','🕶️ Eyewear'],['face','🎨 Face'],['neck','🎀 Neck'],['back','🎒 Back'],['pattern','👕 Shirt'],['extra','⌚ Wrist'],['aura','🌟 Aura'],['pet','🐶 Pet'],['club','🏌️ Clubs'],['design','⚪ Ball'],['trail','☄️ Trail'],['holeout','🎉 Hole-out'],['celebrate','🙌 Celebrate'],['title','🏷️ Title'],['skinfx','✨ Skin'],['form','🌀 Forms']];
const LOCKER_KEYS=LOCKER_TABS.map(x=>x[0]);
function showLocker(pi){S.hubProf=pi??S.hubProf??0;const pr=hubPr();pr.outfits=pr.outfits||[null,null,null];S.lockTab=S.lockTab||'hat';S.lockDrawn=null;
  const md=$('#modal');md.classList.remove('hidden');
  const draw=()=>{const ob=md.querySelector('.mbox.locker'),og=md.querySelector('.lk-grid'),ot=md.querySelector('.lk-tabs'),obTop=ob?ob.scrollTop:0,otLeft=ot?ot.scrollLeft:0,keep=ob&&S.lockDrawn===S.lockTab?{b:ob.scrollTop,g:og?og.scrollTop:0,t:ot?ot.scrollLeft:0}:null;S.lockDrawn=S.lockTab;const key=S.lockTab,items=ACC[key].filter(e=>owns(pr,`acc:${key}:${e[0]}`)),locked=ACC[key].length-items.length;
   md.innerHTML=`<div class="mbox locker"><div class="lk-head"><h2>👕 Locker</h2>${PROFILES.length>1?`<div class="seg" id="lk-who">${PROFILES.map((q,i)=>`<button class="${q===pr?'on':''}" data-w="${i}">${esc(q.name)}</button>`).join('')}</div>`:`<b style="color:#9db5a3">${esc(pr.name)}</b>`}<button class="ghost" id="lk-x" title="Close">✕</button></div>
    <div class="lk-body"><div class="lk-left"><canvas id="lk-cv" width="260" height="330"></canvas>
      <div class="lk-outfits"><div class="lbl">Saved outfits</div>${pr.outfits.map((o,i)=>`<div class="lk-of"><button class="${o?'':'ghost'}" data-wear="${i}" ${o?'':'disabled'}>${o?esc(o.name):'Empty slot'}</button><button class="ghost sm" data-save="${i}" title="Save what you're wearing here">💾</button></div>`).join('')}</div>
      <div class="row" style="gap:6px;justify-content:center;margin-top:8px"><button class="ghost" id="lk-rand">🎲 Shuffle</button><button class="ghost" id="lk-edit">✏️ Body, hair &amp; colors</button></div></div>
     <div class="lk-right"><div class="lk-tabs">${LOCKER_TABS.map(([k,n])=>`<button class="tb ${k===key?'on':''}" data-lt="${k}">${n}</button>`).join('')}</div>
      <div class="lk-grid">${items.map(e=>{const rk=rarityOf(e),on=pr.look[key]===e[0];return`<button class="lk-it ${on?'on':''} ${rk===4?'myth':''}" data-v="${esc(e[0])}"><canvas width="120" height="120" data-lp="${key}|${esc(e[0])}"></canvas><span>${esc(e[0])}</span><small class="${rk===4?'mythtxt':''}" style="color:${RARITY[rk][1]}">${on?'✓ Wearing':RARITY[rk][0]}</small></button>`}).join('')}</div>
      ${locked?`<div class="note" style="margin-top:8px">🔒 ${locked} more ${ACC_LABEL[key].toLowerCase()} to unlock. <a href="#" id="lk-shop">Visit the Pro Shop →</a></div>`:`<div class="note" style="margin-top:8px">You own every one of these!</div>`}</div></div></div>`;
   {const nb=md.querySelector('.mbox.locker'),ng=md.querySelector('.lk-grid'),nt=md.querySelector('.lk-tabs');if(keep){nb.scrollTop=keep.b;ng.scrollTop=keep.g;nt.scrollLeft=keep.t}else if(ot&&nt){nt.scrollLeft=otLeft;if(obTop>0)nb.scrollTop=Math.min(obTop,nt.getBoundingClientRect().top-nb.getBoundingClientRect().top+nb.scrollTop-4)}}
   md.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{S.lockTab=b.dataset.lt;SFX.click();draw()});
   md.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.hubProf=+b.dataset.w;md.classList.add('hidden');showLocker(S.hubProf)});
   md.querySelectorAll('.lk-it').forEach(b=>b.onclick=()=>{pr.look[key]=b.dataset.v;saveProfiles();SFX.click();if(key==='holeout'||key==='celebrate')S.lockPlay=performance.now();draw()});
   md.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{const i=+b.dataset.save,o={name:pr.outfits[i]?.name||`Outfit ${i+1}`,look:{}};LOCKER_KEYS.forEach(k=>o.look[k]=pr.look[k]);
     const nm=prompt('Name this outfit',o.name);if(nm===null)return;o.name=(nm.trim()||o.name).slice(0,16);pr.outfits[i]=o;saveProfiles();SFX.coin();toast(`💾 Saved "${o.name}"`);draw()});
   md.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{const o=pr.outfits[+b.dataset.wear];if(!o)return;for(const k in o.look)if(ACC[k]&&owns(pr,`acc:${k}:${o.look[k]}`))pr.look[k]=o.look[k];saveProfiles();SFX.cheer();toast(`👕 Wearing "${o.name}"`);draw()});
   $('#lk-rand').onclick=()=>{for(const k of LOCKER_KEYS){const own=ACC[k].filter(e=>owns(pr,`acc:${k}:${e[0]}`));if(own.length)pr.look[k]=pick(own)[0]}saveProfiles();SFX.click();draw()};
   $('#lk-edit').onclick=()=>{md.classList.add('hidden');ac();S.idx=S.hubProf;S.customReturn='scr-title';openCustom();show('scr-custom')};
   if($('#lk-shop'))$('#lk-shop').onclick=e=>{e.preventDefault();md.classList.add('hidden');ac();S.shopTheme='All';openShop('style','scr-title',S.hubProf,false)};
   $('#lk-x').onclick=()=>{md.classList.add('hidden');renderHub()};
   const cv=$('#lk-cv');md.querySelectorAll('canvas[data-lp]').forEach(c2=>{const[k,v]=c2.dataset.lp.split('|'),c=c2.getContext('2d');drawAccPreview(c,k,v,0,pr)});
   const t0=performance.now(),loop=()=>{if(!document.body.contains(cv)||md.classList.contains('hidden'))return;const t=(performance.now()-t0)/1000,c=cv.getContext('2d'),L=pr.look;c.setTransform(1,0,0,1,0,0);miniStage(c,260,330,lookTheme(L));
     const ce=S.lockPlay&&performance.now()-S.lockPlay<3000;
     if(key==='trail'||key==='holeout'||key==='design'||(key==='title'&&false)){c.save();c.translate(10,10);c.scale(2,2);drawAccPreview(c,key,L[key],t,pr);c.restore()}
     else drawGolferOutlined(c,'locker',260,330,1,L,key==='pet'?150:130,312,1.15,key==='celebrate'||ce?celebratePose(L.celebrate,t):poseIdle(t,false),'driver',null,1.3);
     const tt=titleOf(L);c.font='800 15px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(0,0,0,.55)';const w=Math.max(c.measureText(pr.name).width,tt?c.measureText(tt).width:0)+24;rr(c,130-w/2,8,w,tt?42:26,10);c.fill();c.fillStyle='#fff';c.fillText(pr.name,130,21);
     if(tt){c.font='800 12px system-ui';c.fillStyle=MYTH_TITLES.has(tt)?`hsl(${(t*120)%360},95%,70%)`:'#ffd56b';c.fillText(tt,130,39)}
     md.querySelectorAll('canvas[data-lp]').forEach(c2=>{const[k,v]=c2.dataset.lp.split('|');if(!ANIM_PREV.includes(k))return;const c=c2.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,120);drawAccPreview(c,k,v,t,pr)});
     requestAnimationFrame(loop)};loop()};
  draw()}

/* ---------- trading ---------- */
