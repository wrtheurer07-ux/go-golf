// Fairway Legends — Pets, ball designs, club finishes, hole-out effects, auras and previews.
'use strict';
/* ===================== NEW COSMETICS: PETS, BALL DESIGNS, CLUB FINISHES, HOLE-OUT EFFECTS, TITLES ===================== */
let CUR_FIN='Stock';
const CLUB_FINISH={
 'Black Out':{shaft:'#30343b',wood:['#4b5563','#111827','#000000'],iron:['#6b7280','#374151','#111827'],put:['#4b5563','#000000']},
 Copper:{shaft:'#c47a4a',wood:['#f3b98a','#b87333','#5c2e12'],iron:['#ffd7b5','#c98552','#7a4220'],put:['#d08c5a','#6e3b1c']},
 Wooden:{shaft:'#c9b38f',wood:['#d9a066','#8b5a2b','#4a2e14'],put:['#a0703c','#4a2e14'],grip:'#3b2414'},
 Gold:{shaft:'#e8c35a',wood:['#fff1a8','#e8b923','#8a6512'],iron:['#fff7cc','#f2c94c','#a17a14'],put:['#f2c94c','#8a6512'],grip:'#3b2a05'},
 Bone:{shaft:'#ece6d6',wood:['#ffffff','#e7e0cf','#a8a08c'],iron:['#ffffff','#efe8d8','#b5ad98'],put:['#f5f0e4','#9c9480'],grip:'#2b2b2b'},
 'Candy Cane':{shaft:'#f8fafc',stripe:'#dc2626',wood:['#fecaca','#dc2626','#7f1d1d'],iron:['#ffffff','#fca5a5','#dc2626'],put:['#ef4444','#7f1d1d'],grip:'#15803d'},
 'Pumpkin Spice':{shaft:'#1f1f1f',wood:['#fdba74','#f97316','#7c2d12'],iron:['#fed7aa','#fb923c','#9a3412'],put:['#f97316','#431407'],grip:'#4c1d95'},
 'Team Colors':{shaft:'#1d4ed8',stripe:'#f8fafc',wood:['#93c5fd','#1d4ed8','#172554'],iron:['#ffffff','#bfdbfe','#1d4ed8'],put:['#2563eb','#172554'],grip:'#dc2626'},
 Seashell:{shaft:'#fde2e4',wood:['#fff1f2','#fbcfe8','#db7093'],iron:['#ffffff','#fce7f3','#f9a8d4'],put:['#fbcfe8','#9d174d'],grip:'#0e7490'},
 Neon:{shaft:'#39ff14',glow:'#39ff14',wood:['#d9ffcc','#22c55e','#064e3b'],iron:['#eaffe0','#86efac','#16a34a'],put:['#4ade80','#065f46'],grip:'#111111'},
 Rainbow:{rainbow:1},
 Lightsaber:{shaft:'#bfdbfe',glow:'#3b82f6',wood:['#dbeafe','#60a5fa','#1e3a8a'],iron:['#ffffff','#bfdbfe','#3b82f6'],put:['#60a5fa','#1e3a8a'],grip:'#9ca3af'},
 Obsidian:{shaft:'#0c0a09',glow:'#dc2626',wood:['#57534e','#1c1917','#000000'],iron:['#78716c','#292524','#0c0a09'],put:['#44403c','#000000'],grip:'#7f1d1d',lava:1},
 Arcade:{shaft:'#111827',glow:'#a3e635',wood:['#d9f99d','#84cc16','#1e1b4b'],iron:['#ecfccb','#a3e635','#3730a3'],put:['#84cc16','#1e1b4b'],grip:'#7c3aed',sparkle:1},
 'Candy Swirl':{shaft:'#fce7f3',stripe:'#ec4899',wood:['#fbcfe8','#f472b6','#9d174d'],iron:['#ffffff','#fbcfe8','#f472b6'],put:['#f9a8d4','#9d174d'],grip:'#38bdf8'},
 Plasma:{shaft:'#0f172a',glow:'#e879f9',wood:['#a5f3fc','#22d3ee','#701a75'],iron:['#f5d0fe','#e879f9','#155e75'],put:['#22d3ee','#701a75'],grip:'#0f172a'},
 Katana:{shaft:'#e5e7eb',wood:['#ffffff','#cbd5e1','#334155'],iron:['#ffffff','#e2e8f0','#64748b'],put:['#cbd5e1','#1e293b'],grip:'#7f1d1d',stripe:'#111111',sparkle:1},
 Meteorite:{shaft:'#292524',glow:'#fb923c',wood:['#78716c','#44403c','#1c1917'],iron:['#a8a29e','#57534e','#292524'],put:['#57534e','#1c1917'],grip:'#1c1917',lava:1},
 'Royal Scepter':{shaft:'#6b21a8',glow:'#fde047',wood:['#fff7cc','#f2c14e','#6b21a8'],iron:['#fff7cc','#f2c14e','#a16207'],put:['#f2c14e','#6b21a8'],grip:'#f2c14e',sparkle:1},
 Founder:{shaft:'#111111',glow:'#fbbf24',wood:['#fde68a','#d4a017','#111111'],iron:['#fff7cc','#e5b93a','#1f1f1f'],put:['#e5b93a','#111111'],grip:'#d4a017',sparkle:1},
 'Molten Lava':{shaft:'#1c1917',glow:'#f97316',wood:['#fdba74','#ea580c','#450a0a'],iron:['#fed7aa','#f97316','#7c2d12'],put:['#f97316','#450a0a'],grip:'#0c0a09',lava:1},
 Cosmic:{shaft:'#4c1d95',glow:'#c084fc',wood:['#f0abfc','#7c3aed','#1e1b4b'],iron:['#f5d0fe','#a855f7','#3b0764'],put:['#a855f7','#1e1b4b'],grip:'#0f0a1e',sparkle:1},
 'Rose Gold':{shaft:'#e8b4a0',wood:['#fde2d6','#e0a088','#8c4a3a'],iron:['#fff1ea','#efb9a4','#a8604c'],put:['#e0a088','#6b3328'],grip:'#2b2b2b',sparkle:1},
 'Carbon Fiber':{shaft:'#1f2937',stripe:'#4b5563',wood:['#4b5563','#1f2937','#030712'],iron:['#9ca3af','#4b5563','#1f2937'],put:['#374151','#030712'],grip:'#dc2626'},
 Frost:{shaft:'#e0f2fe',glow:'#7dd3fc',wood:['#ffffff','#bae6fd','#0369a1'],iron:['#ffffff','#e0f2fe','#7dd3fc'],put:['#bae6fd','#075985'],grip:'#f8fafc',sparkle:1},
 Holographic:{holo:1},
 Vanguard:{shaft:'#475569',glow:'#38bdf8',wood:['#94a3b8','#475569','#1e293b'],iron:['#e2e8f0','#94a3b8','#334155'],put:['#64748b','#0f172a'],grip:'#1e3a8a'},
 Spectre:{spectre:1},
 Stormbreaker:{storm:1},
 Chrome:{shaft:'#e5e7eb',wood:['#ffffff','#cbd5e1','#475569'],iron:['#ffffff','#e2e8f0','#64748b'],put:['#e2e8f0','#334155'],grip:'#111827',sparkle:1},
 'Black Gold':{shaft:'#111111',glow:'#f2c14e',wood:['#3f3f46','#111111','#000000'],iron:['#fde68a','#d4a017','#1f1f1f'],put:['#d4a017','#111111'],grip:'#d4a017',sparkle:1},
 Diamond:{shaft:'#e0f2fe',glow:'#a5f3fc',wood:['#ffffff','#a5f3fc','#0e7490'],iron:['#ffffff','#cffafe','#67e8f9'],put:['#cffafe','#0e7490'],sparkle:1},
};
function clubFinish(){let F=CLUB_FINISH[CUR_FIN]||{};if(F.lava){const k=.5+Math.sin(T_()*4)*.5;F={...F,glow:`hsl(${20+k*20},100%,${50+k*10}%)`}}if(F.storm){const fl=Math.sin(T_()*17)>.72;F={shaft:'#312e81',glow:fl?'#ffffff':'#818cf8',wood:['#e0e7ff','#6366f1','#1e1b4b'],iron:['#ffffff','#a5b4fc','#4338ca'],put:['#6366f1','#1e1b4b'],grip:'#fde047',sparkle:1}}if(F.spectre){const k=.5+Math.sin(T_()*3)*.5;F={shaft:'#7dd3fc',glow:`hsl(199,95%,${55+k*20}%)`,wood:['#f0f9ff','#38bdf8','#0c4a6e'],iron:['#f0f9ff','#7dd3fc','#0369a1'],put:['#38bdf8','#0c4a6e'],grip:'#0c4a6e',sparkle:1}}if(F.holo){const h=(T_()*60)%360,H=(k,l=78)=>`hsl(${(h+k)%360},85%,${l}%)`;F={shaft:H(0,86),wood:[H(0,93),H(90),H(200,55)],iron:[H(30,95),H(120,80),H(240,62)],put:[H(60),H(220,52)],glow:H(180,70),grip:'#1f2937',sparkle:1}}if(F.rainbow){const h=(T_()*90)%360,H=k=>`hsl(${(h+k)%360},90%,60%)`;F={shaft:H(0),wood:[H(40),H(120),H(200)],iron:[H(60),H(140),H(220)],put:[H(100),H(260)],glow:H(0)}}return F}

