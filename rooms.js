'use strict';
// The three depth layers use the same room coordinates. The wall and the two
// cutouts are sampled at different ray intersections, never scrolled by time.
const roomTexture=tex();
function furnish(){
 const page=document.createElement('canvas');page.width=2048;page.height=1536;
 const g=page.getContext('2d'),ink='#15171d',bronze='#795036';
 let seed=1931;const r=()=>((seed=seed*16807%2147483647)/2147483647);
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function disc(x,y,w,h,c,ang=0){
  g.beginPath();g.ellipse(x,y,w,h,ang,0,TAU);g.fillStyle=c;g.fill()
 }
 function fade(x,y,w,h,a,b){
  const c=g.createLinearGradient(x,y,x,y+h);c.addColorStop(0,a);c.addColorStop(1,b);rect(x,y,w,h,c)
 }
 function pool(x,y,size,hue){
  const c=g.createRadialGradient(x,y,0,x,y,size);c.addColorStop(0,hue);c.addColorStop(1,'#ffdd9800');
  rect(x-size,y-size,size*2,size*2,c)
 }
 function card(i,row){
  g.restore();g.save();g.translate(i*512,row*512);
  g.beginPath();g.rect(0,0,512,512);g.clip()
 }
 function shelves(x,y,n,w,bottles){
  const step=63;
  rect(x-6,y-7,w+12,n*step+9,ink);
  for(let j=0;j<n;j++){
   const top=y+j*step;
   fade(x,top,w,step-6,bottles?'#ffd88b':'#667078','#392723');
   for(let k=4;k<w-20;k+=bottles?21:16){
    let h=r()*22+26,c=['#2e3332','#562b19','#426366','#9f834d','#302628'][floor(r()*5)],b=top+step-6;
    if(r()<.16)continue;
    rect(x+k,b-h,13,h,c);
    if(bottles){rect(x+k+4,b-h-10,5,11,c);rect(x+k+1,b-h+9,11,13,'#dbc695')}
    else rect(x+k+2,b-10,9,3,'#c9c9be')
   }
   rect(x,top+step-6,w,2,'#cca065')
  }
 }
 function pendant(x,y,w,col){
  rect(x-2,0,4,y,ink);disc(x,y+6,w*.25,12,'#fff9d3');
  disc(x,y,w,w*.48,'#30242a');disc(x,y+5,w*.94,5,col);
  pool(x,y+24,81,'#ffcb694d')
 }
 function plant(x,y,h){
  rect(x-21,y-40,42,40,'#463233');rect(x-24,y-43,48,8,bronze);rect(x-2,y-h,4,h-43,'#332926');
  for(let i=0;i<32;i++)disc(x+(r()-.5)*60,y-h+r()*(h-54),7,15+r()*13,i%2?'#263432':'#112520',r()*2.9)
 }
 function display(x,y,w){
  rect(x-4,y,8,37,ink);rect(x-w/2-4,y-w*.6-4,w+8,w*.6+8,ink);
  fade(x-w/2,y-w*.6,w,w*.6,'#244559','#70d6e6');
  for(let i=0;i<6;i++)rect(x-w*.43,y-w*.55+i*7,w*(.2+r()*.6),3,'#d3ffffbb')
 }
 for(let i=0;i<4;i++){
  const bar=i===0,wood=i===1,work=i===2;
  const lamp=bar||wood?'#ffdf94':'#baffff';
  card(i,0);
  fade(0,0,512,512,bar?'#bc6f36':wood?'#ffb862':work?'#8dbdc5':'#e7cdb1','#392c2c');
  for(let x=2;x<512;x+=wood?24:64)rect(x,0,3,512,'#131c252c');
  for(let x of [95,285,461])pool(x,33,200,wood||bar?'#ffdd96cd':'#fffddd9a');
  rect(0,440,512,72,ink);rect(0,453,512,3,bronze);
  if(bar){
   shelves(25,90,4,201,true);shelves(282,90,4,201,true);
   rect(0,341,512,77,'#65372b');rect(0,341,512,7,lamp);
   for(let x=0;x<512;x+=64)rect(x,349,3,69,ink)
  }else if(wood){
   for(let j=0;j<3;j++){
    const a=j*157+22;
    rect(a,51,153,401,'#462421');fade(a+6,59,141,381,'#ffedb1','#d88038');
    for(let x=a+26;x<a+146;x+=26)rect(x,58,3,383,bronze);
    for(let y=103;y<442;y+=55)rect(a+6,y,141,4,bronze)
   }
   rect(206,38,97,252,'#7b3827');rect(215,50,79,202,'#efd5a3');
   disc(255,110,24,30,'#ad3925');disc(253,172,8,51,'#473c38',-.76)
  }else if(work){
   shelves(17,110,5,139,false);rect(192,82,275,169,'#3d555c');
   rect(199,90,261,153,'#bceeee');
   for(let j=0;j<12;j++)rect(212+19*j,113+r()*59,13,59,'#3999ab');
   for(let x of [266,400])display(x,342,109);
   rect(160,377,355,17,'#333644')
  }else{
   rect(64,100,181,135,'#452820');rect(74,110,161,115,'#e3a659');
   disc(131,154,35,38,'#f2deb3');disc(171,210,68,25,'#414e46');
   shelves(315,81,6,175,false);plant(79,459,191)
  }
  card(i,1);
  if(bar||wood){
   for(let j=0;j<3;j++)pendant(84+j*171,102+15*(j%2),35,lamp);
   if(bar){
    rect(0,326,512,186,'#422822');
    for(let x=2;x<512;x+=12)rect(x,351,5,162,'#713b21');
    rect(0,324,512,15,'#a56a35');rect(0,339,512,4,'#ffb34f');
    for(let x of [67,108,324,359,461]){
     rect(x,282,16,42,'#222023');rect(x+5,271,6,13,ink);rect(x,296,16,18,'#ddbd92')
    }
   }else{
    for(let x of [131,351])rect(x,402,18,110,ink);
    rect(109,392,288,22,'#562923');disc(255,388,42,13,'#231c20');
    plant(419,512,220)
   }
  }else{
   for(let x of [69,396])rect(x,337,12,175,'#211c26');
   rect(49,317,383,23,ink);rect(49,317,383,4,'#a69884');
   if(work){display(172,283,146);display(330,283,116)}
   else {pendant(160,113,57,lamp);plant(371,318,110)}
  }
  card(i,2);
  if(bar){
   for(let x=38;x<512;x+=109){
    rect(x-6,402,12,110,ink);disc(x,407,35,13,'#42282a');rect(x-31,356,62,37,'#2e1c1b')
   }
   rect(0,0,512,81,'#491e1d');for(let x=0;x<512;x+=85){rect(x,0,4,81,ink);disc(x+44,43,16,19,'#ce974e')}
  }else if(wood){
   for(let x of [18,444]){
    rect(x,0,50,512,'#652b21');rect(x+4,0,7,512,'#985436')
   }
   plant(92,512,247)
  }else if(work){
   for(let x of [90,371]){
    rect(x-35,313,70,128,'#1c212a');rect(x-6,438,12,74,ink);
    rect(x-33,319,66,9,'#3b454b')
   }
  }else{
   rect(58,389,349,123,'#33282c');rect(64,369,164,81,'#493539');rect(235,369,164,81,'#493539');
   plant(446,512,245)
  }
 }
 g.restore();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,roomTexture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,page);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
