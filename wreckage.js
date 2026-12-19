'use strict';
// Only large, readable parts use swept contact tests. Small glass chips are cosmetic.
let wrecks=[],burns=[],fissures=[],overloads=[],ripples=[],impact=null,hitStopUntil=0;
const xz=v=>V(v[0],0,v[2]);
function clearWrecks(){
 wrecks=[];burns=[];fissures=[];overloads=[];ripples=[];impact=null;hitStopUntil=0
}
function response(p,force,kind='fire',direct=false){
 const volume=clamp(20/(len(sub(cam,p))+1),.12,1),weight=force*volume;
 if(direct){
  impact={p,kind,start:time,force};
  if(!calm){slow=.052+min(.039,.025*weight);hitStopUntil=time+.43}
 }
 if(calm)return;
 if(weight>.85&&time>hitStopUntil&&kind==='slam'){slow=.048;hitStopUntil=time+.5}
 shake=max(shake,min(.128,weight*.061));
 shock=max(shock,min(.11,weight*.062));
 if(weight>.31){
  ripples.push({p,start:time,weight,kind});
  if(ripples.length>6)ripples.shift()
 }
}
function glassSound(vol){
 tone(6700,1450,.235,.18*vol,'noise');
 for(let i=0;i<7;i++){
  const f=pick([911,1392,2772,4870,6205])*rnd(.87,1.16);
  tone(f,f*.86,rnd(.17,.48),.027*vol,'sine',i*rnd(.027,.08))
 }
}
function crunch(vol){
 tone(113,28,.77,.31*vol,'sine');tone(720,85,1.23,.46*vol,'noise');
 tone(1280,216,.26,.1*vol,'triangle',.022);
 for(let i=0;i<3;i++)tone(rnd(1400,3400),190,.36,.128*vol,'noise',.095+i*rnd(.09,.18))
}
function charGround(p,r,life=4){
 if(burns.length>36)burns.shift();
 burns.push({p:V(p[0],.057,p[2]),r,life,start:time,tick:time})
}
function spray(p,normal,count,c,force=1){
 const n=norm(normal);
 for(let j=0;j<count;j++){
  const v=add(mul(n,rnd(3,14)*force),V(rnd(-8,8),rnd(-5,10),rnd(-8,8)));
  particle('glass',p,v,rnd(.68,2),rnd(.045,.205),pick([c,0xb9f6ff,0x40769b,0x99ecff,0xffffff]))
 }
}
function trails(p,k){
 // Bright heads with smoke fragments left behind on a ballistic path.
 for(let i=0;i<floor(8*k);i++){
  const a=TAU*(i+rnd(-.22,.22))/floor(8*k),v=rnd(4.7,12.6);
  particle('comet',p,V(cos(a)*v,rnd(4,16),sin(a)*v),rnd(.53,1.36),rnd(.09,.19),0xff9a16)
 }
}
function makeWreck(kind,t,p,v,r,props={}){
 if(wrecks.length>=84){
  const j=wrecks.findIndex(a=>a.kind==='panel'||a.rest);
  if(j<0)return;wrecks.splice(j,1)
 }
 wrecks.push({kind,t,p,v,r,age:0,life:5,yaw:t.ang||0,pitch:0,spin:rnd(-3,3),tumble:rnd(-6,6),
  trail:0,rest:false,bounces:0,hit:null,...props})
}
function throwCar(t,where,dir){
 const normal=norm(xz(dir)),nose=rotate(V(0,0,1),t.ang);
 const side=clamp(dot(sub(t.p,where),rotate(V(1),t.ang)),-1,1);
 const push=add(add(mul(normal,8.5),mul(nose,3.8)),rotate(V(side*6),t.ang));
 const v=add(push,V(0,rnd(13.1,14.6)));
 makeWreck('car',t,t.p,v,.85,{spin:side*3.22+rnd(-.65,.65),tumble:(dot(normal,nose)>0?-1:1)*rnd(3.8,5.4),life:7});
 for(let s of [-1,1]){
  makeWreck('door',t,add(t.p,rotate(V(s,.16),t.ang)),add(mul(v,.58),rotate(V(6*s,rnd(1,7),rnd(-3,3)),t.ang)),.26,{life:3.5});
  makeWreck('wheel',t,add(t.p,rotate(V(.96*s,0,1.34),t.ang)),add(mul(v,.65),rotate(V(4*s,rnd(-1,5),rnd(-5,6)),t.ang)),.33,{life:4})
 }
 spray(add(t.p,V(0,.86)),norm(dir),23,0x4fc9ff);
 crunch(.6*clamp(20/len(sub(cam,t.p)),.14,1))
}
function throwCell(t,dir){
 const out=norm(xz(dir));
 const v=add(mul(out,rnd(8,11)),V(rnd(-3,3),rnd(6,9),rnd(-3,3)));
 makeWreck('cell',t,t.p,v,.53,{spin:rnd(-6,6),tumble:rnd(6,13),life:3.6});
 tone(405,1330,.58,.038,'triangle')
}
function breakSign(t,p,weak=false){
 const side=rotate(V(1),t.ang),normal=rotate(V(0,0,1),t.ang);
 const n=mul(normal,dot(normal,sub(cam,t.p))<0?-1:1);
 const outward=dot(n,sub(t.p,t.tower.p))<-.3?mul(n,-1):n;
 const w=t.w,h=t.l,cols=clamp(Math.ceil(w/2.9),2,5),rows=clamp(Math.ceil(h/2.8),1,5);
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const u=(i+.5)/cols,v=(j+.5)/rows;
  const q=add(t.p,add(mul(side,(u-.5)*w),V(0,(.5-v)*h)));
  const radial=sub(q,p),distance=len(radial),force=1.2/(1+distance*.22);
  const vel=add(mul(outward,(weak?4:8)*force+rnd(.25,2.9)),add(mul(norm(radial),2.85),V(0,rnd(.6,5.4))));
  makeWreck('panel',t,q,vel,.45,{uv:{u:i/cols,v:j/rows,sw:1/cols,sh:1/rows},
   width:w/cols,height:h/rows,delay:min(.38,distance*.036),glitter:power[t.sector],life:rnd(2.2,3.9),
   tumble:rnd(-3,3),spin:dot(side,radial)*.76+rnd(-.95,.95),heavy:!weak&&w*h/(cols*rows)>2.4})
 }
 spray(p,outward,weak?9:39,t.neon);
 if(!weak)glassSound(clamp(24/len(sub(cam,p)),.1,1))
}
function wallHit(t,p){
 const local=sub(p,t.p),a=round(atan2(-local[0],local[2])/(PI/2))*PI/2;
 const normal=rotate(V(0,0,1),a),side=rotate(V(1),a);
 const at=add(t.p,add(mul(normal,7.033),add(mul(side,clamp(dot(local,side),-5.4,5.4)),V(0,clamp(local[1],1.65-t.h*.5,t.h*.5-1.65)))));
 const cracks=[];
 for(let i=0;i<14;i++){
  const q=TAU*i/14,spoke=add(mul(side,cos(q)),V(0,sin(q)));
  cracks.push({rim:add(at,mul(spoke,rnd(.82,1.6))),end:add(at,mul(spoke,rnd(1.4,3.4)))})
 }
 fissures.push({at,t,cracks,normal,start:time,next:time});
 spray(at,normal,25,0x919bb2);crunch(.7*clamp(24/len(sub(cam,p)),.14,1));
 for(let i=0;i<4;i++){
  makeWreck('stone',t,at,add(mul(normal,rnd(3,7)),V(rnd(-3,3),rnd(1,7),rnd(-3,3))),rnd(.34,.74),{heavy:true})
 }
}
function dropTower(t,p,dir){
 // The struck level gives way first. The upper stack tips towards the breach.
 const normal=norm(xz(sub(p,t.p))),n=Math.ceil(t.h/3.85),step=t.h/n;
 const split=clamp(floor((p[1]-.23)/step),0,n-1);
 const fall={t,start:time,split,n,step,normal,p,levels:[]};
 fallen.push(fall);
 for(let j=0;j<n;j++){
  const phase=j>=split?(j-split)*.048:(split-j)*.103;
  const drop=.2+phase+.12*(n-j)/n;
  const h=(j+.5)*step;
  fall.levels.push({h,drop,end:drop+sqrt(h/13),twist:rnd(-.17,.17),tilt:rnd(-.21,.21),done:false})
 }
 for(let ad of t.ads)if(!ad.dead){ad.dead=true;if(len(sub(ad.p,cam))<52)breakSign(ad,ad.p,true)}
 for(let i=0;i<6;i++){
  const out=rotate(normal,rnd(-1.35,1.35));
  const origin=add(V(t.p[0],clamp(p[1]+rnd(-4,4),2,t.h),t.p[2]),mul(out,6.4));
  makeWreck('stone',t,origin,add(mul(out,rnd(3,9)),V(0,rnd(2.5,8))),rnd(.74,1.15),{heavy:true,life:6.8})
 }
 tone(64,29,1.76,.26,'triangle');tone(1228,44,1.92,.35,'noise')
}
function contact(a,b,move){
 if(!a.heavy&&a.kind!=='car'&&a.kind!=='cell')return;
 let near=2,first;
 for(const t of objects){
  if(t.dead||t===a.t||t===a.hit||t===a.t.tower)continue;
  if(t.type==='tower'&&a.kind!=='car'&&a.kind!=='cell')continue;
  if(abs(a.p[0]-t.p[0])>t.half[0]+a.r+.45||abs(a.p[2]-t.p[2])>t.half[2]+a.r+.45)continue;
  const f=intersects(a.p,move,t,a.r);
  if(f<0||f>=near)continue;
  near=f;first=t
 }
 if(!first)return;
 const p=mix(a.p,b,near);
 a.hit=first;hurt(first,p,0,a.v,'debris');
 if(first.type==='tower'||a.kind==='cell'){
  a.v=V(-a.v[0]*.33,max(1,a.v[1]*.19),-a.v[2]*.33);
  if(a.kind==='cell')land(a,p)
 }else a.v=mul(a.v,.71)
}
function land(a,p){
 const major=a.kind==='car'||a.kind==='cell',hard=len(a.v)>5;
 if(major&&a.bounces===0){
  const force=a.kind==='car'?1.76:1.42;
  explode(p,force,a.t.color||rose,'slam');charGround(p,force*1.2,5);
  spray(p,up,12,a.t.color||rose);cascade(p,a.t,7.8);
  if(a.kind==='cell'){a.life=0;return}
 }else if(a.bounces===0&&hard){
  sparks(p,a.kind==='stone'?9:4);
  if(a.kind==='stone')dust(p,1.15);
  if(a.kind==='panel'&&a.heavy)spray(p,up,5,blue);
  if(rnd()<.25)tone(a.kind==='panel'?2430:380,120,.29,.075*clamp(14/len(sub(p,cam)),.1,1),'noise')
 }
 a.bounces++;
 a.v=V(a.v[0]*.66,abs(a.v[1])*(a.kind==='wheel'?.64:.34),a.v[2]*.66);
 a.spin*=.56;a.tumble*=.51;
 if(a.v[1]<1.25||a.bounces>3){a.rest=true;a.pitch=round(a.pitch/PI)*PI+(a.kind==='panel'?PI/2:0);a.p[1]=a.kind==='panel'?.15:a.r}
}
function dust(p,r){
 for(let i=0;i<6;i++){
  const a=rnd(0,TAU);
  particle('smoke',p,V(4*cos(a),rnd(.95,3.76),4*sin(a)),rnd(1.3,2.5),r*rnd(.8,1.5),0x83707a)
 }
}
function updateWrecks(dt){
 ripples=ripples.filter(a=>time-a.start<.36);
 if(impact&&time-impact.start>.31)impact=null;
 for(let e of overloads){
  if(time>e.at&&!e.done){e.done=true;if(!e.t.dead)hurt(e.t,e.t.p,0,sub(e.t.p,e.from),'arc')}
 }
 overloads=overloads.filter(e=>time<e.at+.1);
 for(let a of wrecks.slice()){
  if(a.rest){a.age+=dt;continue}
  if(a.delay>0){a.delay-=dt;continue}
  a.age+=dt;a.yaw+=a.spin*dt;a.pitch+=a.tumble*dt;
  a.v[1]-=dt*17.6;
  const move=mul(a.v,dt),next=add(a.p,move);
  if(len(a.v)>3)contact(a,next,move);
  a.p=next;
  if(a.p[1]<a.r&&a.life>0){a.p[1]=a.r;land(a,a.p)}
  if(!a.bounces&&(a.kind==='car'||a.kind==='cell')&&a.trail<=time){
   a.trail=time+.044;
   particle('smoke',a.p,V(0,1.36),.92,.93,0x3f3546);
   particle('flame',a.p,V(0,2.26),.32,.77,0xff7722);
   sparks(a.p,2)
  }
 }
 wrecks=wrecks.filter(a=>a.life>a.age);
 for(const f of fallen){
  const elapsed=time-f.start;
  if(elapsed>5)continue;
  for(let j=0;j<f.n;j++){
   const l=f.levels[j];
   if(l.done||elapsed<l.end)continue;
   l.done=true;
   const pos=add(V(f.t.p[0],1.26,f.t.p[2]),mul(rotate(f.normal,rnd(-.88,.88)),6.75));
   dust(pos,2.19);sparks(pos,13);response(pos,.8,'slam');
   if(j%3===0||j===f.n-1){
    crunch(clamp(17/len(sub(cam,pos)),.1,.75));cascade(pos,f.t,5.86);
    explode(pos,j===f.n-1?1.58:1.05,0x5c556f,'slam')
   }
  }
 }
 for(let a of fissures){
  if(a.t.dead||time-a.start>4||time<a.next)continue;
  a.next=time+.13;
  particle('smoke',add(a.at,a.normal),V(0,2),1.68,1.33,0x403547);
  particle('flame',add(a.at,mul(a.normal,.38)),V(0,1.56),.59,.79,0xff6822)
 }
 fissures=fissures.filter(f=>!f.t.dead);
 for(let b of burns){
  if(b.tick>time||time-b.start>b.life||len(sub(cam,b.p))>51)continue;
  b.tick=time+rnd(.073,.143);
  const p=add(b.p,V(rnd(-.5,.5)*b.r,.16,rnd(-.5,.5)*b.r)),u=1-(time-b.start)/b.life;
  particle('flame',p,V(.3,rnd(1.6,3.2),0),.63,b.r*.68*u,0xff5911);
  particle('smoke',p,V(.42,rnd(1.87,3.14),.15),2,b.r*.66*u,0x2e2337)
 }
}