const BALL_BASE={Thunderball:'#312e81',Vanguard:'#475569',Spectre:'#0ea5e9',Chrome:'#cbd5e1','Black Gold':'#111111',Checker:'#f8fafc',Tennis:'#d9f99d',Prism:'#f5f3ff',Magma:'#1c1917','Pixel Heart':'#1e1b4b',Gumball:'#f472b6',Circuit:'#0f172a','Yin Yang':'#f8fafc',Saturn:'#fbbf24','Royal Seal':'#6b21a8',Fireball:'#f97316',Crystal:'#a5f3fc',Basketball:'#ea7a2a','8-Ball':'#141414',Pumpkin:'#f97316',Ornament:'#dc2626',Galaxy:'#4c1d95',Gold:'#f2c14e',Planet:'#60a5fa',Disco:'#cbd5e1',Watermelon:'#16a34a',Moon:'#d6d3d1'};
function ballDesign(c,d,x,y,r){const lw=Math.max(.4,r*.1);c.lineCap='round';
 if(d==='Stripe'){c.fillStyle='#e63946';c.fillRect(x-r,y-r*.2,r*2,r*.4)}
 else if(d==='Thunderball'){c.fillStyle='#fde047';c.beginPath();c.moveTo(x+r*.25,y-r*.9);c.lineTo(x-r*.45,y+r*.1);c.lineTo(x,y+r*.1);c.lineTo(x-r*.25,y+r*.9);c.lineTo(x+r*.5,y-r*.15);c.lineTo(x+r*.05,y-r*.15);c.closePath();c.fill();c.fillStyle='rgba(165,180,252,.6)';circ(c,x-r*.55,y-r*.45,r*.18,'rgba(165,180,252,.7)');circ(c,x+r*.55,y+r*.45,r*.14,'rgba(165,180,252,.7)')}
 else if(d==='Vanguard'||d==='Spectre'){const ho=d==='Spectre';c.strokeStyle=ho?'#e0f2fe':'#1e293b';c.lineWidth=lw;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.3,y);c.lineTo(x,y-r*.35);c.lineTo(x+r*.3,y);c.lineTo(x+r,y);c.stroke();c.fillStyle=ho?'#f0f9ff':'#38bdf8';c.fillRect(x-r*.15,y+r*.25,r*.3,r*.12);if(ho)holoLines(c,x-r,y-r,r*2,r*2,.4)}
 else if(d==='Chrome'){c.globalAlpha=.85;c.fillStyle=metalG(c,x-r,y-r,x+r,y+r,'chrome');c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;metalShine(c,x-r,y-r,r*2,r*2)}
 else if(d==='Black Gold'){c.strokeStyle='#f2c14e';c.lineWidth=lw*1.3;c.beginPath();for(let a=0;a<TAU*1.6;a+=.2){const rd=r*.1+a*r*.09;c.lineTo(x+Math.cos(a+T_())*rd,y+Math.sin(a+T_())*rd)}c.stroke()}
 else if(d==='Checker'){const q=r/2.2;c.fillStyle='#111827';for(let j=-3;j<3;j++)for(let i=-3;i<3;i++)if((i+j+6)%2)c.fillRect(x+i*q,y+j*q,q,q)}
 else if(d==='Tennis'){c.strokeStyle='#ffffff';c.lineWidth=lw*1.5;c.beginPath();c.arc(x-r*1.15,y,r*.82,-1,1);c.stroke();c.beginPath();c.arc(x+r*1.15,y,r*.82,Math.PI-1,Math.PI+1);c.stroke()}
 else if(d==='Prism'){const h=(T_()*80)%360,g=c.createLinearGradient(x-r,y-r,x+r,y+r);for(let i=0;i<=3;i++)g.addColorStop(i/3,`hsla(${(h+i*100)%360},95%,70%,.75)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(x-r*.3,y-r*.35,r*.35,r*.18,-.6,0,TAU);c.fill()}
 else if(d==='Smiley'){c.fillStyle='rgba(250,204,21,.9)';c.fillRect(x-r,y-r,r*2,r*2);circ(c,x-r*.33,y-r*.25,r*.13,'#1f1f1f');circ(c,x+r*.33,y-r*.25,r*.13,'#1f1f1f');c.strokeStyle='#1f1f1f';c.lineWidth=lw*1.2;c.beginPath();c.arc(x,y,r*.5,.2*Math.PI,.8*Math.PI);c.stroke()}
 else if(d==='Soccer'){c.fillStyle='#111';const pent=(px,py,s)=>{c.beginPath();for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5;c.lineTo(px+Math.cos(a)*s,py+Math.sin(a)*s)}c.fill()};pent(x,y,r*.32);for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5;pent(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95,r*.3)}}
 else if(d==='Basketball'){c.strokeStyle='#1f1f1f';c.lineWidth=lw;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.stroke();c.beginPath();c.arc(x-r*1.25,y,r*.95,-.9,.9);c.stroke();c.beginPath();c.arc(x+r*1.25,y,r*.95,Math.PI-.9,Math.PI+.9);c.stroke()}
 else if(d==='Baseball'){c.strokeStyle='#dc2626';c.lineWidth=lw;for(const s of[-1,1]){c.beginPath();c.arc(x+s*r*1.15,y,r*.75,s>0?Math.PI-1:-1,s>0?Math.PI+1:1);c.stroke()}}
 else if(d==='8-Ball'){circ(c,x,y-r*.1,r*.45,'#fff');c.fillStyle='#111';c.font=`900 ${r*.62}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText('8',x,y-r*.06)}
 else if(d==='Disco'){const n=5,s=r*2/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=(i*7+j*3+Math.floor(T_()*6))%5;c.fillStyle=['#e2e8f0','#94a3b8','#f8fafc','#a5b4fc','#f9a8d4'][v];c.fillRect(x-r+i*s+.3,y-r+j*s+.3,s-.6,s-.6)}}
 else if(d==='Pumpkin'){c.strokeStyle='rgba(124,45,18,.6)';c.lineWidth=lw;for(const s of[-.45,0,.45]){c.beginPath();c.ellipse(x+s*r,y,r*.35,r,0,0,TAU);c.stroke()}c.fillStyle='#1f1f1f';for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*r*.45,y-r*.35);c.lineTo(x+s*r*.15,y-r*.05);c.lineTo(x+s*r*.6,y-r*.05);c.fill()}c.beginPath();c.moveTo(x-r*.45,y+r*.25);c.lineTo(x+r*.45,y+r*.25);c.lineTo(x,y+r*.5);c.fill()}
 else if(d==='Eyeball'){c.strokeStyle='rgba(220,38,38,.6)';c.lineWidth=lw*.6;for(let k=0;k<6;k++){const a=k*1.05;c.beginPath();c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(x+Math.cos(a+.2)*r*.55,y+Math.sin(a+.2)*r*.55);c.stroke()}circ(c,x,y,r*.45,'#2563eb');circ(c,x,y,r*.22,'#0b0b0b');circ(c,x-r*.12,y-r*.12,r*.08,'#fff')}
 else if(d==='Ornament'){c.fillStyle='#facc15';c.fillRect(x-r,y-r*.15,r*2,r*.3);c.fillStyle='#f8fafc';for(let k=-2;k<=2;k++)circ(c,x+k*r*.4,y+r*.45,r*.08,'#fff');c.fillStyle='rgba(255,255,255,.55)';ell(c,x-r*.35,y-r*.45,r*.25,r*.12,-.5);c.fill()}
 else if(d==='Beach Ball'){const cols=['#ef4444','#facc15','#3b82f6','#ffffff','#22c55e','#ffffff'];for(let k=0;k<6;k++){c.fillStyle=cols[k];c.beginPath();c.moveTo(x,y);c.arc(x,y,r,k*TAU/6,(k+1)*TAU/6);c.fill()}circ(c,x,y,r*.18,'#fff')}
 else if(d==='Flower'){for(let k=0;k<5;k++){const a=k*TAU/5;circ(c,x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,r*.32,'#f9a8d4')}circ(c,x,y,r*.28,'#facc15')}
 else if(d==='Watermelon'){c.fillStyle='rgba(134,239,172,.8)';for(let k=-2;k<=2;k++){c.beginPath();c.ellipse(x+k*r*.42,y,r*.12,r,0,0,TAU);c.fill()}}
 else if(d==='Moon'){for(const[a,b,s]of[[-.3,-.3,.25],[.35,.1,.18],[-.1,.45,.14],[.4,-.45,.1]]){circ(c,x+a*r,y+b*r,s*r,'rgba(120,113,108,.55)')}}
 else if(d==='Planet'){c.fillStyle='rgba(34,197,94,.75)';ell(c,x-r*.3,y-r*.1,r*.35,r*.25,.4);c.fill();ell(c,x+r*.35,y+r*.35,r*.25,r*.18,-.3);c.fill()}
 else if(d==='Galaxy'){const g=c.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r);g.addColorStop(0,'rgba(236,72,153,.85)');g.addColorStop(.6,'rgba(76,29,149,.3)');g.addColorStop(1,'rgba(15,23,42,.9)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);const rr2=mulberry32(3);for(let k=0;k<9;k++)circ(c,x+(rr2()-.5)*r*1.7,y+(rr2()-.5)*r*1.7,r*.05+rr2()*r*.04,'#fff')}
 else if(d==='Magma'){const k=.6+Math.sin(T_()*4)*.4;c.strokeStyle=`rgba(249,115,22,${k})`;c.lineWidth=lw*1.1;for(const[a,b,e,f,g2,h2]of[[-.9,-.2,-.2,.1,.3,-.5],[-.3,.8,.1,.2,.8,.4],[-.1,-.9,0,-.4,.5,-.1]]){c.beginPath();c.moveTo(x+a*r,y+b*r);c.lineTo(x+e*r,y+f*r);c.lineTo(x+g2*r,y+h2*r);c.stroke()}}
 else if(d==='Pixel Heart'){const P=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],q=r*1.6/7;c.fillStyle='#ef4444';P.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X')c.fillRect(x-r*.8+i*q,y-r*.55+j*q,q+.2,q+.2)}))}
 else if(d==='Gumball'){const rr2=mulberry32(7);for(let k=0;k<14;k++){c.fillStyle=['#fde047','#38bdf8','#a3e635','#ffffff'][k%4];c.save();c.translate(x+(rr2()-.5)*r*1.6,y+(rr2()-.5)*r*1.6);c.rotate(rr2()*3);c.fillRect(-r*.14,-r*.04,r*.28,r*.08);c.restore()}}
 else if(d==='Circuit'){c.strokeStyle='#22d3ee';c.lineWidth=lw*.8;for(const[a,b,e,f]of[[-.8,-.3,.1,-.3],[.1,-.3,.4,-.7],[-.6,.4,.2,.4],[.2,.4,.6,.1],[-.2,-.9,-.2,.9]]){c.beginPath();c.moveTo(x+a*r,y+b*r);c.lineTo(x+e*r,y+f*r);c.stroke()}for(const[a,b]of[[.1,-.3],[.2,.4],[.4,-.7],[.6,.1]])circ(c,x+a*r,y+b*r,r*.1,(T_()*3%1)<.5?'#e879f9':'#22d3ee')}
 else if(d==='Yin Yang'){c.save();c.translate(x,y);c.rotate(T_()*1.2);c.fillStyle='#111';c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2);c.arc(0,r/2,r/2,Math.PI/2,Math.PI*1.5);c.arc(0,-r/2,r/2,Math.PI/2,-Math.PI/2,true);c.fill();circ(c,0,r/2,r*.15,'#f8fafc');circ(c,0,-r/2,r*.15,'#111');c.restore()}
 else if(d==='Saturn'){c.fillStyle='rgba(180,83,9,.35)';c.fillRect(x-r,y-r*.35,r*2,r*.15);c.fillRect(x-r,y+r*.1,r*2,r*.12);c.strokeStyle='#fef3c7';c.lineWidth=lw*1.2;c.beginPath();c.ellipse(x,y,r*1.05,r*.28,-.35,0,TAU);c.stroke()}
 else if(d==='Royal Seal'){c.fillStyle='#f2c14e';c.beginPath();c.moveTo(x-r*.5,y+r*.3);c.lineTo(x-r*.55,y-r*.3);c.lineTo(x-r*.25,y);c.lineTo(x,y-r*.45);c.lineTo(x+r*.25,y);c.lineTo(x+r*.55,y-r*.3);c.lineTo(x+r*.5,y+r*.3);c.closePath();c.fill();c.strokeStyle='rgba(242,193,78,.7)';c.lineWidth=lw*.7;c.beginPath();c.arc(x,y,r*.8,0,TAU);c.stroke()}
 else if(d==='Fireball'){const t=T_();for(let k=0;k<5;k++){const a=t*3+k*1.26;c.fillStyle=k%2?'rgba(253,224,71,.85)':'rgba(220,38,38,.7)';c.beginPath();c.ellipse(x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35,r*.55,r*.25,a,0,TAU);c.fill()}circ(c,x,y,r*.3,'rgba(255,251,235,.9)')}
 else if(d==='Crystal'){const t=T_();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=lw*.8;for(let k=0;k<6;k++){const a=k*TAU/6+t*.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke()}c.fillStyle='rgba(192,132,252,.35)';c.beginPath();c.moveTo(x,y-r*.7);c.lineTo(x+r*.6,y);c.lineTo(x,y+r*.7);c.lineTo(x-r*.6,y);c.fill();const sp=(t*1.3)%1;c.globalAlpha=Math.sin(sp*Math.PI);starP(c,x-r*.35,y-r*.4,r*.35,r*.08,4);c.fillStyle='#fff';c.fill();c.globalAlpha=1}
 else if(d==='Gold'){c.fillStyle='rgba(255,255,255,.55)';ell(c,x-r*.3,y-r*.4,r*.35,r*.16,-.5);c.fill();c.strokeStyle='rgba(138,101,18,.6)';c.lineWidth=lw*.6;c.beginPath();c.arc(x,y,r*.7,0,TAU);c.stroke()}
}

