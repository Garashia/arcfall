'use strict';
// All car passes, including reflections and wrecks, use a rigid local frame.
// The door glass and both windscreens see the same cabin in those coordinates.
const coach=program(common+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 tint;
layout(location=2) in vec2 st;
layout(location=3) in vec2 info;
uniform mat3 frame;uniform vec3 origin;uniform float size;
out vec3 wp,lp,base;out vec2 uv;out float depth;flat out int part;
void main(){
 lp=pos;wp=origin+size*(frame*pos);base=tint;uv=st;part=int(info.x)-10;
 vec3 d=vec3(wp.x,wp.y*mirror,wp.z)-eye;
 depth=dot(d,L);
 gl_Position=vec4(vec2(dot(d,R),dot(d,U))*scale,1.0018*depth-.51,depth);
}`,surfaceGL+`
in vec3 wp,lp,base;in vec2 uv;in float depth;flat in int part;
uniform mat3 frame;uniform vec3 paint;uniform float spin;uniform int wreck;
out vec4 outColor;
float enterBox(vec3 o,vec3 inv,vec3 center,vec3 size){
 vec3 k=(center-o)*inv,m=abs(inv)*size;
 vec3 lo=k-m,hi=k+m;
 float a=max(lo.x,max(lo.y,lo.z)),b=min(hi.x,min(hi.y,hi.z));
 return (b<a||a<=0.)?100.:a;
}
vec3 cabin(vec3 d){
 vec3 inv=(step(vec3(0.),d)*2.-1.)/max(abs(d),vec3(.00001));
 vec3 o=lp;
 // Clip at the far side of the cabin. Side walls and ceiling are not painted
 // on the entry surface, so the seat silhouettes actually pass the pillars.
 vec3 extent=vec3(.96,.314,1.56),mid=vec3(0.,.394,-.18);
 vec3 limit=(mid-o)*inv+abs(inv)*extent;
 float t=max(.0,min(limit.x,min(limit.y,limit.z)));
 vec3 farP=o+d*t;
 vec3 c=mix(vec3(.115,.203,.24),fogTint*.75,.3+max(0.,farP.y)*.47);
 if(farP.y>.65||farP.y<.13||abs(farP.z+.24)<.079)c*=.29;
 if(farP.y>.66&&abs(farP.x)<.16&&abs(farP.z)<.27)c=vec3(.83,.715,.5);
 // A common dashboard and a luminous console behind the windscreen.
 float panel=enterBox(o,inv,vec3(0.,.168,.774),vec3(.85,.128,.317));
 if(panel<t){
  vec3 p=o+d*panel;t=panel;c=vec3(.063,.075,.093);
  if(p.y>.28)c+=vec3(.037,.056,.071);
  if(abs(p.x)<.235&&abs(p.z-.51)<.05)c+=vec3(.03,.35,.46);
 }
 float nav=enterBox(o,inv,vec3(0.,.333,.594),vec3(.197,.076,.023));
 if(nav<t){
  vec3 p=o+d*nav;t=nav;
  c=vec3(.014,.027,.043);
  if(p.z<.582&&abs(p.x)<.177&&abs(p.y-.333)<.062)c=vec3(.044,.47,.58);
 }
 float wheel=(.35-o.z)*inv.z;
 if(wheel>0.&&wheel<t){
  vec2 p=(o+wheel*d).xy-vec2(-.43,.331);
  float r=length(p);
  if(abs(r-.153)<.021||(r<.155&&abs(p.y)<.031)){t=wheel;c=vec3(.025,.033,.038);}
 }
 for(int j=0;j<4;j++){
  float x=(j%2==0?-.432:.432),z=j<2?-.116:-.934;
  vec3 off=vec3(x,.23,z);
  float seat=enterBox(o,inv,off,vec3(.279,.248,.084));
  float head=enterBox(o,inv,off+vec3(0.,.332,-.06),vec3(.179,.092,.076));
  float hit=min(seat,head);
  if(hit<t){
   t=hit;vec3 p=o+t*d-off;
   float seam=smoothstep(.16,.17,abs(p.x));
   vec3 leather=paint.r>.55?vec3(.282,.178,.107):vec3(.085,.122,.145);
   c=leather*(.69+max(0.,p.y)*1.66-.34*seam);
   if(hit==head)c*=.91;
   if(p.y>.409||abs(p.y-.246)<.007||abs(p.x)>.265)c+=vec3(.117,.104,.081);
  }
 }
 return c;
}
void main(){
 vec3 v=normalize(eye*vec3(1.,mirror,1.)-wp);
 vec3 raw=cross(dFdx(lp),dFdy(lp));
 vec3 n=normalize(raw*mirror);
 if(dot(n,transpose(frame)*v)<0.)n=-n;
 if(part==0){
  if(abs(n.x)>.82&&abs(lp.z)<1.72)n=normalize(vec3(sign(n.x),.124+lp.y*.61,lp.z*.061));
  if(n.y>.69)n=normalize(n+vec3(lp.x*.23,0.,lp.z*.039));
 }
 n=frame*n;
 vec3 ref=reflect(-v,n);
 vec3 ambient=streetProbe(wp,ref);
 float grazing=pow(clamp(1.-dot(n,v),0.,1.),4.);
 float sky=max(0.,n.y);
 vec3 c=base;
 if(part==1){
  if(wreck!=0){
   // The torn rim of the seal stays, the glass and cabin do not.
   float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   if(edge>.031+.161*salt(floor(uv*vec2(17.,6.))))discard;
   c=ambient*.24+vec3(.054,.048,.067);
  }else{
   vec3 inner=cabin(transpose(frame)*(-v));
   float wetness=(district==0||district==2)?textureLod(turbulence,vec2(lp.x+lp.z,lp.y)*vec2(5.6,2.1),0.).r:.12;
   c=inner*.86+ambient*(.245+.39*grazing)+vec3(.024,.042,.057);
   c+=vec3(.058,.091,.119)*smoothstep(.77,.92,wetness);
  }
 }else if(part==0||part==3){
  vec3 albedo=part==0?paint:base;
  float key=.5+.5*dot(n,normalize(vec3(-.41,.8,.28)));
  float shade=.2+.42*key+.266*sky;
  float av=clamp(.76+.68*lp.y,.27,1.);
  vec3 strip=vec3(.47,.59,.71)*pow(max(0.,1.-abs(ref.y-.34)),42.);
  strip+=vec3(.76,.19,.073)*pow(max(0.,1.-abs(ref.y+.133)),51.);
  c=albedo*av*shade+(strip+ambient*.69)*(.32+.35*grazing+sky*.42);
  if(part==3)c+=ambient*.39;
  if(part==0&&abs(lp.x)>.938&&abs(lp.z)<1.1&&lp.y<.088&&lp.y>-.49){
   float line=min(abs(lp.z+.132),abs(abs(lp.z+.012)-.936-.089*lp.y));
   c*=.48+.52*smoothstep(.003,.013,line);
  }
  if(wreck!=0){
   float burn=textureLod(turbulence,lp.xy*.46+lp.z*.42,0.).r;
   c=mix(c,vec3(.081,.056,.052),smoothstep(.03,.83,burn+float(wreck-1)*.26));
  }
 }else if(part==6){
  vec2 p=uv*2.-1.;
  float r=length(p);
  if(r>1.)discard;
  float spoke=fract((atan(p.y,p.x)+spin)*1.90986);
  c=vec3(.035,.044,.062);
  if(r<.32||spoke<.23||r>.86)c=base*(.69+.21*p.y)+ambient*.33;
  if(r<.18)c=vec3(.11,.15,.172);
 }else if(part==7){
  c*=.45+.53*step(.63,fract(uv.y*7.));
 }else if(part==4||part==5){
  if(wreck!=0)c*=.094;
  else c*=.85+.33*step(.15,fract(uv.x*6.));
 }else c*=.79+.39*sky;
 if(wreck==0&&part!=4&&part!=5){
  vec3 da=wp-flare.xyz;
  c+=vec3(1.,.51,.14)*pow(max(0.,dot(ref,normalize(-da))),8.)*flare.w;
 }
 outColor=vec4(airLight(c,wp,depth),1.);
}`);

// These local meshes are uploaded once. Length and wheelbase stay inside the
// original collision envelope. z points towards the headlamps.
function buildCar(style,near,ruin=false){
 const old=batch,mesh=batch=new Batch(),taxi=style===1,coupe=style===2;
 const face=(a,b,c,d,id=0,col=0xffffff)=>quad(a,b,c,d,col,10+id);
 const plate=(p,r,u,id,c)=>face(sub(add(p,u),r),add(add(p,u),r),sub(add(p,r),u),sub(sub(p,r),u),id,c);
 function block(x,y,z,w,h,d,id,c){
  const p=V(x,y,z),i=V(w/2),j=V(0,h/2),k=V(0,0,d/2);
  for(let s of [-1,1]){
   plate(add(p,mul(k,s)),i,j,id,c);plate(add(p,mul(i,s)),k,j,id,c);plate(add(p,mul(j,s)),i,k,id,c)
  }
 }
 const rubber=0x0d1018,chrome=0x73818a;
 const axles=[-1.327,1.327],arc=near?12:6;
 const path=[[-2.103,-.412],[-1.927,-.6]];
 for(let z of axles){
  for(let k=0;k<=arc;k++)path.push([z-.421*cos(k*PI/arc),-.589+.525*sin(k*PI/arc)])
 }
 path.push([1.928,-.56],[2.11,-.412]);
 const outline=(s,z,b)=>{
  const edge=max(0,abs(z)-1.73),w=.967-1.13*edge**2;
  const top=.196-.068*max(0,z-.75)-(coupe?.036:0);
  return [V(s*(w-.064),b,z),V(s*w,b+.038,z),V(s*(w+.012),.01,z),V(s*(w-.038),top-.043,z),V(s*(w-.109),top,z),V(0,top+.037,z)]
 };
 for(let s of [-1,1]){
  let last;
  for(let [z,y] of path){
   const pts=outline(s,z,y);
   if(last)for(let k=0;k<5;k++)face(last[k],pts[k],pts[k+1],last[k+1],k===0?2:0,rubber);
   last=pts
  }
 }
 for(let [z,y] of [path[0],path.at(-1)]){
  const l=outline(-1,z,y),r=outline(1,z,y);
  for(let k=0;k<5;k++)face(l[k],r[k],r[k+1],l[k+1])
 }
 plate(V(0,-.492),V(.792),V(0,0,1.945),2,rubber);
 const roof=taxi?.747:coupe?.538:.647;
 const rear=taxi?-1.579:coupe?-1.817:-1.499,rearTop=taxi?-1.288:coupe?-.807:-.958;
 const front=taxi?1.213:1.308,frontTop=taxi?.697:coupe?.426:.559;
 const belt=coupe?.132:.16;
 const corner=(s,top,z)=>V((top?.738:.917)*s,top?roof:belt,z);
 const wind=(s,z0,z1)=>{
  const p0=corner(s,false,z0),p1=corner(s,true,z1);
  return t=>mix(p0,p1,t)
 };
 // Curved roof shoulders, swept A and C pillars and two separate side lights.
 for(let s of [-1,1]){
  const A=wind(s,rear,rearTop),B=wind(s,front,frontTop);
  const at=(u,v)=>mix(A(v),B(v),u);
  const side=(x,y,u,v,id=0,c=0xffffff)=>face(at(x,v),at(u,v),at(u,y),at(x,y),id,c);
  const div=coupe?.41:.463;
  side(0,0,1,.099,3,chrome);side(0,.926,1,1);
  side(0,.099,.103,.926);side(.949,.099,1,.926);
  side(.103,.099,div,.926,1);side(div,.099,div+.049,.926,2,rubber);side(div+.049,.099,.949,.926,1);
  face(A(1),B(1),V(.631*s,roof+.044,frontTop-.087),V(.632*s,roof+.044,rearTop+.085));
  if(near){
   // Rocker, door seams, handles and wing mirrors.
   block(s*.944,-.54,0,.058,.087,1.79,2,rubber);
   for(let z of coupe?[-.27]:[-.893,.081])block(.978*s,.012,z,.037,.035,.173,3,chrome);
   block(s*.948,.235,.873,.22,.047,.091,2,rubber);
   block(s*1.061,.282,.865,.215,.121,.191,0);
   plate(V(s*1.061,.288,.765),V(.085),V(0,.035),3,chrome)
  }
 }
 for(let [z0,z1] of [[rear,rearTop],[front,frontTop]]){
  const A=wind(-1,z0,z1),B=wind(1,z0,z1);
  const at=(u,v)=>mix(A(v),B(v),u);
  const cut=(x,y,u,v,id=0)=>face(at(x,v),at(u,v),at(u,y),at(x,y),id);
  cut(0,0,.046,1);cut(.954,0,1,1);cut(.046,0,.954,.102);
  cut(.046,.102,.954,.932,1);cut(.046,.932,.954,1);
  face(A(1),B(1),V(.631,roof+.044,z1+(z1>0?-.087:.085)),V(-.631,roof+.044,z1+(z1>0?-.087:.085)))
 }
 plate(V(0,roof+.044,(rearTop+frontTop)*.5),V(.632),V(0,0,(frontTop-rearTop)*.5-.085),0);
 if(taxi&&!ruin){
  block(0,roof+.079,-.14,.681,.079,.298,2,rubber);
  block(0,roof+.181,-.14,.532,.134,.247,4,0xffce69)
 }
 for(let s of [-1,1]){
  for(let z of axles){
   if(ruin&&z>0)continue;
   const rim=(k,r,x)=>V(x*s,-.492+r*sin(TAU*k/arc),z+r*cos(TAU*k/arc));
   for(let k=0;k<arc;k++){
    face(rim(k,.375,.764),rim(k,.375,.969),rim(k+1,.375,.969),rim(k+1,.375,.764),2,rubber);
    face(rim(k,.375,.969),rim(k,.356,1.005),rim(k+1,.356,1.005),rim(k+1,.375,.969),2,0x191d26);
    face(rim(k,.356,1.005),rim(k,.253,1.008),rim(k+1,.253,1.008),rim(k+1,.356,1.005),2,0x10121a);
    const center=rim(0,0,.764);
    face(center,rim(k,.375,.764),rim(k+1,.375,.764),center,2,rubber)
   }
   plate(rim(0,0,1.012),V(0,0,.25),V(0,.25),6,0xa1b0c1)
  }
  const z=s===1?2.123:-2.113;
  plate(V(0,-.217,z),V(.768),V(0,.132),7,rubber);
  plate(V(0,-.374,z),V(.744),V(0,.024),3,0x4f5360);
  plate(V(0,-.223,z+.009*s),V(.194),V(0,.069),2,0xc4c0b2);
  if(near){
   for(let j=-2;j<=2;j++)plate(V(j*.057,-.228,z+.014*s),V(.016),V(0,.037),2,0x21343e);
   for(let j of [-1,1])plate(V(.606*j,-.238,z+.007*s),V(.085),V(0,.02),5,s===1?0xffab29:0xbc1422)
  }
  const id=s===1?5:4,col=s===1?0xbaf7ff:0xff193c;
  for(let j of [-1,1]){
   const at=(x,y,d)=>V(j*x,y,z-d*s);
   face(at(.41,.047,0),at(.814,.066,0),at(.803,-.056,0),at(.44,-.037,0),id,col);
   face(at(.812,.066,0),at(.938,.052,.219),at(.938,-.026,.219),at(.803,-.056,0),id,col)
  }
  plate(V(0,.014,z),V(.432),V(0,.018),s===1?3:4,s===1?0x2f454d:col)
 }
 mesh.send();batch=old;return mesh
}
const garage=Array.from({length:3},(_,i)=>[buildCar(i,false),buildCar(i,true),buildCar(i,false,true)]);
const fleet=[];
function queueCar(t,p,yaw,pitch=0,wreck=0,size=1,road=false){
 const d=sub(p,cam),dist=dot(d,d),depth=dot(d,look);
 if(size<.005||depth<-3||dist>9500||abs(dot(d,right))>max(0,depth+3)*aspect*FOV+3)return;
 const style=t.color===0xd9961b||t.color===0xe5a118?1:t.color===0x762d29||t.color===0x204552?2:0;
 const mesh=garage[style][wreck?2:dist<1150?1:0];
 const basis=axesOf({pitch,yaw});
 fleet.push({t,p,basis,wreck,size,mesh});
 if(!road||dist>1900)return;
 const [i,,k]=basis,old=batch;
 batch=gas;
 panel(V(p[0],.051,p[2]),mul(i,1.75),mul(k,3.35),0x02040a,7);
 for(let j of [-1,1]){
  const color=j===1?0xbaffff:0xff1032;
  for(let s of [-1,1]){
   const pt=add(p,add(mul(i,s*.642),mul(k,j*2.184)));
   batch=sparkles;
   puff(pt,.67,material(color,.91));panel(pt,mul(right,.8),V(0,.041),material(color,.69),4);
   panel(add(p,add(mul(i,.66*s),add(V(0,-.812),mul(k,j*3.36)))),mul(i,.89),mul(k,2.1),j===1?0x526571:0x731324,4)
  }
 }
 batch=old
}
function drawFleet(side){
 view(coach,side);bind(coach,2,turbulentTexture,'turbulence');
 for(const {t,p,basis,wreck,size,mesh} of fleet){
  gl.uniform3fv(loc(coach,'origin'),p);
  gl.uniformMatrix3fv(loc(coach,'frame'),false,basis.flat());
  gl.uniform1f(loc(coach,'spin'),t.dist*2.66);
  gl.uniform1f(loc(coach,'size'),size);
  gl.uniform1i(loc(coach,'wreck'),wreck);
  gl.uniform3fv(loc(coach,'paint'),rgb(t.color));mesh.draw()
 }
}

