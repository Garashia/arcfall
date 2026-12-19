'use strict';
let waves=[],mixBus;
let score=0,streak=0,streakTTL=0,slow=0,shake=0,shock=0,lastMsg='',toast=0;
let particles=[],shots=[],events=[],fallen=[],bolts=[],markers=[];
let pulls=0,charged=0,audioCtx=null,noiseBuffer=null,mute=false,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function soundOn(){
 try{
  if(mute||!window.AudioContext)return;
  if(!audioCtx){
   audioCtx=new AudioContext();mixBus=audioCtx.createDynamicsCompressor();
   mixBus.threshold.value=-16;mixBus.ratio.value=6;mixBus.connect(audioCtx.destination);
   noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate);
   const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rnd(-1,1)
  }
  if(audioCtx.state==='suspended')audioCtx.resume()
 }catch{}
}
function tone(f,end,life,volume,shape='sine',offset=0){
 if(!audioCtx||mute)return;
 const t=audioCtx.currentTime+offset,amp=audioCtx.createGain();
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+life);
 amp.connect(mixBus);let src,freq;
 if(shape==='noise'){
  src=audioCtx.createBufferSource();src.buffer=noiseBuffer;let filter=audioCtx.createBiquadFilter();filter.type='lowpass';freq=filter.frequency;src.connect(filter);filter.connect(amp)
 }else{src=audioCtx.createOscillator();src.type=shape;freq=src.frequency;src.connect(amp)}
 freq.setValueAtTime(f,t);freq.exponentialRampToValueAtTime(end,t+life);src.start(t);src.stop(t+life)
}
function zap(vol){tone(4800,980,.131,.103*vol,'noise');tone(1200,93,.106,.046*vol,'sawtooth')}
function boom(vol){tone(168,25,.51,.27*vol);tone(3400,133,1.19,.43*vol,'noise');tone(260,39,.389,.11*vol,'triangle',.09)}
function award(p,num,label){
 streak=streakTTL>0?min(9,streak+1):1;streakTTL=2.6;
 score+=num*streak;
 markers.push({p,life:1.36,s:'+'+(num*streak)});
 if(label&&toast<1.82&&!(lastMsg.startsWith('⚡')&&toast>.64)){lastMsg=label;toast=1.22}
}
function particle(type,p,v,life,r,c){
 if(particles.length>625)particles.shift();
 particles.push({type,p,v,ttl:life,life,r,c,k:rnd(-6,6)})
}
function sparks(p,n,electric=false){
 for(let i=0;i<n;i++){
  particle('spark',p,V(rnd(-9,9),rnd(-3,12),rnd(-9,9)),rnd(.29,1.05),rnd(.018,.06),electric&&i%3!==0?0x76ffff:pick([0xff6423,0xffdc65,0xff4422]))
 }
}
function explode(p,scale=1,c=0x212034,kind='cell'){
 const vol=clamp(23/(len(sub(p,cam))+1),.14,1);
 if(scale>.68){boom(vol);shake=max(shake,scale*.062*vol);slow=max(slow,.064);shock=max(shock,.19*vol)}
 else tone(3400,388,.3,.18*vol,'noise');
 flashPoint=[...p,scale*(calm?.31:1.46)];
 if(scale>.81&&!calm)waves.push({p,start:time,scale});
 sparks(p,floor(34*scale));
 for(let i=0;i<17*scale;i++){
  particle('chunk',p,V(rnd(-10,10),rnd(1,13),rnd(-10,10)),rnd(1.04,2.4),rnd(.087,.31)*scale,pick([c,0x21202c,0x35395b,kind==='ad'?rose:0x63525a]))
 }
 for(let i=0;i<7*scale;i++){
  const v=V(rnd(-4,4),rnd(.6,7),rnd(-4,4));
  particle('flame',p,mul(v,scale),rnd(.28,.69),rnd(.63,1.55)*scale*(calm?.66:1),0xff4311);
  particle('smoke',add(p,mul(v,.36)),mul(v,.7),rnd(1.6,3.6),rnd(1.05,1.88)*scale,pick([0x362b49,0x23243b,0x5a425b]))
 }
}
function splitWire(w,i){
 if(!power[w.sector])return;
 power[w.sector]=0;
 i=clamp(i,3,21);
 const hit=w.points[i],hub=w.hub;
 for(const pts of [w.points.slice(0,i+1),w.points.slice(i).reverse()]){
  const nodes=pts.map((p,j)=>({p,old:add(p,V(0,-j*.003,j*.002*(pts[0]===w.a?1:-1))),l:j?len(sub(p,pts[j-1])):0}));
  // Release the stored tension away from the break.
  const recoil=mul(norm(sub(pts.at(-1),pts[0])),.089);
  nodes.forEach((n,k)=>n.old=add(n.old,mul(recoil,(k/(nodes.length-1))**2)));
  w.ends.push(nodes)
 }
 w.cut=time;w.nextArc=0;hub.dead=true;dirty=true;
 sparks(hit,47,true);explode(hub.p,1.07,dark);zap(1);shake=max(shake,.079);
 award(hit,1500);lastMsg='⚡  漏電   /   区画 '+(w.sector+1)+'  停電';toast=2.24;
 if(power.every(x=>!x)){
  lastMsg='全 8 区画 停電！   +10000';score+=10000;toast=5.6;
  [392,523,659,784,1047].forEach((f,i)=>tone(f,f,.7,.082,'triangle',i*.106))
 }
 for(let t of objects)if((t.type==='cell'||t.type==='car')&&!t.dead&&len(sub(t.p,hub.p))<8.45)events.push({t,at:time+rnd(.13,.41)})
}
function hurt(t,p,i,dir){
 if(!t||t.dead){sparks(p,15);tone(760,48,.22,.09,'noise');return}
 if(t.type==='wire'||t.type==='hub'){splitWire(lines[t.sector],i||12);return}
 const type=t.type;
 if(type==='tower'){
  dirty=true;--t.hp;
  explode(p,1.09,t.color);award(p,220,'外壁破壊');
  if(t.hp>0){
   for(let ad of t.ads)if(!ad.dead&&len(sub(ad.p,p))<8.8)events.push({t:ad,at:time+.14});
   return
  }
  t.dead=true;
  fallen.push({t,start:time,yaw:atan2(-dir[0],dir[2])});
  for(let ad of t.ads)ad.dead=true;
  for(let j=0;j<7;j++)events.push({at:time+.18+j*.24,p:add(t.p,V(rnd(-6.5,6.5),-t.h/2+rnd(1,7),rnd(-6.5,6.5)))});
  award(p,2800,'ビル崩壊');shake=.12;
  return
 }
 t.dead=true;dirty=true;
 const big=type==='car'||type==='cell';
 explode(big?t.p:p,big?1.37:type==='ad'?.9:.63,t.color||t.neon||0x322b38,type);
 award(p,big?550:type==='ad'?360:150,big?'誘爆':type==='ad'?'ネオン破壊':'スパーク');
 if(big)for(let next of objects){
  if(next.dead||next===t||next.type==='tower')continue;
  if(len(sub(next.p,t.p))<(type==='car'?7.9:8.46))events.push({t:next,at:time+rnd(.12,.36)})
 }
}
// Sphere-expanded ray vs box, parametrized from 0 to 1 on the current ballistic step.
function intersects(p,v,t,r){
 let lo=0,hi=1;
 for(let a=0;a<3;a++){
  const x=t.p[a]-p[a],u=t.half[a]+r;
  if(abs(v[a])<.00001){if(abs(x)>u)return -1;continue}
  let q=(x-u)/v[a],s=(x+u)/v[a];lo=max(lo,min(q,s));hi=min(hi,max(q,s));if(hi<lo)return -1
 }
 return lo
}
function collision(p,v){
 let best=2,target=null,index=0;
 if(p[1]+v[1]<=0)best=-p[1]/v[1];
 for(let t of objects){
  if(t.dead)continue;
  const r=t.type==='hub'?.51:t.type==='tower'?.04:t.type==='ad'?.16:.34;
  let u=intersects(p,v,t,r);if(u>=0&&u<best){target=t;best=u}
 }
 for(let w of lines){
  if(!power[w.sector])continue;
  const k=w.sector%4<2?2:0;
  if(abs(w.a[k]-p[k])>abs(v[k])+.76)continue;
  for(let i=0;i<w.points.length;i++){
   const pt=w.points[i];
   const u=clamp(dot(sub(pt,p),v)/dot(v,v));
   if(u<best&&len(sub(add(p,mul(v,u)),pt))<.75){target=w;best=u;index=i}
  }
 }
 if(best<=1)return {p:add(p,mul(v,best)),t:target,index}
}
function projectile(aim){
 let dir=screenRay(aim.x,aim.y);
 const origin=add(cam,add(mul(look,.58),mul(vertical,-.41)));
 const speed=50+41*aim.amount;
 return {p:origin,v:add(mul(dir,speed),V(0,1.7)),ttl:2.5,path:[origin]}
}
function fly(b,dt){
 const v=add(mul(b.v,dt),V(0,-6.7*dt*dt));
 let hit=collision(b.p,v);
 b.v[1]-=13.4*dt;b.p=hit?hit.p:add(b.p,v);b.ttl-=dt;
 return hit
}
function shoot(aim){
 shots.push(projectile(aim));pulls++;charged=.3;
 tone(726,133,.19,.089,'triangle');tone(6000,160,.194,.117,'noise');tone(133,37,.25,.12);
}
function updateAction(dt){
 streakTTL-=dt;toast-=dt;charged-=dt;
 flashPoint[3]*=Math.exp(-8.1*dt);
 shake*=Math.exp(-9*dt);shock=max(0,shock-dt*1.14);
 for(let m of markers)m.life-=dt;markers=markers.filter(m=>m.life>0);
 for(let e of events.slice()){
  if(e.at>time)continue;e.done=true;
  if(e.t&&!e.t.dead)hurt(e.t,e.t.p);else if(e.p)explode(e.p,1.74)
 }
 events=events.filter(e=>!e.done);
 for(let b of shots){
  const hit=fly(b,dt);
  b.path.push(b.p);if(b.path.length>9)b.path.shift();
  if(hit){b.ttl=0;hurt(hit.t,hit.p,hit.index,b.v)}
 }
 shots=shots.filter(b=>b.ttl>0);
 for(let w of lines){
  if(power[w.sector])continue;
  const active=time-w.cut<4.4;
  for(let pts of w.ends){
   if(time-w.cut<12){
    for(let i=1;i<pts.length;i++){
     const n=pts[i],before=n.p;
     n.p=add(n.p,mul(sub(n.p,n.old),.981));n.p[1]-=14*dt*dt;n.old=before
    }
    for(let pass=0;pass<6;pass++)for(let i=1;i<pts.length;i++){
     let a=pts[i-1],b=pts[i],d=sub(b.p,a.p);
     let offset=mul(d,(1-b.l/(len(d)||1))*(i===1?1:.5));
     b.p=sub(b.p,offset);if(i>1)a.p=add(a.p,offset);b.p[1]=max(.24,b.p[1])
    }
   }
   if(w.nextArc<=time&&len(sub(cam,pts[0].p))<62){
    const tip=pts.at(-1).p;
    sparks(tip,active?8:2,true);
    bolts.push({p:tip,end:add(tip,V(rnd(-1.48,1.48),-min(rnd(1.3,3.45),tip[1]-.1),rnd(-1.25,1.25))),life:rnd(.13,.29)});
    if(active&&pts===w.ends[0])zap(.32*clamp(14/len(sub(cam,tip))))
   }
  }
  if(w.nextArc<=time)w.nextArc=time+(active?rnd(.084,.23):rnd(.51,1.41))
 }
 waves=waves.filter(w=>time-w.start<.39);
 for(let a of bolts)a.life-=dt;bolts=bolts.filter(a=>a.life>0);
 for(let a of particles){
  a.life-=dt;a.p=add(a.p,mul(a.v,dt));
  if(a.type==='smoke'||a.type==='flame'){a.v[1]+=dt*1.22;continue}
  a.v[1]-=dt*19;
  if(a.p[1]<a.r){a.p[1]=a.r;a.v=mul(a.v,.54);a.v[1]=abs(a.v[1])}
 }
 particles=particles.filter(a=>a.life>0)
}
function electric(a,b){
 let prev=a,steps=10;
 for(let j=1;j<=steps;j++){
  const p=j===steps?b:add(mix(a,b,j/steps),V(rnd(-.24,.24),rnd(-.14,.14),rnd(-.21,.21)));
  beam(prev,p,.108,0x008cff);beam(prev,p,.044,0xcfffff);
  glow(p,.50,0x0578fd);if(j===5)beam(p,add(p,V(.41,-.48)),.042,0x45ffff);
  prev=p
 }
}
function effects(){
 zone=-1;batch=movable;
 for(let w of lines){
  const ps=w.points;
  if(power[w.sector]){
   for(let j=1;j<ps.length;j++){
    const p=ps[j-1],q=ps[j];
    for(let s of [-1,1]){
     let d=rotate(V(0,.41,.82*s),floor(w.sector/2)*PI/2);
     beam(add(p,d),add(q,d),.064,dark)
    }
    beam(p,q,.153,0x29132c);beam(add(p,V(0,-.094)),add(q,V(0,-.094)),.085,0xffb528)
   }
   const pos=ps[floor(time*14)%24];glow(pos,.54,0xffaa20);
   for(let i of [3,9,15,21]){box(ps[i],.26,.21,.22,0xffda40);glow(ps[i],.78,0xff5f0d)}
   glow(w.hub.p,2.12,0xe36405)
  }else{
   for(let chain of w.ends){
    for(let i=1;i<chain.length;i++)beam(chain[i-1].p,chain[i].p,.139,dark);
    const p=chain.at(-1).p;
    glow(p,rnd(.59,1.36),0x29abff);box(p,.17,.22,.19,0xddffff)
   }
  }
 }
 for(let a of bolts)electric(a.p,a.end);
 for(let b of shots){
  for(let i=1;i<b.path.length;i++)beam(b.path[i-1],b.path[i],.086,0xffae2f);
  box(b.p,.24,.24,.24,0xfffeea);glow(b.p,1.44,hot)
 }
 for(let f of fallen){
  const {t,start,yaw}=f,k=clamp((time-start)/2.24),ht=(1-k*k)*t.h;
  if(k<1){
   // Break the facade apart floor by floor around the axis of the impact.
   const n=Math.ceil(t.h/3.85),step=t.h/n;
   for(let j=0;j<n;j++){
    const y=ht-(j+.5)*step;if(y<-step)break;
    const phase=(time-start)*5+j,angle=sin(phase)*.093*k,tilt=cos(phase)*k*.21;
    const p=add(V(t.p[0],y,t.p[2]),rotate(V(0,0,1.83*k*(1-j/n)),yaw));
    box(p,13.87,step,13.87,0x221c36,angle,tilt);
    box(add(p,V(0,step/2)),14.1,.15,14.1,0x6a5161,angle,tilt);
    for(let side=0;side<4;side++){
     const a=angle+side*PI/2;
     panel(add(p,rotate(V(0,0,7.02),a)),rotate(V(6.68),a),V(0,step*.42),0x906650,1,t.tile)
    }
   }
  }
  for(let j=-1;j<=1;j++)box(add(V(t.p[0],.62,t.p[2]),V(j*4.35)),4.46,1.59,11,0x2d273e,j*.24,j*.11)
 }
 for(let a of particles){
  let u=1-a.life/a.ttl,r=a.r;
  if(a.type==='chunk'){batch=movable;box(a.p,r*1.6,r,r*1.1,a.c,a.k*u*4,u*11)}
  if(a.type==='spark'){batch=sparkles;beam(a.p,add(a.p,mul(a.v,-.05)),r,a.c);puff(a.p,r*5,a.c)}
  if(a.type==='smoke'){batch=gas;puff(a.p,r*(.74+u)*min(1,(1-u)*3.2),a.c,5)}
 }
 batch=sparkles;
 for(let wave of waves){
  const u=clamp((time-wave.start)/.39),r=wave.scale*(1-(1-u)**3)*4.4;
  const axis=norm(sub(wave.p,cam)),base=norm(V(axis[2],0,-axis[0]));
  const across=V(-axis[1]*base[2],axis[0]*base[2]-axis[2]*base[0],axis[1]*base[0]);
  const point=t=>add(wave.p,add(mul(base,cos(t)*r),mul(across,sin(t)*r)));
  const tint=mul(rgb(0xffbe6e),1-u);
  for(let j=0;j<40;j++)beam(point(TAU*j/40),point(TAU*(j+1)/40),.075*(1-u),tint)
 }
 for(let a of particles)if(a.type==='flame'){
  const r=a.r*sin((.09+.91*(1-a.life/a.ttl))*PI);
  puff(a.p,r,a.c,6);puff(a.p,r*2.13,0xfa3709)
 }
}