// ---------- auras (drawn in golfer space behind the golfer; the ground is y=0) ----------
const AURA={'Sparkle Ring':{c:'#fff3b0',p:'spark'},'Chrome Shine':{c:'#e2e8f0',p:'spark',col:1},'Solid Gold':{c:'#facc15',p:'star',col:1},'Leaf Swirl':{c:'#84cc16',p:'leaf'},Bubbles:{c:'#7dd3fc',p:'bubble'},'Snow Globe':{c:'#e0f2fe',p:'flake',col:1},Hearts:{c:'#f472b6',p:'heart'},'Golden Glow':{c:'#facc15',p:'spark',col:1},Frost:{c:'#7dd3fc',p:'flake',col:1},
 Flame:{c:'#f97316',p:'flame',col:1,m:1},Galaxy:{c:'#a855f7',p:'star',col:1,m:1},Rainbow:{c:'#f472b6',p:'spark',rb:1,col:1,m:1},Shadow:{c:'#4c1d95',p:'smoke',col:1,m:1},Lightning:{c:'#60a5fa',p:'bolt',col:1,m:1},Founder:{c:'#fbbf24',p:'star',col:1,m:1},'Neon Grid':{c:'#22d3ee',p:'pixel',col:1,m:1},'Sakura Storm':{c:'#f9a8d4',p:'petal',col:1,m:1},Orbit:{c:'#93c5fd',p:'star',col:1,m:1,orbit:1},Regal:{c:'#a855f7',p:'gem',col:1,m:1},Hellfire:{c:'#dc2626',p:'flame',col:1,m:1},'Power-Up':{c:'#a3e635',p:'arcade',col:1,m:1},'Sugar Rush':{c:'#f472b6',p:'candy',col:1,m:1},Thunderstorm:{c:'#6366f1',p:'rain',col:1,m:1,storm:1},Celestial:{c:'#fde68a',p:'star',col:1,m:1,halo:1}};
const hexRgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function drawAura(c,L){const A=AURA[L&&L.aura];if(!A)return;const t=T_(),pulse=.75+Math.sin(t*3)*.25;
 const col=(a,i=0)=>A.rb?`hsla(${(t*140+i*45)%360},95%,65%,${a})`:hexRgba(A.c,a);c.save();
 if(A.col){const g=c.createLinearGradient(0,0,0,-250);g.addColorStop(0,col(.42*pulse));g.addColorStop(.6,col(.12*pulse,3));g.addColorStop(1,col(0,5));c.fillStyle=g;c.beginPath();c.moveTo(-58,4);c.quadraticCurveTo(-74,-130,-26,-250);c.lineTo(26,-250);c.quadraticCurveTo(74,-130,58,4);c.closePath();c.fill()}
 c.save();c.scale(1,.24);const rg=c.createRadialGradient(0,0,4,0,0,70);rg.addColorStop(0,col(.85*pulse));rg.addColorStop(.55,col(.35,2));rg.addColorStop(1,col(0,4));c.fillStyle=rg;c.beginPath();c.arc(0,0,70,0,TAU);c.fill();c.restore();
 if(A.m){c.setLineDash([10,7]);c.lineDashOffset=-t*40;c.strokeStyle=col(.9,1);c.lineWidth=2.4;ell(c,0,0,54,12);c.stroke();c.setLineDash([])}
 if(A.halo){c.strokeStyle=`hsl(48,100%,${70+Math.sin(t*4)*12}%)`;c.lineWidth=3;ell(c,0,-238,24,6);c.stroke();for(let k=0;k<3;k++){const a=t*1.8+k*2.094,x=Math.cos(a)*62,y=-120+Math.sin(a)*14;starP(c,x,y,6,2.4,5);c.fillStyle='#fff7c2';c.fill()}}
 if(A.orbit){for(let k=0;k<3;k++){const a=t*(1.1+k*.35)+k*2.1,x=Math.cos(a)*(68-k*8),y=-120+k*32+Math.sin(a)*13;circ(c,x,y,7-k*1.5,['#f97316','#60a5fa','#a3e635'][k]);if(!k){c.strokeStyle='rgba(253,230,138,.85)';c.lineWidth=1.5;ell(c,x,y,12,3);c.stroke()}}}
 if(A.storm){for(let k=-2;k<=2;k++)circ(c,k*20+Math.sin(t+k)*3,-246+Math.abs(k)*5,19-Math.abs(k)*2.5,k%2?'rgba(49,46,129,.92)':'rgba(30,27,75,.92)');
  const ph=(t*.9)%1;if(ph<.15){const sx=Math.sin(Math.floor(t*.9)*12.9)*40;c.strokeStyle='#eef2ff';c.lineWidth=3.2;c.shadowColor='#818cf8';c.shadowBlur=16;c.beginPath();let x=sx,y=-236;c.moveTo(x,y);while(y<-6){y+=24;x=sx+(Math.random()-.5)*30;c.lineTo(x,y)}c.stroke();c.shadowBlur=0;c.globalAlpha=.22*(1-ph/.15);c.fillStyle='#e0e7ff';c.fillRect(-90,-270,180,280);c.globalAlpha=1}}
 if(A.p==='bolt'&&(t*1.7%1)<.12){c.strokeStyle='#e0f2fe';c.lineWidth=3;c.shadowColor='#60a5fa';c.shadowBlur=12;const sx=(Math.floor(t*1.7)%2?1:-1)*46;c.beginPath();c.moveTo(sx,-250);let y=-250,x=sx;while(y<0){y+=28;x=sx+(Math.random()-.5)*26;c.lineTo(x,y)}c.stroke();c.shadowBlur=0}
 const n=A.col?16:10;for(let i=0;i<n;i++){const ph=(t*(A.p==='flame'?.7:.42)+i*.618)%1,sp=A.p==='flame'?26:42,x=Math.sin(i*2.7+t*.8)*sp*(1-ph*.4),y=-6-ph*230,a=Math.sin(ph*Math.PI),z=(A.col?7.5:5.5)*(1-ph*.45);c.globalAlpha=a;
  if(A.p==='spark'){starP(c,x,y,z,z*.32,4);c.fillStyle=i%3?col(1,i):'#ffffff';c.fill()}
  else if(A.p==='heart'){heartP(c,x,y,z*.8);c.fillStyle=i%2?'#f43f5e':'#f9a8d4';c.fill()}
  else if(A.p==='flake'){c.strokeStyle=i%2?'#e0f2fe':'#7dd3fc';c.lineWidth=1.6;flakeP(c,x,y,z)}
  else if(A.p==='flame'){c.fillStyle=ph<.35?'#fef08a':ph<.65?'#fb923c':'#dc2626';c.beginPath();c.ellipse(x,y,z*.7*(1-ph*.5),z*1.3*(1-ph*.5),0,0,TAU);c.fill()}
  else if(A.p==='star'){starP(c,x,y,z,z*.42,5);c.fillStyle=i%3?col(1,i):'#ffffff';c.fill()}
  else if(A.p==='smoke'){c.globalAlpha=a*.45;circ(c,x,y,z*2.2,'#1e1b4b');c.globalAlpha=a;circ(c,x+z*.4,y,z*.3,'#c084fc')}
  else if(A.p==='arcade'){c.fillStyle=`hsl(${(i*47+t*120)%360},95%,60%)`;const q=z*.95;c.fillRect(x-q/2,y-q/2,q,q)}
  else if(A.p==='candy'){c.save();c.translate(x,y);c.rotate(i*1.3+t*2);c.fillStyle=['#f43f5e','#facc15','#38bdf8','#a3e635','#ffffff'][i%5];c.fillRect(-z*.7,-z*.2,z*1.4,z*.4);c.restore()}
  else if(A.p==='leaf'){c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=['#65a30d','#84cc16','#ca8a04'][i%3];c.beginPath();c.ellipse(0,0,z,z*.45,0,0,TAU);c.fill();c.restore()}
  else if(A.p==='bubble'){c.strokeStyle='rgba(186,230,253,.95)';c.lineWidth=1.2;c.beginPath();c.arc(x,y,z*.9,0,TAU);c.stroke();circ(c,x-z*.3,y-z*.3,z*.2,'rgba(255,255,255,.9)')}
  else if(A.p==='pixel'){c.fillStyle=i%2?'#22d3ee':'#e879f9';const q=z*.9;c.fillRect(x-q/2,y-q/2,q,q)}
  else if(A.p==='petal'){c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=i%3?'#f9a8d4':'#fbcfe8';c.beginPath();c.ellipse(0,0,z*.9,z*.45,0,0,TAU);c.fill();c.restore()}
  else if(A.p==='gem'){c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.7,y);c.lineTo(x,y+z);c.lineTo(x-z*.7,y);c.closePath();c.fillStyle=i%2?'#c084fc':'#fde047';c.fill()}
  else if(A.p==='rain'){const ry=-226+ph*222;c.globalAlpha=.85;c.strokeStyle=i%3?'rgba(165,180,252,.9)':'#ffffff';c.lineWidth=1.3;c.beginPath();c.moveTo(x*1.3,ry);c.lineTo(x*1.3-2,ry+z*1.8);c.stroke()}
  else if(A.p==='bolt'){c.strokeStyle=i%2?'#bfdbfe':'#ffffff';c.lineWidth=1.8;c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.5,y);c.lineTo(x-z*.3,y+z*.2);c.lineTo(x+z*.2,y+z*1.2);c.stroke()}}
 c.globalAlpha=1;c.restore()}

