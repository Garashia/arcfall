'use strict';
// ARC//FALL. World distances in metres, y up. Two offscreen passes for wet roads and neon glow.
const $=s=>document.getElementById(s), {sin,cos,atan2,abs,PI,sqrt,min,max,floor,round,hypot}=Math, TAU=PI*2;
let worldSeed=127125;const randomLevel=()=>((worldSeed=worldSeed*16807%2147483647)/2147483647);let generating=true;const clamp=(x,a=0,b=1)=>min(b,max(a,x)),rnd=(a=0,b=1)=>a+(generating?randomLevel():Math.random())*(b-a),pick=a=>a[floor(rnd(0,a.length))];
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>sqrt(dot(a,a)),norm=a=>mul(a,1/(len(a)||1)),mix=(a,b,s)=>add(a,mul(sub(b,a),s)),up=V(0,1,0);
function rotate(v,a){return V(v[0]*cos(a)-v[2]*sin(a),v[1],v[0]*sin(a)+v[2]*cos(a))}
const canvas=$('city'),front=$('front'),pen=front.getContext('2d');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});
if(!gl){$('fail').hidden=false;throw Error('WebGL 2 required')}
const colCache=new Map();
function rgb(c){if(typeof c!=='number')return c;if(!colCache.has(c))colCache.set(c,[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]);return colCache.get(c)}
let W,H,shortSide,DPR,FOV,aspect,flat,portrait,cam=V(),look=V(),right=V(),vertical=V(),time=0;
let power=Array(8).fill(1),flashPoint=[0,0,0,0];
function axes(yaw,pitch){
 right=V(cos(yaw),0,sin(yaw));vertical=V(-sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch));look=V(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
}
function screenPos(p){
 const d=sub(p,cam),z=dot(d,look);if(z<.1)return null;
 const k=H/(2*FOV*z);return [W/2+k*dot(d,right),H/2-k*dot(d,vertical),k]
}
function screenRay(x,y){return norm(add(look,add(mul(right,(2*x-W)/H*FOV),mul(vertical,(1-2*y/H)*FOV))))}
function program(v,f){
 const p=gl.createProgram();
 for(const [t,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
const screenVert=`out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,1.,1.);}`;
const common=`uniform vec3 eye,R,U,L;uniform vec2 scale;
uniform float mirror,clock;uniform int district;uniform vec3 fogTint;uniform vec4 flare;`;
const sky=program(screenVert,common+`uniform sampler2D turbulence;in vec2 uv;out vec4 outColor;
void main(){
 vec2 q=(uv*2.-1.)/scale;
 vec3 ray=normalize(L+q.x*R+q.y*U);ray.y*=mirror;
 float t=max(0.,ray.y);
 vec2 p=ray.xz/(t+.18)*.14;
 float cloud=texture(turbulence,p+clock*.0019).r*.62+texture(turbulence,p*3.8-clock*.0026).r*.27+texture(turbulence,p*10.).r*.11;
 vec3 top=district==0?vec3(.009,.04,.075):district==1?vec3(.068,.035,.097):district==2?vec3(.017,.058,.096):vec3(.096,.16,.27);
 vec3 dusk=mix(fogTint,top,smoothstep(-.2,.71,t+cloud*.24-.08));
 float moon=length(ray-normalize(vec3(.019,district==3?.54:.36,-1.)));
 float size=district==3?.153:.044;
 vec3 warmth=district==0?vec3(.23,.62,.8):district==2?vec3(.14,.76,.72):vec3(1.,.49,.27);
 dusk+=warmth*exp(-5.*moon)*(.82-cloud*.64);
 dusk+=vec3(.08,.095,.11)*(cloud-.54);
 if(district==1||district==3){
  float disc=1.-smoothstep(size-.002,size,moon);
  vec3 color=district==3?vec3(.94,.76,.69):vec3(1.,.77,.43);
  dusk=mix(dusk,color,disc*(1.-smoothstep(.37,.94,cloud)));
  if(district==3){
   float shadow=length(ray-normalize(vec3(-.009,.582,-1.)));
   dusk=mix(dusk,vec3(.089,.119,.195),.94*(1.-smoothstep(.143,.146,shadow)));
   dusk+=.17*vec3(1.,.64,.52)*exp(-160.*abs(moon-size));
  }
 }
 outColor=vec4(dusk,1.);
}`);
const world=program(common+`
layout(location=0) in vec3 pos;layout(location=1) in vec3 color;layout(location=2) in vec2 st;layout(location=3) in vec2 info;
out vec2 uv;out vec3 tint;out vec3 wp;out float depth;out float live;flat out float mode;
uniform float sectors[8];
void main(){
 mode=info.x;live=info.y<0.?1.:sectors[int(clamp(info.y,0.,7.))];
 wp=pos;tint=color;uv=st;
 vec3 d=vec3(pos.x,pos.y*mirror,pos.z)-eye;
 depth=dot(d,L);
 gl_Position=vec4(vec2(dot(d,R),dot(d,U))*scale,1.0018*depth-.51,depth);
}`,common+`
in vec2 uv;in vec3 tint;in vec3 wp;in float depth;in float live;flat in float mode;
uniform sampler2D atlas,reflection,turbulence;uniform vec2 res;out vec4 outColor;
float hash(vec2 a){return fract(51.883*fract(dot(a,vec2(.06711056,.00583715))));}
void main(){
 vec3 c=tint;float alpha=1.;
 if(mode>0.5&&mode<2.5)c*=texture(atlas,uv).rgb;
 if(mode>2.5&&mode<3.5){
   vec2 p=gl_FragCoord.xy/res;
   vec2 ground=wp.xz;
   float grain=hash(floor(ground*vec2(17.,119.)));
   float pool=texture(turbulence,ground*.053).r;
   float bump=texture(turbulence,ground*vec2(.33,2.71)).r-.5;
   vec2 bend=vec2((grain-.5)*.003+bump*.011,(grain-.5)*.032+bump*.05)*(1.25-pool*.88);
   // World-anchored rain impacts deform the reflected street, not the camera.
   float crest=0.;
   if((district==0||district==2)&&depth<31.&&pool>.31){
    vec2 cell=floor(ground*1.26);
    float id=hash(cell);
    vec2 offset=fract(ground*1.26)-.36-.28*vec2(id,hash(cell+29.));
    float radius=length(offset);
    float age=fract(id*23.+clock*.87);
    float phase=radius-age*.42;
    float envelope=(1.-smoothstep(.004,.061,abs(phase)))*(1.-age)*smoothstep(.31,.68,pool);
    crest=sin(phase*132.)*envelope;
    bend+=offset/max(.015,radius)*crest*.017;
   }
   vec3 refl=texture(reflection,p+bend).rgb;
   float wet=.23+.56*smoothstep(.25,.8,pool);
   float stone=texture(turbulence,ground*.71).r;
   c=vec3(.029,.039,.051)+stone*.033+vec3(.073,.105,.136)*max(crest,0.)+refl*wet*(.85+grain*.22);
   if(district==3)c+=vec3(.16,.21,.26)*smoothstep(.39,.71,pool-.12*grain);
   if(district==2&&abs(wp.x)>55.1&&abs(wp.z)<40.92&&abs(wp.z)>7.1){
    vec2 waves=vec2(sin(wp.x*2.+clock),cos(wp.z*2.+clock*.8))*.013+vec2(0.,bump*.053);
    c=vec3(.016,.066,.08)+texture(reflection,p+waves+bend).rgb*.82;
   }
 }
 if(mode<-.5){
  if(mode> -1.5){
   vec2 q=uv*2.-1.;float rr=dot(q,q);
   if(rr>1.)discard;
   float diode=1.-smoothstep(.28,.49,length(fract(q*7.)-.5));
   c*=1.18-.42*rr-.34*(1.-diode)*(1.-smoothstep(4.,17.,depth));
   c+=vec3(.43,.52,.58)*max(.0,1.-length(q+vec2(.28,.44))*2.7);
  }else{
   vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 r=reflect(normalize(wp-eye*vec3(1.,mirror,1.)),norm);
   float band=pow(max(0.,1.-abs(r.y-.41)),14.);
   float brush=hash(floor(vec2(wp.x+wp.z,wp.y)*vec2(14.,217.)));
   c*=.71+.16*brush+.09*r.y;
   c+=fogTint*(.07+.39*band)+vec3(.22,.11,.049)*pow(max(.0,1.-abs(r.x+.1)),16.);
  }
 }
 if(mode>=0.&&mode<.5&&max(c.r,max(c.g,c.b))<.9){
  vec2 grainUV=vec2(wp.x+wp.z,wp.y+wp.z*.2);
  c*=.86+.2*texture(turbulence,grainUV*.28).r+.076*hash(floor(grainUV*34.));
  c+=fogTint*.033;
 }
 if(mode>.5&&mode<1.5){
  // Printed ink, dust and skylight on the remaining atlas surfaces.
  c*=.941+.1*hash(floor(gl_FragCoord.xy));
  c+=fogTint*.061*clamp(wp.y*.052,0.,1.);
 }
 if(mode>7.5){
  float cloud=texture(turbulence,wp.xy*.21+wp.z*.05-vec2(.025,.093)*clock).r;
  float x=2.*uv.x-1.;
  if(mode<8.25){
   alpha=pow(max(0.,1.-x*x),2.)*(.25-.18*uv.y)*(.53+.7*cloud);
  }else{
   alpha=clamp(1.-length(uv*2.-1.),0.,1.)*smoothstep(.23,.77,cloud)*.78;
  }
 }else if(mode>3.5){
   float r=length(uv*2.-1.);if(r>1.)discard;
   if(mode<4.5){alpha=pow(1.-r,2.4);}
   else {
    float age=fract(mode)*2.5;
    vec2 t=uv+wp.xz*.078+vec2(.023,.146)*clock;
    float a=texture(turbulence,t*.87).r;
    float b=texture(turbulence,t*2.53+vec2(-.1,.15)*age+.23*a).r;
    float n=.62*a+.38*b;
    float d=(1.-r)+.88*(n-.52);
    float edge=1.-smoothstep(.72,1.,r);
    if(mode<5.5){
     alpha=smoothstep(.05,.68,d)*edge*.91*(1.-smoothstep(.51,.99,age));
     float light=flare.w/(1.+.31*dot(wp-flare.xyz,wp-flare.xyz));
     c=c*(.51+n*.94-.22*r)+vec3(.94,.28,.045)*(1.-n)*light;
    }else if(mode<6.5){
     float heat=clamp(d*1.33-.56*age,0.,1.);
     alpha=edge*smoothstep(.03,.55,d)*(1.-smoothstep(.6,1.,age))*.84;
     c=mix(vec3(.54,.035,.009),vec3(1.,.35,.025),smoothstep(.06,.67,heat));
     c=mix(c,vec3(1.,.94,.55),smoothstep(.65,1.,heat));
    }else{alpha=edge*smoothstep(-.03,.56,d)*.9;}
   }
 }
 if(mode<3.5){
   c*=mix(vec3(.13,.17,.24),vec3(1.),live);
   float d=distance(wp,flare.xyz);
   c+=vec3(1.,.34,.061)*flare.w/(1.+d*d*.115);
 }
 float fog=1.-exp(-(.000079*depth*depth+.0028*max(depth-6.,0.))*(district==2?1.08:1.0));
 if(mode<3.5){
  float low=clamp(1.-wp.y*.032,0.,1.);
  vec3 air=mix(fogTint*.41,fogTint,low);
  c=mix(c,air,min(.963,fog));
 }
 if(mode>3.5)alpha*=1.-fog*.83;
 outColor=vec4(c,alpha);
}`);
const blur=program(screenVert,`in vec2 uv;out vec4 outColor;uniform sampler2D src;uniform vec2 stepUV;uniform float first;
void main(){
 vec3 sum=vec3(0.);
 for(int i=-5;i<=5;i++){
  vec3 a=texture(src,uv+float(i)*stepUV).rgb;
  sum+=a*mix(1.,smoothstep(.54,.98,max(max(a.r,a.g),a.b)),first)*(6.-abs(float(i)))/36.;
 }
 outColor=vec4(sum,1.);
}`);
const present=program(screenVert,`in vec2 uv;uniform sampler2D src,bloom;uniform vec4 impactRing;uniform float aspect;out vec4 outColor;
void main(){
 vec2 q=uv;
 if(impactRing.w>0.){
  vec2 dv=uv-impactRing.xy;
  float dist=length(dv*vec2(aspect,1.));
  float w=1.-smoothstep(.0,.037,abs(dist-impactRing.z));
  q+=dv/max(.05,dist)*impactRing.w*w*w;
 }
 vec3 c=texture(src,q).rgb+texture(bloom,q).rgb*.67;
 c*=1.076-.56*dot(uv-.5,uv-.5);
 c=pow(max(vec3(0.),c),vec3(1.06,1.035,1.015));
 c=mix(c,vec3(dot(c,vec3(.26,.66,.08))),.104);
 c+=.019*(fract(52.937*fract(dot(gl_FragCoord.xy,vec2(.0876,.0137))))-.5);
 outColor=vec4(c,1.);
}`);
function tex(){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
 for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
 return t
}
const atlasTexture=tex();
// Tileable octave noise, baked once. Both reflection and main passes sample the same field.
const turbulentTexture=tex();
function makeTurbulence(){
 const n=128,field=new Float32Array(n*n),data=new Uint8Array(n*n);
 let seed=1337;
 for(let f=4;f<=128;f*=2){
  const vals=Array.from({length:f*f},()=>((seed=seed*16807%2147483647)/2147483647)-.5);
  const pick=(x,y)=>vals[(x%f)+f*(y%f)];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=x*f/n,b=y*f/n,i=floor(a),j=floor(b);
   let rx=a-i,ry=b-j;rx*=rx*(3-2*rx);ry*=ry*(3-2*ry);
   field[x+n*y]+=((pick(i,j)*(1-rx)+pick(i+1,j)*rx)*(1-ry)+(pick(i,j+1)*(1-rx)+pick(i+1,j+1)*rx)*ry)*Math.pow(4/f,.72)
  }
 }
 for(let i=0;i<field.length;i++)data[i]=255*clamp(.5+field[i]*.72);
 gl.bindTexture(gl.TEXTURE_2D,turbulentTexture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
makeTurbulence();
function upload(img){
 gl.bindTexture(gl.TEXTURE_2D,atlasTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
function target(w,h,z){
 const f=gl.createFramebuffer(),t=tex();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 let depth=null;
 if(z){depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)}
 return {w,h,t,f,depth}
}
let base,wet,lightA,lightB,quality=1;
function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H;shortSide=min(W,H);portrait=aspect<.95;flat=H<465&&!portrait;
 FOV=portrait?min(1.36,.606/aspect):.72;
 DPR=min(devicePixelRatio||1,2,1650/max(W,H));
 let w=round(W*DPR),h=round(H*DPR);
 front.width=w;front.height=h;pen.setTransform(DPR,0,0,DPR,0,0);
 resizeScene()
}
function resizeScene(){
 const w=canvas.width=max(8,round(front.width*quality)),h=canvas.height=max(8,round(front.height*quality));
 for(let obj of [base,wet,lightA,lightB])if(obj){gl.deleteFramebuffer(obj.f);gl.deleteTexture(obj.t);gl.deleteRenderbuffer(obj.depth)}
 base=target(w,h,true);wet=target(w>>1,h>>1,true);lightA=target(w>>2,h>>2,false);lightB=target(w>>2,h>>2,false)
}
const locs=new WeakMap();
function loc(p,k){if(!locs.has(p))locs.set(p,{});const l=locs.get(p);return l[k]??(l[k]=gl.getUniformLocation(p,k))}
function bind(p,n,t,k){
 gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc(p,k),n)
}
function view(p,mirror){
 gl.useProgram(p);
 gl.uniform1i(loc(p,'district'),stage);
 gl.uniform3fv(loc(p,'fogTint'),districts[stage].haze);
 gl.uniform1f(loc(p,'clock'),time);
 for(const [k,v] of [['eye',cam],['R',right],['U',vertical],['L',look]])gl.uniform3fv(loc(p,k),v);
 gl.uniform2f(loc(p,'scale'),1/(aspect*FOV),1/FOV);
 gl.uniform1f(loc(p,'mirror'),mirror);gl.uniform4fv(loc(p,'flare'),flashPoint)
}
class Batch{
 constructor(){this.buffer=gl.createBuffer();this.data=[];this.count=0}
 send(stream=false){this.count=this.data.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.data),stream?gl.STREAM_DRAW:gl.STATIC_DRAW);this.data.length=0}
 draw(ranges=null){
  if(!this.count)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i<2?3:2,gl.FLOAT,false,40,[0,12,24,32][i])}
  if(!ranges){gl.drawArrays(gl.TRIANGLES,0,this.count);return}
  for(let part of ranges){
   const o=objects[part.owner];if(o.dead)continue;
   const p=sub(o.p,cam),x=abs(dot(right,p)),z=dot(look,p);
   if(o.h){
    if(z<-15-o.h*.5||x>max(0,z+o.h*.5+12)*aspect*FOV+13)continue
   }else if(z< -2||x>max(0,z+2)*aspect*FOV+2||z>85)continue;
   gl.drawArrays(gl.TRIANGLES,part.start,part.count)
  }
 }
}
const fronts=new Batch(),facadeRanges=[];
const fixed=new Batch(),buildings=new Batch(),movable=new Batch(),gas=new Batch(),sparkles=new Batch(),pavement=new Batch();
let batch=fixed,zone=-1;
function quad(a,b,c,d,color,mode=0,tile=0,crop=null){
 const [r,g,h]=rgb(color),dst=batch.data;
 const u=(tile%4+.006)*.25,v=(floor(tile/4)+.006)*.25,plain=mode>=4||mode<0,s=plain?0:u,t=plain?0:v,w=plain?1:.247;
 function vertex(p,x,y){dst.push(p[0],p[1],p[2],r,g,h,x,y,mode,zone)}
 if(crop){
  const x=s+crop.u*w,y=t+crop.v*w,x1=x+crop.sw*w,y1=y+crop.sh*w;
  vertex(a,x,y);vertex(b,x1,y);vertex(c,x1,y1);vertex(a,x,y);vertex(c,x1,y1);vertex(d,x,y1);
  return
 }
 vertex(a,s,t);vertex(b,s+w,t);vertex(c,s+w,t+w);vertex(a,s,t);vertex(c,s+w,t+w);vertex(d,s,t+w)
}
function panel(p,r,u,c,m=0,t=0){
 const a=add(p,u),b=sub(p,u);quad(sub(a,r),add(a,r),add(b,r),sub(b,r),c,m,t)
}
function box(p,x,y,z,c,a=0,tilt=0){
 const i=rotate(V(x*.5,0,0),a),j=rotate(V(0,y*.5*cos(tilt),y*.5*sin(tilt)),a),k=rotate(V(0,-z*.5*sin(tilt),z*.5*cos(tilt)),a);
 c=rgb(c);
 panel(add(p,k),i,j,c);panel(sub(p,k),mul(i,-1),j,mul(c,.84));
 panel(add(p,i),mul(k,-1),j,mul(c,.7));panel(sub(p,i),k,j,mul(c,.9));
 panel(add(p,j),i,k,mul(c,1.22));panel(sub(p,j),i,k,mul(c,.5))
}
function beam(a,b,width,color){
 const d=sub(b,a),n=[d[1]*look[2]-d[2]*look[1],d[2]*look[0]-d[0]*look[2],d[0]*look[1]-d[1]*look[0]];
 panel(mix(a,b,.5),mul(d,.5),mul(norm(n),width*.5),color)
}
function puff(pos,r,c,type=4){panel(pos,mul(right,r),mul(vertical,r),c,type)}
function useTarget(a){gl.bindFramebuffer(gl.FRAMEBUFFER,a?.f||null);gl.viewport(0,0,a?.w||base.w,a?.h||base.h)}
function scenePass(obj,side){
 useTarget(obj);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);view(sky,side);bind(sky,2,turbulentTexture,'turbulence');gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);view(world,side);bind(world,0,atlasTexture,'atlas');
 bind(world,1,side>0?wet.t:atlasTexture,'reflection');
 bind(world,2,turbulentTexture,'turbulence');gl.uniform1f(loc(world,'clock'),time);
 gl.uniform2f(loc(world,'res'),base.w,base.h);gl.uniform1fv(loc(world,'sectors[0]'),power);
 if(side>0)pavement.draw();
 fixed.draw();buildings.draw();fronts.draw(facadeRanges);movable.draw();
 drawGlazing(side);drawFleet(side);gl.useProgram(world);
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gas.draw();
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);sparkles.draw();
}
function render(){
 zone=-1;
 movable.send(true);gas.send(true);sparkles.send(true);
 scenePass(wet,-1);scenePass(base,1);
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 for(let i=0;i<2;i++){
  useTarget(i?lightB:lightA);gl.useProgram(blur);bind(blur,0,i?lightA.t:base.t,'src');
  gl.uniform2f(loc(blur,'stepUV'),i?0:1.3/lightA.w,i?1.3/lightA.h:0);gl.uniform1f(loc(blur,'first'),i?0:1);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 useTarget(null);gl.useProgram(present);bind(present,0,base.t,'src');bind(present,1,lightB.t,'bloom');
 let ring=[0,0,0,0];
 if(!calm)for(const w of ripples){
  const pt=screenPos(w.p);if(!pt)continue;
  const u=clamp((time-w.start)/.36),intensity=.017*w.weight*(1-u)**2;
  if(intensity>ring[3]&&pt[0]>=0&&pt[0]<=W&&pt[1]>=0&&pt[1]<=H)
   ring=[pt[0]/W,1-pt[1]/H,.018+.37*(1-(1-u)**2),intensity]
 }
 gl.uniform1f(loc(present,'aspect'),aspect);gl.uniform4fv(loc(present,'impactRing'),ring);
 gl.drawArrays(gl.TRIANGLES,0,3);
}

