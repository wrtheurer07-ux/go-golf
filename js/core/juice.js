// Fairway Legends — Game feel: screen shake, phone vibration and impact flashes.
// Hooks onto the existing sound effects, so gameplay code is unchanged. Respects Settings and Reduce Motion.
'use strict';
const JUICE={amp:0,t:0,dur:1};
function shake(amp,dur){if(!PREFS.shake||reduceMotion())return;if(amp>=JUICE.amp*(JUICE.t/JUICE.dur)){JUICE.amp=amp;JUICE.t=JUICE.dur=dur}}
function buzz(pattern){if(!PREFS.haptics||!navigator.vibrate||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;try{navigator.vibrate(pattern)}catch(e){}}
function flash(kind){if(reduceMotion())return;const w=document.getElementById('game-wrap');if(!w)return;w.classList.remove('fx-flash','fx-gold');void w.offsetWidth;w.classList.add(kind==='gold'?'fx-gold':'fx-flash')}
const mine=()=>{try{const p=curP();return!!(p&&isLocal(p))}catch(e){return false}};
(function hookSfx(){const wrap=(k,fn)=>{const o=SFX[k];SFX[k]=function(...a){const r=o.apply(this,a);try{fn(...a)}catch(e){}return r}};
  wrap('hit',p=>{if(p>.78){shake(2.4*p,.2);if(mine())buzz(14)}});
  wrap('fat',()=>{shake(1.6,.18);if(mine())buzz(30)});
  wrap('tree',()=>{shake(1.8,.22);if(mine())buzz([10,30,10])});
  wrap('splash',()=>{shake(1.2,.3);if(mine())buzz(40)});
  wrap('cup',()=>{shake(3.2,.32);flash('gold');if(mine())buzz([18,50,28])});
  wrap('cheer',()=>{if(mine())buzz([12,40,12,40,30])});
})();
(function tick(){requestAnimationFrame(tick);const cvs=document.getElementById('cv-course');if(!cvs)return;
  if(JUICE.t>0){JUICE.t=Math.max(0,JUICE.t-1/60);const k=JUICE.amp*(JUICE.t/JUICE.dur);cvs.style.transform=`translate(${((Math.random()*2-1)*k).toFixed(2)}px,${((Math.random()*2-1)*k).toFixed(2)}px)`;if(!JUICE.t)cvs.style.transform=''}})();
