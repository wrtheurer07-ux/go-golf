// Fairway Legends — UI micro-interactions: modal entrance, card tilt, button sounds.
'use strict';
// Modals spring open only when they first appear, not every time their contents re-render.
(function modalEnter(){const md=document.getElementById('modal');if(!md)return;let was=md.classList.contains('hidden'),t=0;
  new MutationObserver(()=>{const hid=md.classList.contains('hidden');if(was&&!hid){md.classList.add('m-enter');clearTimeout(t);t=setTimeout(()=>md.classList.remove('m-enter'),420)}was=hid}).observe(md,{attributes:true,attributeFilter:['class']})})();
// Cards tilt slightly toward the mouse (desktop only).
(function cardTilt(){if(IS_TOUCH)return;let cur=null;
  const reset=el=>{if(el){el.style.removeProperty('--rx');el.style.removeProperty('--ry')}};
  document.addEventListener('pointermove',e=>{if(reduceMotion())return;const el=e.target.closest&&e.target.closest('.card,.ccard');if(el!==cur){reset(cur);cur=el}if(!el)return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*7).toFixed(2)+'deg');el.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')},{passive:true});
  document.addEventListener('pointerleave',()=>{reset(cur);cur=null})})();