// Local coordinates keep each moving part aligned with its own rotating frame.
function axesOf(a){
 const c=cos(a.pitch),s=sin(a.pitch);
 return [rotate(V(1),a.yaw),rotate(V(0,c,s),a.yaw),rotate(V(0,-s,c),a.yaw)]
}
function drawWrecks(){
 batch=movable;zone=-1;
 for(let a of wrecks){
  if(dot(sub(a.p,cam),look)<-5)continue;
  const [i,j,k]=axesOf(a),p=a.p,q=clamp((a.life-a.age)*3);
  const at=(x,y,z)=>add(add(p,mul(i,x)),add(mul(j,y),mul(k,z)));
  const part=(x,y,z,w,h,d,c)=>box(at(x,y,z),w*q,h*q,d*q,c,a.yaw,a.pitch);
  const paint=a.bounces?0x432935:a.t.color;
  switch(a.kind){
   case 'car':
    queueCar(a.t,p,a.yaw,a.pitch,a.bounces?2:1,q);
    if(!a.bounces)glow(at(0,.26,1.8),1.89,0xff5b16);
    break;
   case 'door':
    part(0,0,0,.12,.65,1.23,paint);for(let s of [-1,1])part(0,.49,s*.571,.084,.47,.071,0x263149);
    part(0,.74,0,.1,.07,1.27,paint);break;
   case 'wheel':{
    const pt=(n,r,x)=>at(x*q,r*q*cos(n*PI/6),r*q*sin(n*PI/6));
    for(let n=0;n<12;n++){
     quad(pt(n,.335,-.116),pt(n+1,.335,-.116),pt(n+1,.335,.116),pt(n,.335,.116),0x171c22);
     for(let side of [-1,1]){
      let x=.116*side,hub=pt(0,0,x);
      quad(pt(n,.335,x),pt(n+1,.335,x),pt(n+1,.216,x),pt(n,.216,x),0x0f1219);
      quad(pt(n,.216,x),pt(n+1,.216,x),hub,hub,n%2?0x485460:0x222e37,-2)
     }
    }
    break
   }
   case 'stone':{
    const r=a.r*q;
    const chips=[at(.95*r,-.13*r,.01*r),at(.27*r,.18*r,1.02*r),at(-.86*r,-.19*r,.63*r),at(-.96*r,.19*r,-.68*r),at(.31*r,-.33*r,-.95*r)];
    const crown=at(.31*r,.87*r,.16*r),base=at(-.26*r,-.78*r,.07*r);
    for(let v=0;v<5;v++){
     const b=chips[v],c=chips[(v+1)%5];
     quad(b,c,crown,crown,v%2?0x595459:0x464552);
     quad(c,b,base,base,v%2?0x282937:0x38303b)
    }
    break
   }
   case 'cell':{
    const pt=(n,r,y)=>at(r*q*cos(TAU*n/10),y*q,r*q*sin(TAU*n/10));
    for(let n=0;n<10;n++){
     quad(pt(n,.45,.57),pt(n+1,.45,.57),pt(n+1,.45,-.58),pt(n,.45,-.58),0xb52425,-2);
     for(let s of [-1,1]){
      const hub=at(0,.646*s*q,0);
      quad(pt(n,.45,.57*s),pt(n+1,.45,.57*s),hub,hub,0x33313b,-2);
      quad(pt(n,.463,.48*s),pt(n+1,.463,.48*s),pt(n+1,.463,.39*s),pt(n,.463,.39*s),0xff8022)
     }
    }
    glow(at(0,-.63,0),1.4,0xff7305);break
   }
   case 'panel':{
    const hw=a.width*.49*q,hh=a.height*.49*q;
    const light=(a.glitter?.92:.28)*max(.11,1-a.age*.66);
    quad(at(-hw,hh,0),at(hw,hh,0),at(hw,-hh,0),at(-hw,-hh,0),[light,light,light],1,a.t.idx,a.uv);
    beam(at(-hw,hh,0),at(hw,hh,0),.052,a.age<.42?0xffcf76:0x384963);
    if(a.age<.31)beam(at(-hw,hh,0),at(-hw,-hh,0),.041,0x7cffff);
    break
   }
  }
 }
 for(let f of fissures){
  for(let j=0;j<f.cracks.length;j++){
   const n=f.cracks[j],b=f.cracks[(j+1)%f.cracks.length];
   quad(f.at,n.rim,b.rim,f.at,0x070817);
   const s=add(n.rim,mul(f.normal,.025));
   beam(s,n.end,.074,0x08091b);
   beam(s,add(b.rim,mul(f.normal,.025)),.065,time-f.start<3?0xff4713:0x64283a)
  }
 }
 for(let b of burns){
  if(dot(sub(b.p,cam),look)<-3)continue;
  const r=b.r;
  batch=gas;
  panel(b.p,V(r*1.65),V(0,0,r*1.51),0x080814,7);
  batch=movable
 }
 for(let f of fallen){
  const {t,levels,start,normal,n,step}=f;
  if(dot(sub(t.p,cam),look)<-13)continue;
  const elapsed=time-start;
  for(let l of levels){
   if(l.done)continue;
   const k=clamp((elapsed-l.drop)/(l.end-l.drop)),slide=k*k;
   const a=l.twist*k,tilt=l.tilt*k-normal[2]*k*.14;
   const center=add(V(t.p[0],.23+l.h*(1-slide),t.p[2]),mul(normal,(1+4.7*l.h/t.h)*slide));
   const [ix,iy,iz]=axesOf({pitch:tilt,yaw:a});
   box(center,13.81,step,13.81,0x18162c,a,tilt);
   box(add(center,mul(iy,step/2)),14.03,.22,14.03,k>.035&&k<.42?0xe46339:0x473e5b,a,tilt);
   const dirs=[iz,ix,mul(iz,-1),mul(ix,-1)];
   for(let j=0;j<4;j++){
    const p=add(center,mul(dirs[j],6.945)),r=mul(dirs[(j+1)%4],6.72),u=mul(iy,step*.433);
    quad(sub(add(p,u),r),add(add(p,u),r),add(sub(p,u),r),sub(sub(p,u),r),k<.04?0x443b3d:0x322629,1,t.tile,{u:0,v:(floor(l.h/step)%5)/5,sw:1,sh:.2})
   }
  }
  // The footprint fills only as the floors actually reach the ground.
  const settled=levels.filter(l=>l.done).length;
  if(!settled)continue;
  const pile=min(1,settled/4);
  for(let j=-2;j<=2;j++){
   const seed=t.p[0]+j*47.77;
   const at=(x,y,z)=>V(t.p[0]+x,.21+y*pile,t.p[2]+z);
   box(at(j*2.4,.27,0),2.79,.82*pile,10.5,0x38343a,j*.136,j*.089*pile);
   box(at(j*1.67,.86,j*2.12),3.95,1.17*pile,3.51,0x49464a,j*.6,j*.316*pile);
   for(let s of [-1,1]){
    const angle=sin(seed*s);
    box(at(j*2.25,.91,s*4.85),2.6,.39*pile,2.76,0x605956,angle*.86,angle*pile);
    box(at(j*2.16,1.28,s*3.91),.18,.19,3.12,0x392921,angle,.91*pile*angle)
   }
  }
 }
 for(const e of overloads){
  if(time<e.at-.31)continue;
  const head=e.w.ends[e.end].at(-1).p;
  const target=mix(head,e.t.p,clamp(1+(time-e.at)/.27));
  electric(head,target);glow(target,1.32,0x16daff)
 }
}
function cascade(p,source,reach){
 for(let t of objects){
  if(t===source||t.dead||t.type==='tower')continue;
  const gap=len(sub(t.p,p));if(gap>reach)continue;
  const at=time+.09+gap*.041;
  if(!events.some(e=>e.t===t&&e.at<=at))events.push({t,at,from:p})
 }
}
function shortCircuit(w,p){
 // Follow a car while it is within arcing distance, or bridge to a nearby cell.
 const center=mix(w.a,w.b,.5);
 const candidates=objects.filter(t=>!t.dead&&['car','cell'].includes(t.type)&&len(xz(sub(t.p,center)))<13.7);
 const rank=t=>len(xz(sub(t.p,center)))+(t.type==='car'?0:7);
 candidates.sort((a,b)=>rank(a)-rank(b));
 const t=candidates[0];
 if(t){
  const end=len(sub(t.p,w.a))<len(sub(t.p,w.b))?0:1;
  overloads.push({w,t,end,from:p,at:time+.54});
  tone(220,1730,.58,.038,'triangle',.07)
 }
 events.push({at:time+.164,station:w.hub});
}

