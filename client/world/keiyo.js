import {canvasTexture} from '../render/texture.js';
// Tokyo International Forum north landing — JR Tokyo, Keiyo Line.
// Station plan, entrances and level changes:
// https://www.t-i-forum.co.jp/img/visitors/facilities/square/131-12-access-02.pdf
// https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png
// https://media.jreast.co.jp/articles/905
// Landing and orientation, photos 13–15: https://1rankup.jp/tokyoeki/keiyo-line.html
// Platform finishes, numbering & zero marker: https://www.rail-travel.net/archives/9800
// Routes are schematic. B2–B4 share a single stack of decks. Corridor
// lengths, surface finishes and ceiling heights are not survey measurements.
// All lettering, materials and rail hardware are drawn here.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';

const {abs,max,min,PI,sin,cos}=Math, H=PI/2, sides=[-1,1], F=1.6;
const snow=0xffffff,coal=0x21282d,alum=0xa9b4bc,cream=0xfffef1;
import {decks,islands,eastGate,northEnd,concourse,transferDoor,run,depth} from './keiyoLayout.js';
import {southEnd,descents} from './keiyoTransfer.js';
import {deckSlab,flightsAt} from './keiyoFlights.js';
const inside=(x,z,w,d)=>abs(x)<=w/2&&abs(z)<=d/2;
const ramp=t=>max(0,min(1,t/3.2))*F;
// Two consecutive stair runs, B2 → B1 and B1 → street. Keep the B1
// landing flat at the return anchor z=-18, the main hall level at F.
const tokiaStairs=[[2,15],[10,12]],tread=.32,riser=.16;
const tokiaRise=v=>tokiaStairs.reduce((sum,[foot,n])=>sum+riser*max(0,min(n,(v-foot)/tread)),0);
function footprint(test){
 return (x,z,r=0)=>test(x,z)&&test(x-r,z-r)&&test(x+r,z-r)&&test(x+r,z+r)&&test(x-r,z+r)
}
function link(x,z,yaw,width,to,arrive,label){return {x,z,yaw,width,to,arrive,label}}
export const keiyoRooms={
 forumB1:{
  label:'東京国際フォーラム　B1',start:[0,5.2,0],build:forum,
  contains:footprint((x,z)=>inside(x,z-2.5,13,9)||(abs(x)<2.25&&z>-6.5&&z<11.5)),
  floor:(x,z)=>F-ramp(-z-2)+ramp(z-7),
  links:[link(0,10.6,PI,4.45,'forumSteps',undefined,'地上広場へ'),
   link(0,-5.6,0,4.45,'keiyoGate',[-14,12.45,0],'京葉地下丸の内口 B2へ')]
 },
 keiyoGate:{
  label:'京葉地下丸の内口　B2',start:[-16.8,0,H],build:gate,
  contains:footprint((x,z)=>concourse(x,z)&&decks[2].free(x,z)),
  floor:(x,z)=>F+decks[2].incline(x,z)+(x< -11.75?ramp(z-10)+tokiaRise(-z-8):0),
  links:[
   link(-14,13.6,PI,4.45,'forumB1',[0,-4.45,PI],'東京国際フォーラム B1へ'),
   link(-14,-19.6,0,4.45,'tokia7',undefined,'11 東京ビル TOKIA方面へ'),
   {x:transferDoor.x,z:transferDoor.z,yaw:0,width:4.95,to:'jrSouth',label:'在来線のりかえ・南通路',
    arrive:[southEnd.x,southEnd.z-.82,0],transfer:true},
   ...decks[2].links]
 },
 keiyoB3:{
  label:'京葉線　中間階 B3',start:[-8.6,0,H],build:landing,
  contains:footprint((x,z)=>x>=-23&&x<=185&&abs(z)<=16&&decks[3].free(x,z)),
  floor:decks[3].incline,links:decks[3].links
 },
 keiyoB4:{
  label:'京葉線　ホーム B4',start:[-70,-9.6,-H],build:platforms,
  contains:footprint((x,z)=>abs(x)<102&&abs(abs(z)-9.6)<4.84&&decks[4].free(x,z)),
  floor:decks[4].incline,links:decks[4].links
 }
};

// All materials belong to the current visit and are released by disposeHall.
function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const print=(s,x,y,size,limit,c='#20262b',align='center')=>{
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
  g.font='bold '+size+'px "Noto Sans CJK JP","Hiragino Sans","Yu Gothic",Arial,sans-serif';
  g.fillText(s,x,y,limit)
 };
 function grad(x,y,a,b,...colors){
  const q=g.createLinearGradient(x,y,a,b);
  colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q
 }
 const disc=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
 draw(rect,print,grad,disc,g);
 const map=canvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({vertexColors:true,map})
}
function flecked(){
 let seed=42;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return texture(768,768,(r,t,grad)=>{
  r(0,0,768,768,'#858585');
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const x=i*76.8,y=j*76.8,v=193+Math.round(13*R());
   r(x+.6,y+.6,75.8,75.8,'rgb('+v+','+(v-1)+','+(v-3)+')');r(x+1,y+1,75,1,'#fffbf378')
  }
  for(let i=0;i<38000;i++)r(768*R(),768*R(),1.45,1.1,i%2?'#16120f2d':'#fffaff77');
  for(const x of [145,623]){
   r(x-104,0,208,768,grad(x-104,0,x+104,0,'#fff0','#f7f8ff77','#fff0'));
   r(x-38,0,76,768,grad(x-38,0,x+38,0,'#fff0','#fffffa54','#fff0'))
  }
  r(0,0,768,768,grad(0,0,0,768,'#524f5a16','#fff0','#fff4','#fff0','#524f5a16'))
 })
}
function way(ja,en,num,arrow='',out=false){
 return texture(1024,184,(r,t,grad)=>{
  const ink=out?'#202224':'#fffffd';
  r(0,0,1024,184,out?grad(0,0,0,184,'#ffdf4a','#ffd029'):grad(0,0,0,184,'#253139','#13191f'));
  const tag=num?num.length>=3?221:152:0;
  if(arrow)t(arrow,76,88,126,119,ink);
  const x=arrow?145:37;
  if(num){
   r(x,16,tag,152,out?'#211f20':'#cf2043');
   t(num,x+tag/2,95,92,tag-16,out?'#ffdf44':'#fff')
  }
  const tx=x+tag+(num?24:0);
  t(ja,tx,66,70,994-tx,ink,'left');
  t(en,tx,136,39,990-tx,out?'#272827':'#e1e1e1','left')
 })
}
function kit(scene,block,title,angle=-H){
 // Station-local -z points along the tracks towards Hatchobori (+x on map).
 const {box,panel,quad,beam,solid,finish}=facadeTools(scene,block,title,0,0,angle);
 const unlit=new T.MeshBasicMaterial({vertexColors:true});
 const litBox=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,unlit);
 const paving=flecked();
 const wall=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,0,512,'#8d9396','#e6e4de','#d6d5d0','#c0bbb6','#afb1ae'));
  for(let i=0;i<6;i++){
   r(0,i*512/6,512,1.1,'#595959');r(i*512/6,0,1.1,512,'#767676')
  }
  for(const x of [120,392])r(x-54,0,108,512,g(x-54,0,x+54,0,'#fff0','#ffffff43','#fff0'));
  r(0,485,512,27,'#4b5358');r(0,486,512,2,'#878f8f')
 });
 const roof=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,512,0,'#a6a9ad','#d1d0cd','#c7c9cb','#d1d0cd','#a6a9ad'));
  for(let i=0;i<6;i++){
   r(i*512/6,0,1.6,512,'#626368');r(0,i*512/6,512,1,'#7b7f84')
  }
  for(let i=0;i<16;i++)r(172,106+4*i,82,2,'#504e4b')
 });
 const dots=texture(128,128,(r,t,g,disc)=>{
  r(0,0,128,128,'#a07312');r(1,1,126,126,'#edba21');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   disc(14+25*i,15+25*j,6.4,'#ab731e');disc(13+25*i,12+25*j,6,'#ffdd4b')
  }
 });
 const bars=texture(128,128,(r,t,g)=>{
  r(0,0,128,128,'#aa7919');r(1,1,126,126,'#efbb20');
  for(let i=0;i<4;i++){
   const x=10+31*i;r(x,7,15,114,g(x,7,x+15,7,'#c48318','#ffe356','#f8c533','#a66f19'))
  }
 });
 const shade=texture(128,128,(r,t,g,d,c)=>{
  const s=c.createRadialGradient(64,64,16,64,64,64);s.addColorStop(0,'#18171fc0');s.addColorStop(1,'#18171f00');
  r(0,0,128,128,s)
 });shade.transparent=true;shade.depthWrite=false;
 const glow=texture(128,128,(r,t,g,d,c)=>{
  const s=c.createRadialGradient(64,64,0,64,64,64);
  [[0,'#fffef6'],[.21,'#fffef6'],[.235,'#51575b'],[.28,'#fff8dba0'],[1,'#fffaf000']].forEach(([a,col])=>s.addColorStop(a,col));r(0,0,128,128,s)
 });glow.transparent=true;glow.depthWrite=false;
 function slab(x,y,z,w,d,m=unlit,u=1,v=1,col=snow,down=false){
  const a=w/2,b=(down?-d:d)/2;
  quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],col,m,u,v)
 }
 const spot=(x,y,z)=>slab(x,y-.02,z,.66,.66,glow,1,1,snow,true);
 const shadow=(x,y,z,w,d)=>slab(x,y+.012,z,w,d,shade);
 function tactile(x,y,z,w,d,dotted=true){
  if(dotted||d>w)slab(x,y+.017,z,w,d,dotted?dots:bars,w/.32,d/.32);
  else{
   const a=w/2,b=d/2;
   quad([x+a,y+.016,z+b],[x+a,y+.016,z-b],[x-a,y+.016,z-b],[x-a,y+.016,z+b],snow,bars,1,w/.32)
  }
 }
 function sign(x,y,z,w,mat,back=null,a=0,drop=.28){
  const h=w*184/1024,s=sin(a),c=cos(a);
  litBox(x,y,z,abs(c)*w+abs(s)*.141+.034,h+.045,abs(s)*w+abs(c)*.141+.034,coal);
  panel(x+.092*s,y,z+.092*c,w,h,a,snow,mat);
  if(back)panel(x-.092*s,y,z-.092*c,w,h,a+PI,snow,back);
  for(const k of sides)box(x+k*c*w*.414,y+(h+drop)*.5,z-k*s*w*.414,.039,drop,.039,0x626468)
 }
 function pillar(x,z,y,h,size=.37,tint=0xe7e5df,finish=unlit){
  const n=18,arc=2*PI/n;
  for(let k=0;k<n;k++){
   const a=arc*k,lum=0.67+0.19*cos(2*a)+.13*cos(5*a);
   const color=new T.Color(tint).multiplyScalar(lum);
   panel(x+size*sin(a),y+h*.5,z+size*cos(a),2.01*size*Math.tan(arc/2),h,a,color,finish);
   for(const [v,b] of [[.09,.18],[h*.48,.012],[h-.037,.074]])
    panel(x+(size+.004)*sin(a),y+v,z+(size+.004)*cos(a),2.05*size*Math.tan(arc/2),b,a,0x7a797a,unlit)
  }
  shadow(x,y,z,size*5,size*5);solid(x,z,2*size,2*size)
 }
 function hall(w,d,z,h){
  slab(0,F,z,w,d,paving,w/5,d/5);
  slab(0,F+h,z,w,d,roof,w/4.8,d/4.8,snow,true);
  for(const s of sides)slab(s*(w/2-.16),F+.007,z,.32,d,paving,.08,d/5,0xb4b2ad)
 }
 // A half flight; facing user is (sin(a), cos(a)). The tread profile
 // is stepped, but the tracked eye follows a continuous 1:2 incline.
 function flight(x,y,z,a,up,h=3.45,preview=null,island=false){
  const c=Math.round(cos(a)),s=Math.round(sin(a)),dy=up?1:-1;
  const at=(u,v,Y)=>[x+c*u-s*v,Y,z-s*u-c*v];
  const shape=(u,v,Y,w,b,d,col)=>litBox(...at(u,v,Y),abs(c)*w+abs(s)*d,b,abs(c)*d+abs(s)*w,col);
  const cap=y+h+max(0,dy*F),bottom=y+min(0,dy*F);
  for(let j=0;j<10;j++){
   const Y=y+dy*(j+.5)*.16;
   shape(0,(j+.5)*.32,Y-.14,4.5,.28,.32,up?0x676f74:0x858886);
   shape(0,(j+.5)*.32,Y-.017,4.5,.033,.32,0x9fa19f);
   const edge=.32*(j+.5)-dy*.121;
   shape(0,edge,Y+.004,4.49,.015,.061,0x444952);
   shape(0,edge-.015*dy,Y+.013,4.49,.007,.027,0xffffcc)
  }
  shape(0,4.05,y+dy*F-.1,4.5,.2,1.7,0x90908d);
  const [ax,,az]=at(0,4.055,y+dy*F);
  slab(ax,y+dy*F+.006,az,c?4.5:1.706,c?1.706:4.5,paving,c?.9:.341,c?.341:.9,0xbec1c3);
  const hh=cap-bottom;
  // Sightline across the scene boundary. Only this side of the landing is
  // walkable here. The next hall takes over when the walker crosses v=3.6.
  const next=y+dy*F;
  if(island){
   // The platform continues beneath the stair at this end.
   panel(...at(0,4.83,cap-hh/2),4.5,hh,a,0xb4b9bd,wall,1,1.5);
   panel(...at(0,4.805,next+1.77),3.79,.68,a,snow,preview)
  }else{
   const w=abs(x)>9?6.1:11,d=12,m=4.89+d/2;
   const [px,,pz]=at(0,m,next);
   slab(px,next,pz,c?w:d,c?d:w,paving,(c?w:d)/5,(c?d:w)/5,0xb1b8bd);
   slab(px,cap,pz,c?w:d,c?d:w,roof,(c?w:d)/4.8,(c?d:w)/4.8,0xa7a7a7,true);
   panel(...at(0,4.89+d,next+hh/2),w,hh,a,0x70757b,wall,2.74);
   const [ox,oy,oz]=at(0,7.68,next+2.68);
   sign(ox,oy,oz,4.09,preview,null,a,cap-oy-.36);
   for(const side of sides){
    panel(...at(side*w/2,m,next+hh/2),d,hh,a-side*H,0xa8a9a7,wall,3.2);
    for(const v of [6.53,10.4,14.4]){
     shape(side*2.4,v,next+hh/2,.598,hh,.63,0xb8babc);
     shape(side*2.4,v,next+.127,.604,.254,.639,0x565962);
     shape(side*1.32,v,cap-.047,.172,.09,3.41,cream)
    }
   }
   for(let i=-2;i<=2;i++){
    shape(i*1.38,16.48,next+1.31,1.38,2.62,.19,0x363f48);
    shape(i*1.38,16.32,next+1.31,1.31,2.48,.15,0x778992);
    shape(i*1.38,16.22,next+1.03,1.35,.077,.05,alum);
    shape(i*1.38,16.16,next+2.5,1.05,.057,.08,cream)
   }
   const [ux,,uz]=at(0,10.41,next);
   tactile(ux,next,uz,c?.32:11,c?11:.32,false)
  }
  shape(0,2.45,cap+.05,4.5,.1,4.9,0xc1c4c3);
  shape(0,2.45,cap-.03,.21,.04,4.8,cream);
  shape(0,.015,(cap+y+h)/2,4.5,up?F:.01,.026,0xb3b5ba);
  for(const k of sides){
   const X=k*2.25;
   panel(...at(X,2.45,cap-hh/2),4.9,hh,a-k*H,0xcfd0d3,wall,1,1.5);
   if(island){
    shape(k*2.325,2.42,y+h*.5,.15,h,4.98,0xb3aea5);
    const [px,,pz]=at(k*2.325,2.42,0);solid(px,pz,.15,4.98)
   }
   for(const level of [.68,.95]){
    beam(at(k*2.07,0,y+level),at(k*2.07,3.2,y+level+dy*F),.06,0xbfbcc0);
    shape(k*2.07,-.24,y+level,.066,.057,.48,alum);
    shape(k*2.07,3.57,y+level+dy*F,.066,.057,.74,alum)
   }
   for(let i=0;i<=4;i++){
    shape(k*2.15,i*.8,y+.82+dy*.4*i,.18,.06,.06,0x4c4c4e);
    shape(k*2.07,i*.8,y+.81+dy*.4*i,.049,.32,.053,0x454950)
   }
  }
  const [tx,,tz]=at(0,-.72,0);tactile(tx,y,tz,c?4.3:.64,c?.64:4.3)
 }
 return {box,panel,quad,beam,solid,finish,litBox,slab,spot,shadow,tactile,sign,pillar,hall,flight,wall,roof,paving,unlit,bars}
}

