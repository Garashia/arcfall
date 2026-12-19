'use strict';
const districts=[
 {name:'雨京中央',en:'UKYO CENTRAL',cue:'雨の高架街',haze:[.24,.43,.51],color:'#68e6ed',stores:['深夜食堂','雨京地下鉄','珈琲と音楽'],wire:[13,-13],seed:3127},
 {name:'朱灯小路',en:'SHUTO ALLEY',cue:'夕霧の門前町',haze:[.74,.327,.167],color:'#ff9a49',stores:['御茶処','京の銘菓','宵山小路'],wire:[11,-23],seed:41291},
 {name:'蒼潮埠頭',en:'AOSHIO WHARF',cue:'霧笛の貨物港',haze:[.154,.431,.437],color:'#57ebc4',stores:['貨物受付','連絡船桟橋','海上運送'],wire:[14,-19],seed:21392},
 {name:'雪華天街',en:'SEKKA HEIGHTS',cue:'雪の天文都市',haze:[.639,.478,.551],color:'#eccefe',stores:['雪華温泉','天体観測所','月夜庵'],wire:[12,-26],seed:76359}
];
let stage=clamp((Number(new URLSearchParams(location.search).get('stage'))||1)-1,0,3)|0;
let lamps3d=[];
function material(c,x){return mul(rgb(c),x)}
function strut(a,b,r,c){
 const d=mul(sub(b,a),.5),p=mix(a,b,.5),side=norm(V(-d[2],0,d[0]));
 panel(p,d,len(side)?mul(side,r):V(r),c);
 const cross=norm(V(side[2]*d[1],side[0]*d[2]-side[2]*d[0],-side[0]*d[1]));
 panel(p,d,len(cross)?mul(cross,r):V(0,0,r),material(c,.71))
}
function pipe(p,r,y,c,n=9){
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n,pt=(t,h)=>add(p,V(r*cos(t),h*y/2,r*sin(t)));
  quad(pt(a,1),pt(b,1),pt(b,-1),pt(a,-1),material(c,.72+.26*sin(a+.7)))
 }
}
function postLantern(p,size,blue=false){
 const paper=blue?0x9afcff:0xff9a41;
 pipe(p,size*.41,size*1.02,paper,8);
 for(let s of [-1,1])box(add(p,V(0,s*.56*size)),size*.57,size*.1,size*.57,0x17141b);
}
function tiledRoof(p,r,h,c,snow=false){
 const p0=(x,y,z,a)=>add(p,rotate(V(x,y,z),a));
 for(let q=0;q<4;q++){
  const a=q*PI/2;
  function line(k,f){
   const x=k*r,edge=abs(k)**4*.22*h;
   return p0(x*(1-f*.72),f*f*h+edge*(1-f),r*(1-f*.72),a)
  }
  for(let j=-4;j<4;j++){
   let x=j/4;
   for(let z=0;z<2;z++){
    const b=z*.5;
    quad(line(x,b+.5),line(x+.25,b+.5),line(x+.25,b),line(x,b),material(snow?0xbfc9d6:c,.7+.13*z+.09*cos(a)))
   }
   strut(line(x,0),line(x,.5),.039,snow?0x8595aa:0x47515b);
   strut(line(x,0),line(x+.25,0),.09,snow?0xd4dfe9:0x61615d)
  }
  strut(line(1,0),line(1,1),.136,snow?0xf5ede3:0x566269)
 }
 box(add(p,V(0,h*.95)),r*.57,h*.15,r*.57,c)
}
function pagoda(p,r,levels,snow){
 const at=y=>add(p,V(0,y));let y=0;
 for(let j=0;j<levels;j++){
  const w=r*(1-.103*j),h=w*.64;
  box(at(y+h*.5),w*1.3,h,w*1.3,0x392023);
  for(let q=0;q<4;q++){
   const a=q*PI/2;
   panel(add(at(y+h*.55),rotate(V(0,0,w*.656),a)),rotate(V(w*.57),a),V(0,h*.31),snow?0xbbeaff:0xffefcf,1,15);
   for(let s of [-1,1])box(add(at(y+h*.5),rotate(V(w*s*.64,0,w*.68),a)),.22,h,.22,0xa73414)
  }
  box(at(y+h),w*1.91,.34,w*1.91,0x431918);
  box(at(y+h-.34),w*1.69,.15,w*1.69,snow?0x90d6ff:0xff9137);
  tiledRoof(at(y+h+.19),w,w*.42,0x222636,snow);
  y+=h+w*.31
 }
 pipe(at(y+r*.6),.14,r*1.3,0x966747);
 for(let k=0;k<7;k++)box(at(y+r*(.2+k*.114)),r*(.22-k*.024),.13,r*(.22-k*.024),0xc69351)
}
function heightAt(px,pz){
 const inner=abs(px)<48&&abs(pz)<48;
 if(stage===1)return pick([7.7,8.6,10,11,12.4]);
 if(stage===2)return pick([8,11,13,17,21]);
 if(stage===3)return (inner&&abs(pz)<23)?9.4:pick([9,14,19,32,47,49]);
 return pick([24,31,38,45,56,67,74])
}
function streetFront(o){
 const {p,h,sector,neon}=o;
 const wood=stage===1||stage===3&&h<20;
 const sx=wrap(p[0],48)>24?3:1,sz=wrap(p[2],48)>24?0:2;
 zone=-1;
 if(wood){
  tiledRoof(V(p[0],h+.16,p[2]),7.7,2.12,0x24303b,stage===3);
  if(stage===3&&h===9.4)pagoda(V(p[0],h+1.82,p[2]),5.24,3,true)
 }else{
  box(add(p,V(0,h/2+.85)),8.62,1.7,9.03,0x1c2730);
  for(let j=0;j<3;j++)box(add(p,V(2.71*j-3,h/2+2.2,1.61)),2.06,1.15,2.61,0x283238);
  pipe(add(p,V(-2,h/2+3,1)),.085,6,0x293f4b,5);
  zone=sector;box(add(p,V(-2,h/2+6,1)),.23,.24,.23,0xff4433)
 }
 for(const q of [sx,sz]){
  const a=q*PI/2,at=(x,y,z)=>add(V(p[0],0,p[2]),rotate(V(x,y,z),a));
  const part=(x,y,z,w,v,d,c)=>box(at(x,y,z),w,v,d,c,a);
  zone=-1;
  // Overhanging eaves, copper gutters and recessed timber lattice shopfronts.
  part(0,3.31,7.37,14,.24,1.39,0x181d22);
  quad(at(-6.99,3.86,6.97),at(6.99,3.86,6.97),at(6.99,3.37,8.31),at(-6.99,3.37,8.31),stage===3?0xcbd5de:0x32343d);
  part(0,3.33,8.31,14,.14,.1,stage===3?0xdde3ea:0x4a4548);
  for(let i=-3;i<=3;i++)part(i*2.18,1.77,7.075,.107,3.2,.25,wood?0x361e18:0x26303c);
  for(let i of [-1,1]){
   part(i*1.92,1.34,7.105,.052,.67,.075,0xa69471);
   part(i*2.18,1.81,7.157,.053,3.05,.042,wood?0x934820:0x667982)
  }
  part(0,.241,7.18,13.3,.085,.58,0x454046);
  part(0,2.55,7.05,13.2,.058,.13,0x1d1d27);
  const levels=max(1,round((h-5)/3.55)),floorH=(h-5)/levels;
  const sill=wood?0x5c3022:0x344550;
  for(let j=0;j<levels;j++){
   const y=5.21+j*floorH;
   part(0,y+.104,7.118,13.57,.18,.45,sill);
   if(j%3===0)part(0,y-.16,7.056,13.44,.29,.16,0x111b21)
  }
  for(let x of [-6.54,-2.18,2.18,6.54]){
   part(x,5.12+(h-5)*.5,7.034,.18,h-5,.23,sill);
   if(!wood)part(x+.071,5.12+(h-5)*.5,7.167,.045,h-5,.085,0x50616a)
  }
  part(-6.76,3.25,7.19,.14,6.2,.13,0x604d41);
  if(wood){
   part(0,5.11,7.21,14,.21,.72,0x2c1615);
   part(0,5.88,7.5,14,.089,.12,0x8d4224);
   for(let i=-10;i<=10;i++)part(i*.655,5.49,7.48,.055,.82,.055,0x5a281e)
  }else{
   part(6.71,h/2,7.11,.34,h,.39,0x243541);
   for(let j=5.09;j<h-2;j+=2*floorH){
    part(0,j,7.041,13.89,.09,.18,0x495058);
    part(-4.97,j+.56,7.23,1.59,1.02,.5,0x47515a);
    part(-4.97,j+.6,7.51,1.3,.73,.12,0x13202c)
   }
  }
  zone=sector;
  part(0,3.14,7.9,12.76,.056,.049,wood?0xff994b:0xfbd8a1);
  if(wood||stage===0){
   for(let x of wood?[-5.5,-2.87,2.86,5.48]:[-5.23,5.23]){
    postLantern(at(x,2.64,7.98),.77,stage===3);lamps3d.push({p:at(x,2.64,8.34),owner:objects.indexOf(o)})
   }
  }
 }
 zone=-1
}
function gate(at,a,scale){
 const v=(x,y,z=0)=>at(x*scale,y*scale,z*scale),c=0xa82c16;
 const b=(x,y,w,h,d,col)=>box(v(x,y),w*scale,h*scale,d*scale,col,a);
 for(let s of [-1,1]){
  pipe(v(s*7.6,5.44),.55*scale,10.88*scale,c);
  pipe(v(s*7.6,.95),.62*scale,1.9*scale,0x171b21);
  for(let y of [2.04,8.06,10.03])pipe(v(s*7.6,y),.59*scale,.12*scale,0xf6b251);
  postLantern(v(s*5.94,7.47,.12),1.44)
 }
 b(0,8.66,19.24,.55,.56,c);b(0,10.41,21.1,.68,1.04,c);b(0,9.5,1.7,2.32,.68,0x382419);
 b(0,10.86,21.4,.32,1.45,0x18181d);
 for(let s of [-1,1]){
  strut(v(10.35*s,10.9),v(12.49*s,11.5),.24,0x261d21);
  strut(v(10.32*s,10.53),v(12.02*s,11.01),.23,c)
 }
 panel(v(0,9.481,.39),rotate(V(.7),a),V(0,1.05),0xffd88b,1,7)
}
function hoop(center,r,a,c,width,n=52){
 const pos=t=>add(center,rotate(V(r*cos(t),r*sin(t)),a));
 for(let i=0;i<n;i++)strut(pos(i*TAU/n),pos((i+1)*TAU/n),width,c)
}
function harbourCrane(at,a){
 const c=0xb65720;
 const part=(x,y,z,w,h,d,color)=>box(at(x,y,z),w,h,d,color,a);
 for(let s of [-1,1]){
  part(s*8.84,8.77,0,.74,17.54,.77,c);
  part(s*8.84,1.7,0,1.02,3.4,1.06,0x2f373c);
  strut(at(s*8.8,10,0),at(s*5.4,14.92,0),.28,c);
  strut(at(s*8.84,17.47,0),at(s*13.2,14.92,0),.082,0x76584c);
  part(s*8.8,17.69,0,.32,.42,.32,0xff3008)
 }
 part(0,14.85,0,27,.48,1.8,c);part(0,16.5,0,27,.21,1.6,0x402d27);
 for(let j=-13;j<13;j+=2)strut(at(j,15,.68),at(j+2,16.53,.68),.086,c);
 part(3.35,14.1,0,2.4,1.5,1.7,0xb9853e);part(3.35,14.16,.87,2.06,.89,.12,0xdaf9e6);
 for(let j of [-5,0,6])part(j,14.56,.69,1.3,.13,.22,0xc9ffff)
}
function skyRail(at,a){
 const b=(x,y,z,w,h,d,c)=>box(at(x,y,z),w,h,d,c,a);
 for(let s of [-1,1]){
  b(s*8.64,4.57,0,.85,9.14,1.25,0x233340);
  strut(at(s*8.6,6.45,0),at(s*6.16,9.02,0),.36,0x394a56)
 }
 b(0,9.46,0,41,1,3.49,0x1a2936);
 b(0,9.19,1.78,41,.14,.19,0x6b7277);
 b(0,9.68,1.78,41,.057,.04,0x4df3ff);
 b(0,10.06,0,41,.14,1.19,0x63717a);
 for(let i=-18;i<=18;i+=3){
  b(i,9.71,1.8,1.73,.18,.1,0x203845);
  b(i,9,1.68,.34,.26,.2,0xffb255)
 }
}
function landmarkLayout(){
 batch=fixed;zone=-1;
 for(let q=0;q<4;q++){
  const a=q*PI/2,at=(x,y,z=0)=>rotate(V(-48+x,y,z),a);
  if(stage===0){
   skyRail(at,a);
   for(let s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(8.1+j*.24);
    for(let i=0;i<28;i++){
     const z=-42+i*3,pt=u=>at(x,8.3+j*.53+1.5*cos(PI*u/12),u);
     strut(pt(z),pt(z+3),.025,0x13171c)
    }
   }
  }else if(stage===1){
   gate(at,a,1);
   gate((x,y,z)=>at(x,y,z-35),a,1.04);
   pagoda(at(0,0,-102),12,5,false);
   for(let k=0;k<3;k++){
    const y=7.22+k*1.04,z=-5-k*6;
    for(let i=-7;i<=7;i++){
     const height=y+i*i*.026;
     strut(at(i,height+.48,z),at(i+1,y+(i+1)**2*.026+.48,z),.022,0x161514);
     zone=q*2+1;postLantern(at(i,height,z),.65);zone=-1
    }
   }
  }else if(stage===2){
   harbourCrane(at,a);
   harbourCrane((x,y,z)=>at(x,y,z-36),a);
   // Shipping beacons and deck bollards at the water's edge.
   for(let s of [-1,1])for(let i=0;i<11;i++){
    const z=s*(9+i*3);
    box(at(-7.56,.53,z),.33,1.06,.33,0x364044);
    box(at(-7.56,1.11,z),.35,.102,.35,0xfa9e27)
   }
  }else{
   for(let j=0;j<2;j++){
    const p=at(0,14.6,-j*34);
    hoop(p,10.34,a,0x5d5869,.36);hoop(p,10,a,0xe6d6ff,.076);
    for(let side of [-1,1]){
     box(at(side*8.47,5.2,-j*34),1.03,10.4,1.06,0x464555);
     box(at(side*8.47,9.3,-j*34),1.17,.3,1.21,0xd3d5ff)
    }
   }
   pagoda(at(0,0,-103),12,6,true)
  }
 }
}
function monorail(at,a,offset){
 for(let j=-2;j<=2;j++){
  const x=j*9.78+offset;
  if(abs(x)>24)continue;
  const part=(u,y,z,w,h,d,c)=>box(at(x+u,y,z),w,h,d,c,a);
  part(0,11.43,0,9.49,2.38,2.64,0x899598);
  part(0,11.55,0,9.53,1.15,2.72,0x0c1b26);
  part(0,12.71,0,7.12,.24,2.05,0x4d5c6a);
  part(0,10.76,0,9.53,.16,2.72,0xc74924);
  for(let i=-4;i<=4;i++){
   const lamp=i===0||i===-1?0x597781:0xf8dfa6;
   for(let s of [-1,1])panel(at(x+i,11.61,1.371*s),rotate(V(.365),a),V(0,.36),lamp)
  }
  if(j===2)part(4.74,10.68,.89,.08,.24,.52,0xd7ffff)
 }
}

