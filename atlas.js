'use strict';
// Signs and background buildings share this atlas. One tile is a 14 m facade section.
function buildAtlas(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=2048;
 const g=sheet.getContext('2d'),m=districts[stage];
 let seed=132+stage*173;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function grad(x,y,w,h,c1,c2){
  const q=g.createLinearGradient(x,y,x,y+h);q.addColorStop(0,c1);q.addColorStop(1,c2);rect(x,y,w,h,q)
 }
 function tile(t,c){g.restore();g.save();g.translate(t%4*512,floor(t/4)*512);g.beginPath();g.rect(0,0,512,512);g.clip();rect(0,0,512,512,c)}
 function txt(s,x,y,size,c,maxW=460,font='sans-serif',weight=700){
  g.font=weight+' '+size+'px '+font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,maxW)
 }
 function outline(x,y,w,h,c,d=3){g.strokeStyle=c;g.lineWidth=d;g.strokeRect(x,y,w,h)}
 function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
 const red='#ff5441',ink='#0c161e',amber='#ffbe68',paper='#ffedc5',ice='#83efff',light=[ice,amber,'#67e8c9','#c6dafa'][stage];
 function noise(s){
  for(let k=0;k<s;k++){const x=rand()*512,y=rand()*512;rect(x,y,rand()*6+1,rand()*2+1,rand()<.5?'#ffedd813':'#060a131c')}
 }
 for(let t=0;t<6;t++){
  const wood=t===5;
  tile(t,wood?'#341f18':['#1a2d38','#1e252c','#433938','#182730','#2d343a'][t]);
  const nx=[9,13,6,11,8,6][t],ny=[6,7,6,5,8,3][t],width=506/nx,height=506/ny;
  for(let y=0;y<ny;y++){
   let lit=rand()<.2;
   for(let x=0;x<nx;x++){
    const on=wood?rand()>.22:rand()<.19||lit;
    const lx=4+x*width,ly=4+y*height,h=height*(t===2?.57:.82),w=width*(wood?.91:t===2?.78:.94);
    rect(lx-2,ly-1,w+4,h+4,'#070e14');
    const color=wood?amber:rand()<.32?paper:rand()<.5?light:'#92bbcb';
    grad(lx,ly,w,h,on?color:rand()>.5?'#253846':'#182530',on?(wood?'#9d3e16':'#253036'):'#070f19');
    if(on){
     rect(lx,ly+3,w,3,'#fff7db6b');
     if(rand()<.5)rect(lx,ly,w,h*rand()*.67,'#0d152a85');
     for(let j=0;j<6;j++){
      const d=h*(.035+rand()*.32);
      rect(lx+rand()*.72*w,ly+h-d,w*(.06+rand()*.19),d,'#14141acc')
     }
    }
    for(let z=0;z<h;z+=wood?11:6)rect(lx,ly+z,w,wood?2:1,wood?'#3f2419':'#0e192747');
    for(let i=1;i<(wood?6:2);i++)rect(lx+i*w/(wood?6:2),ly,wood?3:2,h,wood?'#341f17':'#0a131aaa');
    rect(lx-2,ly+h+2,w+4,2,'#8ea1a457');
    if(t===3&&x%3===0)rect(lx-4,ly,3,height,'#879eaf83')
   }
   if(wood){
    grad(0,4+(y+.81)*height,512,height*.22,'#271919','#130e10');
    rect(0,4+(y+.84)*height,512,3,'#9d7043')
   }else if(t%2===0)rect(4,5+(y+.91)*height,504,1.6,'#0c1219')
  }
  for(let i=0;i<8;i++)rect(i*70,0,rand()*15+4,512,'#10192535');
  noise(2200)
 }
 // Printed panels take their palette and typography from the neighbourhood.
 tile(6,'#121b24');grad(0,0,512,512,'#771618','#230e12');
 circle(256,206,167,'#d8321d');circle(256,208,155,'#ffb34c');
 for(let j=0;j<14;j++){
  const y=100+j*22;
  for(let x=-10;x<520;x+=2)rect(x,y+28*sin(x*.014+j*.13)+12*sin(x*.038+j*.09),2,1+j*.42,'#f94b22')
 }
 txt(['夜行','宵山','潮路','雪月'][stage],256,214,189,'#260f0c',428,'serif',900);
 txt(['Y A K O   E X P R E S S','夜   市   祭','湾  岸  航  路','月  面  観  測'][stage],256,442,42,paper);noise(4200);
 function verticalSign(index,words,bg,c){
  tile(index,bg);outline(16,6,480,500,c,5);outline(26,10,460,492,c,1.5);
  for(let j=0;j<3;j++){
   g.save();g.translate(256,91+159*j);g.scale(2.58,1);
   txt(words[j],0,0,138,c,160,'serif',900);g.restore()
  }
  noise(1800)
 }
 verticalSign(7,['雨京駅','祇灯町','船渠前','望遠鏡'][stage],'#391719','#ff6845');
 verticalSign(12,['電脳堂','夜茶屋','潮見港','白雪堂'][stage],stage===1?'#381608':'#072332',stage===1?'#ffbd55':light);
 tile(8,'#0c2229');
 for(let i=0;i<20;i++){
  g.beginPath();g.ellipse(302,220,172-i*5,178-i*6,i/6,0,TAU);g.strokeStyle=light;g.lineWidth=2;g.stroke()
 }
 txt(['磁気鉄道','玉響','東洋造船','天文局'][stage],256,252,117,paper);txt('E A S T   /   0'+(stage+1),256,451,36,light);
 tile(9,'#161619');grad(0,0,512,512,'#173e50','#061b26');
 circle(276,208,174,light);
 for(let k=0;k<6;k++){
  g.beginPath();g.moveTo(0,512);
  for(let x=0;x<=520;x+=7)g.lineTo(x,245+k*32+60*sin(x*.018+k*2)+27*sin(x*.034+k)+rand()*10);
  g.lineTo(520,512);g.fillStyle=['#568292','#355b71','#244151','#163042','#102030','#0b1522'][k];g.fill()
 }
 txt(['雨  京','  落  日','深  海','月  蝕'][stage],260,406,103,paper,418,'serif');noise(3800);
 for(let i of [10,11,13]){
  const c=i===10?amber:i===11?light:'#ff6544';
  tile(i,i===10?'#35211a':'#0a1d27');outline(12,21,488,470,c,6);
  g.save();g.scale(.92,3.76);txt([m.stores[0],m.stores[1],m.stores[2]][i===13?2:i-10],279,70,103,c,447,'serif',900);g.restore();
  for(let x=22;x<500;x+=5)rect(x,15,1,475,'#0c111424')
 }
 tile(14,'#111925');outline(28,28,456,456,'#ffa91e',17);
 g.fillStyle='#ffc542';g.beginPath();for(let [x,y] of [[268,60],[119,294],[231,294],[180,451],[400,212],[282,212],[361,60]])g.lineTo(x,y);
 g.fill();txt('H I G H   V O L T A G E',256,460,20,paper);
 tile(15,'#231814');
 for(let j=0;j<4;j++){
  const x=12+j*125;grad(x,35,111,434,'#f7b769','#70391c');
  for(let k=0;k<15;k++)rect(x+k*7.2,34,2.55,446,'#2c1913');
  for(let k=0;k<7;k++)rect(x,45+k*61,111,5,'#3b2115');
  grad(x,391,111,89,'#301b13','#140e11');
  rect(x,22,111,34,'#131216')
 }
 for(let x=0;x<512;x+=14)rect(x,0,2,512,'#150c1640');
 noise(3500);g.restore();upload(sheet)
}