function forum(scene,block){
 const {box,panel,beam,litBox,spot,sign,solid,pillar,hall,flight,tactile,wall,unlit,slab,finish}=kit(scene,block,'東京国際フォーラム B1',0);
 const height=3.8,top=F+height;
 hall(13,9,2.5,height);
 const glazing=texture(640,512,(r,t,g)=>{
  r(0,0,640,512,g(0,0,0,512,'#3e545e','#a6bec5','#7c9a9c','#56636a','#a8b7bb'));
  for(let i=0;i<4;i++){
   const x=i*160;
   r(x+14,90,132,344,g(x,90,x,434,'#41555d','#a4aba3','#7b8d91','#353e45'));
   r(x+11,105,134,7,'#ffefd2');
   r(x,0,8,512,'#20323c');r(x+8,0,3,512,'#c6e0e5');
   for(let j=0;j<3;j++)r(x+11,342+j*6,151,2,'#edeedbb2')
  }
  r(0,0,640,512,g(0,0,448,293,'#b5dff909','#b5dff962','#b5dff90a','#b5dff951','#b5dff90a'))
 });
 const face=texture(960,180,(r,t,g,disc,c)=>{
  r(0,0,960,180,'#f3f4f1');
  c.save();c.translate(100,87);c.rotate(.34);c.strokeStyle='#192e57';c.lineWidth=4;
  for(let i=0;i<9;i++){
   c.beginPath();c.ellipse(i*6-24,0,40,62,0,0,2*PI);c.stroke()
  }
  c.restore();
  t('東京国際フォーラム',532,62,77,636,'#23262a');
  t('TOKYO INTERNATIONAL FORUM',532,132,35,636,'#262936')
 });
 for(const k of sides){
  panel(k*6.5,F+height/2,2.5,9,height,-k*H,snow,glazing,1.5);
  for(let j=0;j<4;j++){
   const z=-1.98+j*2.98;
   box(k*6.413,F+height/2,z,.178,height,.081,0x919fa6);
   for(const v of [F+.14,F+2.61,top-.25])box(k*6.421,v,2.5,.127,.08,9,0x4c5965)
  }
  for(const edge of [-2,7]){
   panel(k*4.375,F+height/2,edge,4.25,height,edge>0?PI:0,snow,wall,1.12);
   litBox(k*2.34,F+height/2,edge>0?6.92:-1.92,.18,height,.22,0x676e78);
   litBox(k*2.45,F+height/2,edge>0?6.885:-1.885,.035,height,.12,cream)
  }
  pillar(k*4.84,2.5,F,height,.44,0xe4eaf0);
  for(const x of [1.46,3.51,5.7]){
   for(let j=0;j<6;j++)spot(k*x,top,-1.18+j*1.44)
  }
  for(const x of [2.4,2.56,5.1]){
   litBox(k*x,top-.094,2.5,.059,.19,9,alum);
   litBox(k*x,top-.196,2.5,.055,.021,8.8,cream)
  }
  slab(k*3.29,F+.005,2.5,.18,9,unlit,1,1,0x828786)
 }
 // A framed identity panel and an elevator recess flank the JR connection.
 for(const [x,z,angle] of [[4.27,-1.95,0],[-4.27,6.95,PI]]){
  panel(x,F+1.84,z,3.31,.65,angle,0x30424b,unlit);
  panel(x,F+1.84,z+.01*cos(angle),3.25,.61,angle,snow,face)
 }
 litBox(-4.28,F+1.29,-1.94,2.26,2.58,.22,0x5b6162);
 for(const k of sides)litBox(-4.28+k*.47,F+1.2,-1.803,.918,2.4,.08,0xb9b8b4);
 litBox(-4.28,F+2.47,-1.792,.54,.17,.05,coal);
 litBox(-4.28,F+2.47,-1.752,.08,.09,.04,0xff572b);
 solid(-4.28,-1.9,2.28,.28);
 flight(0,F,-2,0,false,height,way('京葉地下丸の内口','Marunouchi Gate','JR','→'));
 flight(0,F,7,PI,true,height,way('地上広場','Plaza','1F','↑',true));
 sign(0,F+2.86,-1.14,4.07,way('東京駅　京葉線','Tokyo Station  /  Keiyo Line','JR','↓'),null,0,.64);
 sign(0,F+2.86,6.15,4.07,way('地上広場','Plaza','1F','↑',true),null,PI,.64);
 tactile(0,F,2.5,.32,6.84,false);
 for(const k of sides)for(let j=0;j<10;j++){
  const z=-2-(j+.5)*.32;
  litBox(k*1.91,F-.16*(j+.5)+.012,z,.075,.014,.32,0xf7c921)
 }
 finish()
}

function clock(){
 return texture(320,320,(r,t,g,d,c)=>{
  r(0,0,320,320,'#252827');d(160,160,152,'#b5bda5');d(160,160,145,'#dcfa4a');
  c.translate(160,160);
  for(let i=0;i<60;i++){
   r(i%5?-2:-4,-138,i%5?4:8,i%5?10:23,'#151f16');c.rotate(PI/30)
  }
  c.rotate(-.99);r(-5,-76,10,88,'#171d19');c.rotate(2.06);r(-4,-117,8,130,'#171d19');d(0,0,10,'#111d19')
 })
}

