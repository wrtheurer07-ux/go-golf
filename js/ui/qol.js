// Fairway Legends — Quality of life: pause, settings, controls help, personal bests, Quick Play, first-round tips.
'use strict';

/* ---------- Pause (local games only; online rounds can't pause for everyone) ---------- */
G.paused=false;const PAUSE_Q=[];
function gamePaused(){if(!G.paused)return false;
  if(NET.on||!G.hd||$('#modal').classList.contains('hidden')){G.paused=false;const q=PAUSE_Q.splice(0);if(G.phase!=='idle'&&G.hd)q.forEach(fn=>{try{fn()}catch(e){console.error(e)}});return false}
  return true}
// Turn timers call this so nothing advances while the pause menu is open.
function whenUnpaused(fn){if(gamePaused())PAUSE_Q.push(fn);else fn()}
// Leaving the tab (or locking the phone) mid-round pauses a local game.
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!NET.on&&G.hd&&$('#scr-game').classList.contains('active')&&$('#modal').classList.contains('hidden'))showMenu()});

/* ---------- Sound ---------- */
function toggleMute(){MUTED=!MUTED;try{localStorage.setItem('fl_muted',MUTED?'1':'0')}catch(e){}const b=$('#btn-mute');if(b)b.textContent=MUTED?'🔇':'🔊';if(!MUTED)SFX.click()}

/* ---------- Settings ---------- */
function showSettings(back){const md=$('#modal');md.classList.remove('hidden');
  const canBuzz=!!navigator.vibrate&&IS_TOUCH;
  md.innerHTML=`<div class="mbox settings" style="max-width:520px;width:min(520px,96vw)"><h2>⚙️ Settings</h2>
    <div class="set-row"><label>🔊 Sound</label><div class="seg" id="st-snd"></div></div>
    <div class="set-row"><label>Volume <b id="st-vol-v">${PREFS.sfx}%</b></label><input type="range" id="st-vol" min="0" max="100" step="5" value="${PREFS.sfx}"></div>
    <div class="set-row"><label>🎥 Screen shake</label><div class="seg" id="st-shake"></div></div>
    ${canBuzz?`<div class="set-row"><label>📳 Vibration</label><div class="seg" id="st-buzz"></div></div>`:''}
    <div class="set-row"><label>✨ Motion <small>Auto follows your device's Reduce Motion setting</small></label><div class="seg" id="st-motion"></div></div>
    <div class="set-row"><label>🖥️ Graphics <small>Low is easier on older phones and batteries</small></label><div class="seg" id="st-gfx"></div></div>
    ${IS_TOUCH?'':`<div class="set-row"><label>🖱️ Retro cursor</label><div class="seg" id="st-cur"></div></div>`}
    <div class="set-row"><label>💡 First-round tips</label><div class="seg" id="st-tips"></div></div>
    <div class="set-row"><label>🤖 Computer turns</label><div class="seg" id="st-cpu"></div></div>
    <div class="row"><span class="note">Saved on this device.</span><button class="big" id="st-done">${back?'Back':'Done'}</button></div></div>`;
  const onoff=(id,get,set)=>{const el=$('#'+id);if(el)seg(el,['On','Off'],get()?'On':'Off',v=>{set(v==='On');savePrefs();SFX.click();showSettings(back)})};
  seg($('#st-snd'),['On','Off'],MUTED?'Off':'On',v=>{if((v==='Off')!==MUTED)toggleMute();showSettings(back)});
  onoff('st-shake',()=>PREFS.shake,v=>{PREFS.shake=v;if(v)setTimeout(()=>{const c=$('#cv-course');if(c&&c.offsetParent)shake(3,.3)},60)});
  onoff('st-buzz',()=>PREFS.haptics,v=>{PREFS.haptics=v;if(v)buzz(30)});
  onoff('st-cur',()=>PREFS.cursor,v=>PREFS.cursor=v);
  onoff('st-tips',()=>PREFS.tips,v=>{PREFS.tips=v;if(v)try{localStorage.removeItem('fl_tour')}catch(e){}});
  seg($('#st-motion'),['auto','on','off'],PREFS.motion,v=>{PREFS.motion=v;savePrefs();showSettings(back)},()=>false,o=>({auto:'Auto',on:'Full',off:'Reduced'})[o]);
  seg($('#st-gfx'),['auto','high','low'],PREFS.gfx,v=>{PREFS.gfx=v;savePrefs();showSettings(back)},()=>false,o=>({auto:'Auto',high:'High',low:'Low'})[o]);
  seg($('#st-cpu'),['Watch','Fast','Skip'],S.cpuView,v=>{S.cpuView=v;saveSettings();try{if(G.hd)renderHUD()}catch(e){}showSettings(back)},()=>false,o=>({Watch:'👀 Watch',Fast:'⏩ Fast',Skip:'⏭ Skip'})[o]);
  const vol=$('#st-vol');vol.oninput=()=>{PREFS.sfx=+vol.value;$('#st-vol-v').textContent=PREFS.sfx+'%'};vol.onchange=()=>{savePrefs();SFX.coin()};
  $('#st-done').onclick=()=>{if(back)back();else md.classList.add('hidden')}}