// ---------- pets (drawn in golfer space; the ground is y=0) ----------
const PET_Q={Puppy:{b:'#a0703c',d:'#6b4423',ear:'flop',tail:'dog',tongue:1},'Golden Retriever':{b:'#e8b45f',d:'#b7792f',ear:'flop',tail:'dog',s:1.15,tongue:1},Kitty:{b:'#a8a29e',d:'#78716c',ear:'cat',tail:'cat',str:1},'Black Cat':{b:'#2a2633',d:'#0b0a10',ear:'cat',tail:'cat',eye:'#facc15'},
 Bunny:{b:'#f5f5f4',d:'#d6d3d1',ear:'bunny',tail:'puff'},'Robot Dog':{b:'#cbd5e1',d:'#64748b',ear:'robot',tail:'ant',eye:'#22d3ee',robot:1},Unicorn:{b:'#fdf4ff',d:'#e9d5ff',ear:'cat',tail:'rainbow',horn:1,s:1.2},'Baby Dragon':{b:'#22c55e',d:'#15803d',ear:'horn',tail:'dragon',wings:1,eye:'#fde047',hover:1},
 'Lava Pup':{b:'#44403c',d:'#1c1917',ear:'horn',tail:'dragon',eye:'#fb923c',fx:'fire'},'Pixel Pup':{b:'#60a5fa',d:'#1d4ed8',ear:'robot',tail:'ant',eye:'#fde047',robot:1,fx:'neon'},'Gummy Bear':{b:'#f87171',d:'#dc2626',ear:'round',tail:'puff',s:1.05,fx:'candy'},
 'Cyber Cat':{b:'#334155',d:'#0f172a',ear:'cat',tail:'ant',eye:'#22d3ee',robot:1,fx:'neon'},Kitsune:{b:'#fb923c',d:'#c2410c',ear:'cat',tail:'dog',s:1.1,eye:'#fde047',fx:'spirit'},'Alien Buddy':{b:'#86efac',d:'#16a34a',ear:'antenna',tail:'puff',hover:1,fx:'neon'},'Royal Lion':{b:'#f59e0b',d:'#b45309',ear:'cat',tail:'dog',s:1.2,mane:'#92400e',fx:'gold'},
 Phoenix:{b:'#fb923c',d:'#dc2626',ear:'horn',tail:'dragon',wings:1,eye:'#fde047',hover:1,s:1.15,fx:'fire'},'Ice Dragon':{b:'#bae6fd',d:'#0369a1',ear:'horn',tail:'dragon',wings:1,eye:'#e0f2fe',hover:1,s:1.3,fx:'ice'},'Golden Dragon':{b:'#fde047',d:'#a16207',ear:'horn',tail:'dragon',wings:1,eye:'#dc2626',hover:1,s:1.4,fx:'gold'},
 'Fire Dog':{b:'#f8fafc',d:'#cbd5e1',ear:'flop',tail:'dog',tongue:1,spots:1},'Golden Kitty':{b:'#facc15',d:'#a16207',ear:'cat',tail:'cat',eye:'#7c2d12',fx:'gold'},'Chrome Pup':{b:'#e2e8f0',d:'#64748b',ear:'robot',tail:'ant',eye:'#38bdf8',robot:1},
 Fox:{b:'#ea580c',d:'#9a3412',ear:'cat',tail:'dog',s:1.05,mask:1},Panda:{b:'#f5f5f4',d:'#d6d3d1',ear:'round',earc:'#1f2937',tail:'puff',s:1.1,patch:'#1f2937'},Frog:{b:'#4ade80',d:'#15803d',ear:'frog',noeye:1},Hamster:{b:'#f5c48a',d:'#c2803a',ear:'round',s:.85,mask:1},
 'Red Panda':{b:'#c2410c',d:'#7c2d12',ear:'cat',tail:'ringed',mask:1},Reindeer:{b:'#8b5a2b',d:'#5c3a1a',ear:'flop',tail:'puff',antler:1,nose:'#ef4444'},'Storm Dragon':{b:'#6366f1',d:'#312e81',ear:'horn',tail:'dragon',wings:1,eye:'#fde047',hover:1,s:1.35,fx:'storm'}};
function drawPet(c,L){const k=L.pet;if(!k||k==='None')return;const t=T_();c.save();c.translate(-50,0);
 const fx=PET_Q[k]&&PET_Q[k].fx;if(fx)petFx(c,fx,t,PET_Q[k].s||1,true);
 if(k==='Duck'||k==='Penguin'||k==='Parrot')drawBird(c,k,t);else if(k==='Gopher')drawGopher(c,t);else if(PET_Q[k])drawQuad(c,PET_Q[k],t);c.restore();if(fx){c.save();c.translate(-50,0);petFx(c,fx,t,PET_Q[k].s||1,false);c.restore()}}
function petFx(c,fx,t,s,back){const col=fx==='fire'?['#f97316','#fde047','#dc2626']:fx==='ice'?['#e0f2fe','#7dd3fc','#ffffff']:fx==='neon'?['#22d3ee','#e879f9','#ffffff']:fx==='candy'?['#f472b6','#fde047','#38bdf8']:fx==='spirit'?['#60a5fa','#c4b5fd','#ffffff']:fx==='storm'?['#a5b4fc','#fde047','#ffffff']:['#fde047','#fff7c2','#f59e0b'];const cy=(-17-Math.sin(t*4)*3)*s;
 if(back){const g=c.createRadialGradient(0,cy,2,0,cy,26*s);g.addColorStop(0,col[0]+'88');g.addColorStop(1,col[0]+'00');c.fillStyle=g;c.beginPath();c.arc(0,cy,26*s,0,TAU);c.fill();return}
 for(let i=0;i<7;i++){const ph=(t*.8+i/7)%1,x=Math.sin(i*2.3+t)*12*s,y=cy+8*s-ph*30*s;c.globalAlpha=Math.sin(ph*Math.PI)*.9;
  if(fx==='storm'){c.strokeStyle=col[i%3];c.lineWidth=.8*s;c.beginPath();c.moveTo(x,y-2*s);c.lineTo(x+1.2*s,y);c.lineTo(x-.8*s,y+.4*s);c.lineTo(x+.6*s,y+2.4*s);c.stroke()}
  else if(fx==='fire'||fx==='spirit'){circ(c,x,y,(2.4-ph*1.6)*s,col[i%3])}else if(fx==='neon'||fx==='candy'){c.fillStyle=col[i%3];c.fillRect(x-1.2*s,y-1.2*s,2.4*s,2.4*s)}else if(fx==='ice'){c.strokeStyle=col[i%3];c.lineWidth=.6*s;flakeP(c,x,y,2.2*s)}else{starP(c,x,y,2.4*s,.9*s,4);c.fillStyle=col[i%3];c.fill()}}c.globalAlpha=1}