function stationIdentity(){
 return texture(1152,180,(r,t,g)=>{
  r(0,0,1152,180,g(0,0,0,180,'#ffffff','#f4f4f0','#e3e6e4'));
  r(0,165,1152,15,'#159640');r(0,0,199,165,'#198e3f');t('JR',99,89,104,158,'#ffffff');
  t('東京駅',333,67,69,220);t('Tokyo Station',333,130,32,224);
  r(463,26,3,112,'#6a7375');
  t('京葉地下丸の内口',807,65,74,626);t('Keiyo Underground Marunouchi Gate',807,129,34,626)
 })
}
// Red/green dot-matrix displays. Mark directions instead of suggesting
// fictitious departure times or a current train service.
function destinationBoard(){
 return texture(1536,224,(r,t,g,d,c)=>{
  r(0,0,1536,224,'#0a0c10');
  for(let j=0;j<2;j++){
   const x=768*j,red='#ff5630',orange='#ffc354',green='#83f784';
   r(x+14,10,733,48,'#22292a');
   r(x+20,14,49,37,j?'#ca5519':'#bd123a');
   t(j?'JM':'JE',x+44,34,26,41,'#fff');
   t(j?'武蔵野線  Musashino Line':'京葉線   Keiyō Line',x+103,34,31,459,'#fff','left');
   t('方面',x+659,33,29,62,'#ddd');
   t(j?'西船橋':'舞 浜',x+128,106,57,158,red);
   t(j?'新松戸':'海浜幕張',x+363,106,57,215,orange);
   t(j?'府中本町':'蘇 我',x+616,106,57,201,green);
   t(j?'Nishi-Funabashi':'Maihama',x+128,174,29,188,red);
   t(j?'Shin-Matsudo':'Kaihimmakuhari',x+363,174,30,228,orange);
   t(j?'Fuchuhommachi':'Soga',x+616,174,30,216,green);
   for(let i=64;i<208;i+=4)r(x,i,755,1,'#0009');
   for(let i=12;i<756;i+=4)r(x+i,66,1,144,'#0005');
   r(x,0,6,224,'#45494c')
  }
 })
}
function machines(k){
 const {solid,litBox,panel,shadow,unlit}=k;
 const display=texture(128,128,(r,t,g,disc)=>{
  r(0,0,128,128,'#101619');disc(64,64,59,'#078041');t('↑',64,57,105,104,'#eaffd9')
 });
 const ic=texture(144,96,(r,t,g,d)=>{
  r(0,0,144,96,'#15243b');d(72,48,47,'#3daeff');d(72,48,42,'#1d67b4');d(72,48,38,'#47ddfc');t('IC',72,50,41,61,'#fbffff')
 });
 const fare=texture(926,280,(r,t,g,disc)=>{
  r(0,0,926,280,'#ffffff');r(0,0,926,56,'#00653b');
  t('きっぷうりば',42,29,38,322,'#fff','left');t('Tickets',337,31,30,251,'#f4fff7','left');
  // A schematic network with no fabricated fare amounts or departures.
  for(let j=0;j<5;j++){
   const col=['#338658','#d5223e','#4083b3','#d79442','#66678e'][j],y=85+39*j;
   const left=28+(j%3)*71,right=888-(j%2)*103;
   r(left,y,right-left,4,col);
   for(let x=left;x<=right;x+=61){disc(x,y+2,6,col);disc(x,y+2,3,'#fff');r(x-6,y+13,16,4,'#768086')}
   if(j<4)r(263+j*80,y,4,40,col)
  }
 });
 const term=texture(304,504,(r,t,g)=>{
  r(0,0,304,504,g(0,0,304,0,'#859298','#c7ced2','#a8b1b9'));r(0,0,304,80,'#007444');
  t('きっぷ',152,38,44,218,'#fff');r(16,91,272,187,'#1b242d');r(24,101,256,163,'#bfd9dd');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)r(34+60*i,109+j*36,55,29,j===0?'#70ae98':'#fbfbfa');
  for(let i=0;i<2;i++){r(23+153*i,322,103,40,'#363e42');r(27+153*i,329,95,6,'#8fef68')}
  r(25,392,250,87,'#102337');r(35,408,226,28,'#484d51')
 });
 // Individual flap gates, with visible ticket slot, IC pad and steel cheeks.
 // Keep the middle lane open, even when the walker has collision radius.
 for(let i=-2;i<=3;i++){
  const x=(i+.5)*1.41;
  solid(x,4,.43,2.36);shadow(x,F,4,1.84,4.1);
  litBox(x,F+.444,4,.426,.888,2.36,0xb2b6b4);
  litBox(x,F+.173,4,.438,.305,2.38,0x414b51);
  litBox(x,F+.92,4,.46,.105,2.39,0x27333a);
  for(const s of sides){
   const z=4+s*1.19;
   litBox(x,F+.67,z,.409,.65,.054,0x116347);
   litBox(x,F+.935,z,.416,.111,.071,0x1ea04a);
   litBox(x,F+.75,z+s*.036,.33,.276,.032,coal);
   panel(x,F+.756,z+s*.054,.251,.241,s<0?PI:0,snow,display);
   litBox(x,F+.47,z+s*.036,.241,.039,.05,0x252834);
   litBox(x,F+.48,z+s*.065,.227,.013,.013,0xe9cb42);
   litBox(x,F+.95,z-s*.62,.397,.158,.246,0x191e23);
   litBox(x,F+1.004,z-s*.491,.29,.015,.02,0x60ff8e);
   litBox(x,F+.973,z-s*.267,.378,.044,.311,coal);
   const a=.171,b=.141,zc=z-s*.267,y=F+.998;
   k.quad([x-s*a,y,zc+s*b],[x+s*a,y,zc+s*b],[x+s*a,y,zc-s*b],[x-s*a,y,zc-s*b],snow,ic);
   litBox(x+s*.219,F+.665,4,.02,.4,1.195,0x464f52);
   litBox(x+s*.23,F+.665,4,.008,.371,.64,0x232831);
   litBox(x+s*.233,F+.833,4,.009,.024,.66,0x189b8b)
  }
 }
 // Tickets are on the left of the entrance when facing the fare gates.
 const bank=-5.23;
 solid(bank,4.59,4.95,4.52);
 litBox(bank,F+1.768,4.59,4.95,3.536,4.52,0xa6a391);
 panel(bank,F+1.71,6.876,4.93,3.42,0,0xcac5b6,k.wall,2);
 litBox(bank,F+1.08,6.906,4.54,1.94,.071,0x776e5e);
 for(let i=0;i<3;i++){
  const x=bank+(i-1)*1.418;
  litBox(x,F+1.05,6.96,1.28,1.7,.146,0x615d56);
  panel(x,F+1.04,7.043,1.21,1.63,0,snow,term);
  litBox(x,F+.915,7.094,1.21,.055,.14,0x21292c);
  litBox(x,F+1.716,7.095,1.214,.259,.14,i===2?0x7e345a:0x236744);
  panel(x,F+1.716,7.17,1.209,.232,0,snow,texture(360,72,(r,t)=>{
   r(0,0,360,72,i===2?'#84346e':'#236744');t(['きっぷ','きっぷ・チャージ','指定席券売機'][i],180,38,44,326,'#fff')
  }))
 }
 litBox(bank,F+.31,7.034,4.64,.129,.365,0x524f47);
 litBox(bank,F+2.599,6.95,4.67,1.345,.21,0x343a35);
 panel(bank,F+2.599,7.065,4.548,1.25,0,snow,fare);
 litBox(bank,F+3.247,7.11,4.58,.038,.163,cream);
 shadow(bank,F,6.99,7.23,1.7);
 panel(bank,F+2.279,2.298,3.2,.647,PI,snow,way('のりこし精算','Fare Adjustment','','',true));
 for(const x of [-5.86,-4.59]){
  panel(x,F+1.047,2.307,1.159,1.798,PI,snow,term);
  litBox(x,F+.848,2.231,1.233,.081,.191,0x37393e)
 }
 // The staffed edge to the right of the last lane.
 solid(6.798,4,2.404,3.2);
 litBox(6.798,F+1.75,4,2.404,3.5,3.2,0xaaa697);
 for(const dir of sides){
  const z=4+dir*1.61;
  panel(6.798,F+1.62,z,2.14,1.2,dir<0?PI:0,0x34464c,unlit);
  litBox(6.798,F+1.62,z,.06,1.2,.1,alum);
  litBox(6.798,F+.94,z,2.3,.097,.37,0x434847);
  litBox(6.798,F+2.17,z,1.95,.027,.06,cream)
 }
 const monitor=texture(304,664,(r,t,grad,d)=>{
  r(0,0,304,664,'#171b20');r(12,25,280,581,'#e2f1ff');
  r(12,27,280,98,'#03786b');t('のりかえ案内',154,77,44,259,'#fff');
  for(let i=0;i<7;i++){
   r(15,136+i*65,274,62,i%2?'#e2eef3':'#fff');
   d(43,165+i*65,17,['#00a82d','#0080bf','#ef6e17','#bd1430'][i%4]);
   r(82,163+i*65,162,6,'#5d6471')
  }
 });
 litBox(4.78,F+1.6,6.016,.77,2.65,.28,0x292d30);solid(4.78,6.016,.77,.28);
 panel(4.78,F+1.637,6.172,.739,1.922,0,snow,monitor)
}

// B2 barrel vault and the blue rails at the top of the descent.
// https://tokyo-station-guide.com/tokyo/chuosen-kaisatsu/
function vault(k,from,to,half,h){
 const {beam,litBox,quad,unlit,panel}=k,d=to-from,mid=(to+from)/2;
 const p=(i,z)=>[half*i/12,F+h+.96*(1-i*i/144),z];
 const diffuser=texture(512,128,(r,t,g)=>{
  r(0,0,512,128,g(0,0,0,128,'#97958b','#bebbb0','#efeee6','#ebe8e0','#b8b4ac','#8c8a80'));
  r(0,0,512,128,g(0,0,512,0,'#39383470','#fff0','#fff0','#39383470'));
  for(let x=0;x<512;x+=8)r(x,0,1,128,'#544d4215')
 });
 const n=Math.ceil(d/2.02),delta=d/n;
 for(let j=0;j<n;j++){
  const a=from+j*delta,b=a+delta;
  for(let i=-12;i<12;i++){
   const f=abs(i+.5)<1.51;
   quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),f?0x99968c:0xffffff,f?unlit:diffuser,1,1);
   if(i%2===0)beam(p(i,a),p(i+2,a),.047,0x646360)
  }
  for(const s of sides){
   const z=a+delta*.5;
   k.spot(s*.267,F+h+.928,z);
   k.spot(s*(half+.16),F+h-.15,z)
  }
 }
 for(const z of [from,to])panel(0,F+h+.48,z,half*2,.97,z===from?0:PI,0x929394,unlit);
 for(const s of sides){
  litBox(s*(half+.12),F+h-.067,mid,.474,.187,d,0xb5b5b1);
  litBox(s*(half-.131),F+h-.148,mid,.052,.042,d-.06,cream);
  litBox(s*(half+.38),F+h-.035,mid,.046,.087,d,0x343c42);
  litBox(s*half*.165,F+h+.913,mid,.067,.054,d,0x62615b);
  litBox(s*half*.178,F+h+.921,mid,.035,.023,d,cream)
 }
}

