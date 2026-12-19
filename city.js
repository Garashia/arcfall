'use strict';
const SIDE=82+7*PI/2,LOOP=4*SIDE,wrap=(s,m)=>((s%m)+m)%m;
function track(s){
 const u=wrap(s,LOOP),q=floor(u/SIDE),d=u-q*SIDE,a=max(0,(d-82)/7);
 const p=d<=82?V(-48,2.45,41-d):V(-41-7*cos(a),2.45,-41-7*sin(a));
 return {p:rotate(p,q*PI/2),yaw:q*PI/2+a}
}
const objects=[],cars=[],lines=[],lamps=[],signals=[],stations=[];
let dirty=true;
const hot=0xffae21,blue=0x44ecff,rose=0xff2867,dark=0x0a0c21;
function object(type,p,ext,opts={}){
 const t={type,p,half:mul(ext,.5),dead:false,sector:-1,...opts};objects.push(t);return t
}
function nearest(p){
 let id=0,d=1e6;for(const s of stations){let k=hypot(p[0]-s.p[0],p[2]-s.p[2]);if(k<d){d=k;id=s.sector}}return id
}
function layout(){
 buildAtlas();zone=-1;
 batch=pavement;panel(V(),V(186),V(0,0,-186),0x080d21,3);pavement.send();batch=fixed;
 for(let q=0;q<4;q++){
  const rot=p=>rotate(p,q*PI/2);
  for(let j=0;j<2;j++){
   const z=districts[stage].wire[j],id=q*2+j,a=rot(V(-55.8,7.65,z)),b=rot(V(-40.2,7.65,z));
   const hub=object('hub',rot(V(-40.2,3.18,z)),V(1.64,2.35,1.64),{sector:id});stations.push(hub);
   const wire={type:'wire',a,b,sector:id,hub,points:[],ends:[]};
   for(let i=0;i<=24;i++){
    const t=i/24;wire.points.push(add(mix(a,b,t),V(0,-1.78*4*t*(1-t))))
   }
   lines.push(wire);
   for(let x of [-55.8,-40.2]){
    box(rot(V(x,3.93,z)),.28,7.86,.28,0x171221);
    box(rot(V(x,.78,z)),.5,1.55,.5,0x30314c);
    for(let k of [6.95,7.51])box(rot(V(x,k,z)),.34,.18,2.5,dark,q*PI/2);
    for(let u of [-1,0,1])box(rot(V(x,7.7,z+u)),.21,.47,.21,0x413957)
   }
  }
 }
 // Markings on all three streets and avenues.
 for(let q=0;q<2;q++){
  const ang=q*PI/2,rot=p=>rotate(p,ang);
  function paint(x,z,w,d,c){
   panel(rot(V(x,.026,z)),rot(V(w*.5)),rot(V(0,0,-d*.5)),c)
  }
  for(let x of [-96,-48,0,48,96]){
   for(let z of [-120,-72,-24,24,72,120]){
    for(let s of [-1,1]){
     paint(x+s*.16,z,.102,32,0xc57d29);
     paint(x+s*6.47,z,.115,32,0xc3bed3);
     for(let i=-2;i<=2;i++)paint(x+s*4.88,z+i*6,.1,2.6,0x9487a6);
     for(let j=-5;j<=5;j++)paint(x+j*1.11,z+s*14.6,.62,3.2,0x928b80);
     paint(x+s*3.21,z+s*12.2,5.96,.27,0xc9c4d6)
    }
   }
  }
 }
 for(let x of [-48,0,48])for(let z of [-48,0,48]){
  for(let q=0;q<4;q++){
   const ang=q*PI/2,at=(u,y,v)=>add(V(x,0,z),rotate(V(u,y,v),ang));
   const p=at(7.6,0,-7.64),head=at(3.6,4.68,-7.64);
   box(add(p,V(0,2.67)),.165,5.34,.165,0x212139);
   box(at(5.37,5.27,-7.64),4.7,.16,.16,0x393650,ang);
   const signal=object('signal',head,q%2?V(.56,1.48,.71):V(.71,1.48,.56),{ang,phase:q%2,sector:nearest(p)});
   signals.push(signal)
  }
 }
 for(let x=-72;x<=72;x+=48)for(let z=-72;z<=72;z+=48){
  if(stage===2&&abs(x)===72&&abs(z)===24){
   for(let q=0;q<3;q++){
    const p=V(x,.38,z+8*q-8);
    box(p,17.5,.94,5,0x252f38);box(add(p,V(0,.56)),16.8,.32,4.7,0x67432b);
    for(let j=0;j<3;j++){
     const sign=x<0?-1:1;
     const v=add(p,V(sign*(5-j*5.31),1.7));
     box(v,5.1,2.08,3.74,[0xb15322,0x23435b,0x236967][(q+j)%3]);
     box(add(v,V(0,.71)),5.16,.14,3.83,0xdee6d2)
    }
   }
   continue
  }
  box(V(x,.088,z),34,.176,34,0x414346);box(V(x,.183,z),33.5,.064,33.5,0x292931);
  for(let i=-14;i<=14;i+=3){
   panel(V(x+i,.223,z),V(.025),V(0,0,16.7),dark);
   panel(V(x,.222,z+i),V(16.7),V(0,0,.025),dark)
  }
  for(let q=0;q<4;q++){
   const ang=q*PI/2,at=(u,y,v)=>add(V(x,0,z),rotate(V(u,y,v),ang));
   let p=at(0,0,16);
   let sector=nearest(p);
   box(add(p,V(0,2.84)),.13,5.68,.13,0x141531);
   box(at(0,5.67,17),.15,.16,2.45,0x444563,ang);
   let light=object('lamp',at(0,5.57,17.98),q%2?V(1.8,.35,.6):V(.6,.35,1.8),{ang,sector});lamps.push(light);
   for(let i of [-1,1]){
    let c=at(3.82*i,.84,15.35);
    object('cell',c,V(1,1.4,1),{sector})
   }
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const px=x+7.14*i,pz=z+7.14*j,h=heightAt(px,pz),wood=stage===1||stage===3&&h<20;
   const p=V(px,h/2+.23,pz),sector=nearest(p),tile=wood?5:floor(rnd(0,5)),neon=pick([[0x53aabe,0xad3c26,0x8c7265],[0xe58d56,0xd95e34],[0x32958f,0xe9af68],[0x99849e,0xa2c0d0]][stage]);
   let tower=object('tower',p,V(13.9,h,13.9),{tile,h,sector,neon,hp:3,ads:[],color:wood?0x38211a:pick([0x192532,0x1c2531,0x111c25])});
   for(let q of [i<0?1:3,j<0?2:0]){
    const ang=q*PI/2,at=(u,y,v)=>add(V(px,0,pz),rotate(V(u,y,v),ang));
    const place=(u,y,v,w,l,t,idx)=>{
     tower.ads.push(object('ad',at(u,y,v),q%2?V(t,l,w):V(w,l,t),{w,l,t,idx,ang,sector,neon,tower}))
    };
    place(0,4.35,7.14,wood?6.78:10.81,1.19,.29,pick([10,11,13]));
    let idx=pick([6,8,9]);
    if(z===-24&&j===1&&q===0&&px>-80&&px<-50)idx=6;
    if(z===-24&&j===1&&q===0&&px>-45&&px<-18)idx=9;
    if(!wood&&h>16.7&&(q===0||q===2||rnd()<.37))place(0,10.64,7.28,9.77,9.86,.49,idx);
    if(stage===0&&h>36&&rnd()<.68)place(2.9,26.5,7.19,3.31,12,.29,pick([7,12]));
    if(q===1||q===3){
     // A vertical sign perpendicular to the facade with artwork on both sides.
     let zSize=wood?3.05:min(9.82,h-5.4),width=wood?1.07:2.04;let pos=at(4.31,4.2+zSize/2,8.16);
     const idx2=(px<-48&&z===24)?7:(px>-48&&z===24)?12:pick([7,12]);
     tower.ads.push(object('ad',pos,V(width,zSize,.33),{w:width,l:zSize,t:.33,idx:idx2,ang:0,sector,neon,tower}))
    }
   }
  }
 }
 // Silhouettes extending beyond the playable blocks.
 for(let q=0;q<4;q++)for(let i=-11;i<=11;i++){
  const p=rotate(V(i*11.9,0,-rnd(110,148)),q*PI/2),h=stage===1?rnd(9,31):stage===2?rnd(11,49):rnd(26,90),w=rnd(8,13);
  box(add(p,V(0,h*.5)),w,h,w,0x1f2d39);
  panel(add(p,rotate(V(0,h*.5,w*.507),q*PI/2)),rotate(V(w*.49),q*PI/2),V(0,h*.49),0xcfcfe7,1,floor(rnd(0,5)));
  box(add(p,V(0,h)),w+.1,.39,w+.1,pick([rose,blue]));
  box(add(p,V(0,h+3)),.25,6,.25,dark)
 }
 landmarkLayout();fixed.send();
 // Upload the eaves, balconies and cooling units once per district.
 batch=fronts;facadeRanges.length=0;lamps3d.length=0;
 for(let i=0;i<objects.length;i++){
  if(!['tower','cell','hub','signal','lamp'].includes(objects[i].type))continue;
  const start=batch.data.length/10;
  if(objects[i].type==='tower')streetFront(objects[i]);else streetFixture(objects[i]);
  facadeRanges.push({owner:i,start,count:batch.data.length/10-start})
 }
 fronts.send();
 const paints=[0xd9961b,0x762d29,0x204552,0xaaaab1,0x19222c,0xe5a118];
 for(let q=0;q<2;q++)for(let road of [-48,0,48])for(let s of [-1,1])for(let j=0;j<4;j++){
  let dist=12+48*j+rnd(-3.5,3.5);
  if(!q&&road===-48&&j===0)dist=s===1?-9:12;
  const car=object('car',V(),q?V(4.22,1.62,2.04):V(2.04,1.62,4.22),{road,s,q,dist,initial:dist,ang:q*PI/2+(s<0?PI:0),color:paints[(j+q+(s<0?2:0)+abs(road)/48)%paints.length]});cars.push(car)
 }
 traffic(0)
}
function traffic(dt){
 for(let t of cars){
  if(t.dead)continue;
  const pos=wrap(t.dist+96,192)-96,dx=wrap(-pos*t.s,48);
  const wait=(floor(time/6)+t.q)%2!==0||time%6>5;
  const following=cars.some(other=>t!==other&&!other.dead&&other.road===t.road&&other.q===t.q&&other.s===t.s&&wrap((other.dist-t.dist)*t.s,192)<6);
  if(!following&&!(wait&&dx>7.8&&dx<13.8))t.dist+=dt*t.s*(wait&&dx>=13.8&&dx<19?3.5:7.9);
  t.p=rotate(V(t.road-t.s*3.18,.87,wrap(t.dist+96,192)-96),t.q*PI/2)
 }
}
function architecture(){
 if(!dirty)return;dirty=false;batch=buildings;
 for(let o of objects){
  if(o.dead||o.type==='car')continue;
  const {p,h,ang:a,sector,neon}=o;
  const at=(x,y,z)=>add(p,rotate(V(x,y,z),a||0));
  zone=-1;
  switch(o.type){
   case 'tower':
    // Chamfered corners leave a shadow line between adjacent bays.
    for(let q=0;q<4;q++){
     const angle=q*PI/2,pos=(x,y,z)=>add(p,rotate(V(x,y,z),angle));
     const r=rotate(V(6.61),angle);
     panel(pos(0,0,6.95),r,V(0,h/2),o.color);
     panel(pos(6.78,0,6.78),rotate(V(.17,0,-.17),angle),V(0,h/2),material(o.color,1.63));
     windowWall(o,q)
    }
    box(at(0,h/2-.12,0),13.88,.24,13.88,o.color);
    zone=sector;
    if(h>18)box(at(0,h/2-.43,0),14.04,.091,14.04,neon);
    if(h>19)box(at(6.95,2.48,-6.95),.067,h-5,.067,neon);
    break;
   case 'ad':
    box(p,o.w+.24,o.l+.23,o.t,0x060a20,a);zone=sector;
    for(let d of [-1,1])panel(at(0,0,d*(o.t/2+.017)),rotate(V(o.w/2*d),a),V(0,o.l/2),0xffffff,1,o.idx);
    break;
  }
 }
 zone=-1;buildings.send();windows.send()
}
function glow(p,r,c){const old=batch;batch=sparkles;puff(p,r,c);batch=old}
function drawStreet(){
 batch=movable;zone=-1;
 fleet.length=0;
 for(let t of cars)if(!t.dead)queueCar(t,t.p,t.ang,0,0,1,true);
 for(let {dead,p,sector,phase,ang} of signals){
  if(dead||!power[sector]||dot(sub(p,cam),look)<-1)continue;
  let c=(floor(time/6)+phase)%2!==0?0:time%6>5?1:2;
  for(let j=0;j<3;j++){
   let pt=add(p,rotate(V(0,.46-.46*j,.297),ang)),color=[0xff1425,hot,0x16ff92][j];
   panel(pt,rotate(V(.186),ang),V(0,.181),j===c?color:0x292532,-1);
   if(c===j)glow(add(pt,rotate(V(0,0,.32),ang)),1.02,color)
  }
 }
 for(let t of lamps)if(!t.dead&&power[t.sector])glow(add(t.p,V(0,-.16)),2,stage===1?0xff9438:0xbcdfe0);
}
