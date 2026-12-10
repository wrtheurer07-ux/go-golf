// Fairway Legends — Player preferences (graphics, motion, feel, sound). Saved on this device only.
'use strict';
const PREFS_DEF={gfx:'auto',motion:'auto',shake:true,haptics:true,cursor:true,sfx:80,tips:true};
const PREFS=Object.assign({},PREFS_DEF,(()=>{try{return JSON.parse(localStorage.getItem('fl_prefs'))||{}}catch(e){return{}}})());
const IS_TOUCH=matchMedia('(hover: none), (pointer: coarse)').matches;
function savePrefs(){try{localStorage.setItem('fl_prefs',JSON.stringify(PREFS))}catch(e){}applyPrefs()}
// "auto" follows the device's Reduce Motion setting.
function reduceMotion(){return PREFS.motion==='off'||(PREFS.motion==='auto'&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
// Canvas pixel density: phones with 3x screens draw at 2x (looks the same, ~2x less work). Low = 1x for older phones.
function dprCap(){return PREFS.gfx==='low'?1:PREFS.gfx==='high'?4:2}
function applyPrefs(){const d=document.documentElement;d.classList.toggle('reduce-motion',reduceMotion());d.classList.toggle('fancy-cursor',!!PREFS.cursor&&!IS_TOUCH);d.classList.toggle('touch',IS_TOUCH);
  if(typeof resize==='function'&&typeof G!=='undefined')resize()}
applyPrefs();