function streetLight(){
 // Light scattered by the damp air. Work only on sources close to the player.
 batch=sparkles;
 const night=stage===0,rust=stage===1;
 for(let t of lamps){
  if(t.dead||!power[t.sector])continue;
  const p=t.p,d=sub(p,cam);if(dot(d,d)>2490||dot(d,look)<0)continue;
  const c=rust?0xffad55:stage===3?0xa7c5ee:0x92d3e4;
  const base=V(p[0],.16,p[2]),r=mul(right,2.43),small=mul(right,.41);
  quad(sub(p,small),add(p,small),add(base,r),sub(base,r),c,8);
  panel(base,V(2.74),V(0,0,3.4),material(c,.217),4);
  panel(add(p,V(0,-.14)),mul(right,1.86),V(0,.076),material(c,.76),4)
 }
 for(const s of lamps3d){
  if(objects[s.owner].dead||!power[objects[s.owner].sector])continue;
  const d=sub(s.p,cam);if(dot(d,d)>1550||dot(d,look)<-.1)continue;
  puff(s.p,1.36,stage===3?0x285c6a:0x79310b);
  panel(V(s.p[0],.237,s.p[2]),V(1.27),V(0,0,1.48),stage===3?0x213443:0x361d0a,4)
 }
 if(stage!==3)for(let i=0;i<8;i++){
  const hub=stations[i],p=hub.p;
  if(dot(sub(p,cam),look)<0||len(sub(cam,p))>45)continue;
  // Slow-moving vapour drifting from the curb, independent of explosion smoke.
  const base=mix(p,lines[i].a,.11);
  for(let j=0;j<7;j++){
   const s=wrap(j/7+time*.22+i,1),a=s*2.26+i;
   const center=V(base[0]+.86*sin(a),.34+s*2.84,base[2]+.64*cos(a));
   puff(center,.53+1.03*s,material(night?0x7196a7:rust?0xad6948:0x70aba6,.47*sin(s*PI)),8.5)
  }
 }
 batch=movable
}

