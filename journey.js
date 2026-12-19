'use strict';
// Switching districts suspends their complete simulation, including any active cascade.
// Store references within this tab, never serialize the cyclic tower/sign graph.
const saves=new Map(),pools=[objects,cars,lines,lamps,signals,stations];
function keepDistrict(){
 saves.set(stage,{lists:pools.map(a=>a.slice()),state:{
  power,score,time,distance,angle,tilt,looked,pulls,comboCount,streak,streakTTL,lockUntil,charged,
  waves,particles,events,shots,bolts,markers,fallen,flashPoint,lastMsg,toast,shock,shake,slow,
  wrecks,burns,fissures,overloads,ripples,impact,hitStopUntil,special,targets,tracers
 }})
}
function enterDistrict(id){
 if(id===stage){exitSelector();return}
 clearInput();keepDistrict();
 const previous=saves.get(id);
 stage=id;
 for(let pool of pools)pool.length=0;
 time=0;power=Array(8).fill(1);flashPoint=[0,0,0,0];acc=0;
 constructDistrict();
 if(previous){
  pools.forEach((pool,i)=>{pool.length=0;pool.push(...previous.lists[i])});
  ({power,score,time,distance,angle,tilt,looked,pulls,comboCount,streak,streakTTL,lockUntil,charged,
   waves,particles,events,shots,bolts,markers,fallen,flashPoint,lastMsg,toast,shock,shake,slow,
   wrecks,burns,fissures,overloads,ripples,impact,hitStopUntil,special,targets,tracers}=previous.state);
  saves.delete(id)
 }else reset(false);
 if(toast<=0)lastMsg='';
 dirty=true;updateTitle();exitSelector();
 try{const url=new URL(location.href);url.searchParams.set('stage',stage+1);history.replaceState(null,'',url)}catch{}
 tone(293,587,.41,.065,'triangle');tone(880,880,.32,.035,'sine',.073)
}
function constructDistrict(){
 generating=true;worldSeed=districts[stage].seed;
 layout();generating=false;dirty=true
}
function updateTitle(){
 document.body.dataset.district=stage;
 const info=districts[stage];
 document.title='ARC//FALL ｜ 0'+(stage+1)+' '+info.name+' ｜ 四都夜行 v1.3';
 $('stageName').textContent='0'+(stage+1)+'  '+info.name;
 $('choose').setAttribute('aria-label','ステージ選択　現在は'+info.name);
 $('choose').style.setProperty('--accent',info.color)
}
function previewArt(c,k){
 const g=c.getContext('2d'),d=districts[k];
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const line=(x,y,u,v,col,w)=>{g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 const ink='#101927',shadow='#0a1220',color=d.color;
 let n=32+k;const rand=()=>((n=n*16807%2147483647)/2147483647);
 const sky=g.createLinearGradient(0,0,0,228);
 sky.addColorStop(0,['#032036','#542338','#062b3c','#483a61'][k]);sky.addColorStop(.63,color);sky.addColorStop(1,ink);fill(0,0,480,228,sky);
 dot(274,88,k===3?70:39,k===1?'#ffe493':'#fff5dd8a');
 if(k===3)dot(289,77,68,'#604960');
 for(let j=0;j<2;j++)for(let i=0;i<36;i++){
  const x=rand()*480,y=(k===0?15:57)+rand()*109+53*j;
  if(x>150&&x<310&&y<121)continue;
  fill(x,y,33,220,j?shadow:'#162e3c94');
  for(let l=0;l<13;l++)fill(x+3+rand()*19,y+rand()*115+5,6,rand()*3,'#ffc977bb')
 }
 if(k===0){
  for(let i=0;i<8;i++){const x=rand()>.46?rand()*105:340+rand()*139;
   fill(x,0,6,185,ink);fill(x,rand()*40+11,13,rand()*50+42,i%2?'#ff5849':color)}
  line(0,147,480,89,ink,19);
  for(let j=0;j<18;j++)line(30+j*22,139-j*2.66,45+j*22,137-j*2.66,paperTone(),6)
 }else if(k===1){
  for(let s of [-1,1])fill(228+94*s,67,17,150,'#621e1d');
  fill(108,96,255,10,'#671218');fill(80,62,310,13,'#852120');
  line(74,50,127,59,shadow,12);line(127,59,339,59,shadow,12);line(339,59,395,50,shadow,12);
  for(let j=0;j<11;j++)dot(25+j*43,133+22*sin(j/3),8,'#ffbe4a')
 }else if(k===2){
  for(let i=0;i<2;i++){
   const x=120+i*202,y=i*38;
   line(x,36+y,x,210,'#55332a',14);line(x-31,63+y,x+148,63+y,ink,12);line(x,34+y,x+131,63+y,ink,3);
   line(x+88,68+y,x+88,118+y,ink,2);fill(x+57,115+y,63,26,'#dc5c22')
  }
 }else{
  for(let i=0;i<4;i++){
   const y=63+i*32,r=33+i*10;fill(151-r*.56,y,r*1.12,45,ink);
   for(let j=-r;j<=r;j++)fill(151+j,y+13*(1-(j/r)**4),1,7,ink)
  }
  for(let j=0;j<127;j++)dot(rand()*480,rand()*204,rand()*2,'#ffffffb6')
 }
 function paperTone(){return rand()<.78?'#efc68b':'#257489'}
 const shade=g.createLinearGradient(0,112,0,228);shade.addColorStop(0,'#07101a00');shade.addColorStop(1,'#050e1cf5');fill(0,110,480,118,shade)
}
function initSelector(){
 for(let i=0;i<4;i++){
  const d=districts[i],b=document.createElement('button');
  b.innerHTML='<canvas width="480" height="228" aria-hidden="true"></canvas><span class="stageNum">0'+(i+1)+'</span><span class="stageCopy">'+d.name+'<small>'+d.cue+'</small></span><span class="stageStat"></span>';
  previewArt(b.querySelector('canvas'),i);
  b.style.setProperty('--accent',d.color);
  b.onclick=()=>enterDistrict(i);
  $('stageGrid').append(b)
 }
 $('choose').onclick=showSelector;
 $('change').onclick=showSelector;
 $('leave').onclick=exitSelector;
 $('selector').oncancel=e=>{e.preventDefault();exitSelector()};
 updateTitle()
}
function showSelector(){
 clearInput();paused=true;$('pause').close();audioCtx?.suspend().catch(()=>{});
 Array.from($('stageGrid').children).forEach((b,i)=>{
  const grid=i===stage?power:saves.get(i)?.state.power;
  b.setAttribute('aria-current',i===stage?'true':'false');
  b.querySelector('.stageStat').textContent=(i===stage?'現在地  ':'')+(grid?grid.filter(v=>!v).length+'/8':'')
 });
 $('selector').showModal()
}
function exitSelector(){
 $('selector').close();paused=false;soundOn()
}