function petEyes(c,x,y,col,t,r=1.3){if((t%4)<.12){c.strokeStyle='#1f1f1f';c.lineWidth=.7;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.stroke();return}circ(c,x,y,r,col||'#1f1f1f');circ(c,x-r*.35,y-r*.35,r*.38,'#fff')}
function drawQuad(c,Q,t){const s=Q.s||1;c.scale(s,s);const hov=Q.hover?-9-Math.sin(t*4)*3:0,bob=Math.sin(t*2.2)*.6;
 c.fillStyle='rgba(0,0,0,.22)';ell(c,0,0,12,2.6);c.fill();c.translate(0,hov);
 if(Q.wings){const f=Math.sin(t*12)*.45;c.fillStyle=shade(Q.d,.1);for(const dd of[-1,1]){c.save();c.translate(dd*2,-14);c.rotate(dd*(-.3+f));c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(dd*10,-13,dd*17,-7);c.quadraticCurveTo(dd*11,-4,dd*13,2);c.quadraticCurveTo(dd*7,-1,0,2);c.fill();c.restore()}}
 const w=Math.sin(t*(Q.tail==='dog'?9:3))*.5;c.lineCap='round';
 if(Q.tail==='dog'||Q.tail==='cat'||Q.tail==='dragon'||Q.tail==='ringed'){c.strokeStyle=Q.tail==='dragon'?Q.d:Q.b;c.lineWidth=Q.tail==='cat'?2.2:Q.tail==='ringed'?4.5:3;c.beginPath();c.moveTo(7,-5);c.quadraticCurveTo(15,-6+w*4,13+w*4,Q.tail==='cat'?-18:-12);c.stroke();
  if(Q.tail==='ringed'){c.strokeStyle=Q.d;c.lineWidth=1.4;for(const u of[.4,.7]){const px=lerp(7,13+w*4,u)+3,py=lerp(-5,-12,u);c.beginPath();c.moveTo(px-2.4,py);c.lineTo(px+2.4,py);c.stroke()}}
  if(Q.tail==='dragon'){c.fillStyle=Q.d;const tx=13+w*4,ty=-12;c.beginPath();c.moveTo(tx,ty-3.5);c.lineTo(tx+3.5,ty+1);c.lineTo(tx-2,ty+2);c.fill()}}
 else if(Q.tail==='puff')circ(c,9,-4,3,'#fff');
 else if(Q.tail==='rainbow')['#f87171','#facc15','#4ade80','#60a5fa','#c084fc'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.moveTo(7,-9+i*.8);c.quadraticCurveTo(16,-9+w*3+i,14+w*3,-1+i);c.stroke()});
 else if(Q.tail==='ant'){c.strokeStyle='#64748b';c.lineWidth=1;c.beginPath();c.moveTo(7,-8);c.lineTo(12,-17);c.stroke();circ(c,12,-17,1.6,(t*2%1)<.5?'#ef4444':'#fca5a5')}
 const g=c.createRadialGradient(-2,-12,1,0,-8,11);g.addColorStop(0,shade(Q.b,.12));g.addColorStop(1,Q.d);c.fillStyle=g;ell(c,0,-8,9,8.5);c.fill();if(Q.spots)for(const[sx,sy,sr]of[[-4,-10,1.7],[3,-6,1.3],[5,-11,1.2],[-1,-5,1.1],[-6,-6,1]])circ(c,sx,sy,sr,'#111');
 if(Q.robot){c.strokeStyle='#475569';c.lineWidth=.6;c.beginPath();c.moveTo(-8,-8);c.lineTo(8,-8);c.stroke();circ(c,3,-11,1.1,'#22d3ee')}
 if(Q.str){c.strokeStyle=Q.d;c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-5+i*4,-15);c.lineTo(-4+i*4,-11);c.stroke()}}
 c.fillStyle=Q.b;rr(c,-6,-6,3.4,6,1.5);c.fill();rr(c,-1,-6,3.4,6,1.5);c.fill();c.fillStyle=Q.d;ell(c,-4.3,-.4,2.2,1.1);c.fill();ell(c,.7,-.4,2.2,1.1);c.fill();
 c.save();c.translate(-3,-20+bob);if(Q.mane){for(let k=0;k<12;k++){const a=k/12*TAU;circ(c,Math.cos(a)*9,Math.sin(a)*9,3.4,Q.mane)}circ(c,0,0,9,Q.mane)}
 if(Q.antler){c.strokeStyle='#d6b48c';c.lineWidth=1.3;for(const d of[-1,1]){c.beginPath();c.moveTo(d*3,-5);c.lineTo(d*6,-12);c.moveTo(d*4.6,-8.5);c.lineTo(d*8,-9.5);c.moveTo(d*5.5,-10.5);c.lineTo(d*4,-14);c.stroke()}}
 if(Q.ear==='cat'){for(const d of[-1,1]){c.fillStyle=Q.b;c.beginPath();c.moveTo(d*6.5,-2.5);c.lineTo(d*4.8,-10);c.lineTo(d*1,-5.5);c.fill();c.fillStyle='#f9a8d4';c.beginPath();c.moveTo(d*5.5,-3.5);c.lineTo(d*4.6,-8);c.lineTo(d*2.2,-5.2);c.fill()}}
 else if(Q.ear==='bunny'){for(const d of[-1,1]){c.fillStyle=Q.b;ell(c,d*2.8,-11,2.3,7.5,d*.15);c.fill();c.fillStyle='#f9a8d4';ell(c,d*2.8,-11,1.1,5.5,d*.15);c.fill()}}
 else if(Q.ear==='round'){for(const d of[-1,1]){circ(c,d*5.5,-5.5,3.3,Q.earc||Q.b);circ(c,d*5.5,-5.5,1.6,Q.earc||Q.d)}}
 else if(Q.ear==='antenna'){c.strokeStyle=Q.d;c.lineWidth=1.1;for(const d of[-1,1]){c.beginPath();c.moveTo(d*3,-5);c.lineTo(d*6,-14);c.stroke();circ(c,d*6,-14,1.9,(T_()*2%1)<.5?'#fde047':'#f0abfc')}}
 else if(Q.ear==='robot'){c.fillStyle='#64748b';c.fillRect(-6,-9,2.5,5);c.fillRect(3.5,-9,2.5,5)}
 else if(Q.ear==='horn'){c.fillStyle='#fef3c7';for(const d of[-1,1]){c.beginPath();c.moveTo(d*2,-5);c.lineTo(d*4.5,-11);c.lineTo(d*5,-4);c.fill()}}
 const hg=c.createRadialGradient(-2,-3,1,0,0,8);hg.addColorStop(0,shade(Q.b,.15));hg.addColorStop(1,shade(Q.b,-.12));c.fillStyle=hg;
 if(Q.robot){rr(c,-7,-6,14,12,3);c.fill();c.fillStyle='#0f172a';rr(c,-5.5,-3,11,4,2);c.fill();c.fillStyle=Q.eye;c.fillRect(-4.5+Math.sin(t*2)*2,-2,3,2);c.fillRect(1.5+Math.sin(t*2)*2,-2,3,2)}
 else{c.beginPath();c.arc(0,0,7,0,TAU);c.fill();
  if(Q.mask){c.fillStyle='#fff7ed';ell(c,-3.4,-1.2,2.2,1.8);c.fill();ell(c,3.4,-1.2,2.2,1.8);c.fill()}
  if(Q.patch){c.fillStyle=Q.patch;ell(c,-2.8,-1.4,2.3,2.7,.4);c.fill();ell(c,2.8,-1.4,2.3,2.7,-.4);c.fill()}
  c.fillStyle=shade(Q.b,.25);ell(c,0,2.6,3.8,2.8);c.fill();circ(c,0,1.3,1.25,Q.nose||'#1f1f1f');
  if(Q.ear==='frog'){for(const d of[-1,1]){circ(c,d*3.8,-6,3.3,Q.b);circ(c,d*3.8,-6.3,2.2,'#fff');if((t%4)<.12){c.strokeStyle='#14532d';c.lineWidth=.7;c.beginPath();c.moveTo(d*3.8-2,-6.3);c.lineTo(d*3.8+2,-6.3);c.stroke()}else circ(c,d*3.8,-6.3,1.1,'#111')}c.strokeStyle='#14532d';c.lineWidth=.6;c.beginPath();c.arc(0,1.5,3.6,.2,Math.PI-.2);c.stroke()}
  if(!Q.noeye){petEyes(c,-2.7,-1.6,Q.eye,t);petEyes(c,2.7,-1.6,Q.eye,t)}
  if(Q.tongue&&Math.sin(t*1.3)>0){c.fillStyle='#f472b6';ell(c,.5,5.2,1.3,1.8);c.fill()}
  if(Q.ear==='flop'){c.fillStyle=Q.d;ell(c,-6.3,.6,2.5,5,.35);c.fill();ell(c,6.3,.6,2.5,5,-.35);c.fill()}
  if(Q.horn){c.fillStyle='#facc15';c.beginPath();c.moveTo(-1.3,-6);c.lineTo(0,-15);c.lineTo(1.3,-6);c.fill();c.strokeStyle='#ca8a04';c.lineWidth=.4;for(let k=0;k<3;k++){c.beginPath();c.moveTo(-1,-7.5-k*2.3);c.lineTo(1,-8.5-k*2.3);c.stroke()}
   ['#f472b6','#a78bfa','#60a5fa'].forEach((col,i)=>{c.fillStyle=col;ell(c,4.5+i*.4,-4+i*2.6,2,3,.5);c.fill()})}}
 c.restore()}
