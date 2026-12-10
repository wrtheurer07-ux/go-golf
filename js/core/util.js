// Fairway Legends — Shared helpers: DOM shortcuts, math, random, small canvas primitives.
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,TAU=Math.PI*2;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)}
const hash01=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
function distToSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return hyp(px-(ax+dx*t),py-(ay+dy*t))}
function distToPoly(px,py,pts){let m=1e9;for(let i=0;i<pts.length-1;i++)m=Math.min(m,distToSeg(px,py,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));return m}
function inEll(x,y,e,g=0){let dx=x-e.x,dy=y-e.y;if(e.r){const c=Math.cos(-e.r),s=Math.sin(-e.r);const nx=dx*c-dy*s,ny=dx*s+dy*c;dx=nx;dy=ny}const a=e.rx+g,b=e.ry+g;return dx*dx/(a*a)+dy*dy/(b*b)<=1}
const angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function ell(c,x,y,rx,ry,rot=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,0,TAU)}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU);c.fill()}
function shade(hex,amt){if(typeof hex!=='string'||hex[0]!=='#')return hex;let n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>clamp(Math.round(amt<0?v*(1+amt):v+(255-v)*amt),0,255);return `rgb(${f(r)},${f(g)},${f(b)})`}
const toPar=n=>n===0?'E':(n>0?'+'+n:''+n);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const pickR=(r,a)=>a[Math.floor(r()*a.length)];
const smooth=u=>u*u*(3-2*u);
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
