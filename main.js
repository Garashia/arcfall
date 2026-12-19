'use strict';
let distance=13.6,angle=0,tilt=.132,velocity=0,looked=false,drag=null,turn=null,paused=false,confirmReset=false;
const held=new Map(),keys=new Set();
let pulse=0,stepTime=0;
function forward(){
 angle=0;tilt=.132;looked=true;turn=null
}
function clearInput(){
 drag=turn=null;held.clear();keys.clear();velocity=0;stepTime=0;direction()
}
function direction(){
 let d=0;
 for(let n of held.values())d+=n;
 if(keys.has('KeyW')||keys.has('ArrowUp'))d++;
 if(keys.has('KeyS')||keys.has('ArrowDown'))d--;
 for(let [id,s] of [['forward',1],['backward',-1]])$(id).classList.toggle('on',s*d>0);
 return clamp(d,-1,1)
}
function pause(){
 if(paused)return;
 clearInput();paused=true;
 confirmReset=false;$('reset').textContent='街をリセット';
 $('pause').showModal();audioCtx?.suspend().catch(()=>{})
}
function resume(){
 $('pause').close();paused=false;soundOn()
}
function reset(play=true){
 clearEvent();lastMsg='';
 clearInput();clearWrecks();comboCount=lockUntil=0;distance=13.6;forward();looked=false;
 waves=[];particles=[];events=[];shots=[];bolts=[];markers=[];fallen=[];
 for(let t of objects){t.dead=false;if(t.type==='tower')t.hp=3;if(t.type==='car')t.dist=t.initial}
 for(let w of lines)w.ends=[];
 power.fill(1);dirty=true;pulls=streak=score=streakTTL=toast=shock=shake=slow=charged=time=0;flashPoint[3]=0;
 traffic(0);if(play)resume()
}
$('motion').checked=calm;$('motion').onchange=()=>calm=$('motion').checked;
$('pause').oncancel=e=>{e.preventDefault();resume()};
$('reset').onclick=()=>{if(confirmReset){reset();return}confirmReset=true;$('reset').textContent='スコアも消して最初から'};
$('menu').onclick=pause;$('resume').onclick=resume;$('center').onclick=forward;
$('sound').onclick=()=>{
 mute=!mute;$('wave').setAttribute('d',mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');
 $('sound').setAttribute('aria-label',mute?'音を出す':'音を切る');
 if(mute)audioCtx?.suspend().catch(()=>{});else{soundOn();tone(510,630,.12,.067)}
};
for(let [id,s] of [['forward',1],['backward',-1]]){
 let button=$(id);
 button.onpointerdown=e=>{
  if(paused||e.button!==0)return;
  e.preventDefault();soundOn();button.setPointerCapture(e.pointerId);
  held.set(e.pointerId,s);direction();stepTime=.18;pulse=s
 };
 button.onlostpointercapture=button.onpointerup=button.onpointercancel=e=>{held.delete(e.pointerId);direction()};
 button.onclick=e=>{if(!e.detail&&!paused){pulse=s;stepTime=.18}}
}
window.addEventListener('keydown',e=>{
 if(paused||e.repeat)return;
 if(e.code==='KeyM'){showSelector();return}
 if(e.code==='Escape'||e.code==='KeyP'){pause();e.preventDefault();return}
 if(e.code==='KeyR'){forward();return}
 if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)){
  e.preventDefault();keys.add(e.code);direction();soundOn()
 }
});
window.addEventListener('keyup',e=>{keys.delete(e.code);direction()});
front.onpointerdown=e=>{
 if(paused||e.button!==0)return;
 e.preventDefault();soundOn();
 const {pointerId:id,clientX:x,clientY:y}=e;
 front.setPointerCapture(id);
 if(y<H*.5&&!turn)turn={id,x,y,angle,tilt};
 else if(y>=H*.5&&!drag)drag={id,x0:x,y0:y,amount:0,dx:0,x:W/2,y:H*.5}
};
function pointer(e){
 const {pointerId:id,clientX:x,clientY:y}=e;
 if(id===turn?.id){
  const dx=x-turn.x,dy=y-turn.y;if(abs(dx)+abs(dy)>4)looked=true;
  angle=turn.angle-dx*2.82/max(shortSide,W*.54);
  tilt=clamp(turn.tilt+dy*2.36/H,-.94,1.3)
 }
 if(id===drag?.id){
  drag.amount=clamp((y-drag.y0)/min(H*.213,196,max(40,H-drag.y0-5)));
  drag.dx=x-drag.x0;
  drag.x=clamp(W*.5-drag.dx*1.57,W*.04,W*.96);
  drag.y=H*(.606-drag.amount*(portrait?.336:.423))
 }
}
front.onpointermove=pointer;
front.onpointerup=e=>{
 pointer(e);
 if(turn?.id===e.pointerId)turn=null;
 if(drag?.id===e.pointerId){if(drag.amount>.045)shoot(drag);drag=null}
};
front.onlostpointercapture=front.onpointercancel=e=>{
 if(turn?.id===e.pointerId)turn=null;if(drag?.id===e.pointerId)drag=null
};
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('resize',()=>{clearInput();resize()});
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause()});
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>location.reload());
let last=0,acc=0,frames=0,frameTime=0;
// Scale the 3D buffers on slower displays while keeping controls and text at native resolution.
function adaptQuality(dt){
 frames++;frameTime+=dt;
 if(frames<55)return;
 const ms=frameTime*1000/frames;
 const q=clamp(quality+(ms>31?-.16:ms<18&&quality<1?.08:0),.52,1);
 if(abs(q-quality)>.01){quality=q;resizeScene()}
 frames=0;frameTime=0
}
function frame(ts){
 const elapsed=min((ts-last)/1000,.091);last=ts;
 if(!paused){
  adaptQuality(elapsed);let dt=elapsed;
  if(slow>0&&!calm){
   const freeze=min(slow,dt);slow-=freeze;dt-=freeze*.92
  }else slow=0;
  let dir=direction()||(stepTime>0?pulse:0);stepTime-=dt;
  velocity+=(dir*12.8-velocity)*(1-Math.exp(-dt*(dir?12:18)));distance=wrap(distance+velocity*dt,LOOP);
  acc+=dt;
  while(acc>=1/90){
   time+=1/90;traffic(1/90);updateAction(1/90);acc-=1/90
  }
  const rail=track(distance),r=calm?0:shake*(drag?.24:1);
  cam=add(rail.p,V(rnd(-r,r),rnd(-r,r)+(calm?0:sin(distance*1.7)*abs(velocity)*.002),rnd(-r,r)));
  axes(rail.yaw+angle+rnd(-r,r)*.15,tilt+rnd(-r,r)*.22);
  architecture();drawStreet();streetLight();renderDistrict();effects();render();overlay(rail.yaw+angle)
 }
 requestAnimationFrame(frame)
}
resize();initSelector();constructDistrict();frame(performance.now())

// Handle touch release directly: some mobile browsers suppress the next synthesized
// click after a drag. Leave scroll gestures, keyboard and mouse activation intact.
for(const el of document.querySelectorAll('button:not(#forward):not(#backward)')){
 let start=null;
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')start={id:e.pointerId,x:e.clientX,y:e.clientY}
 });
 el.addEventListener('pointercancel',()=>start=null);
 el.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const tap=hypot(e.clientX-start.x,e.clientY-start.y)<16;
  start=null;
  if(tap)el.click()
 });
 el.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
}