function drawBird(c,k,t){const bob=Math.sin(t*3)*.8;c.fillStyle='rgba(0,0,0,.22)';ell(c,0,0,10,2.4);c.fill();
 if(k==='Duck'){c.save();c.rotate(Math.sin(t*4)*.06);c.fillStyle='#f97316';ell(c,-3,-.6,2.6,1);c.fill();ell(c,3,-.6,2.6,1);c.fill();
  const g=c.createRadialGradient(-2,-10,1,0,-7,10);g.addColorStop(0,'#fff59d');g.addColorStop(1,'#eab308');c.fillStyle=g;ell(c,1,-7,9,6.5);c.fill();c.fillStyle='#ca8a04';ell(c,3,-7,5,3.2,-.2);c.fill();
  c.fillStyle='#facc15';circ(c,-4,-16+bob,5.5,'#fde047');c.fillStyle='#f97316';ell(c,-9.5,-15.5+bob,3.6,1.6);c.fill();petEyes(c,-5,-17.5+bob,null,t,1.1);c.restore()}
 else if(k==='Penguin'){const f=Math.sin(t*6)*.3;c.fillStyle='#f97316';ell(c,-3,-.6,2.6,1);c.fill();ell(c,3,-.6,2.6,1);c.fill();c.fillStyle='#111827';ell(c,0,-11,8,11);c.fill();
  for(const d of[-1,1]){c.save();c.translate(d*7,-12);c.rotate(d*(.35+f));ell(c,0,4,2,6);c.fill();c.restore()}
  c.fillStyle='#f8fafc';ell(c,0,-8.5,5.5,8.5);c.fill();c.fillStyle='#dc2626';rr(c,-6.5,-15,13,2.6,1.2);c.fill();c.fillRect(2,-14,2.5,6);
  c.fillStyle='#f8fafc';ell(c,-2.3,-18.5+bob*.5,1.8,2);c.fill();ell(c,2.3,-18.5+bob*.5,1.8,2);c.fill();petEyes(c,-2.1,-18.4+bob*.5,null,t,.9);petEyes(c,2.5,-18.4+bob*.5,null,t,.9);c.fillStyle='#f97316';c.beginPath();c.moveTo(-1.4,-16.5);c.lineTo(1.4,-16.5);c.lineTo(0,-14.5);c.fill()}
 else{const hb=Math.sin(t*2.5);c.strokeStyle='#57534e';c.lineWidth=1.2;c.beginPath();c.moveTo(-3,-1);c.lineTo(-2,-4);c.moveTo(2,-1);c.lineTo(1,-4);c.stroke();
  c.fillStyle='#2563eb';c.beginPath();c.moveTo(-2,-6);c.lineTo(3,3);c.lineTo(5,2);c.lineTo(2,-7);c.fill();c.fillStyle='#dc2626';ell(c,0,-11,5.5,8);c.fill();
  c.fillStyle='#facc15';ell(c,2.5,-10,2.8,5.5,-.2);c.fill();c.fillStyle='#2563eb';ell(c,3,-7.5,2.4,4,-.2);c.fill();
  c.save();c.translate(-1,-21);c.rotate(hb*.12);circ(c,0,0,5,'#ef4444');c.fillStyle='#fef3c7';ell(c,-2.2,.2,2.2,2);c.fill();petEyes(c,-2,-.5,null,t,1);c.fillStyle='#292524';c.beginPath();c.moveTo(-4.2,-1);c.quadraticCurveTo(-8,0,-5.5,3.5);c.lineTo(-3.8,1.6);c.fill();c.restore()}}
function drawGopher(c,t){const up=Math.max(0,Math.sin(t*1.3)),y=-1-up*10;c.fillStyle='rgba(0,0,0,.25)';ell(c,0,0,13,3);c.fill();c.fillStyle='#5b3a1e';ell(c,0,-1,12,3.4);c.fill();
 c.save();c.beginPath();c.rect(-14,-40,28,39);c.clip();c.fillStyle='#a16207';rr(c,-6,y-9,12,16,6);c.fill();c.fillStyle='#fde68a';ell(c,0,y,4,4.5);c.fill();
 circ(c,-5,y-8,1.8,'#854d0e');circ(c,5,y-8,1.8,'#854d0e');petEyes(c,-2.4,y-4.5,null,t,1.1);petEyes(c,2.4,y-4.5,null,t,1.1);circ(c,0,y-2.2,1.1,'#1f1f1f');c.fillStyle='#fff';c.fillRect(-1.2,y-1,1.1,2);c.fillRect(.1,y-1,1.1,2);c.restore();
 c.fillStyle='#78350f';ell(c,0,0,12,2.2,0);c.fill();circ(c,-8,-1.4,1.4,'#6b4423');circ(c,7,-1.8,1.2,'#6b4423')}