furnish();

// Analytic city light probe. The mirrored camera uses the same world positions
// and the same room depths as the direct pass.
const surfaceGL=common+`
uniform sampler2D turbulence;
float salt(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
vec3 streetProbe(vec3 p,vec3 r){
 vec2 wall=(p.xz+r.xz*15.);
 float u=(wall.x+wall.y)*.31,v=(p.y+16.*r.y)*.33;
 float k=salt(vec2(floor(u),1.4));
 vec3 a=mix(vec3(.05,.09,.12),fogTint*.66,smoothstep(-.1,.9,r.y));
 float band=1.-smoothstep(.19,.37,abs(fract(u)-.5));
 float dots=1.-smoothstep(.13,.37,abs(fract(v)-.53));
 float str=step(.76,k)*band*smoothstep(-5.,0.,v);
 vec3 signColor=k>.87?vec3(.96,.27,.12):vec3(.19,.78,1.);
 if(district==1)signColor=vec3(.96,.37,.091);
 return a+signColor*str*(.27+.44*dots)+vec3(.48,.49,.45)*dots*band*step(.68,salt(floor(vec2(u,v))));
}
vec3 airLight(vec3 c,vec3 p,float depth){
 vec3 delta=p-flare.xyz;
 c+=vec3(1.,.395,.109)*flare.w/(1.+dot(delta,delta)*.115);
 float fog=1.-exp(-(.000079*depth*depth+.0028*max(depth-6.,0.))*(district==2?1.08:1.0));
 return mix(c,fogTint*mix(.41,1.,clamp(1.-p.y*.032,0.,1.)),min(.963,fog));
}
`;
const glazing=program(common+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 room;
layout(location=2) in vec2 st;
layout(location=3) in vec2 info;
uniform float sectors[8];
out vec3 wp;out vec2 grid;out float depth;flat out float live;flat out int kind;
flat out vec3 meta;
void main(){
 wp=pos;grid=st;kind=int(info.x);meta=room;
 live=sectors[int(info.y)];
 vec3 d=vec3(pos.x,pos.y*mirror,pos.z)-eye;
 depth=dot(d,L);
 gl_Position=vec4(vec2(dot(d,R),dot(d,U))*scale,1.0018*depth-.51,depth);
}`,surfaceGL+`
in vec3 wp;in vec2 grid;in float depth;flat in float live;flat in int kind;
flat in vec3 meta;
uniform sampler2D rooms;
out vec4 outColor;
vec4 layer(float room,float row,vec2 p,float lod){
 vec2 c=clamp(vec2(p.x,1.-p.y),.018,.982);
 return textureLod(rooms,(vec2(room,row)+c)/vec2(4.,3.),lod);
}
vec3 furnishBox(vec2 start,vec3 ray,float room,float seed,float lod){
 // Ray from the aperture to the nearest wall of a unit room.
 vec2 travel=mix(start,vec2(1.)-start,step(vec2(0.),ray.xy))/max(abs(ray.xy),vec2(.00001));
 float back=1./max(.001,ray.z);
 float exitT=min(back,min(travel.x,travel.y));
 vec3 hit=vec3(start,0.)+ray*exitT;
 vec3 c;
 if(exitT==back){
  c=layer(room,0.,hit.xy,lod).rgb;
 }else if(travel.x<travel.y){
  float panel=fract(hit.z*6.);
  c=room==1.?vec3(.77,.405,.21):room==2.?vec3(.44,.58,.635):vec3(.62,.48,.36);
  c*=.52+.43*hit.y+.12*sin(hit.z*3.14159);
  c*=1.-.36*(1.-smoothstep(.0,.041,min(panel,1.-panel)));
  if(hit.y<.09||hit.y>.96)c*=.34;
  if(room==0.&&hit.z>.45&&hit.y>.23&&hit.y<.79)c=layer(room,0.,vec2(hit.z,hit.y),lod).rgb;
  if(room==1.&&fract(hit.y*8.)<.065)c*=.44;
 }else if(ray.y>0.){
  // Fluorescent strips and circular lamps embedded in a recessed ceiling.
  vec2 q=vec2(hit.x,hit.z);
  vec2 l=abs(fract(q*vec2(2.,3.))-.5);
  float bright=room==2.?1.-smoothstep(.07,.12,l.x+max(0.,l.y-.33)):1.-smoothstep(.07,.133,length(l));
  c=room==2.?vec3(.415,.52,.565):vec3(.555,.36,.23);
  c*=.79+.17*hit.z-.28*step(.467,l.y);
  c+=vec3(1.,.92,.72)*(bright+max(0.,.54-length(l))*.46);
 }else{
  c=vec3(.29,.21,.156)*(.5+.42*hit.z+.12*fract(hit.x*9.));
  c+=vec3(.13,.094,.051)*exp(-12.*abs(hit.x-.41));
 }
 c*=.77+.23*smoothstep(0.,.35,hit.z);
 // Premature wall hits occlude the furniture planes.
 if(hit.z>.56){
  vec4 q=layer(room,1.,start+ray.xy*(.56*back),lod);
  c=mix(c,q.rgb,q.a);
 }
 if(hit.z>.203){
  vec4 q=layer(room,2.,start+ray.xy*(.203*back),lod);
  c=mix(c,q.rgb,q.a);
 }
 return c*(.88+seed*.24);
}
void main(){
 bool shop=kind==1||kind==3,wood=kind==2||kind==3;
 vec3 n=vec3(-sin(meta.x),0.,cos(meta.x)),side=vec3(n.z,0.,-n.x);
 vec3 dir=normalize(wp-eye*vec3(1.,mirror,1.));
 vec2 st=fract(grid),cell=floor(grid);
 float seed=salt(cell+vec2(meta.z,meta.x*89.3));
 float lod=clamp(log2(max(.001,max(fwidth(grid.x),fwidth(grid.y))*512.))-.29,0.,5.);
 vec2 margin=shop?vec2(.024,.047):(wood?vec2(.048,.147):vec2(.037,.121));
 vec2 s=(st-margin)/(1.-2.*margin);
 vec2 edge=min(s,1.-s);
 float patina=textureLod(turbulence,wp.xy*.16+wp.z*.16,0.).r;
 vec3 refl=streetProbe(wp,reflect(dir,n));
 float angle=clamp(-dot(dir,n),0.,1.);
 float fresnel=.089+.39*pow(1.-angle,3.);
 vec3 c;
 if(kind==4){
  // A breached bay has no back room, light or reflection on the empty part.
  vec2 d=(st-.5)*vec2(1.,.82);
  float spoke=atan(d.y,d.x)*2.38732;
  float cut=.303+.21*salt(vec2(floor(spoke),seed))+.08*patina;
  float r=length(d);
  c=vec3(.025,.023,.031)+vec3(.056,.039,.037)*patina;
  if(r>cut)c+=refl*.27+vec3(.038,.045,.056);
  if(abs(r-cut)<.012)c+=vec3(.39,.45,.475);
  if(fract(spoke)<.036&&r>cut)c*=.16;
  if(st.y<.063||st.x<.036)c=vec3(.165,.117,.088);
 }else if(min(edge.x,edge.y)<0.){
  vec3 stone=wood?vec3(.23,.115,.081):vec3(.135,.183,.215);
  c=stone*(.68+.42*patina);
  if(edge.y<-.083)c*=.52;
  if(abs(edge.y+.051)<.014)c+=fogTint*.28;
  if(abs(edge.x+.012)<.013)c*=.35;
 }else{
  float address=salt(vec2(meta.z,meta.x*8.));
  float room=wood?1.:shop?(district==2?2.:address>.78?1.:address>.58?3.:0.):seed>.55?3.:2.;
  if(shop&&cell.x==1.){
   if(wood)room=0.;
   else if(district==2)room=3.;
   else room=room==0.?3.:0.;
  }
  float on=(shop||seed>(wood?.21:.501))?live:0.;
  vec3 pane=vec3(.023,.041,.055);
  if(on>.5&&depth<92.){
   vec3 ray=vec3(dot(dir,side),dir.y,angle)/vec3(4.36,meta.y,shop?2.68:3.64);
   vec2 origin=st;
   if(seed>.61){origin.x=1.-origin.x;ray.x=-ray.x;}
   pane=furnishBox(origin,ray,room,seed,lod);
   if(!shop&&seed>.83&&s.y>.57+seed*.19)pane*=.39;
   if(!shop)pane*=mix(vec3(.63,.65,.72),vec3(1.06,.92,.76),seed);
   if(wood)pane*=vec3(1.12,.845,.63);
   if(district==3)pane*=vec3(.90,.97,1.12);
   pane*=mix(.57,1.,smoothstep(.0,.091,min(edge.x,edge.y)));
  }else if(on>.5)pane=room==2.?vec3(.36,.49,.53):vec3(.61,.39,.21);
  c=pane+refl*fresnel*(.67+.33*live);
  if((district==0||district==2)&&depth<27.){
   vec2 rain=vec2((wp.x+wp.z)*3.92,wp.y*.415+clock*.125);
   float drops=textureLod(turbulence,rain,0.).r;
   c+=vec3(.59,.81,.91)*smoothstep(.73,.94,drops)*.081;
  }
  float lath=abs(fract(s.x*(wood?9.:shop?2.:3.)+.5)-.5);
  bool frame=wood?(lath<.047||abs(fract(s.y*5.)-.5)<.023):(lath<.021||abs(s.y-.782)<.011);
  if(frame||min(edge.x,edge.y)<.018){
    c=(wood?vec3(.14,.066,.036):vec3(.045,.06,.078))+refl*.064;
    if(s.y>.79&&s.y<.796)c+=fogTint*.13;
  }
 }
 outColor=vec4(airLight(c,wp,depth),1.);
}`);

const windows=new Batch();
function windowWall(o,q){
 const a=q*PI/2,side=rotate(V(1),a),face=rotate(V(0,0,1),a);
 const wood=o.tile===5,n=max(1,round((o.h-5)/3.55)),step=(o.h-5)/n;
 const seed=o.p[0]*4.13+o.p[2]*5.91;
 const hits=o.hp===3?[]:fissures.filter(f=>f.t===o&&dot(f.normal,face)>.99);
 const dst=windows.data;
 function band(base,height,rows,kind){
  const at=(u,v)=>add(o.p,add(mul(face,6.976),add(mul(side,(u-1.5)*4.36),V(0,base+v*height-o.p[1]))));
  const broken=new Set();
  for(const hit of hits){
   const y=clamp(hit.at[1],base+.001,base+height*rows-.001);
   if(abs(hit.at[1]-y)>1.48)continue;
   const x=dot(sub(hit.at,o.p),side)/4.36+1.5;
   broken.add(floor(x)+3*floor((y-base)/height))
  }
  function section(x,y,w,h,id){
   const vertex=(u,v)=>dst.push(...at(u,v),a,height,seed,u,v,id,o.sector);
   vertex(x,y+h);vertex(x+w,y+h);vertex(x+w,y);vertex(x,y+h);vertex(x+w,y);vertex(x,y)
  }
  if(!broken.size)section(0,0,3,rows,kind);
  else for(let j=0;j<rows;j++)for(let i=0;i<3;i++)section(i,j,1,1,broken.has(i+j*3)?4:kind)
 }
 band(.271,2.983,1,wood?3:1);
 band(5.21,step,n,wood?2:0)
}
function drawGlazing(side){
 view(glazing,side);bind(glazing,2,turbulentTexture,'turbulence');bind(glazing,3,roomTexture,'rooms');
 gl.uniform1fv(loc(glazing,'sectors[0]'),power);windows.draw()
}