// Exit 11. Dark stairs, white panels and the yellow Marunouchi 2-chome board:
// https://cdn-ak.f.st-hatena.com/images/fotolife/a/arukun109/20240807/20240807140336.jpg
// B2 lift finishes, partially open B1 landing and exterior stairs, steps 2–3:
// https://www.kyowakirin.co.jp/about_us/domestic_offices/headoffice_and_branches/barrier_free_access/index.html
// Stair lengths, alignment, lift frontage and rear street view are schematic.
// The lift and B1 shopfront are scenery. The walkable route uses the stairs.
function tokiaApproach(k,h){
 const {panel,beam,litBox,sign,slab,spot,unlit,paving,roof,tactile}=k;
 const at=(u,v,Y)=>[-8-v,Y,14-u],level=v=>F+tokiaRise(v);
 const b1=level(10),street=level(14),top=b1+h;
 const ivory=texture(384,384,(r,t,g)=>{
  r(0,0,384,384,g(0,0,0,384,'#dbdcd6','#f0efe8','#c5c2bb'));r(0,0,384,4,'#5e5850');r(0,0,3,384,'#675f54')
 });
 const rib=texture(128,256,(r,t,g)=>{
  r(0,0,128,256,g(0,0,128,0,'#655952','#a08b7e','#685a52'));
  for(let j=0;j<256;j+=6)r(0,j,128,2,'#342d2b');r(0,0,128,11,'#211c1b')
 });
 const directory=texture(384,896,(r,t,g)=>{
  r(0,0,384,896,'#9b9b8f');r(9,8,366,880,g(0,0,0,896,'#ffdb27','#ffc419'));
  r(9,8,158,123,'#1d1e20');t('出口',53,45,32,73,'#ffdf34');t('Exit',52,82,21,63,'#ffdf34');t('11',119,73,74,83,'#ffdf34');
  t('丸の内二丁目',268,46,30,188);t('Marunouchi 2-chome',268,84,18,182);
  for(const [i,ja,en] of [[0,'東京ビル TOKIA','Tokyo Building'],[1,'丸の内二丁目','Marunouchi 2-chome'],[2,'地上','Street']]){
   const y=185+i*196;r(21,y-19,342,2,'#e0a92d');t('↑',59,y+56,61,66);t(ja,220,y+37,33,239);t(en,220,y+92,21,243)
  }
 });
 panel(-7.975,F+1.353,16.708,.77,1.82,H,snow,directory);
 const returns=texture(1120,201,(r,t,g)=>{
  r(0,0,1120,201,'#ffda31');r(0,0,555,201,'#f7f7f7');r(122,22,123,97,'#159445');
  t('←',62,85,114,107);t('JR',183,71,74,108,'#ffffff');t('京葉線',398,76,74,258);t('Keiyo Line',327,153,42,298);
  t('↑',614,94,107,94);t('4　東京国際フォーラム',880,66,56,421);t('Tokyo International Forum',880,148,33,421)
 });
 sign(-6.51,F+2.79,14,4.155,way('丸の内2丁目方面','Tokyo Building   /   TOKIA','11','↑',true),returns,H,.392);
 tactile(-4.66,F,14,9.32,.32,false);
 tactile(-9.32,F,14,.59,4.21);
 slab(-9,F,14,2,4.5,paving,.4,.9);
 slab(-9,F+h,14,2.02,4.5,roof,.47,.93,snow,true);
 panel(-10,F+h+1.2,14,4.5,2.4,-H,0xd4d3ce,ivory,3,3);
 for(const s of sides){
  panel(-9,F+h/2,14-s*2.25,2,h,s===1?0:PI,snow,s===1?rib:ivory,2,4);
  panel(-14.98,(F+top)/2,14-s*2.25,9.96,top-F,s===1?0:PI,0xe3dfd6,ivory,7,7);
  spot(-9,F+h,14+s*1.14);
  for(let i=0;i<4;i++)spot(-10.64-i*1.62,top,14+s*1.48);
  litBox(-9.99,F+h/2,14-s*2.19,.16,h,.12,0x776b61)
 }
 // Recessed stainless B2 lift face, kept flush to preserve the landing.
 litBox(-8.96,F+1.197,11.793,1.61,2.394,.086,0x534c48);
 for(const s of sides)litBox(-8.96+s*.329,F+1.103,11.845,.648,2.206,.036,0xb6b1aa);
 panel(-8.96,F+2.312,11.857,.49,.138,0,snow,texture(220,60,(r,t)=>{
  r(0,0,220,60,'#262424');t('B2',110,31,49,161,'#ffebc3')
 }));
 slab(-13.49,top,14,6.98,4.5,roof,1.5,1,snow,true);
 slab(-16.4,b1,14,3.2,4.5,paving,.64,.9,0xd9d6cc);
 for(const x of [-15.29,-17.47])tactile(x,b1,14,.56,4.21);
 // Warm-lit frontage beside the B1 landing, below the opening to the street.
 const windows=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,0,512,'#271d18','#99764c','#463422','#201e1d','#665c51'));
  for(let i=0;i<3;i++){
   const x=i*171;r(x,0,8,512,'#211f1d');r(x+21,56,127,7,'#ffe5af');r(x+17,118,136,70,'#c89b62');
   for(let j=0;j<3;j++)r(x+27,129+j*18,68+10*j,5,'#ffe9be');
   r(x+9,323,161,13,'#e3b477');r(x+10,400,160,3,'#9c896d')
  }
  r(0,0,512,512,g(0,0,512,243,'#fff0','#c7e9ff42','#fff0','#fff2'))
 });
 panel(-16.4,b1+1.289,16.224,2.83,2.578,PI,snow,windows);
 litBox(-16.4,b1+2.62,16.172,2.87,.077,.165,0x362c26);
 const toGate=texture(1024,184,(r,t)=>{
  r(0,0,1024,184,'#f4f5f3');r(0,0,298,184,'#06833e');
  t('↓',78,83,123,127,'#fff');t('JR',211,92,90,125,'#fff');
  t('京葉地下丸の内口',657,63,71,676);t('Keiyo Underground Marunouchi Gate',657,135,41,669)
 });
 sign(-14.42,b1+2.70,14,3.94,way('東京ビル TOKIA　地上へ','Tokyo Building   /   Street','11','↑',true),toGate,H,.508);
 panel(-16.34,b1+1.57,11.77,1.076,.378,0,snow,texture(512,180,(r,t)=>{
  r(0,0,512,180,'#2c302e');t('B1',99,89,97,154,'#f4f4f1');
  t('東京ビル',337,62,48,232,'#f4f4f1');t('TOKIA',337,126,36,211,'#f4f4f1')
 }));
 for(const [foot,n] of tokiaStairs){
  const end=foot+n*tread,base=level(foot);
  for(let j=0;j<n;j++){
   const v=foot+tread*(j+.5),y=base+(j+.5)*riser;
   litBox(...at(0,v,y-.125),tread,.25,4.5,foot===2?0x3d3b39:0x858789);
   slab(-8-v,y+.003,14,tread,4.5,unlit,1,1,foot===2?0x5b5854:0xa5a7a6);
   litBox(...at(0,v-.145,y+.003),.042,.02,4.5,0xbdb8a9);
   litBox(...at(0,v-.084,y+.006),.016,.012,4.5,0x363b3d)
  }
  for(const s of sides){
   for(const y of [.67,.94]){
    const rail=(v,w)=>beam(at(s*2.08,v,level(v)+y),at(s*2.08,w,level(w)+y),.058,alum);
    rail(foot-.43,foot);rail(foot,end);rail(end,end+.34)
   }
   for(let j=0;j<=n;j+=3){
    const v=foot+tread*j;
    beam(at(s*2.08,v,level(v)+.67),at(s*2.08,v,level(v)+.94),.043,alum);
    beam(at(s*2.08,v,level(v)+.74),at(s*2.25,v,level(v)+.74),.04,coal)
   }
  }
 }
 // The crossing plane is partway up the outside stair. Extend its visible
 // treads and glazed sides into daylight so the route does not end in a wall.
 const light=texture(512,384,(r,t,g,d)=>{
  r(0,0,512,384,g(0,0,0,384,'#baddf3','#e5f4f9','#fbfaf1'));
  for(let i=0;i<8;i++){
   const x=i*64;
   r(x,143,64,241,'#c9d5d6');r(x+5,146,54,238,g(0,146,0,384,'#a1bac7','#e4f1f5','#65838c'));
   for(let j=0;j<5;j++)r(x,150+j*37,64,3,'#809399')
  }
  let seed=317;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  r(0,304,512,80,'#647953');
  for(let i=0;i<2900;i++){
   const x=rng()*512,y=261+sin(x*.035)*16+rng()*135;
   d(x,y,2+6*rng(),y<287?'#93ab76':rng()<.55?'#607e4a':'#435d3b')
  }
  for(let i=0;i<5;i++)r(128*i,294,5,90,'#757f81');
  r(0,294,512,7,'#858d8f');r(0,301,512,83,'#8cbdc68c')
 });
 slab(-19.49,street+3.54,14,5.02,4.52,unlit,1,1,0xbaddf3,true);
 for(const s of sides){
  panel(-19.49,(top+street+3.54)/2,14+s*2.25,5.02,street+3.54-top,s<0?0:PI,0xbaddf3,unlit);
  panel(-20.98,b1+1.78,14+s*2.25,2.04,3.56,s<0?0:PI,snow,ivory,2,4)
 }
 panel(-16.978,(top+street+3.54)/2,14,4.5,street+3.54-top,-H,0xdbdbd8,ivory,3,3);
 panel(-21.994,street+1.75,14,4.5,3.59,H,snow,light);
 litBox(-21.916,street-.09,14,.174,.18,4.5,0x9b9c9b)
}
// The 5 on the directory alongside the portal identifies Marunouchi
// 3-chome. The Forum's own access plan specifies passage 4 for its B1.
function forumEntrance(k,h){
 const {litBox,panel,solid,slab,spot,beam,shadow,pillar,unlit}=k;
 const stone=texture(384,640,(r,t,g)=>{
  r(0,0,384,640,g(0,0,384,0,'#716f67','#938d83','#78756c'));
  for(let i=0;i<4;i++){r(0,160*i,384,2,'#24251f');r(0,160*i+2,384,1,'#b5b2a2')}
  for(let i=0;i<6700;i++)r((i*417)%384,(i*i*19+i*193)%640,1.7,1.3,i%2?'#0002':'#fff2')
 });
 const caption=texture(1536,153,(r,t,g)=>{
  r(0,0,1536,153,g(0,0,0,153,'#5d5b52','#747064','#65635c'));
  t('Tokyo International Forum    東京国際フォーラム',770,81,65,1378,'#292921');
  t('Tokyo International Forum    東京国際フォーラム',768,78,65,1378,'#ccc8b8')
 });
 const map=texture(480,1472,(r,t,g,d)=>{
  r(0,0,480,1472,'#ffcf13');r(0,11,169,174,'#171717');
  t('出口',54,62,39,91,'#ffde3f');t('Exit',54,111,30,67,'#ffde3f');t('5',121,92,95,66,'#ffde3f');
  t('丸の内三丁目',320,62,39,245);t('Marunouchi 3-chome',324,109,23,239);
  r(0,221,480,458,'#fae59a');
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   const x=12+94*j,y=237+109*i;
   r(x,y,79,91,'#b8a769');r(x+3,y+3,73,85,i%2?'#e4ba64':'#fcf5d9');
   for(let k=0;k<3;k++)r(x+8,y+14+12*k,39+7*(j%4),5,'#6a6758')
  }
  r(0,421,480,52,'#a19275');r(261,221,61,458,'#a19275');d(297,445,24,'#cf3720');d(297,445,10,'#fff');
  for(const [i,ar,id,jp,en] of [[0,'←','4','東京国際フォーラム','Tokyo International Forum'],[1,'→','5','丸の内三丁目','Marunouchi 3-chome'],[2,'→','','丸の内パークビル','Marunouchi Park Building'],[3,'→','','丸の内南口','Marunouchi South Gate'],[4,'→','','丸ノ内線','Marunouchi Line']]){
   const y=694+i*148;r(0,y,480,3,'#eee9cf');t(ar,36,y+68,46,58);
   if(id){r(67,y+36,59,69,'#191b20');t(id,97,y+70,44,56,'#ffce10')}
   t(jp,142,y+50,34,322,'#16191b','left');t(en,144,y+99,22,316,'#202124','left')
  }
 });
 const logo=texture(256,1040,(r,t,g,d,c)=>{
  r(0,0,256,1040,g(0,0,256,0,'#c9cac6','#f8f7ed','#f5f5e9','#d0d0c8'));
  c.save();c.translate(132,138);c.rotate(.38);c.lineWidth=5;c.strokeStyle='#243661';
  for(let i=-5;i<=5;i++){c.beginPath();c.ellipse(i*10,0,43,96,0,0,2*PI);c.stroke()}
  c.restore();
  for(const [i,v] of Array.from('東京国際フォーラム').entries())t(v,164,294+78*i,73,77,'#121722');
  c.translate(78,266);c.rotate(H);t('Tokyo International Forum',353,0,46,688,'#191d23')
 });
 for(const side of sides){
  const z=14+side*2.84;
  litBox(7.79,F+h/2,z,.42,h,1.18,0x54514a);
  panel(7.568,F+h/2,z,1.184,h,-H,snow,stone);
  panel(7.801,F+1.37,14+side*2.242,.46,2.74,side<0?0:PI,0x414245,unlit);
  litBox(7.558,F+.09,z,.038,.18,1.18,0x3f413c);
  solid(7.79,z,.42,1.18)
 }
 litBox(7.79,F+3.11,14,.427,.87,4.5,0x625f53);
 panel(7.561,F+3.11,14,4.47,.87,-H,snow,stone);
 panel(7.552,F+2.972,14,4.47,.438,-H,snow,caption);
 litBox(7.548,F+1.71,16.866,.089,3.4,.958,0x333736);
 litBox(7.49,F+1.71,16.866,.039,3.33,.921,alum);
 panel(7.459,F+1.73,16.866,.806,2.47,-H,snow,map);
 // Preserve a clear walking line to the left of the wayfinding column.
 const z=14.975;
 pillar(7.45,z,F,2.71,.387,0xe0e0dc);
 panel(7.038,F+1.536,z,.495,1.988,-H,snow,logo);
 litBox(7.739,F+2.697,14,.568,.062,4.48,0x4f5053);
 for(const j of [12.35,13.93,15.68])spot(7.749,F+2.661,j);
 // The Forum is set back behind a low dark reveal. Its floor is level in
 // the vestibule, then rises with the steps from local x=10 onwards.
 slab(9,F,14,2.02,4.5,k.paving,.4,.9,0x8a847d);
 slab(9,F+2.745,14,2.02,4.5,k.roof,.51,1.11,0x646160,true);
 panel(9,F+1.378,11.752,2.02,2.756,0,0x4a4249,stone);
 panel(9,F+1.378,16.248,2.02,2.756,PI,0x4a4249,stone);
 panel(9.992,F+3.149,14,4.5,.819,-H,0x2c2c27,unlit);
 panel(9.995,F+3.149,14,4.5,.819,H,0x2c2c27,unlit);
 for(const i of [8.54,9.62])for(const j of [12.76,15.65])spot(i,F+2.743,j);
 k.tactile(8.484,F,14,.98,.32,false);
 // Dark side casing of the escalator, parallel to the stairs.
 for(const side of [14.835,16.05]){
  beam([10,F+.76,side],[13.2,F+2.36,side],.15,0x303436);
  beam([9.24,F+.76,side],[10,F+.76,side],.137,0x252927);
  beam([9.28,F+.1,side],[9.26,F+.75,side],.1,0x555552);
  litBox(9.65,F+.39,side,.765,.708,.076,0x95988e);
  for(let i=0;i<10;i++)litBox(10.16+i*.32,F+.45+i*.16,side,.32,.83,.106,0x777c77)
 }
 for(let j=0;j<10;j++){
  const x=10.16+j*.32;
  litBox(x,F+.13+j*.16,15.43,.319,.125,1.118,0x292d2f);
  litBox(x-.134,F+.199+j*.16,15.43,.039,.012,1.112,0xe6c368)
 }
 solid(9.62,15.45,.74,1.3);
 const poster=texture(288,675,(r,t,g,d)=>{
  r(0,0,288,675,'#fbfdfb');r(16,13,256,99,'#1f3763');t('INFORMATION',143,62,32,240,'#fff');
  for(let j=0;j<9;j++){const y=142+54*j;r(18,y,27,28,'#8794b9');r(65,y+4,174,6,'#999');r(65,y+17,111,4,'#bababa')}
 });
 panel(9.1,F+1.35,11.766,.935,1.71,0,snow,poster);
 shadow(7.85,F,14,2.566,7.56);
}

