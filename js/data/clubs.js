// Fairway Legends — Clubs, balls, brands, fitting and club abilities.
'use strict';
/* ===================== CLUBS, BALLS, FITTING ===================== */
const CLUBS=[
 {id:'DR',name:'Driver',cat:'woods',carry:255,roll:.13,apex:30,wind:1.0,err:1.0},
 {id:'3W',name:'3 Wood',cat:'woods',carry:232,roll:.10,apex:29,wind:1.0,err:.95},
 {id:'5W',name:'5 Wood',cat:'woods',carry:214,roll:.09,apex:31,wind:1.0,err:.9},
 {id:'4I',name:'4 Iron',cat:'irons',carry:194,roll:.08,apex:29,wind:.95,err:.92},
 {id:'5I',name:'5 Iron',cat:'irons',carry:183,roll:.07,apex:30,wind:.95,err:.88},
 {id:'6I',name:'6 Iron',cat:'irons',carry:171,roll:.06,apex:31,wind:.97,err:.84},
 {id:'7I',name:'7 Iron',cat:'irons',carry:159,roll:.05,apex:32,wind:1.0,err:.8},
 {id:'8I',name:'8 Iron',cat:'irons',carry:146,roll:.045,apex:33,wind:1.02,err:.76},
 {id:'9I',name:'9 Iron',cat:'irons',carry:133,roll:.04,apex:34,wind:1.05,err:.72},
 {id:'PW',name:'Pitching Wedge',cat:'wedges',carry:119,roll:.03,apex:35,wind:1.1,err:.68},
 {id:'GW',name:'Gap Wedge',cat:'wedges',carry:103,roll:.025,apex:35,wind:1.12,err:.65},
 {id:'SW',name:'Sand Wedge',cat:'wedges',carry:86,roll:.02,apex:36,wind:1.15,err:.62},
 {id:'LW',name:'Lob Wedge',cat:'wedges',carry:66,roll:.015,apex:38,wind:1.2,err:.6},
 {id:'PT',name:'Putter',cat:'putter',carry:30,roll:0,apex:0,wind:0,err:1},
];
const PUTTER=CLUBS.length-1;
const clubType=ci=>{const c=CLUBS[ci];return c.id==='DR'?'driver':c.cat==='woods'?'wood':c.cat==='irons'?'iron':c.cat==='wedges'?'wedge':'putter'};
const BRANDS={
 woods:[
  {brand:'TaylorMade',model:'Qi10 Max',d:9,a:6,f:8,c:5,price:800,blurb:'High-MOI carbon face that bombs it off the tee.'},
  {brand:'Callaway',model:'Paradym Ai Smoke',d:8,a:7,f:8,c:6,price:0,blurb:'AI-designed face. A balanced all-rounder.'},
  {brand:'Titleist',model:'GT3',d:7,a:8,f:6,c:9,price:900,blurb:'Low spin that bores through the wind. Very shapeable.'},
  {brand:'Ping',model:'G430 Max',d:7,a:8,f:10,c:6,price:700,blurb:'The most forgiving head around, with a huge sweet spot.'},
  {brand:'Cobra',model:'Darkspeed X',d:10,a:5,f:6,c:4,price:1200,blurb:'Pure ball speed. Longest in the game, but hard to keep straight.'},
  {brand:'TaylorMade',model:'Qi35 LS',d:10,a:7,f:7,c:8,price:2600,blurb:'Tour-level low-spin missile. Long AND controllable.'},
  {brand:'Mizuno',model:'ST-Max 230',d:8,a:8,f:9,c:6,price:1100,blurb:'Stable, quiet and straight. Underrated.'},
  {brand:'Callaway',model:'Elyte Triple Diamond',d:9,a:7,f:6,c:9,price:2000,blurb:'Compact tour head for players who work the ball.'},
  {brand:'Ping',model:'G440 LST',d:9,a:8,f:7,c:8,price:2200,blurb:'Low-spin Ping with tight dispersion.'},
  {brand:'PXG',model:'0311 Black Ops',d:10,a:6,f:8,c:6,price:2400,blurb:'Stealthy, adjustable and very fast.'},
  {brand:'Srixon',model:'ZX Mk II',d:8,a:8,f:8,c:7,price:1300,blurb:'Rebound frame face. Solid at everything.'},
  {brand:'Wilson',model:'Dynapower',d:9,a:6,f:9,c:5,price:1000,blurb:'Easy speed with a big, friendly face.'},
  {brand:'Mythic Forge',model:'Supernova',d:14,a:12,f:13,c:10,price:90000,m:1,blurb:'Forged in a dying star. Absurd speed, and it still flies dead straight.'},
  {brand:'Mythic Forge',model:'Dragonbone',d:15,a:12,f:12,c:11,price:120000,m:1,blurb:'Carved from an ancient dragon. The longest club that will ever exist.'},
  {brand:'Arcana',model:'Phantom Driver',d:9,a:8,f:8,c:7,price:200000,ab:'ghost',blurb:'Carved from ghost-wood. Trees are just a suggestion.'},
  {brand:'Arcana',model:'Stone Skipper',d:9,a:7,f:9,c:7,price:200000,ab:'skip',blurb:'Skims across ponds like a flat stone.'},
 ],
 irons:[
  {brand:'TaylorMade',model:'P790',d:9,a:6,f:7,c:6,price:800,blurb:'Hollow-body distance in a players-iron look.'},
  {brand:'Callaway',model:'Apex Pro',d:7,a:8,f:7,c:7,price:600,blurb:'Forged feel with a bit of extra pop.'},
  {brand:'Titleist',model:'T100',d:6,a:9,f:5,c:9,price:900,blurb:'Tour precision that punishes mishits.'},
  {brand:'Ping',model:'i530',d:8,a:7,f:8,c:6,price:0,blurb:'Forgiving and long. Easy to launch.'},
  {brand:'Mizuno',model:'Pro 243',d:6,a:9,f:6,c:10,price:1100,blurb:'Buttery forged feel and the most spin control.'},
  {brand:'Titleist',model:'T150',d:8,a:9,f:7,c:8,price:2400,blurb:'The best of everything. Pricey for a reason.'},
  {brand:'Srixon',model:'ZX7 Mk II',d:7,a:9,f:6,c:9,price:1300,blurb:'Tour cavity back with laser-sharp control.'},
  {brand:'PXG',model:'0311 P Gen7',d:9,a:7,f:8,c:7,price:1900,blurb:'Hot face, soft feel, plenty of forgiveness.'},
  {brand:'Callaway',model:'Apex Ai200',d:9,a:7,f:9,c:6,price:1500,blurb:'Speed everywhere on the face.'},
  {brand:'Wilson Staff',model:'Model CB',d:6,a:9,f:7,c:9,price:1000,blurb:'Classic forged cavity. Pure and honest.'},
  {brand:'Ping',model:'Blueprint S',d:6,a:10,f:5,c:10,price:2000,blurb:'A forged blade for the purest strikers.'},
  {brand:'Cobra',model:'King Tour',d:8,a:8,f:7,c:8,price:1400,blurb:'Tour shape with a hidden speed pocket.'},
  {brand:'Mythic Forge',model:'Celestial Blades',d:12,a:14,f:13,c:13,price:90000,m:1,blurb:'Every swing lands like it was guided by the stars.'},
  {brand:'Mythic Forge',model:'Phoenix Forged',d:13,a:14,f:14,c:13,price:120000,m:1,blurb:'Reborn in fire. Mishits come back to life and find the green anyway.'},
  {brand:'Arcana',model:'Eye of the Storm',d:8,a:8,f:8,c:8,price:200000,ab:'windproof',blurb:'Calm at the center of any gale.'},
  {brand:'Arcana',model:'Laser Line',d:8,a:9,f:8,c:7,price:200000,ab:'laser',blurb:'Every swing comes off the face dead straight.'},
 ],
 wedges:[
  {brand:'Titleist',model:'Vokey SM10',d:6,a:9,f:6,c:10,price:700,blurb:'Tour-favorite grind. Stops on a dime.'},
  {brand:'Cleveland',model:'RTX 6 ZipCore',d:7,a:8,f:7,c:9,price:0,blurb:'Grooves that generate serious spin.'},
  {brand:'Callaway',model:'Opus',d:7,a:8,f:8,c:8,price:500,blurb:'Versatile, with forgiving sole options.'},
  {brand:'TaylorMade',model:'MG4',d:8,a:7,f:7,c:8,price:600,blurb:'Raw face for bite, plus a touch more carry.'},
  {brand:'Ping',model:'s159',d:7,a:8,f:8,c:9,price:900,blurb:'Six grinds, one goal: get it close.'},
  {brand:'Mizuno',model:'T24',d:6,a:9,f:7,c:10,price:1100,blurb:'Boron-forged for ridiculous spin.'},
  {brand:'Cleveland',model:'CBX 4 ZipCore',d:7,a:8,f:10,c:8,price:700,blurb:'Cavity-back wedge that forgives everything.'},
  {brand:'Ping',model:'Glide 4.0',d:7,a:8,f:9,c:8,price:800,blurb:'Soft feel and easy bounce out of any lie.'},
  {brand:'PXG',model:'Sugar Daddy III',d:7,a:9,f:8,c:9,price:1500,blurb:'Milled grooves that rip the cover off.'},
  {brand:'Mythic Forge',model:'Gravity Well',d:11,a:14,f:13,c:15,price:90000,m:1,blurb:'Bends space around the pin. Balls just stop where they land.'},
  {brand:'Mythic Forge',model:'Midas Touch',d:12,a:15,f:14,c:14,price:120000,m:1,blurb:'Everything it touches turns to gold, especially your short game.'},
  {brand:'Arcana',model:'Dune Walker',d:7,a:8,f:9,c:8,price:200000,ab:'lie',blurb:'Sand, rough or roots: it plays them all like a perfect fairway.'},
  {brand:'Arcana',model:'Homing Wedge',d:7,a:8,f:8,c:9,price:200000,ab:'homing',blurb:'Guided like a missile. Land it on the green and watch.'},
 ],
 putter:[
  {brand:'Scotty Cameron',model:'Newport 2',a:10,f:5,c:9,price:1200,blurb:'Precision milled blade. Rewards a pure stroke.'},
  {brand:'Odyssey',model:'Ai-ONE #7',a:8,f:9,c:7,price:0,blurb:'AI insert keeps mishits rolling true.'},
  {brand:'Ping',model:'Anser 2',a:9,f:7,c:8,price:600,blurb:'The classic shape that started it all.'},
  {brand:'TaylorMade',model:'Spider Tour X',a:7,f:10,c:7,price:700,blurb:'Ultra-stable mallet with a giant sweet spot.'},
  {brand:'Scotty Cameron',model:'Phantom 11',a:10,f:9,c:9,price:3000,blurb:'The ultimate flatstick. Every putt feels makeable.'},
  {brand:'Bettinardi',model:'Queen B 6',a:9,f:8,c:10,price:1800,blurb:'Honeycomb milled face, silky roll.'},
  {brand:'Ping',model:'PLD Anser 2',a:10,f:7,c:10,price:2500,blurb:'Tour-only milling, now in your bag.'},
  {brand:'Odyssey',model:'Tri-Hot 5K Three',a:8,f:10,c:8,price:1400,blurb:'Heavy, stable, and buttery soft.'},
  {brand:'Evnroll',model:'ER2v',a:9,f:9,c:8,price:1600,blurb:'Sweet-spot grooves keep every strike the same speed.'},
  {brand:'L.A.B. Golf',model:'DF3',a:10,f:8,c:8,price:2200,blurb:'Lie-angle balanced. The face just wants to stay square.'},
  {brand:'Mythic Forge',model:'The Oracle',a:15,f:13,c:14,price:90000,m:1,blurb:'It already knows the line. You just have to agree with it.'},
  {brand:'Mythic Forge',model:'Black Hole',a:15,f:15,c:15,price:120000,m:1,blurb:'Nothing escapes it, least of all the cup.'},
  {brand:'Arcana',model:'Magnetar',a:8,f:8,c:8,price:200000,ab:'magnet',blurb:'A magnetic putter. The cup does the rest.'},
  {brand:'Arcana',model:'Flatliner',a:8,f:9,c:8,price:200000,ab:'flat',blurb:'Reads every green as perfectly flat. Just aim and roll it.'},
 ]};
