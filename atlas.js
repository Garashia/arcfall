'use strict';
// Draw all facades and advertisements locally, including the alley-cat mascot.
function buildAtlas(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=2048;
 const g=sheet.getContext('2d');
 let seed=55;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function tile(t,bg){g.setTransform(1,0,0,1,(t%4)*512,floor(t/4)*512);rect(0,0,512,512,bg)}
 function txt(s,x,y,size,color,width=478){
  g.fillStyle=color;g.font='1000 '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width)
 }
 function path(c,p,w=0){
  g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.lineJoin='round';
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
 const cyan='#35fff6',white='#fff7db',pink='#ff317c',yellow='#ffb52d',navy='#090f26';
 for(let t=0;t<6;t++){
  const ink=['#101c38','#171934','#181327','#0f1727','#1d1834','#0c1530'][t];
  const colors=[['#40abcf','#9fe6ff'],['#594adb','#a292f7'],['#ff844c','#ffd785'],['#397f99','#6efffa'],['#ff4891','#ffc1bd'],['#385edd','#61adff']][t];
  tile(t,ink);
  const nx=[8,6,9,6,12,10][t],ny=[10,12,8,6,12,16][t],a=496/nx,b=496/ny;
  for(let j=0;j<ny;j++){
   const light=rand()<.16;
   rect(5,8+j*b,502,b*.81,'#060a1c');
   for(let i=0;i<nx;i++){
    const x=i*a+10,y=j*b+10;
    const bright=light||rand()<.19;
    const color=bright?colors[+(rand()<.18)]:rand()<.3?'#182545':'#0d162d';
    const wt=a-6,ht=b*(t===2?.44:.69);
    rect(x,y,wt,ht,color);
    rect(x,y+ht*.45,wt,ht*.55,'#07143155');
    if(t%2==0)rect(x+wt*.56,y,3,ht,'#080c22');
    if(bright&&rand()<.45)rect(x,y+rand()*.5*ht,wt,ht*.36,'#11132280');
   }
   if(j%4===0)rect(5,8+j*b,502,3,'#514565');
  }
  for(let i=0;i<nx;i+=3)rect(6+i*a,0,5,512,ink)
 }
 tile(6,'#ed195d');
 for(let i=0;i<16;i++)rect(0,i*32,512,2,'#ff427b');
 circle(256,212,187,'#ff7639');circle(256,209,155,yellow);
 path(navy,[71,224,89,46,195,126,316,126,429,46,442,223,400,316,257,368,113,316]);
 path(pink,[107,168,116,102,164,139]);path(pink,[398,168,395,102,347,139]);
 for(let s of [-1,1]){
  path(cyan,[256+s*132,198,256+s*54,221,256+s*102,245,256+s*121,229]);
  for(let j=0;j<2;j++)path(white,[256+s*132,266+j*19,256+s*226,241+j*53,256+s*136,276+j*19])
 }
 path(pink,[233,265,278,265,255,283]);
 txt('N E K O',256,422,102,white);txt('夜 行 猫  ／  2 4 H',256,483,27,navy);
 tile(7,'#160c36');rect(12,10,488,492,pink);rect(22,17,468,476,'#210d30');
 for(let j=0;j<3;j++){g.save();g.translate(256,91+j*160);g.scale(2.6,1);txt('電脳街'[j],0,0,147,'#ff6990');g.restore()}
 tile(8,'#072541');rect(0,8,512,46,cyan);rect(0,459,512,40,cyan);
 for(let j=0;j<5;j++)path(cyan,[-50+j*118,240,46+j*118,66,92+j*118,66,-4+j*118,240]);
 txt('S H I F T',256,313,108,white);txt('高速通信  /  88',256,414,53,cyan);
 tile(9,navy);circle(253,201,179,'#ff356c');
 for(let j=0;j<9;j++)rect(58,159+j*28,390,j*2,navy);
 path('#370d65',[0,350,142,185,214,284,317,171,512,363]);
 path('#7236d9',[173,234,316,171,214,284]);txt('極 光',256,406,141,'#ffb8ed');
 tile(10,'#faa62a');
 for(let i=0;i<7;i++)rect(0,12+i*78,512,12,'#ffcf60');
 rect(23,42,466,421,navy);txt('RAMEN',256,128,103,yellow);txt('麺  屋',256,280,169,white);txt('OPEN   ALL   NIGHT',256,413,40,pink);
 tile(11,'#3424ac');txt('9',254,219,472,'#d8ecff');txt('S T A T I O N',256,448,53,cyan);
 tile(12,'#0a202f');rect(12,12,488,488,cyan);rect(25,26,463,460,'#092435');
 for(let j=0;j<3;j++){g.save();g.translate(256,90+j*160);g.scale(2.5,1);txt('青龍堂'[j],0,0,136,cyan);g.restore()}
 tile(13,'#e43459');txt('B L O O M',256,165,110,white);txt('花  火',256,345,168,'#ffe150');
 tile(14,'#070b1b');rect(14,14,484,484,yellow);rect(32,32,448,448,'#190f24');
 path('#ffb322',[268,62,119,295,231,295,180,451,400,212,282,212,361,62]);
 tile(15,'#121528');rect(0,11,512,23,cyan);
 for(let i=0;i<4;i++){rect(23+i*121,56,100,421,i===2?'#427f9c':'#9f608a');rect(23+i*121,164,100,13,navy);rect(23+i*121,210,100,42,'#48cef8');rect(23+i*121,350,100,129,'#13182e')}
 upload(sheet)
}