// Utility details live in the same immutable, per-owner ranges as the facades.
// They disappear on the first frame after impact, including in the wet pass.
function streetFixture(o){
 const {p,ang=0,sector}=o;
 const at=(x,y,z)=>add(p,rotate(V(x,y,z),ang));
 const piece=(x,y,z,w,h,d,c)=>box(at(x,y,z),w,h,d,c,ang);
 const steel=0x51616b,caseColor=0x1c2831;
 zone=-1;
 if(o.type==='cell'){
  const rings=[[-.63,.356],[-.595,.464],[-.478,.464],[-.467,.431],[-.38,.431],[-.363,.457],[.37,.457],[.384,.434],[.46,.434],[.478,.46],[.535,.46],[.651,.303],[.656,.0]];
  const colors=[steel,caseColor,steel,0xff7421,0x932615,0xd32021,0x932615,0xff7421,steel,caseColor,0x8f2215,steel];
  for(let i=0;i<12;i++){
   const point=(k,j)=>{
    const [y,r]=rings[j],a=(k+.5)*TAU/12;
    return at(r*cos(a),y,r*sin(a))
   };
   for(let j=0;j<colors.length;j++){
    const c=colors[j],light=.82+.19*cos(i*TAU/12);
    quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),material(c,light),c===0xff7421?0:-2)
   }
  }
  for(let s of [-1,1]){
   piece(s*.163,.671,0,.113,.101,.172,s===1?hot:caseColor);
   const i=V(.165*s),u=V(0,.183);
   panel(at(0,.026,.451*s),i,u,0xf5eabd,1,14);
   panel(at(.451*s,.026,0),V(0,0,.165*s),u,0xf5eabd,1,14)
  }
 }else if(o.type==='hub'){
  piece(0,0,0,1.485,2.18,1.485,caseColor);
  for(let s of [-1,1]){
   piece(0,s*.927,0,1.625,.147,1.625,0xe17919);
   piece(0,s*1.063,0,1.667,.064,1.667,steel);
   for(let j of [-1,1])piece(s*.706,0,j*.706,.198,1.91,.198,steel);
   pipe(at(s*.426,1.252,0),.093,.311,0x63818b,7);
   for(let j=0;j<3;j++)pipe(at(s*.426,1.15+.109*j,0),.158,.041,0x849eaa,7)
  }
  for(let j=0;j<4;j++){
   const angle=j*PI/2;
   const loc=(x,y,z)=>add(p,rotate(V(x,y,z),angle));
   zone=sector;
   panel(loc(0,.036,.793),rotate(V(.604),angle),V(0,.665),0xffffff,1,14);
   zone=-1;
   for(let h of [-.82,-.752,.79])panel(loc(0,h,.751),rotate(V(.511),angle),V(0,.019),steel,-2)
  }
 }else if(o.type==='signal'){
  piece(0,0,0,.58,1.433,.51,0x141823);
  for(let s of [-1,1])piece(s*.296,0,0,.048,1.422,.511,0xcd7b21);
  for(let y of [-.46,0,.46]){
   panel(at(0,y,.276),rotate(V(.219),ang),V(0,.214),0x111621,-1);
   for(let i=0;i<8;i++){
    const pt=(k,z)=>at(.221*cos(PI*k/8),y+.218*sin(PI*k/8),z);
    quad(pt(i,.256),pt(i+1,.256),pt(i+1,.493),pt(i,.493),0x263138,-2)
   }
  }
 }else{
  piece(0,.061,0,.643,.17,1.59,caseColor);
  for(let s of [-1,1])piece(s*.281,-.054,0,.053,.122,1.52,steel);
  zone=sector;piece(0,-.076,0,.494,.084,1.515,stage===1?0xffad65:0xbfefff)
 }
 zone=-1
}

