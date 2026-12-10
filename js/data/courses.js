// Fairway Legends — Course themes, the course list and hole generation.
'use strict';
/* ===================== THEMES & COURSES ===================== */
const THEMES={
 pines:{bg:'#1f3b1b',rough:'#3f7f31',cut:'#4c9139',fair:'#62ad46',fringe:'#57a842',green:['#86d966','#73c757'],sand:['#f1e3b5','#d4c088'],water:['#3a90d0','#1a5a92'],shore:'#6f8f4a',trees:[['round',.6],['pine',.4]],treeCols:['#2c6a2a','#27602a','#357a33','#2f7038','#3a7d2c'],pineCols:['#1f5a2e','#245f34','#1b4f29'],decor:'flowers',amb:'birds',path:'#b8b2a3',cap:110,lily:true,wp:.5},
 desert:{bg:'#7a5a32',rough:'#c6a26a',cut:'#8fae55',fair:'#6fb24c',fringe:'#62a845',green:['#8ad66a','#76c65a'],sand:['#f3dcae','#dcbf86'],water:['#3cc0c8','#1b8a9e'],shore:'#9fb36a',trees:[['cactus',.6],['rock',.4]],treeCols:['#4f8a3a','#5c9442','#467d36'],decor:'scrub',amb:'tumble',path:'#d9c9a6',cap:70,wp:.35},
 coast:{bg:'#55663a',rough:'#9aa35a',cut:'#86a650',fair:'#7db353',fringe:'#6aa84a',green:['#93d46a','#80c45b'],sand:['#efe2bd','#d8c792'],water:['#2f86c8','#0f4a80'],shore:'#e6d9a8',trees:[['palm',.7],['pine',.3]],treeCols:['#3f8a3a','#4a9a40','#358034'],pineCols:['#2a5f36','#24553a'],decor:'fescue',amb:'gulls',path:'#c2bba9',cap:55,windMul:1.4,wp:.3},
 sakura:{bg:'#24421f',rough:'#4b8c39',cut:'#58a043',fair:'#6dbd51',fringe:'#5fae48',green:['#8fdc6e','#7acb5d'],sand:['#f5ead0','#e0cc9c'],water:['#3aa3c8','#1c6c8f'],shore:'#7a9a5a',trees:[['blossom',.75],['round',.25]],treeCols:['#f4a7c3','#f7bcd2','#ee93b5','#fac9da'],roundCols:['#2c6a2a','#357a33'],decor:'petals',amb:'petals',path:'#c9c0b0',cap:100,lily:true,koi:true,wp:.85,extraPond:.6},
 autumn:{bg:'#3b3a1f',rough:'#5c8a35',cut:'#679a3c',fair:'#78b04c',fringe:'#6aa845',green:['#8fd66a','#7cc55a'],sand:['#f1e3b5','#d4c088'],water:['#3a7fb8','#1d4f80'],shore:'#6f7f4a',trees:[['round',.75],['pine',.25]],treeCols:['#d9622b','#e8a33d','#c0392b','#f2c14e','#b5651d','#9aa83a'],pineCols:['#2a5236','#24493a'],decor:'leaves',amb:'leaves',path:'#b5ad9a',cap:110,wp:.45},
 highland:{bg:'#3e4a2c',rough:'#7d7f50',cut:'#7e9e4c',fair:'#7aa84e',fringe:'#6c9f48',green:['#8fcf66','#7bbd58'],sand:['#eadbb2','#cdb987'],water:['#4b7fa8','#264b6b'],shore:'#7a8a5a',trees:[['gorse',.75],['pine',.25]],treeCols:['#5f7d2e','#6b8a34','#57732a'],pineCols:['#244a30','#1f4229'],decor:'heather',amb:'birds',path:'#a9a294',cap:70,windMul:1.3,wp:.2,pots:true},
 canyon:{bg:'#6b3420',rough:'#c08a5a',cut:'#8fae55',fair:'#6fb24c',fringe:'#62a845',green:['#8ad66a','#76c65a'],sand:['#f0c99a','#d9a46a'],water:['#3cb0c8','#1b7a9e'],shore:'#b9875a',trees:[['rock',.65],['cactus',.35]],treeCols:['#4f8a3a','#5c9442'],decor:'scrub',amb:'tumble',path:'#d8b48a',cap:60,wp:.3},
 alpine:{bg:'#2b3a33',rough:'#6f8f5a',cut:'#74a052',fair:'#7cb35a',fringe:'#6ca850',green:['#92d86e','#7ec65e'],sand:['#eee6d2','#d2c6a6'],water:['#5aa6d6','#2a6a9a'],shore:'#8a9a7a',trees:[['pine',.85],['rock',.15]],treeCols:['#3a6a4a','#2f5f40'],pineCols:['#1f4a36','#1b4230','#244f3a'],decor:'heather',amb:'birds',path:'#b8b4aa',cap:95,windMul:1.25,wp:.4},
 titan:{bg:'#142a17',rough:'#356b2a',cut:'#427f33',fair:'#579f3f',fringe:'#4d9a3b',green:['#7ccf5c','#69bd4f'],sand:['#ede0b0','#cfba82'],water:['#2f7fbe','#164e82'],shore:'#5f7f42',trees:[['pine',.55],['round',.45]],treeCols:['#245e24','#1f5625','#2e6e2e'],pineCols:['#173f24','#1b4a2b'],decor:'flowers',amb:'birds',path:'#a9a393',cap:130,lily:true,wp:.6},
 tropical:{bg:'#1e5a4a',rough:'#4fa045',cut:'#5bb04f',fair:'#6fc65a',fringe:'#62b84f',green:['#8fe070','#7ad060'],sand:['#fbf3dc','#ebdcb4'],water:['#2fd0d8','#0e8fae'],shore:'#f5ecd0',trees:[['palm',.75],['round',.25]],treeCols:['#2f9a3a','#3aa845','#2a8a34'],roundCols:['#2c7a3a','#3a8a42'],decor:'tropic',amb:'gulls',path:'#d8cfb8',cap:80,wp:.8,extraPond:.6},
};
const W=300;
const PINES_HOLES=[
 {name:'The Welcome',par:4,tee:[150,412],path:[[150,412],[150,250],[155,120],[150,38]],fairways:[{pts:[[150,385],[150,250],[155,120],[150,62]],w:42}],
  green:{x:150,y:38,rx:19,ry:15},pin:[146,34],water:[],bunkers:[{x:182,y:150,rx:12,ry:7,r:.3},{x:125,y:52,rx:8,ry:6},{x:176,y:30,rx:7,ry:9}],corridor:90,slope:[.35,-.2],seed:11},
 {name:'Lily Pad',par:3,tee:[150,205],path:[[150,205],[150,42]],fairways:[{pts:[[150,72],[150,62]],w:22}],
  green:{x:150,y:42,rx:17,ry:13},pin:[155,44],water:[{x:150,y:112,rx:42,ry:20}],bunkers:[{x:126,y:32,rx:7,ry:6},{x:177,y:50,rx:8,ry:6}],corridor:70,slope:[-.45,.15],seed:22},
 {name:'Big Bend',par:5,tee:[225,555],path:[[225,555],[220,400],[190,290],[125,205],[95,110],[95,38]],fairways:[{pts:[[222,525],[220,400],[190,290],[125,205],[95,110],[95,62]],w:40}],
  green:{x:95,y:38,rx:18,ry:15},pin:[100,36],water:[{x:115,y:300,rx:30,ry:22}],bunkers:[{x:246,y:292,rx:10,ry:7},{x:68,y:140,rx:8,ry:10},{x:123,y:30,rx:8,ry:6},{x:71,y:48,rx:6,ry:8}],corridor:90,slope:[.2,.45],seed:33},
 {name:'Ridge Run',par:4,tee:[85,385],path:[[85,385],[90,230],[150,135],[212,75],[215,38]],fairways:[{pts:[[86,358],[90,230],[150,135],[212,75],[215,62]],w:38}],
  green:{x:215,y:38,rx:17,ry:14},pin:[210,40],water:[{x:254,y:62,rx:16,ry:32}],bunkers:[{x:58,y:225,rx:9,ry:12},{x:122,y:152,rx:9,ry:7,r:-.6},{x:192,y:26,rx:7,ry:6}],corridor:85,slope:[.5,0],seed:44},
 {name:'The Island',par:3,tee:[150,235],path:[[150,235],[150,52]],fairways:[],
  green:{x:150,y:52,rx:16,ry:13},pin:[147,50],water:[{x:150,y:70,rx:58,ry:46}],bunkers:[{x:169,y:39,rx:5,ry:4}],corridor:70,slope:[0,.35],seed:55},
 {name:'Lakeside',par:4,tee:[175,445],path:[[175,445],[170,260],[162,120],[160,38]],fairways:[{pts:[[175,418],[170,260],[162,120],[160,62]],w:34}],
  green:{x:160,y:38,rx:17,ry:14},pin:[164,40],water:[{x:112,y:250,rx:22,ry:130}],bunkers:[{x:199,y:200,rx:8,ry:12},{x:194,y:120,rx:8,ry:10},{x:138,y:30,rx:7,ry:7}],corridor:80,slope:[-.4,-.3],seed:66,cartSide:1},
 {name:'The Long Way Home',par:5,tee:[115,575],path:[[115,575],[128,430],[200,335],[210,220],[150,130],[140,38]],fairways:[{pts:[[116,548],[128,430],[200,335],[210,220],[150,130],[140,62]],w:40}],
  green:{x:140,y:38,rx:18,ry:15},pin:[136,36],water:[{x:190,y:275,rx:85,ry:7,r:.1}],bunkers:[{x:236,y:346,rx:10,ry:8},{x:176,y:150,rx:9,ry:7},{x:115,y:46,rx:6,ry:8},{x:166,y:27,rx:7,ry:6}],corridor:90,slope:[.3,.3],seed:77},
 {name:'Pot Bunkers',par:3,tee:[150,180],path:[[150,180],[150,42]],fairways:[{pts:[[150,76],[150,66]],w:18}],
  green:{x:150,y:42,rx:13,ry:11},pin:[152,40],water:[],bunkers:[{x:130,y:47,rx:6,ry:8},{x:170,y:47,rx:6,ry:8},{x:150,y:62,rx:10,ry:5},{x:150,y:24,rx:9,ry:4}],corridor:70,slope:[-.3,.45],seed:88},
 {name:'Last Splash',par:4,tee:[150,465],path:[[150,465],[140,300],[150,170],[150,45]],fairways:[{pts:[[150,438],[140,300],[150,170],[150,108]],w:40}],
  green:{x:150,y:45,rx:19,ry:15},pin:[145,42],water:[{x:150,y:85,rx:55,ry:13}],bunkers:[{x:108,y:290,rx:9,ry:12},{x:183,y:190,rx:9,ry:11},{x:179,y:35,rx:7,ry:8}],corridor:85,slope:[.45,.25],seed:99},
];
const P18=[4,5,3,4,4,3,4,5,4,4,3,5,4,4,4,3,5,4];
const rot=(a,n)=>a.slice(n).concat(a.slice(0,n));
const COURSES=[
 {id:'pines',name:'Whispering Pines',theme:'pines',price:0,mult:1,seed:51,pars:[4,3,5,4,3,4,5,3,4,4,4,3,5,4,3,4,5,4],desc:'Classic parkland golf among tall pines and quiet ponds.',
  names:[,,,,,,,,,'Timber Turn','Fox Hollow','Old Oak','Pinecone Pass','Heron Cove','The Chute','Woodpecker','Ridgeline','Clubhouse Run']},
 {id:'autumn',name:'Autumn Ridge',theme:'autumn',price:2000,mult:1.25,seed:404,pars:rot(P18,2),desc:'Blazing maples and falling leaves on rolling farmland.',
  names:['Maple Drive','Harvest','Acorn','Covered Bridge','Cider Mill','Golden Hollow','Scarecrow','Pumpkin Patch','Birch Bend','Hayride','Copper Creek','Owl Roost','Bonfire','Red Barn','Chestnut','Falling Leaf','Orchard','Homestead']},
 {id:'desert',name:'Desert Mesa',theme:'desert',price:1500,mult:1.2,seed:101,pars:rot(P18,0),desc:'Saguaros, red rock and sandy waste areas. One oasis can ruin your day.',
  names:['Mirage','Dry Gulch','Sidewinder','Oasis','Red Rock','Coyote Run','Mesa Top','Sun Dial','Rattlesnake','Dust Devil','Canyon Rim','Prickly Pear','Scorpion Bend','Adobe','Roadrunner','Painted Sky','Thunderbird','Last Water']},
 {id:'coast',name:'Coastal Cliffs',theme:'coast',price:2500,mult:1.4,seed:202,pars:rot(P18,3),desc:'Seaside links with the ocean along every hole and 40% stronger wind.',
  names:['Sea Breeze','Lighthouse',"Gull's Perch",'Driftwood','The Cliffs','Tidepool','Shipwreck','Salt Spray','Harbor Home','Riptide','Sandpiper','Breakers','Fog Bank','Kelp Bed',"Captain's Walk",'Sea Stack','Undertow','Beacon']},
 {id:'highland',name:'Highland Links',theme:'highland',price:3000,mult:1.5,seed:505,pars:rot(P18,7),desc:'Heather, gorse and deep pot bunkers where the wind never stops.',
  names:['Auld Tom','Heather Brae','The Glen','Pot Luck','Burnside','Gorse Hill','Kilt Pin','Thistle','Bonnie Banks','Peat Bog','The Loch','Stag Run','Bagpipe','Croft','Lang Whang','Wee Dram','Castle View','Home Hole']},
 {id:'tropical',name:'Tropical Isle',theme:'tropical',price:3500,mult:1.45,seed:606,pars:rot(P18,4),desc:'Turquoise lagoons, white sand and swaying palms.',
  names:['Lagoon','Coconut Grove','Coral Reef','Paradise','Hibiscus','Turtle Bay','Mango','Volcano View','Trade Winds','Blue Hole','Pelican','Sea Grape','Banyan','Flamingo','Reef Break','Tiki','Sunset Point','Island Home']},
 {id:'sakura',name:'Sakura Gardens',theme:'sakura',price:4000,mult:1.6,seed:303,pars:rot(P18,5),desc:'Cherry blossoms, koi ponds and drifting petals. Water everywhere.',
  names:['Cherry Lane','Koi Pond','Lantern Walk','Bamboo Gate','Moon Bridge','Petal Fall','Zen Garden','Pagoda','Spring Bloom','Tea House','Stone Path','Crane Island','Willow Bend','Plum Garden','Torii Gate','Lotus','Misty Hill','Temple Bell']},
 {id:'canyon',name:'Red Canyon Ranch',theme:'canyon',price:5000,mult:1.7,len:1.18,seed:707,pars:[5,4,4,3,5,4,5,3,4,5,4,4,3,5,4,4,3,5],desc:'Big, sprawling ranch golf across red rock canyons. 18% longer holes and a par of 75.',
  names:['Stampede','Long Trail','Mustang','Rimrock','Big Sky','Horseshoe','Cattle Drive','Spur','Arroyo','Sundown','Lasso','Bluff','Cactus Flat','Gold Rush','Wagon Wheel','Echo Canyon','Lone Star','Last Roundup']},
 {id:'alpine',name:'Alpine Summit',theme:'alpine',price:6500,mult:1.85,len:1.25,seed:808,pars:[4,5,4,3,5,4,4,5,3,4,5,4,3,5,4,4,3,5],desc:'Mountain golf in thin air between towering pines. 25% longer holes and gusty mountain wind.',
  names:['Base Camp','Switchback','Avalanche','Glacier','Timberline','Eagle Nest','Snowmelt','Chairlift','Crevasse','Ridge Walk','Alpenhorn','Edelweiss','Ice Falls','Matterhorn View','Chalet','Black Diamond','Summit','Descent']},
 {id:'acres',name:'Sunny Acres Par 3',theme:'pines',price:800,mult:.9,seed:1201,pars:Array(18).fill(3),p3:{len:[75,55],g:1.35,wp:.15},desc:'EASY · 18 short par 3s (75 to 130 yds) with big, friendly greens. Perfect for dialing in your wedges.',
  names:['First Swing','Little Pine','Daisy','Lemonade','Picnic','Kite Hill','Bluebird','Sandbox','Cottontail','Gentle Slope','Ladybug','Sunbeam','Puddle','Paper Plane','Clover','Treehouse','Honeybee','Last Light']},
 {id:'islands',name:'Island Hopper',theme:'tropical',price:3000,mult:1.3,seed:1313,pars:Array(18).fill(3),p3:{len:[120,55],g:1,wp:.6,island:.45},desc:'MEDIUM · 18 par 3s over turquoise water, and almost half of the greens are islands.',
  names:['Lagoon','Castaway','Reef','Atoll','Driftwood','Coconut','Tide Pool','Sandbar','Mangrove','Shipwreck','Blue Hole','Pelican','Coral','Starfish','Catamaran','Lighthouse','Hammock','Paradise']},
 {id:'thimble',name:"Devil's Thimble",theme:'highland',price:6000,mult:1.7,seed:666,pars:Array(18).fill(3),p3:{len:[170,65],g:.68,bx:3,wp:.6},desc:'HARD · 18 long par 3s (170 to 235 yds) to tiny greens ringed by sand and water. Bring your A game.',
  names:['Pinprick','Gallows','Needle','Abyss','Tightrope','Teacup','The Dare','Hangman','Bullseye','Thimble','Widowmaker','Postage Stamp','No Mercy','Coffin','Knife Edge','Cliffhanger','The Verdict','Last Rites']},
 {id:'titan',name:'Titan National',theme:'titan',price:9000,mult:2.1,len:1.35,seed:909,pars:[5,4,5,4,3,5,4,4,5,5,4,3,5,4,5,4,3,5],desc:'The longest course in the game: 35% longer holes and a par of 77. Bring your biggest driver.',
  names:['The Gauntlet','Long Haul','Titan','Marathon','Colossus','Endurance','Goliath','Mammoth','Behemoth','Juggernaut','Leviathan','Big Bertha','Monolith','The Beast','Everest','Odyssey','Atlas','Titan’s Rest']},
];
const courseById=id=>COURSES.find(c=>c.id===id)||COURSES[0];
const holeCache={};
function getCourseHoles(id){if(holeCache[id])return holeCache[id];const c=courseById(id);const gen=genCourse(c);holeCache[id]=c.id==='pines'?PINES_HOLES.concat(gen.slice(9)):gen;return holeCache[id]}
function pointAt(P,d){for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],L=hyp(b[0]-a[0],b[1]-a[1]);if(d<=L||i===P.length-2){const u=clamp(d/L,0,1),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,dx,dy,i}}d-=L}}
function polyLen(P){let L=0;for(let i=0;i<P.length-1;i++)L+=hyp(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return L}
function genCourse(cd){const r=mulberry32(cd.seed);return cd.pars.map((par,i)=>genHole(r,par,cd.theme,cd.names[i]||'Hole '+(i+1),cd.seed*10+i,cd.len||1,cd.p3||{}))}
function genHole(r,par,theme,name,seed,lenK=1,o={}){
  const T=THEMES[theme],coast=theme==='coast',xmin=coast?135:60,xmax=coast?255:240;
  const len=(par===3?(o.len?o.len[0]+r()*o.len[1]:145+r()*65):par===4?350+r()*90:495+r()*75)*lenK;
  const gx=xmin+r()*(xmax-xmin),tx=xmin+r()*(xmax-xmin),gY=40;
  const fr=par===3?[]:par===4?[.58+r()*.1]:[.42+r()*.08,.74+r()*.08];
  const raw=[[tx,0],...fr.map(f=>[clamp(lerp(tx,gx,f)+(r()-.5)*150,xmin,xmax),f]),[gx,1]];
  let V=len;for(let it=0;it<8;it++){let L=0;for(let i=0;i<raw.length-1;i++)L+=hyp(raw[i+1][0]-raw[i][0],(raw[i+1][1]-raw[i][1])*V);V*=len/L}
  const teeY=Math.round(gY+V),P=raw.map(([x,f])=>[x,teeY-f*V]);
  const L=polyLen(P),fw=34+r()*10;
  const green={x:gx,y:gY,rx:(14+r()*5)*(o.g||1),ry:(12+r()*3)*(o.g||1)};
  const pin=[gx+(r()-.5)*green.rx*.9,gY+(r()-.5)*green.ry*.9];
  let fairways=[];
  if(par===3){const e=pointAt(P,L-green.ry-4),s=pointAt(P,L-green.ry-14);fairways=[{pts:[[s.x,s.y],[e.x,e.y]],w:16+r()*8}]}
  else{const s=pointAt(P,28),e=pointAt(P,L-22);fairways=[{pts:[[s.x,s.y],...P.slice(1,-1),[e.x,e.y]],w:fw}]}
  const bunkers=[];const nG=1+Math.floor(r()*3)+(o.bx?Math.floor(r()*(o.bx+1)):0);
  for(let k=0;k<nG;k++){let a=r()*TAU;if(Math.abs(angDiff(a,Math.PI/2))<.5&&r()<.6)a+=1.4;bunkers.push({x:gx+Math.cos(a)*(green.rx+4.5),y:gY+Math.sin(a)*(green.ry+4.5),rx:5+r()*3,ry:4+r()*2.5,r:a+Math.PI/2})}
  if(par>3){const d0=225+r()*40,q=pointAt(P,d0),side=r()<.5?-1:1;bunkers.push({x:q.x-q.dy*side*(fw/2+8),y:q.y+q.dx*side*(fw/2+8),rx:6+r()*3,ry:9+r()*4,r:Math.atan2(q.dy,q.dx)+Math.PI/2});
    if(r()<.5){const q2=pointAt(P,d0+28);bunkers.push({x:q2.x+q2.dy*side*(fw/2+8),y:q2.y-q2.dx*side*(fw/2+8),rx:6+r()*2,ry:8+r()*3,r:Math.atan2(q2.dy,q2.dx)+Math.PI/2})}}
  if(T.pots){const n=2+Math.floor(r()*3);for(let k=0;k<n;k++){const q=pointAt(P,60+r()*(L-110)),off=(r()-.5)*fw*.9;bunkers.push({x:q.x-q.dy*off,y:q.y+q.dx*off,rx:2.8+r()*1.6,ry:2.8+r()*1.6,pot:true})}}
  const water=[];
  const okW=w=>!inEll(green.x,green.y,w,2)&&!inEll(pin[0],pin[1],w,6)&&hyp(w.x-P[0][0],w.y-P[0][1])>Math.max(w.rx,w.ry)+25;
  if(r()<(o.wp??T.wp)){
    let w;
    if(par===3){const q=pointAt(P,L-green.ry-22);w={x:q.x,y:q.y,rx:24+r()*16,ry:9+r()*5,r:Math.atan2(q.dy,q.dx)+Math.PI/2}}
    else if(r()<.6){const q=pointAt(P,110+r()*(L-230)),side=r()<.5?-1:1,rx=12+r()*10;w={x:q.x-q.dy*side*(fw/2+12+rx),y:q.y+q.dx*side*(fw/2+12+rx),rx,ry:18+r()*24,r:Math.atan2(q.dy,q.dx)+Math.PI/2}}
    else{const q=pointAt(P,par===4?L-95-r()*25:L*(.55+r()*.1));w={x:q.x,y:q.y,rx:95,ry:5+r()*2,r:Math.atan2(q.dy,q.dx)+Math.PI/2}}
    if(okW(w))water.push(w);
  }
  if(T.extraPond&&r()<T.extraPond){const q=pointAt(P,L*(.3+r()*.3)),side=r()<.5?-1:1;const w={x:q.x-q.dy*side*(fw/2+30),y:q.y+q.dx*side*(fw/2+30),rx:14+r()*8,ry:12+r()*8};if(okW(w))water.push(w)}
  if(o.island&&r()<o.island){water.length=0;water.push({x:gx,y:gY,rx:green.rx+17,ry:green.ry+14});fairways=[]}
  if(coast)water.push({x:-55,y:(teeY+gY)/2,rx:100,ry:teeY*.78,ocean:true});
  const sa=r()*TAU,sm=.15+r()*.4;
  return{name,par,tee:[P[0][0],P[0][1]],path:P,fairways,green,pin,water,bunkers,corridor:80+r()*10,slope:[Math.cos(sa)*sm,Math.sin(sa)*sm],seed,cartSide:coast?1:undefined};
}
function cartPath(h){
  const P=h.path,off=h.corridor/2+4;
  const mk=side=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=hyp(dx,dy)||1;dx/=l;dy/=l;return[p[0]-dy*side*off,p[1]+dx*side*off]});
  let side=h.cartSide??((h.seed%2)?1:-1);let pts=mk(side);
  const bad=a=>a.filter(p=>p[0]<8||p[0]>W-8).length;
  if(bad(pts)){const alt=mk(-side);if(bad(alt)<bad(pts))pts=alt}
  return pts.map(p=>[clamp(p[0],6,W-6),p[1]]);
}
const TREE_LO={round:.35,blossom:.35,pine:.12,palm:.72,cactus:0,rock:0,gorse:0};
function prepHole(def,T,PX=5,opt={}){
  const h=JSON.parse(JSON.stringify(def));
  const L0=polyLen(h.path);
  if(opt.tees==='Forward'){const cut=L0*(h.par===3?.1:.12),q=pointAt(h.path,cut);h.path=[[q.x,q.y],...h.path.slice(q.i+1)]}
  else if(opt.tees==='Back'){const a=h.path[0],b=h.path[1],l=hyp(a[0]-b[0],a[1]-b[1])||1,ext=L0*.08;h.path=[[clamp(a[0]+(a[0]-b[0])/l*ext,15,W-15),a[1]+(a[1]-b[1])/l*ext],...h.path]}
  h.tee=[h.path[0][0],h.path[0][1]];
  h.H=Math.max(h.tee[1]+35,...h.path.map(p=>p[1]+20));
  const pr=mulberry32(def.seed*31+7),G0=h.green;let px=def.pin[0],py=def.pin[1],sMul=1;
  if(opt.pins==='Easy'){px=lerp(G0.x,px,.4);py=lerp(G0.y,py,.4);sMul=.6}
  else if(opt.pins==='Hard'){const a=pr()*TAU;px=G0.x+Math.cos(a)*G0.rx*.68;py=G0.y+Math.sin(a)*G0.ry*.68;sMul=1.4}
  h.pin={x:px,y:py};h.slope={x:def.slope[0]*sMul,y:def.slope[1]*sMul};h.sv=.2*sMul;h.ph1=pr()*TAU;h.ph2=pr()*TAU;
  let L=0;const pp=h.path;for(let i=0;i<pp.length-1;i++){const b=i===pp.length-2?[h.pin.x,h.pin.y]:pp[i+1];L+=hyp(b[0]-pp[i][0],b[1]-pp[i][1])}
  h.yards=Math.round(L);h.cart=cartPath(h);
  const r=mulberry32(def.seed*977);h.trees=[];
  const wsum=T.trees.reduce((a,t)=>a+t[1],0);
  for(let k=0;k<1000&&h.trees.length<T.cap;k++){
    const x=4+r()*(W-8),y=4+r()*(h.H-8);const dp=distToPoly(x,y,h.path);
    if(dp<h.corridor/2)continue;
    if(dp>h.corridor/2+60&&r()<.75)continue;
    if(h.fairways.some(f=>distToPoly(x,y,f.pts)<f.w/2+7))continue;
    if(inEll(x,y,h.green,12))continue;
    if(h.water.some(w=>inEll(x,y,w,w.ocean?12:4))||h.bunkers.some(b=>inEll(x,y,b,4)))continue;
    if(distToPoly(x,y,h.cart)<4.5)continue;
    if(hyp(x-h.tee[0],y-h.tee[1])<18)continue;
    let q=r()*wsum,type=T.trees[0][0];for(const[tt,w]of T.trees){if(q<w){type=tt;break}q-=w}
    const R={round:[3.5,7],pine:[3,5.5],cactus:[1.6,2.6],rock:[1.5,3.5],palm:[3.5,5.5],blossom:[3.5,6.5],gorse:[2,3.5]}[type];
    const tr=R[0]+r()*(R[1]-R[0]);
    if(h.trees.some(t=>hyp(t.x-x,t.y-y)<t.r+tr+1.5))continue;
    const cols=type==='pine'?(T.pineCols||T.treeCols):type==='round'?(T.roundCols||T.treeCols):type==='rock'?['#9a958c','#8c867c','#a8a196']:T.treeCols;
    const ht={round:tr*2.2+6,pine:tr*3+6,cactus:7,rock:2.5,palm:14,blossom:tr*2+5,gorse:3.5}[type];
    h.trees.push({x,y,r:tr,h:ht,lo:ht*TREE_LO[type],type,c:pickR(r,cols),k:r()});
  }
  h.tex=buildTexture(h,T,PX);
  return h;
}
function slopeAt(h,x,y){return{x:h.slope.x+h.sv*Math.sin(x*.23+h.ph1)*Math.cos(y*.17),y:h.slope.y+h.sv*Math.cos(y*.21+h.ph2)*Math.sin(x*.13+1)}}
