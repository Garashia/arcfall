'use strict';
const ctxMap=$('map').getContext('2d');
for(let i=0;i<8;i++)$('sectors').append(document.createElement('i'));
function updateMap(yaw){
 const c=ctxMap,xy=p=>[120+p[0]*1.91,120+p[2]*1.91];
 c.clearRect(0,0,240,240);
 c.fillStyle='#1c304d';
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  c.fillRect(37+i*93,37+j*93,72,72);
  c.fillStyle='#172441';c.fillRect(41+i*93,41+j*93,64,64);c.fillStyle='#1c304d'
 }
 c.strokeStyle='#325271';c.lineWidth=3;
 for(let i of [28,120,212]){
  c.beginPath();c.moveTo(0,i);c.lineTo(240,i);c.moveTo(i,0);c.lineTo(i,240);c.stroke()
 }
 c.strokeStyle='#59cce2';c.lineWidth=6;c.beginPath();
 for(let i=0;i<LOOP;i+=1.6)c.lineTo(...xy(track(i).p));
 c.closePath();c.stroke();
 for(let t of stations){
  const p=xy(t.p);
  c.fillStyle=power[t.sector]?'#ffb729':'#444f71';
  c.beginPath();c.arc(...p,9,0,TAU);c.fill();
  $('sectors').children[t.sector].classList.toggle('off',!power[t.sector])
 }
 c.save();c.translate(...xy(cam));c.rotate(yaw);
 c.beginPath();c.moveTo(0,-22);c.lineTo(14,14);c.lineTo(0,9);c.lineTo(-14,14);c.closePath();
 c.lineWidth=6;c.strokeStyle='#091028';c.stroke();c.fillStyle='#5fffff';c.fill();c.restore()
}
function poly(c,coords){
 pen.beginPath();for(let i=0;i<coords.length;i+=2)pen.lineTo(coords[i],coords[i+1]);pen.closePath();pen.fillStyle=c;pen.fill()
}
function stroke(c,w,coords){
 pen.beginPath();for(let i=0;i<coords.length;i+=2)pen.lineTo(coords[i],coords[i+1]);pen.strokeStyle=c;pen.lineWidth=w;pen.stroke()
}
function disc(x,y,r,c){
 pen.fillStyle=c;pen.beginPath();pen.arc(x,y,r,0,TAU);pen.fill()
}
function armGradient(x,y,w,h,...colors){
 const g=pen.createLinearGradient(x,y,w,h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function lightRing(x,y,r,c,w){
 pen.strokeStyle=c;pen.lineWidth=w;pen.beginPath();pen.arc(x,y,r,0,TAU);pen.stroke()
}
function rig(){
 const g=pen,scale=min(H*.001025,W*.00198),cx=W/2;
 const z=drag?.amount||0,snap=max(charged,0)/.3,kick=sin(snap*PI*3)*snap;
 const cy=H*(portrait?.711:.693)+scale*(kick*19+z*18+sin(time*1.6)*1.7);
 const px=drag?clamp(drag.dx/scale*.69,-186,186):0,py=drag?z*min(.233*H/scale,251):49+kick*47;
 g.save();g.translate(cx,cy);g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
 const edge='#070a17',silver='#98b3c5',cyan='#44faff',amber='#ffa423';
 const alloy=armGradient(-42,0,42,0,'#151322','#647287','#18223c','#071325','#404456','#0a101e');
 poly(edge,[-47,171,47,171,44,510,-44,510]);
 poly(alloy,[-41,171,41,171,38,510,-38,510]);
 for(let i=222;i<510;i+=17)poly('#080b18',[-36,i,37,i-5,37,i+6,-36,i+11]);
 for(let side of [-1,1]){
  g.save();g.scale(side,1);
  const steel=armGradient(72,100,129,151,'#242d4c','#080e22','#5c7487','#1c324b','#060b19');
  const shell=armGradient(123,10,200,30,'#0c2041','#94a6bb','#1e364b','#0f1627','#2d4766');
  const fx=159-z*9;
  // Forged split arms with ceramic liners.
  poly(edge,[-15,137,66,100,111,58,fx-35,-24,fx-2,-50,fx+37,-40,fx+45,-11,fx+15,103,108,173,38,210,-15,202]);
  poly(steel,[8,139,71,105,116,61,fx-21,46,170,92,99,169,39,196,8,195]);
  stroke('#b1e2eb',3,[4,134,69,103,118,58]);
  stroke(edge,16,[30,159,85,129,144,70]);
  g.shadowColor='#00ebff';g.shadowBlur=11;
  stroke(cyan,5,[28,159,85,129,145,68]);
  g.shadowBlur=0;
  poly(shell,[fx-29,-18,fx+9,-40,fx+39,-12,fx+11,95,130,145,96,126,119,67]);
  poly('#0a1326',[fx-20,36,fx+22,26,fx+5,93,130,125,118,113]);
  stroke('#4a849f',3,[fx+33,14,fx+15,94,111,158]);
  g.shadowBlur=11;stroke(cyan,7,[fx+11,41,fx+1,84,136,104]);g.shadowBlur=0;
  poly('#161e32',[54,163,92,137,110,155,67,191,51,188]);
  for(let j=0;j<3;j++){const x=69+j*10,y=163-j*7;stroke(amber,5,[x,y,x+2,y+9])}
  poly('#090e1b',[fx-39,-19,fx-17,-47,fx+21,-46,fx+44,-15,fx+34,20,fx+7,40,fx-27,26]);
  poly(alloy,[fx-30,-18,fx-14,-41,fx+17,-40,fx+36,-12,fx+28,17,fx+6,33,fx-22,22]);
  disc(fx,-4,29,'#314966');disc(fx,-4,25,edge);
  g.shadowColor='#0cfaff';g.shadowBlur=10;lightRing(fx,-4,21,cyan,4);
  g.shadowBlur=0;disc(fx,-4,16,'#192a40');disc(fx,-4,10,silver);disc(fx,-4,6,edge);
  for(let [x,y] of [[fx-14,-33],[fx+23,17],[106,150],[51,166]]){
   disc(x,y,4,edge);disc(x,y,2,silver)
  }
  // Two stranded elastic bands.
  const ex=side*px;
  const cord=[fx-1,-4,ex+7,py];
  stroke('#2a1121',19,cord);stroke('#cf3d0d',14,cord);
  g.shadowBlur=14;g.shadowColor='#ff7007';stroke(amber,9,cord);
  stroke('#fff1a3',3,[fx,-6,ex+7,py-3]);g.shadowBlur=0;
  g.restore()
 }
 poly(edge,[-56,157,-35,128,35,128,56,157,41,211,0,236,-41,211]);
 poly(alloy,[-50,156,-32,135,32,135,50,156,37,206,0,226,-37,206]);
 poly('#060d1d',[-34,152,34,152,24,199,0,214,-24,199]);
 g.shadowColor='#24eaff';g.shadowBlur=11;
 poly(cyan,[1,158,-15,184,0,184,-6,202,17,176,3,176,10,158]);g.shadowBlur=0;
 g.translate(px,py);
 poly('#060916',[-41,-2,-32,-22,31,-22,42,-2,27,29,0,43,-25,32]);
 for(let side of [-1,1])stroke(silver,6,[side*36,-8,side*39,7,side*24,29]);
 const sz=30+z*6+sin(time*4)*.8;
 g.shadowColor='#ff5a00';g.shadowBlur=26;
 disc(0,0,sz+3,'#ff7108');g.shadowBlur=0;
 const core=g.createRadialGradient(-8,-13,3,2,0,sz);
 core.addColorStop(0,'#fffde2');core.addColorStop(.36,'#fff49b');core.addColorStop(.73,'#ffa711');core.addColorStop(.91,'#fd4905');core.addColorStop(1,'#ffc451');
 disc(0,0,sz,core);lightRing(0,0,sz,'#fff3a9',2);
 g.rotate(time*.9);for(let i=0;i<3;i++){
  g.rotate(TAU/3);g.beginPath();g.ellipse(0,0,sz*.86,sz*.48,.21,.17,1.8);g.strokeStyle='#fff6c7';g.lineWidth=2.3;g.stroke()
 }
 g.restore()
}
function preview(){
 const p=projectile(drag);let hit,x=W*.5,y=.5*H;
 pen.save();pen.shadowColor='#121831';pen.shadowBlur=3;
 for(let i=0;i<96;i++){
  hit=fly(p,.023);let sp=screenPos(p.p);
  if(sp){
   [x,y]=sp;
   if(i<16)disc(x,y,max(1.4,4-i*.16),i%3===0?'#ffb331':'#fff8d3')
  }
  if(hit)break
 }
 const radius=clamp(shortSide*.029,14,27),active=!!hit?.t,c=active?'#ffbb36':'#fff';
 pen.lineCap='round';
 lightRing(x,y,radius,'#120d1fac',5);lightRing(x,y,radius,c,2.2);
 for(let i=0;i<4;i++){
  const u=cos(i*PI/2),v=sin(i*PI/2);
  stroke(c,3,[x+u*(radius-4),y+v*(radius-4),x+u*(radius+6),y+v*(radius+6)])
 }
 disc(x,y,3,c);
 if(active){
  const t=hit.t;
  const info=t.label||{wire:'⚡ 電線',hub:'⚡ 変圧器',tower:'ビル  '+t.hp+'/3',ad:'看板',car:'車両',signal:'信号',cell:'蓄電セル',lamp:'街灯'}[t.type];
  pen.font='bold 13px sans-serif';pen.textAlign='center';pen.fillStyle='#080c20ed';
  let tx=clamp(x,48,W-48),ty=clamp(y-radius-37,8,H-38);
  pen.fillRect(tx-45,ty,90,24);pen.fillStyle=c;pen.fillText(info,tx,ty+17)
 }
 pen.restore()
}
function overlay(yaw){
 const g=pen;g.clearRect(0,0,W,H);weather();
 g.fillStyle=armGradient(0,0,0,H*.26,'#040a11d9','#0307254d','#03072500');g.fillRect(0,0,W,H*.26);
 g.fillStyle=armGradient(0,H,0,H*.28,'#050a1bae','#050a1b00');g.fillRect(0,H*.72,W,H*.28);
 if(shock>0&&!calm){g.fillStyle='rgba(255,213,169,'+shock+')';g.fillRect(0,0,W,H)}
 g.save();g.textAlign='center';g.font='italic 900 '+clamp(H*(portrait?.024:.035),17,32)+'px Arial';g.shadowColor='#100926';g.shadowBlur=5;
 const labels=[],row=clamp(H*.035,17,32)*1.17;
 for(let j=markers.length-1;j>=0;j--){
  const m=markers[j],p=screenPos(m.p);
  if(!p||p[0]<0||p[0]>W||p[1]>H||p[1]<0)continue;
  const x=clamp(p[0],row*1.72,W-row*1.72);
  let y=min(H*.65,p[1]-(1.35-m.life)*H*.137);
  while(labels.some(l=>abs(l.x-x)<row*3.54&&abs(l.y-y)<row))y-=row;
  if(y<max(H*.26,82))continue;
  labels.push({x,y});g.fillStyle='#fff3ac';g.globalAlpha=min(1,m.life*3);
  g.lineWidth=2;g.strokeStyle='#17122599';g.strokeText(m.s,x,y);g.fillText(m.s,x,y)
 }
 g.restore();
 if(impact&&!calm){
  const pt=screenPos(impact.p),u=clamp((time-impact.start)/.31);
  if(pt){
   g.save();g.translate(pt[0],pt[1]);g.rotate(PI/4);g.globalAlpha=1-u;
   const r=clamp(shortSide*.03,12,36)*(1+u*1.4);
   for(let j=0;j<4;j++){
    g.rotate(PI/2);
    stroke('#080916ab',5,[r,0,r+14,0]);
    stroke(impact.kind==='arc'?'#7fffff':'#fff5b5',2.8,[r,0,r+14,0])
   }
   g.restore()
  }
 }
 rig();if(drag&&drag.amount>.045)preview();
 updateMap(yaw);
 $('points').textContent=String(score).padStart(6,'0');
 $('total').textContent=(8-power.reduce((a,b)=>a+b,0))+' / 8';
 $('toast').style.opacity=toast>0?1:0;
 if($('toast').textContent!==lastMsg)$('toast').textContent=lastMsg;
 const count=streakTTL>0&&comboCount>1?comboCount+' CHAIN  ×'+streak:'';
 if(count!==$('combo').textContent)$('combo').textContent=count;
 if(count){
  $('combo').style.setProperty('--leftover',clamp(streakTTL/2.6));
  $('combo').style.transform='scale('+(calm?1:1+.09*clamp((streakTTL-2.46)/.14))+')'
 }
 $('prompt').hidden=!!drag||pulls>0;$('looktip').hidden=looked||!!drag||pulls>0||time>6.8
}