// The two halves of the JR lightbox are part of one fixture. Looking out
// from the gate, the Forum is on the left, the west hall straight ahead.
function wayfinding(k,h){
 const {litBox,panel,solid,slab,sign,tactile,roof,wall,paving}=k;
 const jr=texture(2048,276,(r,t,g,d,ctx)=>{
  r(0,0,2048,276,g(0,0,0,276,'#ebefe9','#ffffff','#fffeff','#e4e7e8'));
  r(0,0,872,276,g(0,0,0,276,'#00852d','#07a339','#008733','#00612b'));
  r(872,0,9,276,'#172024');
  for(const [x,c] of [[130,'#fff'],[1038,'#171819']]){
   ctx.beginPath();ctx.moveTo(x,36);ctx.lineTo(x-92,126);ctx.lineTo(x-92,179);
   ctx.lineTo(x-18,107);ctx.lineTo(x-18,243);ctx.lineTo(x+18,243);ctx.lineTo(x+18,107);ctx.lineTo(x+92,179);ctx.lineTo(x+92,126);ctx.closePath();ctx.fillStyle=c;ctx.fill()
  }
  t('JR',331,66,105,161,'#fff');t('JR東日本',345,118,28,132,'#fff');
  for(const [j,id,col] of [[0,'JT','#f6750b'],[1,'JO','#126dd2'],[2,'JK','#00aedb'],[3,'JY','#8bc531'],[4,'JC','#ec6525'],[5,'JU','#eb762a'],[6,'JJ','#28928a'],[7,'JE','#c81947'],[8,'JM','#ec6a2c']]){
   const x=446+(j%5)*70,y=11+62*Math.floor(j/5);
   r(x-3,y-3,61,61,'#fff');r(x,y,55,55,col);r(x+5,y+5,45,45,'#fff');t(id,x+27,y+27,33,44)
  }
  t('京葉地下丸の内口',257,171,55,562,'#fff','left');
  t('Keiyo Underground Marunouchi Entrance',258,215,33,570,'#fff','left');
  t('京叶地下丸之内入口     게이요 지하 마루노우치 입구',258,250,23,564,'#fff','left');
  r(1150,19,61,230,'#d20e40');r(1155,24,51,51,'#fff');t('JE',1180,48,33,47);
  t('京葉線',1275,86,107,370,'#181b1b','left');
  ctx.font='65px Arial,sans-serif';ctx.fillStyle='#1e2025';ctx.textAlign='left';ctx.fillText('Keiyō Line',1275,178,363);
  t('（舞浜方面）',1692,57,47,277,'#161815','left');
  t('(for Maihama)',1699,116,30,252,'#303338','left');
  t('（武蔵野線）',1690,177,45,242,'#161815','left');
  t('(Musashino Line)',1699,230,27,254,'#303338','left');
  r(1935,167,58,58,'#f15e15');r(1940,172,48,48,'#fff');t('JM',1965,196,30,45)
 });
 const exits=texture(1860,242,(r,t,g,d)=>{
  r(0,0,1860,242,'#ffda2f');r(583,0,704,242,'#f4fafb');
  for(const [x,arrow,ja,en] of [[0,'↑','馬場先通り方面','Babasaki-dori'],[583,'↑','丸の内地下南口','Marunouchi Underground South'],[1287,'↑','パークビル・12','Park Building / Exit 12']]){
   t(arrow,x+77,112,139,135);
   const w=x===583?510:401;
   t(ja,x+151,79,61,w,'#161717','left');t(en,x+153,168,37,w,'#181819','left')
  }
 });
 const z=9.05;
 litBox(0,F+3.052,z,6.35,.947,.171,0x171c1e);
 panel(0,F+3.052,z+.097,6.27,.855,0,snow,jr);
 // Keep the exit header on the arch visible from the gates. The smaller,
 // suspended yellow-and-white board is in the lower hall after the arch.
 litBox(-.98,F+2.677,24.74,5.32,.719,.13,coal);
 panel(-.98,F+2.677,24.646,5.28,.69,PI,snow,exits);
 panel(-.98,F+2.677,24.834,5.28,.69,0,snow,jr);
 for(const x of [-3.21,1.25])litBox(x,F+3.12,24.74,.029,.27,.029,coal);
 panel(0,F+3.052,z-.097,6.27,.855,PI,snow,way('丸の内・国際フォーラム方面','Marunouchi / Tokyo International Forum','','↑',true));
 for(const s of sides)litBox(s*3,F+3.796,z,.052,.632,.041,0x282927);
 // Small dark work booth at the edge of the north side.
 const booth=texture(320,896,(r,t,g,d,c)=>{
  r(0,0,320,896,g(0,0,320,0,'#191c20','#2d3035','#262627'));t('S',169,172,192,198,'#e8e8eb');
  c.translate(98,298);c.rotate(H);t('STATION WORK',273,0,61,522,'#fff')
 });
 solid(-6.93,17.98,1.6,1.6);
 litBox(-6.93,F+1.16,17.98,1.6,2.32,1.6,0x343232);
 panel(-6.5,F+1.16,17.166,.802,2.306,PI,snow,booth);
 panel(-6.093,F+1.16,17.59,.808,2.31,H,snow,booth);
 litBox(-7.313,F+1.165,17.157,.646,2.216,.035,0x565853);
 litBox(-7.059,F+1.164,17.124,.027,.367,.072,alum);
 // Actual public passage continues beyond the lintel, in the same scene.
 for(const s of sides){
  panel(s*6.625,F+h/2,19,2.75,h,PI,0xc9c4bb,wall);
  litBox(s*5.44,F+h/2,18.79,.38,h,.434,0x908f84);
  litBox(s*5.30,F+1.694,18.95,.063,3.39,.247,0x494644);
 }
 litBox(0,F+3.408,19,10.56,.27,.56,0x928f87);
 tactile(0,F,16.5,.32,5,false)
}
// Paid side of the passage from the main station. The rest of the walk
// beyond the threshold belongs to jrSouth. Show the landing and the
// second descent across the threshold without duplicating its walk mask.
// https://1rankup.jp/tokyoeki/keiyo-line.html (Keiyo platform entrance)
function transferApproach(k,h,led,time){
 const {slab,panel,litBox,paving,wall,sign,tactile,spot}=k;
 // Station kit (across, -along) = walking frame (z, -x).
 const {x,z,half}=transferDoor,top=F+h;
 const throat=z-6,foot=z-(southEnd.z-descents.at(-1)-run),wide=4.8;
 const louvres=texture(512,512,(r,t,g)=>{
  for(let i=0;i<512;i+=32){
   r(0,i,512,32,g(0,i,0,i+32,'#737a7f','#e3e6e5','#b6bbbd','#73787b'));
   r(0,i,512,3,'#484e53')
  }
  r(0,0,2,512,'#65696a')
 });
 for(const [a,b,w] of [[z,throat,half],[throat,foot,wide]]){
  const len=a-b,mid=(a+b)/2,n=Math.round(len/3);
  slab(mid,F,-x,len,2*w,paving,len/5,2*w/5,0xedece8);
  slab(mid,top,-x,len,2*w,louvres,n,2*w/1.8,snow,true);
  for(const s of sides){
   const side=-x+s*w;
   panel(mid,F+h/2,side,len,h,s>0?PI:0,snow,wall,len/4);
   litBox(mid,F+.105,side-s*.025,len,.21,.05,0x656b6b);
   litBox(mid,F+2.57,side-s*.019,len,.105,.025,0xc92139);
   litBox(mid,F+2.42,side-s*.019,len,.041,.025,0xe79434);
   litBox(mid,top-.058,-x+s*2.1,len,.11,.235,0x626870);
   for(let i=0;i<n;i++){
    const at=a-(i+.5)*len/n;
    litBox(at,top-.124,-x+s*2.1,len/n-.21,.043,.169,cream);
    spot(at,top,-x+s*(w-.86))
   }
  }
 }
 for(const s of sides){
  panel(throat,F+h/2,-x+s*(wide+half)/2,wide-half,h,-H,snow,wall);
  panel(foot-run/2,F+(depth+h)/2,-x+s*wide,run,h+depth,s>0?PI:0,snow,wall,2.4,2)
 }
 // From B2 the near ends of the two escalators and the stairs beyond
 // them should remain visible, with the same spacing as on the JR side.
 for(let j=0;j<32;j++){
  const u=foot-(j+.5)*run/32,y=F+(j+.5)*depth/32;
  litBox(u,y-.102,-x,run/32,.202,wide*2,0xaaa29a);
  for(const off of [0,1.84])litBox(u,y-.081,-x+off,run/32,.172,1.78,0x373d40);
  litBox(u+.126,y+.01,-x,.03,.01,wide*2,0xe3bd54)
 }
 for(const d of [-.92,.92,2.76]){
  for(const [v,w,col] of [[.14,.16,alum],[.92,.13,alum],[1,.094,coal]])
   k.beam([foot+.21,F+v,-x+d],[foot-run-.21,F+depth+v,-x+d],w,col);
  litBox(foot,F+.47,-x+d,.41,.92,.19,alum)
 }
 k.quad([foot,top,-x-wide],[foot,top,-x+wide],[foot-run,top+depth,-x+wide],
  [foot-run,top+depth,-x-wide],snow,louvres,6,5);
 panel(foot-run,F+depth+h/2,-x,2*wide,h,H,snow,wall,2.4);
 const back=way('在来線のりかえ・南通路','JR Lines via South Passage','','↑');
 const ahead=way('京葉線・武蔵野線','Keiyo & Musashino Lines','1–4','↑');
 sign(z,F+2.88,-x,4.53,back,ahead,H,.27);
 // Join the north-side tactile strip. Its existing cross strips lead to
 // the two opposite descents at x=155 and x=164.8, clear of the columns.
 const end=-4.32,bend=throat-2,far=throat-5,len=Math.hypot(3,2.46);
 const corner=(u,d,s)=>[u-s*.16*2.46/len,F+.017,-x-d+s*.16*3/len];
 k.slab((throat+foot)/2,F+.012,-x-1.935,throat-foot,.19,k.unlit,1,1,0xc92139);
 tactile((bend+end)/2,F,-x,end-bend,.32,false);
 k.quad(corner(bend,0,1),corner(bend,0,-1),corner(far,2.46,-1),corner(far,2.46,1),snow,k.bars,1,len/.32);
 tactile((far+foot)/2,F,-x-2.46,far-foot,.32,false);
 tactile(foot+.55,F+.005,-x-2.825,.58,3.35);
 tactile(-4.16,F+.005,-x,.64,.64);
 const platforms=texture(1024,184,(r,t)=>{
  r(0,0,1024,184,'#fcfcf6');
  for(const [i,label,en,color] of [[0,'京葉線のりば','Keiyo Line','#ce2540'],[1,'武蔵野線','Musashino Line','#f16b20']]){
   const u=38+493*i;
   r(u,23,25,138,color);t(label,u+46,67,73,389,'#20272a','left');
   t(en,u+48,135,40,388,'#2a3033','left')
  }
 });
 // The vaulted crossing is taller than the passage, with room to hang
 // the departure indicators above the line names and clear the stairs.
 sign(1.05,F+2.82,-x,5.06,back,platforms,H,1.16);
 litBox(1.05,F+3.66,-x,.18,.71,5.09,coal);
 panel(.951,F+3.66,-x-.35,4.30,.623,-H,snow,led);
 panel(.951,F+3.66,-x+2.15,.615,.615,-H,snow,time)
}
function gate(scene,block){
 const k=kit(scene,block,'京葉地下丸の内口 B2');
 const {panel,wall,litBox,slab,paving,sign,pillar,flight,tactile,spot,finish}=k;
 const h=3.55,top=F+h;
 const ribs=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,512,0,'#9a968e','#d5d1c2','#c6c1b3','#c1c0b8','#918d87'));
  for(let i=0;i<512;i+=6.4)r(i,0,2.2,512,'#39373586');
  r(0,0,512,2,'#524f4b');r(0,253,512,2,'#524f4b')
 });
 const tile=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,0,512,'#797870','#ede8d9','#b2b1aa','#ada9a0','#9e9b92'));
  for(let i=0;i<32;i++){
   r(0,i*16,512,1,'#4c473e96');
   for(let j=0;j<8;j++)r((j*64+i%2*32),16*i,1,16,'#4c473e96')
  }
  r(0,490,512,22,'#575956')
 });
 // Each side of the central ticket line has an independent unpaid route.
 // West of the gates the Forum/TOKIA junction stays on the existing axis.
 deckSlab(k,2,-19,194,-8,8,F,false,paving,0xedece8);
 vault(k,-194,18.88,3.74,h);
 const passageSign=stationIdentity();
 for(const s of sides){
  slab(s*5.87,top,-87.5,4.26,213,ribs,1.5,47,snow,true);
  for(let j=-192;j<19;j+=2.5){
   spot(6.79*s,top,j);spot(4.72*s,top,j)
  }
  for(const z of [10.82,16.92,-6.8,-14,-21,-29,-37,-45,-53,-61,-69,-77,-85,-93,-101,-109,-117,-125,-133,-141,-149,-157,-165,-173,-188]){
   const x=5.31*s;
   pillar(x,z,F,h,.344,0xe1dfd5);
   for(const d of sides){
    litBox(x,F+h*.5,z+d*.341,.087,h,.027,0x44352d);
    litBox(x+.046,F+h*.5,z+d*.341,.012,h,.028,0xd3bf96)
   }
   litBox(x+s*.341,F+h*.5,z,.077,h,.103,0x3c3430);
   litBox(x+s*.385,F+h*.5,z,.016,h,.097,0xad9585)
  }
  // Only the junction itself narrows to 16 m. Beyond, the public aisles
  // add 6 m either side without putting a gate at the edge of the hall.
  const end=s<0?northEnd:194,d=end+11.75,Z=11.75-d/2;
  panel(s*8,F+h/2,17.625,2.75,h,-s*H,snow,tile,.72);
  slab(s*11,F,Z,6,d,paving,1.2,d/5);
  slab(s*11,top,Z,6,d,ribs,1.6,d/4,snow,true);
  panel(s*14,F+h/2,Z,d,h,-s*H,snow,tile,d/4);
  litBox(s*13.96,F+.116,Z,.072,.232,d,0x605950);
  panel(s*11,F+h/2,11.75,6,h,PI,snow,tile,1.7);
  panel(s*11,F+h/2,-end,6,h,0,snow,tile,1.7);
  for(const a of [9.17,12.89]){
   litBox(s*a,top-.071,Z,.17,.132,d,0x474848);
   for(let z=10;z> -end+1;z-=3.14)litBox(s*a,top-.147,z,.108,.023,2.9,cream)
  }
  for(let z=3;z> -end+3;z-=9.6){
   pillar(13.45*s,z,F,h,.285,0xdedbd0);
   if(Math.round((3-z)/9.6)%4!==1)continue;
   litBox(13.94*s,F+1.6,z-3,.081,1.38,2.11,0x4a4844);
   panel(13.88*s,F+1.6,z-3,2.04,1.3,-s*H,snow,passageSign)
  }
  tactile(s*11,F,Z-1,.32,d-6,false);
  tactile(s*5.5,F,9.75,11,.32,false);tactile(s*11,F,9.75,.62,.62);
  const onward=s<0?way('丸の内三丁目方面','Marunouchi 3-chome','3','↑',true):way('京葉地下八重洲口方面','Keiyo Yaesu Gate','1・2','↑',true);
  const back=s>0?way('東京国際フォーラム','Tokyo International Forum','4','↑',true):way('東京ビル・丸の内口','TOKIA / Marunouchi','11','↑',true);
  for(let z=5;z> -end+7;z-=31)sign(s*11,F+2.84,z,4.08,onward,back,0,.35);
  // Unpaid corridors have a continuous physical partition to the platforms.
  // Near the gate a low stainless fence preserves the view across the hall.
  for(let i=0;i<17;i++){
   const z=4-i*.88;
   litBox(8*s,F+.57,z,.072,1.14,.061,alum);
   for(const f of [.26,.64,1.12])litBox(s*8,F+f,z-.44,.069,.058,.88,alum)
  }
  // Use the same cut for the collision box, tile faces and trim. Only
  // the north wall beyond the public aisle opens into the transfer.
  const {x,half}=transferDoor;
  const spans=s<0?[[-4,x-half],[x+half,eastGate]]:[[-4,eastGate]];
  for(const [from,to] of spans){
   k.solid(s*8,-(from+to)/2,.16,to-from);
   for(let i=max(11,from);i<to;i+=10){
    const len=min(10,to-i),z=-i-len/2;
    litBox(8*s,F+h/2,z,.13,h,len,0xb0aaa1);
    for(const side of sides)panel(8*s+.074*side,F+h/2,z,len-.02,h,side*H,0xf3eeee,tile,len*.26);
    litBox(8*s,F+2.63,z,.184,.093,len-.03,0x715453)
   }
  }
  for(const x of [5.96,72.98,115.98,156.9,163,177.4])tactile(s*2.08,F,-x,4.16,.33,false);
  tactile(s*4.16,F,-91.68,.32,171.44,false)
 }
 flight(10,F,14,-H,true,h,way('東京国際フォーラム','Tokyo International Forum','4','↑',true));
 flightsAt(k,2,h,way);
 // A smaller, distinct gate on the Yaesu end. Its public side joins the
 // southern passage. Deliberately stop before the unmodelled exits.
 const yaesu=way('京葉地下八重洲口','Keiyo Underground Yaesu Gate','','↑',true);
 const backWest=way('京葉地下丸の内口','Keiyo Underground Marunouchi Gate','','↑',true);
 for(const s of sides){
  for(const y of [.3,.69,1.07])litBox(s*5.28,F+y,-eastGate,5.44,.071,.066,alum);
  for(let j=0;j<8;j++)litBox(s*(2.6+.75*j),F+.56,-eastGate,.057,1.12,.057,alum);
  k.solid(s*5.28,-eastGate,5.44,.18);
  const x=5.5*s;
  litBox(x,F+1.74,-eastGate,2.98,3.48,3.17,0xd0cabd);
  k.solid(x,-eastGate,2.98,3.17);
  for(const a of sides){
   litBox(x,F+1.56,-eastGate+a*1.6,2.56,1.18,.06,0x45565e);
   litBox(x,F+.94,-eastGate+a*1.64,2.8,.12,.23,alum)
  }
 }
 for(const x of [-2.52,-1.26,0,1.26,2.52]){
  k.solid(x,-eastGate,.4,2.26);
  litBox(x,F+.46,-eastGate,.4,.92,2.26,0xa0a69d);
  litBox(x,F+.98,-eastGate,.42,.14,2.29,0x303437);
  for(const s of sides){
   litBox(x,F+.63,-eastGate+1.14*s,.395,.56,.065,0x188442);
   litBox(x,F+1.064,-eastGate+.93*s,.29,.035,.26,0x42daec)
  }
 }
 sign(0,F+2.94,-eastGate,5.24,yaesu,way('東京駅　京葉地下八重洲口','Tokyo Station    Keiyo Yaesu Gate','JR'),0,1.03);
 panel(0,F+h/2,-194,16,h,0,snow,wall,4);
 panel(-8,F+h/2,-187.5,13,h,H,snow,tile,3);
 panel(0,F+1.67,-193.98,5.2,.932,0,snow,way('八重洲二丁目・鍛冶橋方面','Yaesu / Kajibashi','1・2','',true));
 panel(-11,F+1.72,-northEnd+.03,4.17,.748,0,snow,way('丸の内三丁目方面','Marunouchi 3-chome','3','',true));
 tactile(5.815,F,-187,10.37,.32,false);
 tactile(.63,F,-182.2,.32,9.6,false);
 for(const z of [-178.85,-183.06,-187])tactile(.63,F,z,.6,.6);
 sign(8.2,F+2.86,-187,4.33,backWest,yaesu,H,.32);
 const exits=way('京葉地下八重洲口','Keiyo Yaesu Gate','','↑',true);
 for(const a of [29,56,89,126,140])sign(0,F+2.94,-a,4.32,exits,backWest,0,1.12);
 tactile(0,F,3.526,.32,20.31,false);
 tactile(4.008,F,14,7.996,.32,false);
 tactile(0,F,14,.64,.64);
 for(const z of [1.91,6.01])tactile(0,F,z,1.05,.6);
 machines(k);
 litBox(0,F+3.007,4,16,1.09,.38,0xb6b5ab);
 litBox(1.733,F+3.021,4,5.72,.91,1.296,coal);
 litBox(5.201,F+3.023,4,.84,.84,1.292,coal);
 litBox(0,F+2.489,4.622,15.83,.034,.068,cream);
 const led=destinationBoard(),time=clock();
 transferApproach(k,h,led,time);
 panel(1.733,F+3.021,4.663,5.63,.84,0,snow,led);
 panel(1.733,F+3.021,3.331,5.63,.87,PI,snow,stationIdentity());
 panel(5.201,F+3.023,4.66,.79,.79,0,snow,time);panel(5.201,F+3.023,3.34,.79,.79,PI,snow,time);
 const path=texture(1500,209,(r,t)=>{
  r(0,0,1500,209,'#edece0');
  for(const [x,d,ja,en] of [[139,'←','丸の内三丁目方面','for Marunouchi 3-chome'],[900,'↑','丸の内方面','for Marunouchi']]){
   r(x,62,93,84,'#282724');t('出口',x+46,88,36,80,'#fcf7de');t('Exit',x+46,123,22,80,'#fff');
   t(d,x===139?73:1411,103,110,110);t(ja,x+108,77,47,384,'#1c1a18','left');
   t(en,x+108,131,29,369,'#30302d','left')
  }
 });
 litBox(1.464,F+3.2,.746,4.97,.775,.146,0x272931);
 panel(1.464,F+3.2,.831,4.894,.713,0,snow,way('京葉線　のりば','Keiyō Line Platforms','JE','↑'));
 panel(1.464,F+3.2,.663,4.894,.713,PI,snow,way('京葉地下丸の内口','Keiyo Underground Marunouchi Exit','','↑',true));
 for(const x of [-.55,2.82])litBox(x,F+3.948,.732,.039,.786,.039,0x525450);
 // Free-passage branch visible directly beyond the gate.
 litBox(0,F+3.51,18.42,7.66,.756,.35,0xa09c93);
 panel(0,F+3.51,18.211,7.65,.743,PI,snow,path);
 for(const x of [-3.38,3.38])litBox(x,F+3.95,18.42,.048,.163,.042,0x41473d);
 for(const s of sides){
  litBox(s*3.96,F+3.379,18.42,.49,.316,.36,0xb3afa6);
  litBox(s*3.53,F+3.863,18.42,.56,.035,.345,0xffffe8)
 }

 // A muted reddish tile circle at the gate meets the yellow guide.
 const medallion=texture(1024,512,(r,t,g,d,c)=>{
  c.save();c.scale(1,.82);d(512,470,456,'#e4cbb9');c.restore();
  for(let x=0;x<1024;x+=64)r(x,0,.67,512,'#49372723');
  for(let y=0;y<512;y+=64)r(0,y,1024,.67,'#49372723')
 });
 medallion.transparent=true;medallion.depthWrite=false;medallion.opacity=.28;
 slab(0,F+.006,6.2,10.1,6.37,medallion);
 // The adjacent vending machine and notice stand flank the opening into
 // the Forum. Keep them against the wall so the central approach is clear.
 const drinks=texture(422,758,(r,t,g,d,c)=>{
  r(0,0,422,758,g(0,0,422,0,'#bfbfbe','#fff','#c4c5c5'));
  r(16,42,388,394,'#dae9fa');
  for(let j=0;j<3;j++){
   const y=54+j*126;r(18,y+89,385,31,'#777e87');
   for(let i=0;i<10;i++){
    const x=23+i*38;
    r(x+8,y+21,24,66,'#687577');r(x+14,y+4,12,19,'#9aa9ad');r(x+13,y+4,14,7,'#f3efee');
    r(x+8,y+33,24,42,['#849557','#e49e4a','#3e7082','#476934','#365488','#af422f'][(j*3+i*5)%6]);
    r(x+12,y+33,3,42,'#fff9');r(x+10,y+96,21,10,'#e3f7fc')
   }
  }
  r(265,451,127,151,'#242b38');r(276,464,99,41,'#7789ae');r(282,526,76,9,'#d4cc75');
  d(356,568,15,'#52a0ce');t('acure',131,513,53,212,'#12476d');r(33,643,343,89,'#262631');
  r(49,659,315,55,'#4d545d');r(49,659,315,9,'#656e79')
 });
 litBox(7.568,F+1.023,10.234,.834,2.04,1.15,0x888b86);
 panel(7.141,F+1.023,10.234,1.132,2.024,-H,snow,drinks);
 k.solid(7.568,10.234,.834,1.15);k.shadow(7.227,F,10.234,1.8,2.7);
 const wayfinder=texture(354,894,(r,t,g,d)=>{
  r(0,0,354,894,'#212320');r(12,12,330,698,'#f5f7ee');t('i',171,88,96,134,'#2d4f84');
  r(28,139,298,150,'#e7ca60');
  for(let j=0;j<5;j++){r(32,310+73*j,297,57,'#d7dfdc');r(43,322+73*j,114+16*(j%3),16,'#666863')}
 });
 litBox(7.121,F+.847,10.993,.232,1.695,.68,0x333333);
 panel(6.994,F+.847,10.993,.659,1.689,-H,snow,wayfinder);
 k.solid(7.121,10.993,.232,.68);

 tokiaApproach(k,h);
 wayfinding(k,h);
 forumEntrance(k,h);
 sign(0,F+2.846,-5.73,4.39,way('京葉線　のりば','Keiyo Line Platforms','1–4','↓'),way('京葉地下丸の内口','Marunouchi Gate','','↑',true),0,1.281);
 finish()
}