/* ---------- Controls / how to play ---------- */
function showKeys(back){const md=$('#modal');md.classList.remove('hidden');
  const K=(k,t)=>`<div class="key-row"><span>${k.split(' ').map(x=>`<span class="kbd">${x}</span>`).join(' ')}</span><span>${t}</span></div>`;
  const touch=`<div class="key-grid">
      <div class="key-row"><span>👆 Tap the course</span><span>Aim the shot</span></div>
      <div class="key-row"><span>👆 Swing, then tap again</span><span>1st tap sets power, 2nd tap in the green zone hits it straight</span></div>
      <div class="key-row"><span>👆 Clubs list</span><span>Change club</span></div>
      <div class="key-row"><span>👆 Shot panel</span><span>Punch, chip, flop, draw, fade and spin</span></div>
      <div class="key-row"><span>👆 Hole</span><span>See the whole hole from above</span></div>
      <div class="key-row"><span>👆 ☰ Menu</span><span>Pause, settings and scorecard</span></div></div>`;
  const keys=`<div class="key-grid">${K('Click','Aim at a spot on the course')}${K('← →','Fine-tune aim (hold Shift for bigger steps)')}${K('↑ ↓','Change club')}
      ${K('Space','Start swing, set power, then hit in the green zone')}${K('1 2 3 4','Shot type: Full, Punch, Chip, Flop')}${K('Q E','Draw / Fade')}${K('R','Cycle spin')}
      ${K('V','Whole-hole view')}${K('Esc P','Pause menu')}${K('M','Mute / unmute')}${K('?','Show this list')}${K('Enter','Chat (online rooms)')}</div>`;
  md.innerHTML=`<div class="mbox" style="max-width:560px;width:min(560px,96vw)"><h2>${IS_TOUCH?'❔ How to play':'⌨️ Controls'}</h2>${IS_TOUCH?touch:keys}
    <p class="note">Wind, lie and slope all change the shot. The caddie line under your golfer suggests a club and tells you how the wind will move the ball.</p>
    <div class="row"><span></span><button class="big" id="ky-done">${back?'Back':'Got it'}</button></div></div>`;
  $('#ky-done').onclick=()=>{if(back)back();else md.classList.add('hidden')}}

// Global shortcuts: ? = controls, M = mute, P = pause.
window.addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
  const modalOpen=!$('#modal').classList.contains('hidden'),inGame=$('#scr-game').classList.contains('active')&&G.hd;
  if(e.key==='?'){e.preventDefault();e.stopImmediatePropagation();if(modalOpen&&$('#ky-done'))$('#ky-done').click();else if(!modalOpen)showKeys(inGame?()=>$('#modal').classList.add('hidden'):null);return}
  if(e.code==='KeyM'){toggleMute();toast(MUTED?'🔇 Sound off':'🔊 Sound on');return}
  if(e.code==='KeyP'&&inGame&&!modalOpen){e.stopImmediatePropagation();showMenu();return}
  if(e.code==='Escape'&&modalOpen&&$('#mn-resume')){$('#mn-resume').click();e.stopImmediatePropagation()}},true);

/* ---------- Title screen: corner buttons and Quick Play ---------- */
(function titleExtras(){const tc=$('#scr-title');if(!tc)return;
  const corner=document.createElement('div');corner.id='title-corner';
  corner.innerHTML=`<button type="button" id="btn-mute" title="Sound on/off (M)" aria-label="Sound on or off">${MUTED?'🔇':'🔊'}</button><button type="button" id="btn-keys" title="Controls (?)" aria-label="Controls">❔</button><button type="button" id="btn-settings" title="Settings" aria-label="Settings">⚙️</button>`;
  tc.appendChild(corner);
  $('#btn-mute').onclick=()=>toggleMute();$('#btn-settings').onclick=()=>{ac();showSettings(null)};$('#btn-keys').onclick=()=>showKeys(null);
  const play=$('#btn-play');if(play){const q=document.createElement('button');q.className='big quick';q.id='btn-quick';q.hidden=true;play.after(q);
    q.onclick=()=>{ac();if(!canQuickPlay()){renderSetup();show('scr-setup');return}SFX.click();startLocalMatch()}}})();
function canQuickPlay(){try{return PROFILES.length>=S.humans&&S.humans>=1&&anyOwns('course:'+S.course)&&!!courseById(S.course)}catch(e){return false}}
function renderQuick(){const q=$('#btn-quick');if(!q)return;const ok=canQuickPlay();q.hidden=!ok;if(!ok)return;const c=courseById(S.course);
  q.innerHTML=`⚡ Quick Play <small>${esc(c.name)} · ${S.holes} holes</small>`;q.title='Jump straight in with your last match settings'}
{const _rtw=renderTitleWallet;renderTitleWallet=function(){const r=_rtw.apply(this,arguments);try{renderQuick()}catch(e){}return r}}

