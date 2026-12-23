import {lots,links,bearing,doors,goals,directions,roadAt} from '../world/layout.js';
const {abs,min,max,hypot,round,sin,cos,PI}=Math;
const W=750,H=950,mapScale=1.10;
export function pickPoint(cx,cy){
 const u=(cx-.5)*W/mapScale,v=(cy-.5)*H/mapScale;
 const {x,z}=roadAt({x:cos(bearing)*u+sin(bearing)*v,z:180-sin(bearing)*u+cos(bearing)*v});
 return {x,z,label:'指定した地点'}
}
function baseMap(){
 const bg=document.createElement('canvas');bg.width=1200;bg.height=1800;let c=bg.getContext('2d');
 c.scale(2,2);c.translate(300,270);
 function rect(x,z,w,d,t){c.fillStyle=t;c.fillRect(x-w/2,z-d/2,w,d)}
 rect(0,180,600,900,'#1b2a35');
 rect(-269,180,64,900,'#244a41');rect(-217,180,42,900,'#285e74');
 rect(-135,263,71,354,'#356450');rect(-135,180,70,20,'#293e43');
 rect(-135,135,48,49,'#4f7d67');rect(-135,135,31,31,'#43849b');
 rect(-62,-45,35,62,'#467e5a');rect(-62,-45,36,3,'#8da27c');
 rect(136,180,75,159,'#485566');
 for(const s of [-1,1])for(let k=0;k<3;k++)rect(117,180+s*(23+16*k),24,10,'#527e64');
 for(let i=0;i<7;i++)rect(191+i*5,180,2,900,'#4a505c');
 for(const [width,color] of [[23,'#192933'],[18,'#586b78'],[1,'#73848e']]){
  c.strokeStyle=color;c.lineCap='square';c.lineWidth=width;
  c.beginPath();for(let {a,b} of links){c.moveTo(a.x,a.z);c.lineTo(b.x,b.z)}c.stroke()
 }
 for(const {x,z,w,d,id} of lots){
  const visit=!!doors[id];
  rect(x,z,w+6,d+6,'#12212e');rect(x,z,w,d,visit?'#776751':'#394e5f');
  if(id==='forum'){
   c.beginPath();c.ellipse(x+14,z,8,24,.15,0,PI*2);c.fillStyle='#92abbb';c.fill();
   for(let i=0;i<3;i++)rect(x-11,z-16+i*16,20,12,'#526d7a')
  }else if(id==='museum'){
   rect(x,z,w,d,'#3b6554');rect(x,z+20,49,10,'#aa7258');rect(x+19,z,11,42,'#aa7258')
  }else if(id==='kitte'){
   rect(x-4,z-4,39,38,'#95836a');rect(x-3,z-7,26,21,'#c3af90');rect(x,z-24,51,5,'#f1dec4')
  }else if(id===7||id===1||id===37){
   for(let i of [-1,1])rect(x+i*13,z,21,42,'#536d7a')
  }else{
   rect(x+3,z-4,w*.74,d*.64,visit?'#948165':'#496172');
   rect(x-w*.23,z+d*.29,w*.32,d*.21,visit?'#ab9672':'#566a79')
  }
 }
 rect(163,180,28,151,'#9e5b46');
 for(let z of [128,180,232]){
   rect(152,z,15,22,'#c17c5a');rect(153,z,9,13,'#7e463b')
 }
 return bg
}
const mapTiles=baseMap();
export function drawMap(canvas,user,yaw,driving,car,goal,vehicles,big=false,step=0){
 const ctx=canvas.getContext('2d'),size=canvas.width,S=big?W:416,scale=big?mapScale:S/171,x=big?0:user.x,z=big?180:user.z;
 let theta=big?bearing:-yaw;
 const c=cos(theta),s=sin(theta);
 const point=(p)=>[(c*(p.x-x)-s*(p.z-z))*scale,(s*(p.x-x)+c*(p.z-z))*scale];
 const circle=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=col;ctx.fill()};
 const text=(txt,x,y,sz,col='white')=>{ctx.lineJoin='round';ctx.lineWidth=6;ctx.font='bold '+sz+'px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#14202d';ctx.strokeText(txt,x,y);ctx.fillStyle=col;ctx.fillText(txt,x,y)};
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#15222c';ctx.fillRect(0,0,size,canvas.height);ctx.translate(size/2,canvas.height/2);ctx.scale(size/S,size/S);ctx.save();
 ctx.rotate(theta);ctx.scale(scale,scale);ctx.translate(-x,-z);ctx.drawImage(mapTiles,-300,-270,600,900);
 if(!big){
  for(let v of vehicles){if(abs(v.x-x)>90||abs(v.z-z)>90)continue;ctx.save();ctx.translate(v.x,v.z);ctx.rotate(v.yaw);ctx.fillStyle='#ecf0f18a';ctx.fillRect(-1.15,-2.75,2.3,5.5);ctx.restore()}
 }
 if(goal){
  let path=driving?directions(user,goal):[user,goal];
  ctx.beginPath();for(let p of path)ctx.lineTo(p.x,p.z);ctx.strokeStyle='#1e2b39';ctx.lineWidth=(big?12:15)/scale;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();ctx.strokeStyle='#ffdb36';ctx.lineWidth=(big?7:10)/scale;ctx.stroke();
 }
 ctx.restore();
 function pin(p,color,icon,lim=0){
  let [x,y]=point(p);const d=hypot(x,y);if(lim&&d>lim){x*=lim/d;y*=lim/d}
  circle(x,y,19,'#15222d');circle(x,y,15,color);
  ctx.font='900 22px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#15222d';ctx.fillText(icon,x,y+.6)
 }
 if(big){
  const label=(x,z,txt,sz=23,col='#eff7ff')=>{
   const a=point({x,z}),lines=txt.split('|');
   lines.forEach((t,i)=>text(t,a[0],a[1]+(i-(lines.length-1)/2)*(sz+4),sz,col))
  };
  const gold='#ffe1a1';
  label(-249,18,'皇居',25);label(-201,239,'和田倉濠',20,'#a7dcf7');
  label(-139,-135,'大手町|One',22);label(-43,-135,'星のや|東京',22,gold);
  label(48,-137,'大手町|プレイス',21);
  label(-125,-49,'読売新聞',20);label(-20,-52,'大手町|タワー',18);label(-99,-6,'大手町の森',18,'#a3efc4');
  label(53,-49,'大手町|ビル',19);
  label(-136,42,'パレス|ホテル東京',21,gold);label(131,42,'オアゾ',23);
  label(-44,36,'大手町駅',20,'#accffb');
  label(41,131,'新丸ビル',22);label(44,225,'丸ビル',23,gold);
  label(-45,158,'行幸通り',20);label(-135,124,'和田倉|噴水公園',19);
  label(172,184,'東京駅',29,'#ffd8c7');
  label(137,319,'KITTE',24,gold);label(-43,288,'二重橋前',20,'#afd8ff');
  label(-37,363,'丸の内',26);label(60,405,'三菱一号館|美術館',21);
  label(66,494,'東京国際|フォーラム',22);
  label(153,562,'有楽町方面',21,'#bccbd5');
  label(124,-206,'神田方面',21,'#bccbd5');
  for(const d of Object.values(doors)){
   const [a,b]=point(d);circle(a,b,7,'#0d202d');circle(a,b,4.3,'#ffdf92')
  }
  if(step<goals.length)goals.forEach((g,i)=>pin(g,i<step?'#7cdbbc':i===step?'#ffdb36':'#bed0d9',i<step?'✓':i+1))
  else if(goal)pin(goal,'#ffda36','•')
 }else{
  for(const d of Object.values(doors))if(hypot(x-d.x,z-d.z)<77)pin(d,'#ffdf92','1F');
  if(goal)pin(goal,'#ffda36','◆',175)
 }
 if(!driving)pin(car,'#98e3fa','P',big?0:169)
 const [hx,hy]=point(user);
 ctx.save();ctx.translate(hx,hy);ctx.rotate(theta+yaw);
 ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(17,18);ctx.lineTo(0,10);ctx.lineTo(-17,18);ctx.closePath();ctx.fillStyle='#52e7ff';ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle='#111e28';ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke();ctx.fill();ctx.restore();
 const nx=big?322:sin(theta-bearing)*178,ny=big?-421:-cos(theta-bearing)*178;
 circle(nx,ny,21,'#0c1b29ee');text('N',nx,ny+1,25);
 if(big){
  text('50 m',298,396,20);ctx.fillStyle='white';ctx.fillRect(298-25*scale,419,50*scale,4);
  text('大手町',-256,-384,32);text('OTEMACHI',-256,-350,17,'#b4cbd8')
 }
}