// ---------- hole-out effects ----------
const HOLE_FX={Thunderstrike:['⚡','🌩️','✨'],'Fire Drill':['🚒','🔥','💦'],'Coffee Break':['☕','🍩','📋'],'Gold Rush':['🥇','🏆','💛'],Jackpot:['🎰','💎','🪙'],'Piñata':['🪅','🍬','🎉'],Ghosts:['👻','👻','🕯️'],Butterflies:['🦋','🌸','🦋'],'Money Rain':['💵','💸','🤑'],Hearts:['❤️','💖','💕'],'Snow Burst':['❄️','⛄','✨'],'Bat Swarm':['🦇','🦇','🎃'],Balloons:['🎈','🎈','🎉'],Touchdown:['🏈','🏆','⭐'],Flowers:['🌸','🌷','🌼'],'Tiki Party':['🌺','🍍','🥥'],'Dragon Fire':['🔥','🐉','🔥'],'Coin Shower':['💰','🪙','✨'],'Rainbow Stars':['⭐','🌈','✨'],'Black Hole':['🌀','⭐','🪐'],'Pizza Party':['🍕','🎉','🥤'],'Meteor Shower':['☄️','🌠','⭐'],'Golden Crowns':['👑','💎','🪙'],'Glitch Out':['💾','⚡','🤖'],Eruption:['🌋','🔥','💥'],'High Score':['🕹️','👾','⭐'],'Sweet Treats':['🍭','🍬','🧁'],Dojo:['🌸','🏮','⛩️'],Launch:['🚀','🛸','🪐'],Coronation:['👑','💜','💎']};
function holeFx(style,x,y,big){const n=big?46:24;
 if(style==='Fireworks'){for(let k=0;k<(big?6:3);k++)setTimeout(()=>{const fx=x+(Math.random()-.5)*10,fy=y+(Math.random()-.5)*8,col=pick(['#f43f5e','#facc15','#22d3ee','#a3e635','#c084fc','#fb923c']);for(let i=0;i<34;i++){const a=i/34*TAU,v=5+Math.random()*2;addP({x:fx,y:fy,z:14+Math.random()*4,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,vz:Math.random()*2,g:3,life:1.3+Math.random()*.5,col,kind:'star',size:.32,bounce:0})}noise(.25,900,.6,.35,'lowpass')},k*280);confetti(x,y,big?60:20);return}
 const E=HOLE_FX[style];if(!E){confetti(x,y,big?140:70);return}
 if(style==='Meteor Shower'){for(let i=0;i<(big?30:16);i++)setTimeout(()=>addP({x:x+8+Math.random()*10,y:y-6-Math.random()*8,z:40+Math.random()*25,vx:-7-Math.random()*3,vy:5+Math.random()*2,vz:-14,g:2,life:1.6,kind:'emoji',text:pick(E),size:.6+Math.random()*.3,vr:0,bounce:0}),i*70);for(let k=0;k<3;k++)setTimeout(()=>ring(x,y,'rgba(253,186,116,.9)',2),900+k*180);setTimeout(()=>confetti(x,y,big?60:25),1000);return}
 if(style==='Thunderstrike'){for(let k=0;k<(big?4:2);k++)setTimeout(()=>{addP({x,y,z:46,vz:-95,g:0,life:.5,kind:'emoji',text:'⚡',size:1.5,vr:0,bounce:0});
   setTimeout(()=>{ring(x,y,'rgba(165,180,252,.95)',3);ring(x,y,'rgba(253,224,71,.9)',2);noise(.4,180,.9,.5,'lowpass');for(let i=0;i<18;i++){const a=Math.random()*TAU,v=2+Math.random()*4;addP({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:6+Math.random()*7,g:6,life:1.4,kind:'emoji',text:pick(E),size:.5,vr:(Math.random()-.5)*6,bounce:0})}},450)},k*520);confetti(x,y,big?40:15);return}
 if(style==='Black Hole'){for(let i=0;i<n;i++){const a=Math.random()*TAU,rd=5+Math.random()*6;addP({x:x+Math.cos(a)*rd,y:y+Math.sin(a)*rd,z:2+Math.random()*4,vx:-Math.cos(a)*rd*.9,vy:-Math.sin(a)*rd*.9,g:0,life:1.1,kind:'emoji',text:pick(E),size:.5,vr:10,bounce:0})}for(let k=0;k<3;k++)setTimeout(()=>ring(x,y,'rgba(167,139,250,.9)',-1.5),k*200);return}
 const rise=style==='Balloons';
 for(let i=0;i<n;i++){const a=Math.random()*TAU,v=1+Math.random()*4.5;addP({x,y,z:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rise?3+Math.random()*3:7+Math.random()*9,g:rise?-1.5:6.5,life:2.2+Math.random(),kind:'emoji',text:pick(E),size:.45+Math.random()*.25,vr:(Math.random()-.5)*6,bounce:0})}
 confetti(x,y,big?40:15)}
function drawHoleFxPreview(c,style,t){c.fillStyle='#3f8f35';c.fillRect(0,0,120,120);c.fillStyle='#5fb04f';ell(c,60,84,48,22);c.fill();c.fillStyle='#111';ell(c,60,86,6,3);c.fill();c.fillStyle='#fff';c.fillRect(59,52,1.4,34);c.fillStyle='#e63946';c.beginPath();c.moveTo(60.4,52);c.lineTo(74,56);c.lineTo(60.4,60);c.fill();
 const E=HOLE_FX[style],n=14;for(let i=0;i<n;i++){const ph=(t*.55+i/n)%1,a=i*2.4,dx=Math.cos(a)*ph*48,rise=style==='Balloons'?-ph*70:-Math.sin(ph*Math.PI)*60-(style==='Black Hole'?0:0);
  let x=60+dx,y=84+rise+Math.sin(a)*ph*10;if(style==='Black Hole'){x=60+Math.cos(a+t*3)*(1-ph)*44;y=80+Math.sin(a+t*3)*(1-ph)*28}c.globalAlpha=1-ph*.8;
  if(E){c.font='15px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(E[i%E.length],x,y)}
  else if(style==='Fireworks'){if(i<3){const ph2=(t*.6+i/3)%1,fx=32+i*28,fy=26+(i%2)*16,col=['#f43f5e','#facc15','#22d3ee'][i];c.globalAlpha=1-ph2;for(let k=0;k<12;k++){const a=k/12*TAU;starP(c,fx+Math.cos(a)*ph2*22,fy+Math.sin(a)*ph2*22+ph2*ph2*8,2.2,1,4);c.fillStyle=col;c.fill()}}}
  else{c.fillStyle=['#e63946','#f2c14e','#5fd17a','#3a86ff','#ff70a6'][i%5];c.fillRect(x,y,4,2.4)}}c.globalAlpha=1}
const MYTH_TITLES=new Set(['Stormbringer','Spectre','Inferno','Player One','Sweet Tooth','Your Majesty','Netrunner','Ronin','Space Cadet','Mythic','The GOAT','Untouchable','Major Champion','Ace Machine']);
function drawTitlePreview(c,title,name,t){if(MYTH_TITLES.has(title)){const g=c.createLinearGradient(0,0,120,120);g.addColorStop(0,'#2a0b33');g.addColorStop(1,'#0b0f2a');c.fillStyle=g;c.fillRect(0,0,120,120);for(let i=0;i<14;i++){const ph=(t*.3+i/14)%1;c.globalAlpha=Math.sin(ph*Math.PI);starP(c,(i*37)%120,120-ph*120,1.6+(i%3));c.fillStyle=i%2?'#ff4fd8':'#fde68a';c.fill()}c.globalAlpha=1;
  c.font='700 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#eef5ee';c.fillText(name.slice(0,14),60,44);c.font='900 12px system-ui';const w=Math.min(114,c.measureText(title).width+26);
  const gg=c.createLinearGradient(60-w/2,0,60+w/2,0);for(let k=0;k<=4;k++)gg.addColorStop(k/4,`hsl(${(t*120+k*70)%360},95%,62%)`);c.fillStyle='#1a0820';rr(c,60-w/2,58,w,24,12);c.fill();c.strokeStyle=gg;c.lineWidth=2.2;c.stroke();c.fillStyle=gg;c.fillText(title,60,70.5);return}const g=c.createLinearGradient(0,0,0,120);g.addColorStop(0,'#1d3a26');g.addColorStop(1,'#0b1a10');c.fillStyle=g;c.fillRect(0,0,120,120);
 c.font='700 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#eef5ee';c.fillText(name.slice(0,14),60,44);
 const w=Math.min(112,c.measureText(title).width*1.15+22);c.fillStyle='#2a2108';rr(c,60-w/2,58,w,24,12);c.fill();c.strokeStyle=`hsl(45,90%,${55+Math.sin(t*3)*10}%)`;c.lineWidth=1.5;c.stroke();
 c.font='800 11.5px system-ui';c.fillStyle='#ffd56b';c.fillText(title==='None'?'(no title)':title,60,70.5)}
const titleOf=L=>L&&L.title&&L.title!=='None'?L.title:'';
const ttlCls=t=>MYTH_TITLES.has(t)?'ttl mythttl':'ttl';