const BALL_GEAR=[
 {name:'Pinnacle Soft',d:1.0,roll:1.1,wind:1.05,price:0,blurb:'Soft, cheap and cheerful. Rolls out a lot.'},
 {name:'Callaway Chrome Tour',d:1.015,roll:.88,wind:.95,price:800,blurb:'Tour spin with a soft feel.'},
 {name:'Srixon Z-Star XV',d:1.02,roll:.85,wind:.95,price:850,blurb:'Firm, fast and grabby around greens.'},
 {name:'Titleist Pro V1',d:1.01,roll:.82,wind:.93,price:900,blurb:'The number one ball in golf. Max greenside spin.'},
 {name:'Bridgestone Tour B X',d:1.018,roll:.86,wind:.92,price:950,blurb:'Penetrating flight that hates the wind.'},
 {name:'TaylorMade TP5x',d:1.025,roll:.9,wind:.96,price:1000,blurb:'Five layers of fast. Longest tour ball.'},
 {name:'Titleist Pro V1x Left Dash',d:1.03,roll:.84,wind:.9,price:1600,blurb:'Tour-only: long, low-spin off the tee, spins with wedges.'},
];
const FLEX={Regular:{dist:.985,err:.92,hw:.006,tempo:.93},Stiff:{dist:1,err:1,hw:0,tempo:1},'X-Stiff':{dist:1.02,err:1.1,hw:-.004,tempo:1.07}};
const CAT_TEMPO={woods:1,irons:1,wedges:.9,putter:1};
const LOFT={'8°':{apex:.85,roll:1.35,wind:.9,err:1.08,carry:1},'9°':{apex:.92,roll:1.15,wind:.95,err:1.04,carry:1.005},'10.5°':{apex:1,roll:1,wind:1,err:1,carry:1},'12°':{apex:1.2,roll:.7,wind:1.12,err:.9,carry:.98}};
const DEFAULT_BAG={woods:1,irons:3,wedges:1,putter:1};
const DEFAULT_GEAR={flex:'Stiff',loft:'10.5°',ball:0};
const CAT_LABEL={woods:'Driver & Woods',irons:'Irons (4–9)',wedges:'Wedges (PW–LW)',putter:'Putter'};
function bstats(b){return{distMul:1+((b.d??7)-7)*0.016,accMul:Math.max(.25,1-(b.a-7)*0.07),hw:Math.min(.12,0.022+b.f*0.0055),rollMul:Math.max(.2,1-(b.c-6)*0.08),windMul:Math.max(.4,1-(b.c-6)*0.045),meterSpeed:b.d==null?Math.max(.38,1.12-b.c*0.05):clamp(.74+(b.d-7)*.03-(b.c-6)*.035-(b.f-6)*.015,.55,.9)}}
function brandOf(p,cat){return BRANDS[cat][p.bag[cat]]||BRANDS[cat][DEFAULT_BAG[cat]]}
const ABILITY={ghost:{icon:'👻',name:'Phase Shot',desc:'Your ball flies straight through trees, and rolls through them too.',fx:'Phased right through the trees'},
 skip:{icon:'💧',name:'Water Skipper',desc:'A shot that lands in water skips across it once, like a flat stone.',fx:'Skipped across the water'},
 windproof:{icon:'🌪️',name:'Windproof',desc:'Wind has no effect on your shots with these clubs.',fx:'The wind did nothing'},
 laser:{icon:'🎯',name:'Laser Line',desc:'Mistimed swings still fly straight and solid: no hooks, slices, thins or chunks.',fx:'Saved by the Laser Line'},
 lie:{icon:'🏜️',name:'Any Lie',desc:'Sand, rough, trees and plugged lies all play like the fairway.',fx:'Bad lie? Not with these'},
 homing:{icon:'🛰️',name:'Homing',desc:'A ball that lands on the green or fringe rolls straight at the pin.',fx:'The ball hunted down the pin'},
 magnet:{icon:'🧲',name:'Magnet Cup',desc:'The cup pulls in nearby putts, and firm putts still drop.',fx:'Pulled into the cup'},
 flat:{icon:'📏',name:'Flatliner',desc:'Your putts ignore the slope of the green. Aim straight at the hole.',fx:'Straight as a ruler'}};