function landing(scene,block){
 const k=kit(scene,block,'京葉線 B3');
 const {litBox,sign,panel,spot,pillar,tactile,wall,finish}=k;
 const tile=texture(48,512,(r,t,g)=>{
  r(0,0,48,512,g(0,0,0,512,'#8f694f','#f8c583','#ffe5a8','#f5c185','#ba855e'));
  for(let i=0;i<2;i++)r(24*i,0,1.1,512,'#786d5c');
  for(let i=0;i<17;i++)r(0,i*512/17,48,1.5,'#866241')
 });
 function blade(right,reverse){
  const pair=right?[2,1]:[4,3];if(reverse)pair.reverse();
  return texture(1200,200,(r,t,g)=>{
   r(0,0,1200,200,'#fffdf1');
   t(pair[0]+'',81,105,174,122);t(pair[1]+'',1119,105,174,122);
   for(const x of [150,689]){
    r(x,0,361,200,g(0,0,0,200,'#ca172c','#f14a26','#ef6d25'));
    t('京葉線・武蔵野線',x+180,52,39,326,'#fff');
    t('Keiyo Line  /  Musashino Line',x+180,108,24,330,'#fff');
    t('舞浜・海浜幕張・蘇我方面',x+180,158,26,331,'#fff')
   }
   t('↓',600,92,180,144)
  })
 }
 function display(s,num){
  return texture(1024,313,(r,t,g)=>{
   r(0,0,1024,313,'#191d22');
   r(0,0,1024,98,'#383940');r(275,19,34,56,'#d63145');
   t('京葉線・武蔵野線',146,36,46,225,'#fff');
   t('Keiyo / Musashino Lines',146,77,25,224,'#fff');
   t('舞浜・海浜幕張・西船橋方面',333,37,43,648,'#fff','left');
   t('for Maihama, Kaihimmakuhari & Nishi-Funabashi',333,77,25,650,'#ddd','left');
   t('↓',121,195,112,138,'#ffc562');
   t(num+' 番線',465,201,115,486,'#79eb8b');
   t('Tracks',857,203,72,253,'#fbd47b');
   for(let i=99;i<313;i+=7)r(0,i,1024,1.68,'#101116b4');
   for(let j=0;j<1024;j+=7)r(j,99,1.68,214,'#101116b4')
  })
 }
 // Full-length mezzanine. Parallel aisles run between the banks going up
 // to B2 and the stair openings to the two island platforms below.
 const h3=3.89;
 // Guide bands follow the round column, visible from both approaches.
 const band=(pair,arrow)=>texture(720,380,(r,t,g)=>{
  r(0,0,720,380,g(0,0,720,0,'#131821','#342d29','#242427','#171b21'));
  for(const [i,ja,en,col] of [[0,'京葉線','Keiyo Line','#cc273b'],[1,'武蔵野線','Musashino Line','#f67521']]){
   r(152,25+i*75,34,58,col);t(ja,205,38+i*75,36,365,'#fffff0','left');
   t(en,206,73+i*75,23,376,'#fff3d6','left')
  }
  t(arrow,179,238,124,148,'#fff3de');t(pair,413,243,133,303,'#ffffeb');
  t('のりば  /  Tracks',350,341,30,390,'#fff')
 });
 const sleeves=[band('1・2','↙'),band('1・2','↘'),band('3・4','↙'),band('3・4','↘')];
 function markedColumn(x,z,s){
  const radius=.432;
  pillar(x,z,0,h3,radius,snow,tile);
  for(let j=0;j<18;j++){
   const a=j*PI/9,i=(j+4)%9,face=(j<=4||j>13)?1:-1;
   panel(x+.44*sin(a),2.16,z+.44*cos(a),.156,.692,a,snow,sleeves[(s>0?0:2)+(face*s>0?1:0)],1/9,1,i/9)
  }
 }
 deckSlab(k,3,-23,185,-16,16,0,false,k.paving,0xfff3dc);
 deckSlab(k,3,-23,185,-16,16,h3,true,k.roof,0xeee6db);
 flightsAt(k,3,h3,way);
 const out=way('京葉地下丸の内口','Marunouchi Gate','','↑',true);
 const transfer=way('京葉地下八重洲口・のりかえ','Yaesu Gate & Transfers','','↑',true);
 const time=clock(),dest=destinationBoard();
 const row=texture(1024,208,(r,t,g)=>{
  r(0,0,1024,208,g(0,0,0,208,'#eaece9','#fffcf3','#efede3'));
  r(0,169,1024,27,'#b81938');r(0,196,1024,12,'#eb7025');
  t('京葉線・武蔵野線',340,60,74,601);t('Keiyo Line  /  Musashino Line',331,132,35,600);
  t('東京',840,57,80,268);t('Tokyo',840,130,39,249)
 });
 for(const s of sides){
  const x=s*9.6,num=s<0?'3・4':'1・2';
  panel(16*s,h3/2,-81,208,h3,-s*H,snow,wall,52);
  panel(0,h3/2,s===1?23:-185,32,h3,s===1?PI:0,snow,wall,8);
  litBox(15.951*s,1.55,-81,.066,.115,208,0xa94741);
  // Through paths remain legible even between adjacent shafts.
  for(const a of [4.68,6.07,14.45]){
   litBox(s*a,h3-.046,-81,.21,.114,208,0x777874);
   for(let i=0;i<65;i++)litBox(s*a,h3-.109,21.4-3.2*i,.139,.034,3.072,cream)
  }
  for(let i=-2;i<=22;i++){
   const z=-8*i;
   for(const u of [3.62,13.47]){
    pillar(s*u,z,0,h3,.418,snow,tile);
    litBox(s*u,h3-.091,z,1.21,.182,1.21,0xc0b8a7);
    for(const d of sides)spot(s*(u-.84),h3,z+d*1.8)
   }
   if(i%5===0)panel(15.89*s,1.85,z,4.59,.934,-s*H,snow,row)
  }
  tactile(s*5.36,0,-81,.32,201,false);
  const forward=blade(s>0,false),backward=blade(s>0,true);
  for(const w of decks[3].wells.filter(w=>!w.up&&w.z===x)){
   const u=(w.left+w.right)/2,z=-w.start+w.sign*1.7;
   sign(u,2.94,z,4.63,w.sign>0?forward:backward,null,w.sign>0?0:PI,.59);
   const col=s>0?w.left-.68:w.right+.68;
   markedColumn(col,-w.start-.32*w.sign,s);
   tactile(s*7.48,0,z+1.5*w.sign,4.26,.32,false);
   tactile(s*5.36,0,z+1.5*w.sign,.62,.62);
   tactile(x,0,z+.84*w.sign,.32,1.56,false)
  }
  const lcd=display(s,num);
  for(const v of [-4,61,94,132,165]){
   const z=-v;
   litBox(x,2.91,z,3.52,1.068,.18,coal);
   for(const f of sides){
    litBox(x+f*1.36,3.667,z,.062,.455,.063,coal);
    panel(x,2.91,z+.099*f,3.457,1.01,f>0?0:PI,snow,lcd)
   }
  }
  for(const v of [18,58,103,128,159]){
   sign(s*5.32,2.9,-v,3.24,transfer,out,0,.7)
  }
 }
 // Transverse yellow strip leads to both islands. The centreline ends at
 // each stair mouth instead of crossing the void.
 for(const x of [-4,22,66,94,132,166]){
  tactile(0,0,-x,10.72,.32,false);
  for(const s of sides)tactile(s*5.36,0,-x,.64,.64);
  litBox(0,2.986,-x,6.74,1.024,.213,coal);
  for(const f of sides){
   litBox(f*2.86,3.689,-x,.064,.406,.063,coal);
   panel(f*.47,2.986,-x+f*.114,5.67,.872,f>0?0:PI,snow,dest);
   panel(-f*2.823,2.986,-x+f*.117,.821,.821,f>0?0:PI,snow,time)
  }
 }
 for(const w of decks[3].wells.filter(w=>w.up)){
  const z=-w.start+w.sign*2.64;
  tactile(0,0,z,10.72,.32,false);
  for(const s of sides)tactile(s*5.36,0,z,.62,.62);
  tactile(0,0,z-w.sign*.48,.32,1.23,false)
 }
 const route=texture(1280,340,(r,t,g,d)=>{
  r(0,0,1280,340,g(0,0,0,340,'#ecefee','#fff','#f2f5f6'));
  r(0,0,1280,82,'#19262c');r(0,0,12,82,'#cb1643');
  t('京葉線',120,42,58,180,'#fff');t('Keiyo Line',346,48,41,240,'#f1f1f1');
  t('舞浜・海浜幕張・蘇我方面',1213,42,41,512,'#fff','right');
  const names=[['東京','Tokyo'],['八丁堀','Hatchobori'],['越中島','Etchujima'],['潮見','Shiomi'],['新木場','Shin-kiba'],['葛西臨海公園','Kasairinkaikoen'],['舞浜','Maihama']];
  r(104,157,1176,26,'#c92447');
  names.forEach(([ja,en],i)=>{
   const x=104+177*i;
   d(x,170,32,'#c92447');d(x,170,24,'white');t('0'+(i+1),x,171,28,42);
   t(ja,x,243,38,163);t(en,x,287,24,161)
  })
 });
 for(const s of sides){
  panel(0,1.61,s>0?22.94:-184.94,5.28,1.4,s>0?PI:0,snow,route);
  for(const x of [4.4,-36,-86,-134])panel(s*15.89,1.61,x,5.28,1.4,-s*H,snow,route)
 }
 finish()
}