/* ---------- Personal bests (per course and number of holes) ---------- */
function pbKey(cid,n){return cid+':'+n}
function bestFor(cid,n){let b=null;for(const pr of PROFILES){const r=pr.pb&&pr.pb[pbKey(cid,n)];if(r&&(!b||r.tp<b.tp))b=r}return b}
function recordPBs(){const out=[];if(!G.course||!G.holes||!G.players)return out;const n=G.holes.length,par=G.holes.reduce((a,h)=>a+h.par,0),cid=G.course.id||S.course;
  G.players.forEach((p,i)=>{if(!(p.prof>=0)||!PROFILES[p.prof]||(NET.on&&!isLocal(p)))return;if(p.scores.length<n||p.scores.some(s=>s==null))return;
    const pr=PROFILES[p.prof],tot=p.scores.reduce((a,s)=>a+s,0),tp=tot-par,k=pbKey(cid,n);pr.pb=pr.pb||{};const old=pr.pb[k];
    if(!old||tot<old.tot){pr.pb[k]={tot,tp,at:Date.now()};out.push({i,first:!old,tp,old})}});
  if(out.length)saveProfiles();return out}
{const _sf=showFinal;showFinal=function(){const r=_sf.apply(this,arguments);try{const res=recordPBs();const md=$('#modal');
  res.forEach(x=>{const cv=md.querySelector(`canvas[data-pi="${x.i}"]`);const host=cv&&cv.parentElement;if(!host)return;const d=document.createElement('div');d.className='pb-badge'+(x.first?' first':'');
    d.textContent=x.first?'📌 Course record set':`🏅 New personal best! (was ${toPar(x.old.tp)})`;host.appendChild(d)});
  if(res.some(x=>!x.first)){setTimeout(()=>{SFX.cheer();try{confettiDom()}catch(e){}},700)}}catch(e){console.error(e)}return r}}
// Show your best score on each course card in match setup.
{const _rms=renderMatchSettings;renderMatchSettings=function(el,...a){const r=_rms.call(this,el,...a);try{el.querySelectorAll('.ccard[data-c]').forEach(cd=>{const b=bestFor(cd.dataset.c,S.holes);if(!b)return;
  const t=document.createElement('div');t.className='pb-line';t.textContent=`🏅 Best ${toPar(b.tp)} (${b.tot})`;cd.appendChild(t)})}catch(e){}return r}}

/* ---------- First-round tips ---------- */
const COACH=[
  {t:'🎯 Aim',d:()=>IS_TOUCH?'Tap anywhere on the course to aim. The dotted line shows where the ball will carry.':'Click anywhere on the course to aim. Fine-tune with ← →. The dotted line shows the carry.'},
  {t:'🏌️ Club',d:()=>IS_TOUCH?'The caddie picks a club for you. Change it in the Clubs list below.':'The caddie picks a club for you. Change it with ↑ ↓ or the Clubs list.'},
  {t:'⚡ Swing',d:()=>`${IS_TOUCH?'Tap Swing (or the meter).':'Press Space (or click the meter).'} The first ${IS_TOUCH?'tap':'press'} sets power, the second must land in the green zone to hit it straight.`},
  {t:'⏸ Pause',d:()=>IS_TOUCH?'☰ Menu pauses the round and has Settings. Good luck!':'Esc pauses the round. Press ? any time to see every control. Good luck!'}];
let coachStep=-1;
function coachShow(){let el=$('#coach');if(coachStep<0||coachStep>=COACH.length){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='coach';$('#game-wrap').appendChild(el)}const c=COACH[coachStep];
  el.innerHTML=`<div class="co-h"><b>${c.t}</b><span>${coachStep+1}/${COACH.length}</span></div><div class="co-d">${c.d()}</div><div class="co-b"><button type="button" class="ghost" id="co-skip">Skip tips</button><button type="button" class="big" id="co-next">${coachStep===COACH.length-1?'Let’s go':'Next'}</button></div>`;
  $('#co-next').onclick=e=>{e.stopPropagation();coachStep++;if(coachStep>=COACH.length)coachDone();else coachShow()};$('#co-skip').onclick=e=>{e.stopPropagation();coachDone()}}
function coachDone(){coachStep=-1;try{localStorage.setItem('fl_tour','1')}catch(e){}coachShow()}
setInterval(()=>{if(coachStep>=0){if(!$('#scr-game').classList.contains('active')||!G.hd){coachStep=-1;coachShow()}return}
  if(!PREFS.tips||NET.on||G.tour)return;try{if(localStorage.getItem('fl_tour'))return}catch(e){return}
  if($('#scr-game').classList.contains('active')&&G.hd&&G.phase==='aim'&&$('#modal').classList.contains('hidden')){const p=curP();if(p&&!p.cpu&&isLocal(p)){coachStep=0;coachShow()}}},600);
