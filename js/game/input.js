// Fairway Legends — Mouse, touch and keyboard input.
'use strict';
/* ===================== INPUT ===================== */
cv.addEventListener('click',e=>{const p=curP();if(!p||!isLocal(p)||G.phase!=='aim')return;const r=cv.getBoundingClientRect();const[wx,wy]=s2w(e.clientX-r.left,e.clientY-r.top);G.aim=Math.atan2(wy-p.ball.y,wx-p.ball.x);renderHUD()});
$('#cv-meter').addEventListener('click',meterPress);
$('#btn-swing').onclick=e=>{e.currentTarget.blur();const p=curP();if(p&&p.cpu)skipCpuNow();else meterPress()};
$('#btn-view').onclick=e=>{e.currentTarget.blur();toggleView()};
$('#btn-card').onclick=e=>{e.currentTarget.blur();showCard(false)};
$('#btn-menu').onclick=e=>{e.currentTarget.blur();showMenu()};
function toggleView(){if(!G.hd||G.phase==='flight')return;G.view=!G.view;frameTurn()}
let hudT=0;
window.addEventListener('keydown',e=>{
  if(!$('#scr-game').classList.contains('active')||!$('#modal').classList.contains('hidden'))return;
  if(e.target&&e.target.tagName==='INPUT')return;
  const p=curP();if(!p||!G.hd)return;
  if(e.code==='Space'){e.preventDefault();const p=curP();if(p&&p.cpu&&G.hd)skipCpuNow();else meterPress();return}
  if(e.code==='KeyV'){toggleView();return}
  if(e.code==='Escape'){showMenu();return}
  if(!isLocal(p)||G.phase!=='aim')return;
  const step=(G.club===PUTTER?.25:.5)*(e.shiftKey?4:1)*Math.PI/180;
  const rh=()=>{clearTimeout(hudT);hudT=setTimeout(renderHUD,80)};
  if(e.code==='ArrowLeft'||e.code==='KeyA'){G.aim-=step;rh();e.preventDefault()}
  if(e.code==='ArrowRight'||e.code==='KeyD'){G.aim+=step;rh();e.preventDefault()}
  if(e.code==='ArrowUp'||e.code==='KeyW'){setClub((G.club+CLUBS.length-1)%CLUBS.length);e.preventDefault()}
  if(e.code==='ArrowDown'||e.code==='KeyS'){setClub((G.club+1)%CLUBS.length);e.preventDefault()}
  const ti=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(ti>=0&&shotAllowed(SHOT_NAMES[ti],G.club)){G.shot.type=SHOT_NAMES[ti];SFX.click();renderHUD()}
  if(e.code==='KeyQ'&&G.club!==PUTTER){G.shot.shape=G.shot.shape===-1?0:-1;SFX.click();renderHUD()}
  if(e.code==='KeyE'&&G.club!==PUTTER){G.shot.shape=G.shot.shape===1?0:1;SFX.click();renderHUD()}
  if(e.code==='KeyR'&&G.club!==PUTTER){G.shot.spin=G.shot.spin===1?-1:G.shot.spin+1;SFX.click();renderHUD()}
});