const abOf=(p,c)=>{const b=brandOf(p,c.cat);return(b&&b.ab)||null};
function statsFor(p,cat){return bstats(brandOf(p,cat))}
function fitFx(p,c){const g=p.gear||DEFAULT_GEAR,f=FLEX[g.flex]||FLEX.Stiff,lo=c.id==='DR'?(LOFT[g.loft]||LOFT['10.5°']):LOFT['10.5°'],b=BALL_GEAR[g.ball]||BALL_GEAR[0];
  return{dist:f.dist*lo.carry*(c.cat==='putter'?1:b.d),err:f.err*lo.err,hw:f.hw,apex:lo.apex,roll:lo.roll*b.roll,wind:lo.wind*b.wind}}
const SHOT_TYPES={Full:{apex:1,carry:1,rollMul:1,rollAdd:0,wind:1,err:1},Punch:{apex:.42,carry:.86,rollMul:1.6,rollAdd:.12,wind:.55,err:.95},Chip:{apex:.32,carry:.5,rollMul:1,rollAdd:.75,wind:.4,err:.75},Flop:{apex:1.75,carry:.78,rollMul:.15,rollAdd:0,wind:1.25,err:1.25}};
const SHOT_NAMES=['Full','Punch','Chip','Flop'];
const SPIN_ROLL=[.35,1,1.6];
const DEF_SHOT={type:'Full',shape:0,spin:0};
function shotAllowed(type,ci){const c=CLUBS[ci];if(c.cat==='putter')return type==='Full';if(type==='Chip')return c.cat==='irons'||c.cat==='wedges';if(type==='Flop')return c.cat==='wedges';return true}
