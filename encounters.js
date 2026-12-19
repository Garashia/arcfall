'use strict';
// Street-specific events run in simulation time, including pauses and hit stop.
let special=null,targets=[],tracers=[];
function clearEvent(){special=null;targets=[];tracers=[]}
function stageEvent(w){
 if(special&&time-special.start<7.4)return;
 clearEvent();
 const q=floor(w.sector/2),a=q*PI/2;
 const side=rotate(V(1),a),along=rotate(V(0,0,-1),a);
 const lane=dot(look,along)>0?-1:1;
 const cross=w.sector%2===0?(lane===-1?0:34):(lane===-1?-36:0);
 const p=rotate(V(-48,0,cross),a);
 special={start:time,sector:w.sector,p,side,along,a,revealed:false,order:0};
 const at=(x,y,z)=>add(p,add(mul(side,x),add(V(0,y),mul(along,z))));
 function addTarget(label,pos,half,delay,life,props){
  let t={p:pos,origin:pos,half,delay,life,dead:false,type:'special',label,...props};targets.push(t);return t
 }
 if(stage===0){
  for(let i=0;i<5;i++){
   const pos=at((i-2)*2.58,8.9,0);
   addTarget('放電ドローン',pos,V(.88,.46,.76),.66+i*.27,4.15+i*.28,{id:i})
  }
  tone(93,143,.96,.14,'triangle',.48);tone(145,87,1.66,.12,'triangle',1.26)
 }else if(stage===1){
  for(let i=0;i<33;i++){
   const pos=at(rnd(-6.7,6.7),rnd(.8,2.8),rnd(-9,9));
   addTarget('空飛ぶ灯籠',pos,V(.52,.72,.52),.37+rnd(0,2.32),3.2+rnd(0,2.9),{id:i,rate:rnd(1.93,3.53)})
  }
  for(let i=0;i<5;i++)tone(440*[1,1.25,1.5,2,2.25][i],430*[1,1.25,1.5,2,2.25][i],1.32,.087,'sine',.57+i*.38)
 }else if(stage===2){
  for(let i=0;i<4;i++){
   const pos=at((i-1.5)*3.29,11.73,0);
   addTarget('吊り荷',pos,q%2?V(2.33,1.12,1.33):V(1.33,1.12,2.33),.36,2.55+i*.68,{id:i,paint:[0xc6491e,0x547576,0xc98628,0x326391][i]})
  }
  tone(105,99,2.42,.23,'triangle',.32);tone(157,151,2.41,.13,'sawtooth',.32)
 }else{
  const pool=cars.filter(t=>!t.dead&&len(xz(sub(t.p,p)))<28&&dot(sub(t.p,cam),look)>0).sort((x,y)=>len(sub(x.p,p))-len(sub(y.p,p)));
  for(let i=0;i<7;i++){
   const car=pool[i],pos=car?car.p:at(rnd(-6,6),.79,rnd(-6,6));
   if(car)car.dead=true;
   addTarget(car?'浮遊車両':'重力核',pos,car?V(1.98,1.14,1.9):V(.88,.88,.88),0,4.46+i*.34,{id:i,car})
  }
  tone(40,184,4.32,.22,'sine',.28);tone(165,656,4.15,.058,'triangle',.52)
 }
}
function burstSky(p,i,amount=42){
 const ink=[0xffb642,0xff4956,0xb2faff,0xff9563][i%4];
 for(let j=0;j<amount;j++){
  const a=TAU*j/amount,k=rnd(4,9);
  tracers.push({p,v:V(k*cos(a),k*sin(a),rnd(-4,4)),color:ink,age:0,life:rnd(.49,1.29)})
 }
 if(tracers.length>270)tracers.splice(0,tracers.length-270);
 tone(241,43,.48,.11);tone(4710,495,.57,.15,'noise')
}
function breakTarget(t,shot){
 if(t.dead)return;t.dead=true;const p=t.p;
 if(shot){response(p,1,'arc',true);award(p,900,'特別標的');tone(988,1482,.33,.074,'triangle')}
 if(stage===0){
  const pool=objects.filter(o=>!o.dead&&['cell','signal','car','ad','lamp'].includes(o.type)&&len(sub(o.p,p))<22);
  const target=pool.sort((a,b)=>len(sub(a.p,p))-len(sub(b.p,p)))[0];
  if(target){
   bolts.push({p,end:target.p,life:.39});
   hurt(target,target.p,0,sub(target.p,p),'arc')
  }
  sparks(p,32,true);zap(.73)
 }else if(stage===1){
  if(shot||t.id%3===0)burstSky(p,t.id,shot?69:36);
  else sparks(p,7);
  if(shot){
   for(let other of targets)if(!other.dead&&other.active&&len(sub(other.p,p))<4.93){
    other.life=min(other.life,time-special.start-other.delay+rnd(.08,.34));other.id=3
   }
  }
 }else if(stage===2){
  explode(p,shot?1.62:1.96,t.paint,'slam');
  for(let side of [-1,1])makeWreck('stone',t,p,add(mul(special.side,side*6),V(0,6)),.85,{heavy:true});
  if(!shot)charGround(p,2,6);cascade(p,t,shot?9.7:7.65);
  crunch(.8)
 }else{
  if(t.car)throwCar(t.car,p,mul(special.side,t.id%2?4:-4));
  sparks(p,19,true);explode(p,1.19,0x999fe4,'slam');
  if(!shot){charGround(p,1.4);cascade(p,t,6.8)}
 }
}
function tickDistrict(dt){
 if(!special)return;
 const {p,a,start,side,along}=special,u=time-start;
 if(!special.revealed&&u>.87){
  special.revealed=true;
  if(!power.every(x=>!x)){
   lastMsg=['空中軌道 ／ 放電ドローン','千灯祭 ／ 灯籠を狙え','荷役異常 ／ 落下注意','月蝕 ／ 重力反転'][stage];
   lockUntil=time+1.62;toast=1.73
  }
 }
 for(let t of targets){
  const s=u-t.delay;
  if(t.dead||s<0)continue;
  t.active=true;
  if(stage===0){
   t.p=add(t.origin,add(mul(side,sin(s*2+t.id)*1.22),add(V(0,-min(3.44,s*2.22)+.59*cos(s*3)),mul(along,-s*2.12))))
  }else if(stage===1){
   t.p=add(t.origin,add(V(0,s*t.rate),mul(side,1.32*sin(s+t.id))))
  }else if(stage===2){
   const fall=max(0,s-t.life+1.12);
   t.p=add(t.origin,add(V(0,-8.34*fall*fall),mul(side,.34*sin(3*s+t.id))))
  }else{
   const k=clamp((s-.39)/2.13),rise=k*k*(3-2*k),drop=clamp((s-t.life+.91)/.91);
   const goal=add(p,add(mul(side,5.48*sin(t.id*3.4+s*.93)),add(V(0,8.9+4.71*cos(t.id*2.2+s*.93)),mul(along,4.41*sin(t.id)))));
   t.p=mix(t.origin,goal,rise);t.p[1]=mix(t.p,V(t.p[0],.87,t.p[2]),drop*drop)[1]
  }
  if(s>=t.life)breakTarget(t,false)
 }
 for(let spark of tracers){spark.age+=dt;spark.p=add(spark.p,mul(spark.v,dt));spark.v[1]-=dt*6.2}
 tracers=tracers.filter(s=>s.age<s.life);
 targets=targets.filter(t=>!t.dead);
 if(u>9.3)clearEvent()
}
function renderDistrict(){
 zone=-1;batch=movable;
 if(stage===0){
  for(let j=0;j<4;j++){
   const a=j*PI/2,at=(x,y,z)=>rotate(V(-48+x,y,z),a);
   const live=special&&floor(special.sector/2)===j;
   const x=live?(time-special.start-2.2)*13:wrap(16*time+26+29*j,163)-38;
   monorail(at,a,x)
  }
 }
 if(!special)return;
 const {start,a,p,side}=special,u=time-start;
 if(stage===3&&u<6.82){
  for(let j=0;j<37;j++){
   const k=j*TAU/37+u*.51,r=8.8+sin(j*3+u);
   const pos=k=>add(p,add(V(0,13.6+r*sin(k)),mul(side,r*cos(k))));
   beam(pos(k),pos(k+.12),.132,0xdaeeff);
   glow(pos(k),1.47,0xb36dfd)
  }
 }
 for(let t of targets){
  if(!t.active||t.dead)continue;
  const q=t.p,s=u-t.delay;
  if(stage===0){
   const yaw=s*2.65+t.id;
   box(q,.73,.32,.68,0x29303a,yaw);
   box(add(q,V(0,-.13)),.44,.16,.59,0xbbffff,yaw);
   for(let h of [-1,1]){
    const end=add(q,rotate(V(h*.82),yaw));
    strut(q,end,.084,0xa3b6c7);pipe(end,.32,.16,0x477a8e);
    box(add(end,V(0,.12)),1.07,.053,.12,0xb8eeff,time*32)
   }
   glow(q,2.31,0x36baff)
  }else if(stage===1){
   postLantern(q,1.14);glow(q,2.2,0xff5721)
  }else if(stage===2){
   const tilt=.09*sin(s*2.39);
   box(q,2.62,2.2,4.7,t.paint,a,tilt);
   for(let j=-5;j<=5;j++){
    const edge=add(q,rotate(V(j*.212,0,2.38),a));
    box(edge,.065,1.83,.05,material(t.paint,.63),a,tilt)
   }
   for(let h of [-1,1]){
    const top=add(t.origin,mul(side,h*.93));top[1]=14.95;
    if(s<t.life-1.12)beam(top,add(q,add(mul(side,h*.93),V(0,.95))),.052,0x12191d);
    const lamp=add(q,rotate(V(h*1.11,.91,2.45),a));
    box(lamp,.23,.12,.1,hot,a);glow(lamp,.99,0xff6415)
   }
  }else{
   const angle=s*.71+t.id;
   if(t.car){
    box(q,2,.81,4.17,t.car.color,angle,angle*.49);
    const part=(x,y,z,width,h,l,col)=>{
     const b=angle*.49;
     box(add(q,rotate(V(x,y*cos(b)-z*sin(b),z*cos(b)+y*sin(b)),angle)),width,h,l,col,angle,b)
    };
    part(0,.61,-.16,1.72,.57,2.3,0x152439);
    part(0,.926,-.16,1.76,.112,2.3,t.car.color);
    part(0,-.07,-2.11,1.78,.12,.14,0xed2924);
    for(let s of [-1,1]){
     part(.68*s,.1,2.14,.41,.19,.1,0xd7ffff);
     for(let j of [-1,1])part(s*.91,-.39,j*1.28,.31,.65,.7,0x0a1117)
    }
   }else{
    box(q,1.15,1.15,1.15,0x514768,angle,s*1.18);
    box(q,1.23,.16,1.24,0xdebdff,angle,s*1.18)
   }
   glow(q,2.97,0xa665ff);
   if(!calm&&s>1&&s<4.1&&sin(t.id*31+s*6)>.78)electric(q,add(p,V(0,13.6)))
  }
 }
 batch=sparkles;
 for(let b of tracers){
  const c=material(b.color,1-b.age/b.life);
  beam(b.p,add(b.p,mul(b.v,-.132)),.076,c);puff(b.p,.66,c)
 }
 batch=movable
}
function weather(){
 if(calm)return;
 const g=pen,seed=k=>((sin(k*51.1282)*134935.3)%1+1)%1;
 const snow=stage===3,embers=stage===1;
 g.save();
 const count=(snow?320:embers?115:stage===0?326:175)*clamp(W*H/500000,.58,1.52);
 for(let i=1;i<count;i++){
  const r=seed(i+33),x0=seed(i*4.311)*W,y0=seed(i+42.45)*H;
  const speed=embers?-18-r*26:snow?23+r*55:500+r*620;
  const y=wrap(y0+time*speed,H+21)-10;
  const x=wrap(x0+(snow?29*sin(time*.88+i):time*(embers?11:-74))*r,W);
  if(embers||snow){
   g.globalAlpha=(snow?.74:.92)*r;
   disc(x,y,(.45+r*1.68)*(snow?1:.7),snow?'#fff6f5':'#ffa357')
  }else{
   g.globalAlpha=.034+r*.15;
   stroke('#bfe9f2',.55+r*.44,[x,y,x-1.5*r,y+4+11*r])
  }
 }
 g.restore()
}
