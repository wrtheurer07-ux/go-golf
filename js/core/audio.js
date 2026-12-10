// Fairway Legends — Sound effects (generated with Web Audio, no files).
'use strict';
/* ===================== AUDIO ===================== */
let AC=null,MUTED=localStorage.getItem('fl_muted')==='1';
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
// Every sound goes through one master volume (Settings → Sound volume).
let MASTER=null;function sfxOut(a){if(!MASTER){MASTER=a.createGain();MASTER.connect(a.destination)}MASTER.gain.value=Math.max(0,Math.min(1,(PREFS.sfx??80)/100));return MASTER}
function noise(dur,freq,q,gain,type='bandpass',sweep){if(MUTED)return;const a=ac();if(!a)return;const len=Math.floor(a.sampleRate*dur),buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,a.currentTime+dur);f.Q.value=q;const g=a.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(sfxOut(a));s.start()}
function tone(fr,dur,type='sine',gain=.2,when=0){if(MUTED)return;const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=fr;const t=a.currentTime+when;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(sfxOut(a));o.start(t);o.stop(t+dur+.02)}
const SFX={
  hit(p){noise(.14,2600,1.1,.35+.4*p);tone(130,.12,'triangle',.25)},
  thin(){noise(.1,4200,2,.5);tone(300,.08,'square',.08)},
  fat(){noise(.25,600,.7,.6,'lowpass');tone(90,.15,'triangle',.3)},
  whoosh(){noise(.25,500,.8,.25,'bandpass',2500)},
  putt(){noise(.05,3600,3,.3);tone(950,.05,'sine',.07)},
  cup(){[0,.08,.15].forEach((w,i)=>tone(1300-i*220,.07,'square',.05,w));tone(520,.3,'sine',.1,.25)},
  splash(){noise(.7,700,.5,.8,'lowpass')},
  sand(){noise(.3,1200,.6,.4,'lowpass')},
  tree(){noise(.3,1700,.7,.45);tone(190,.12,'triangle',.15)},
  cheer(){[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.11,i*.1))},
  coin(){tone(1318,.08,'square',.05);tone(1760,.18,'square',.05,.08)},
  err(){tone(220,.15,'sawtooth',.05)},
  pop(){tone(880,.06,'sine',.08)},
  click(){tone(700,.035,'square',.04)}};