function stationBoard(flipped=false){
 return texture(1024,330,(r,t,g,d,c)=>{
  r(0,0,1024,330,g(0,0,0,330,'#ebeeef','#fffffc','#f6f7f3'));
  const dx=flipped?786:0;
  r(47+dx,41,144,141,'#c72444');r(59+dx,104,120,66,'#fff');
  t('JE',119+dx,74,48,118,'#fff');t('01',119+dx,142,60,109);
  t('東　京',521,79,114,487);t('とうきょう',520,170,52,369);
  c.save();if(flipped){c.translate(1024,0);c.scale(-1,1)}
  r(0,213,962,48,'#169148');r(485,213,74,48,'#ca1e4b');
  c.beginPath();c.moveTo(962,213);c.lineTo(995,237);c.lineTo(962,261);c.fillStyle='#169148';c.fill();
  c.restore();
  t('Tokyo',520,298,53,245);t('はっちょうぼり',flipped?173:851,181,33,247);
  t('Hatchobori',flipped?160:864,295,37,260)
 })
}
function vending(){
 return texture(380,700,(r,t,g,d)=>{
  let seed=8177;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  r(0,0,380,700,g(0,0,380,0,'#868e99','#ebeeee','#fff','#a5b0bb'));
  r(12,21,356,345,'#263643');r(22,26,334,323,'#dcf2ff');
  for(let i=0;i<4;i++)for(let j=0;j<10;j++){
   const x=42+33*j,y=83+80*i,h=32+rand()*14;
   r(x-9,y-h-3,18,h+3,'#78919d');r(x-6,y-h-9,12,7,'#356962');
   r(x-10,y-h,20,h,['#f9cd69','#4ca3c5','#dd6767','#e3f1ee','#194e7b','#699558'][(rand()*6)|0]);
   r(x-8,y-h,4,h,'#fff7');r(x-9,y-24,17,7,'#fffb');r(x-16,y+1,33,16,i===3?'#d7281c':'#136cb3');
   d(x,y+9,5,'#fff')
  }
  r(28,368,325,5,'#f8ffff');
  r(261,389,96,153,'#2d3d43');r(278,409,60,19,'#b0dc5f');d(306,469,27,'#64ccef');
  r(32,556,320,91,'#28363c');r(42,566,299,54,'#44505a');r(0,684,380,16,'#313c42')
 })
}
function platforms(scene,block){
 const k=kit(scene,block,'東京　京葉線 B4');
 const {box,beam,solid,litBox,sign,panel,spot,slab,wall,roof,paving,unlit,shadow,tactile,flight,finish}=k;
 const h=3.29,w=5.4,end=102;
 const stairs=way('改札口へ（B3経由）','Ticket Gates via B3','B2','↑',true);
 const board=stationBoard(),reverseBoard=stationBoard(true),drinks=vending();
 const track=texture(512,768,(r,t,g)=>{
  r(0,0,512,768,g(0,0,512,0,'#131820','#504b45','#6a635e','#63594e','#494648','#181b21'));
  for(let i=0;i<8;i++){
   const y=i*96;r(65,y+14,378,42,'#423e39');r(60,y+20,388,26,'#55504b');
   for(const x of [180,332]){
    r(x-20,y+6,40,47,'#262323');r(x-17,y+10,34,36,'#76695d');
    r(x-17,y+12,34,8,'#8c7c6e')
   }
  }
  for(const x of [43,461])r(x,0,8,768,'#15191e')
 });
 const sidePanels=texture(768,320,(r,t,g)=>{
  r(0,0,768,320,g(0,0,0,320,'#292b31','#7e7b73','#cdc9c0','#b4aba1','#7d726a','#484644'));
  for(let j=0;j<3;j++)for(let i=0;i<48;i++){
   const x=i*16,y=54+63*j;
   r(x,y,15.4,62,i%17<4?'#e599802e':'#ffead21c');
   r(x+15,y,1,63,'#4b4541');r(x,y,16,1,'#453f37')
  }
  for(const y of [16,23,248,291])r(0,y,768,5,'#292628')
 });
 const marker=texture(384,384,(r,t,g)=>{
  r(0,0,384,384,'#292e33');
  r(5,5,374,8,'#efeff3');r(5,372,374,7,'#efeff3');
  t('京 葉 線',192,80,55,300,'#f6f6f6');t('0 km',192,182,126,330,'#fff');
  r(0,253,384,29,'#cc2741');t('POINT',192,332,57,275,'#f3f3f3')
 });
 const endCap=texture(512,176,(r,t,g)=>{
  r(0,0,512,176,g(0,0,0,176,'#353b40','#181d21','#0e1215'));
  for(let i=0;i<17;i++)r(i*32,0,7,176,'#262c30');
  for(const y of [22,86,121,146])r(0,y,512,5,'#13191a')
 });
 // Two terminal islands separated by the central pair of tracks.
 slab(0,-1.22,0,38,244,unlit,1,1,0x12191e);
 slab(0,4.36,0,38,244,unlit,1,1,0x1b1d21,true);
 for(const s of sides){
  panel(0,1.53,s*118,39,5.73,s<0?0:PI,snow,endCap,5);
  for(let p=0;p<2;p++){
   const x=(p?17.1:2.1)*s;
   slab(x,-1.184,0,4.19,234,track,1,39);
   for(const d of sides){
    const railX=x+d*.533;
    litBox(railX,-1.08,0,.102,.134,234,0x745448);
    slab(railX,-1.007,0,.079,234,unlit,1,1,0xb19e8a);
    litBox(railX,-.2,104,.16,1.66,.15,0x363736);
    beam([railX,-1,106],[railX,.6,104],.17,0x474749)
   }
   litBox(x,.25,104,2.51,.34,.24,0x702d24);
   litBox(x,.266,103.86,1.24,.14,.054,0xf3dec4);
   litBox(x,1.124,104,.088,1.59,.088,coal);litBox(x,1.75,104,.36,.43,.19,coal);
   litBox(x,1.74,103.875,.19,.19,.069,0xff3627);
   litBox(x,3.82,0,.033,.049,234,0x45484a)
  }
  panel(19.2*s,1.58,0,236,5.62,-s*H,snow,sidePanels,22);
  for(let j=-4;j<=4;j++){
   const z=j*22;
   litBox(19.14*s,1.62,z,.083,1.11,3.3,0x464849);
   panel(19.085*s,1.62,z,3.18,1.03,-s*H,snow,s<0?board:reverseBoard);
   litBox(19.06*s,2.67,z,.202,.108,3.22,cream)
  }
 }
 for(let i=-9;i<=9;i++){
  const z=12*i;
  litBox(0,1.56,z,.64,5.57,.7,0x504f4b);
  litBox(0,4.096,z,38,.427,.29,0x37383b)
 }
 const guide=texture(512,240,(r,t)=>{
  r(0,0,512,240,'#161d26');r(0,0,512,12,'#c62a4c');
  t('京葉線',256,80,86,459,'#f4f4fe');t('Keiyo Line',256,178,62,440,'#f9f9fe')
 });
 const numbers=[1,2,3,4].map(n=>texture(256,256,(r,t)=>{
  r(0,0,256,256,'#202a2e');r(0,218,256,38,'#d62045');t(''+n,128,118,208,184,'#fff')
 }));
 const stationBlade=texture(160,422,(r,t)=>{
  r(0,0,160,422,'#fcfcfc');r(0,0,160,103,'#bd1b43');t('JE 01',80,57,53,136,'#fff');
  t('東',80,180,97,121);t('京',80,289,97,121);t('Tokyo',80,381,35,143)
 });
 const beyond=way('京葉線','Keiyo Line','JE');
 for(const [i,x] of islands.entries()){
  slab(x,0,0,2*w,204,paving,2.16,40.8);
  for(const s of sides){
   const n=numbers[(i?0:2)+(s<0?1:0)];
   panel(x+w*s,-.574,0,204,1.149,s*H,0x33343a,unlit);
   litBox(x+w*s,-.077,0,.075,.155,204,0x858178);
   slab(x+(w-.134)*s,.013,0,.265,204,unlit,1,1,0xe58b46);
   tactile(x+(w-.984)*s,0,0,.343,204);
   slab(x+(w-1.23)*s,.009,0,.048,204,unlit,1,1,0xf5c52e);
   for(let j=0;j<40;j++){
    const z=-97.5+j*5;
    slab(x+s*(w-1.63),.016,z,.54,.067,unlit,1,1,0xc94352);
    slab(x+s*(w-1.41),.016,z+.21,.11,.32,unlit,1,1,0x248761)
   }
   for(let j=-4;j<=4;j++){
    const z=j*22+6,a=x+s*3.62;
    litBox(a,2.602,z,.694,.689,.146,coal);
    litBox(a,2.98,z,.044,.61,.042,alum);
    for(const d of sides)panel(a,2.602,z+.079*d,.66,.663,d>0?0:PI,snow,n);
   }
   litBox(x+s*4.86,h-.109,0,.37,.223,204,0x8a8987);
   for(let j=-8;j<=8;j++)slab(x+s*4.86,h-.232,j*12,.25,11.89,unlit,1,1,cream,true);
   for(const z of [-101.8,101.8]){
    box(x+s*2.62,.587,z,5.36,.061,.079,alum);
    box(x+s*2.62,1.11,z,5.36,.071,.082,alum);
    for(let j=0;j<6;j++)box(x+s*(j+.26),.582,z,.074,1.16,.071,alum);
    solid(x+s*2.62,z,5.38,.25)
   }
  }
  deckSlab(k,4,-102,102,x-w,x+w,h,true,roof);
  const nearWell=z=>decks[4].wells.some(q=>q.z===x&&abs(z+q.mid)<6.7);
  for(let j=-8;j<=8;j++){
   const z=j*12;
   if(nearWell(z))continue;
   litBox(x,h-.09,z,2*w,.188,.296,0x8d8b86);
   if(abs(z)>7){
    k.pillar(x,z,0,h,.449,0xe9dfd2);
    for(const s of sides){
     litBox(x,1.773,z+s*.46,.36,.9,.026,coal);
     panel(x,1.773,z+s*.48,.326,.86,s>0?0:PI,snow,stationBlade)
    }
   }
   if(abs(z)<92&&!nearWell(z+4.22)){
    sign(x,2.56,z+4.22,3.14,beyond,stairs,0,.516)
   }
  }
  // Equipment room, contrasting posters and vending machines near the origin.
  litBox(x,h*.5,0,5.64,h,6.51,0xbbb1a8);
  solid(x,0,5.64,6.51);
  for(const s of sides){
   panel(x,h*.5,s*3.263,5.64,h,s<0?PI:0,0xfff0dc,wall,1.61);
   panel(x+2.828*s,h*.5,0,6.49,h,s*H,0xf7e1d0,wall,1.8);
   const x1=x-1.53*s;
   litBox(x1,1,s*3.648,1.15,2,.79,0x8a9294);
   panel(x1,1,s*4.057,1.125,1.983,s<0?PI:0,snow,drinks);
   solid(x1,s*3.648,1.15,.79);
   shadow(x1,.001,s*4,2.7,2.02);
   litBox(x+1.54*s,1.086,s*3.294,1.12,2.18,.061,alum);
   panel(x+1.54*s,1.511,s*3.327,.73,.38,s<0?PI:0,snow,guide);
   panel(x,1.68,s*3.288,1.389,.59,s<0?PI:0,snow,guide)
  }
  slab(x,.023,6.59,.92,.92,marker);
 }
 flightsAt(k,4,h,way);
 finish()
}
