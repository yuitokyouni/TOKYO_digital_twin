import {canvasTexture} from '../render/texture.js';
// Tokyo Station public entrances and paid 1F corridor, modelled in code.
// JR East: https://www.jreast.co.jp/estation/stations/1039.html
// North Gallery: https://www.ejrcf.or.jp/gallery/access.html
// Tokyo Metro B1 north junction / M9 / M11–M14:
// https://www.tokyometro.jp/station/toppdf/tokyo.pdf#page=3
// Central Gate location and shallow barrel canopy (reference only):
// https://www.ekimeguri.com/lines/jr-e/sobu/1.html
// Not survey geometry: lengths/finishes/stair orientation are estimated;
// no private, retail, train-platform, or staff-room interiors.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {facilityGrid} from '../sim/undergroundAtlas.js';
import {stationOutlook} from './stationOutlook.js';
import {northDomeRoom,northThreshold,northPaidThreshold,northGateX} from './southDome.js';
import {buildLink,linkMaterials} from './oazoLink.js';
import {oazoStationZ} from './oazoLayout.js';
import {northExits} from '../sim/northExits.js';
import {northRects,northRoutes,northTies} from '../sim/northPlan.js';
import {buildNorthExits,northStairViews} from './northExits.js';
import {m12Rise,m12Flights,buildM12Street} from './stationM12.js';
const {abs,PI,cos,sin,min,max}=Math,H=PI/2,S=[-1,1];
const white=0xffffff, dark=0x232b30, metal=0x939c9f, pale=0xd4d4cc;
const north=-116.88,central=-36.26,axis=39.2,m12=-143;
const area=(rs,x,z)=>rs.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
// The union rule has no internal collision seams.
const within=rs=>(x,z,r=0)=>S.every(i=>S.every(j=>area(rs,x+i*r,z+j*r)));
const B1Rects=northRects;
const threshold=([x,z])=>({x,z});
const paidRects=[
 [147,205,north-5.3,north+5.3],
 [154,162,north-5.3,53.5],
 [147,205,central-4.6,central+4.6],
 [146.9,162,48.8,55.1],
 [146.9,152.1,48.8,62]
];
const centralRects=[[-9.2,-5.3,-1.85,1.85],[-5.5,5.52,-4.6,4.6],[5.51,6.17,-.69,3.6],[6.16,10.63,-4.6,4.6]];
const m12floor=(x,z)=>z>m12-1.55&&z<m12+1.55?m12Rise(x):0;
export const stationRooms={
 stationNorth:{...northDomeRoom,build(scene,block){
  northDomeRoom.build(scene,block);
  northPassageView(scene)
 }},
 stationCentral:{
  label:'東京駅　丸の内中央口',start:[-8,0,H],contains:within(centralRects),build:centralHall,
  links:[
   {x:-8.75,z:0,yaw:-H,width:3.3,to:'stationCentralDoor',label:'丸の内駅前広場へ'},
   {x:9.4,z:1.24,yaw:H,width:3.62,to:'stationConcourse',arrive:[150.5,central,H],manual:true,label:'丸の内中央口改札を入る'}
  ]},
 stationConcourse:{
  label:'東京駅 1F　北通路・中央通路（改札内）',start:[151,north,H],contains:within(paidRects),build:paidHall,
  links:[
   {x:148.3,z:north,yaw:-H,width:7.8,to:'stationNorth',arrive:[8.05,0,-H],manual:true,label:'丸の内北口改札を出る'},
   {x:148.3,z:central+1.24,yaw:-H,width:3.62,to:'stationCentral',arrive:[8.12,0,-H],manual:true,label:'丸の内中央口改札を出る'},
   {x:149.5,z:60.38,yaw:PI,width:4.7,to:'jrSouth',arrive:[5.5,-36,PI],label:'南通路・京葉線方面'}
  ]},
 stationNorthB1:{
  label:'東京駅 B1　北側地下連絡通路',start:[7.6,-88,0],contains:within(B1Rects),floor:m12floor,build:northB1,
  links:[
   ...northExits.map(w=>w.hall),
   {...threshold(northTies.shin),yaw:-H,width:4,to:'shinmaruB1',arrive:[-10.7,-88,-H],label:'新丸ビル 地下連絡口'},
   {...threshold(northTies.central),yaw:PI,width:4.6,to:'tokyoB1',arrive:[7,-23,PI],label:'丸の内地下中央口・南口方面'},
   {...threshold(northTies.oazo),yaw:0,width:8.1,to:'oazoB1',arrive:[0,oazoStationZ-1.4,0],label:'丸の内オアゾ・丸善方面へ'},
   {...threshold(northTies.east),yaw:H,width:4.35,to:'tokyoOte',arrive:[106.4,-138.2,H],label:'丸の内地下北口・東西線大手町駅方面'},
   {...threshold(northTies.m12),yaw:H,width:2.6,to:'stationM12',label:'M12 丸の内北口・地上へ'}
  ]}
};
function ink(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const r=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 const t=(str,x,y,size,width,color='#fff')=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='600 '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(str,x,y,width)};
 let seed=1029,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(g,r,t,rand);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function sign(jp,en,arrow='↑',yellow=false){
 return ink(1024,184,(g,r,t)=>{
  r(0,0,1024,184,'#222a30');
  if(yellow)r(7,8,151,168,'#ffda3a');
  const color=yellow?'#20252b':'#f6f6e8';t(arrow,82,90,125,135,color);
  t(jp,585,56,65,827);t(en,585,131,38,820)
 })
}
function kit(scene,block,name,warm=false,link=null){
 const gallery=(x,z)=>link&&x>=38&&z< -133;
 const q=facadeTools(scene,block,name,0,0,0),{box,quad,panel}=q;
 const plain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const tiles=ink(768,768,(g,r,t,R)=>{
  r(0,0,768,768,'#aaa8a0');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const k=190+R()*15|0,col=warm?'rgb('+k+','+(k-12)+','+(k-31)+')':'rgb('+k+','+(k-2)+','+(k-7)+')';
   r(i*96+.8,j*96+.8,94.5,94.5,col);
  }
  for(let i=0;i<49000;i++)r(768*R(),768*R(),1.7,1.3,i%2?'#474b471b':'#fff4');
  if(warm){
   g.strokeStyle='#8a7858';g.lineWidth=4;
   for(let j=-8;j<16;j++)for(const a of [-1,1]){g.beginPath();g.moveTo(0,j*96);g.lineTo(768,j*96+a*768);g.stroke()}
  }
 });
 const wall=ink(512,384,(g,r,t,R)=>{
  const c=warm?'#bdb194':'#b9bebd';r(0,0,512,384,c);
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   const k=(warm?172:187)+R()*12|0;
   r(i*128+1,j*64+1,126.5,62.5,'rgb('+k+','+(k-(warm?13:0))+','+(k-(warm?31:1))+')')
  }
  for(let i=0;i<18000;i++)r(512*R(),384*R(),1,1,i%2?'#65655b28':'#ffffda3d');
  if(warm){
   const shade=g.createLinearGradient(0,0,0,384);
   for(const [h,c] of [[0,'#28180780'],[.08,'#fff0c852'],[.5,'#8b67340e'],[.96,'#392b226a'],[1,'#231912bb']])shade.addColorStop(h,c);
   r(0,0,512,384,shade);
   for(const x of [128,384]){
    const pool=g.createRadialGradient(x,45,0,x,45,137);
    pool.addColorStop(0,'#fff8dbad');pool.addColorStop(1,'#ffedc200');
    r(x-128,0,256,189,pool)
   }
  }
  r(0,362,512,22,'#5d5c57');r(0,361,512,2,'#eceadd')
 });
 const ceiling=ink(384,384,(g,r)=>{
  r(0,0,384,384,'#9d9e98');for(let i=0;i<4;i++)for(let j=0;j<4;j++)r(96*i+1,96*j+1,94,94,warm?'#ccc5b5':'#dddeda')
 });
 function slab(a,b,c,d,y,m=plain,col=white,down=false){
  const A=[a,y,d],B=[b,y,d],C=[b,y,c],D=[a,y,c];
  quad(...(down?[D,C,B,A]:[A,B,C,D]),col,m,(b-a)/4.8,(d-c)/4.8,a/4.8,c/4.8)
 }
 function wallAt(x,z,X,Z,h){
  const w=Math.hypot(X-x,Z-z),ang=Math.atan2(z-Z,X-x);
  const stone=gallery((x+X)/2,(z+Z)/2);
  panel((x+X)/2,h/2,(z+Z)/2,w,h,ang,white,stone?link.wall:wall,w/(stone?4.8:3.6),warm||stone?1:h/3.4);
  box((x+X)/2,.085,(z+Z)/2,abs(X-x)||.12,.17,abs(Z-z)||.12,0x545954,plain);
  box((x+X)/2,h-.05,(z+Z)/2,abs(X-x)||.12,.1,abs(Z-z)||.12,0x747975,plain)
 }
 function shell(rs,h=3.6,cut=()=>false,top=()=>h,opening=()=>false){
  const X=[...new Set(rs.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b),Z=[...new Set(rs.flatMap(r=>r.slice(2,4)))].sort((a,b)=>a-b);
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
   const a=X[i],b=X[i+1],c=Z[j],d=Z[j+1],x=(a+b)/2,z=(c+d)/2;
   if(!area(rs,x,z))continue;
   if(gallery(x,z)&&!cut(x,z)){
    // World-oriented UVs keep the granite joints continuous across
    // rectangular strips, including the scene transition at Oazo.
    const skin=(y,m)=>quad([a,y,d],[b,y,d],[b,y,c],[a,y,c],white,m,(b-a)/4.8,(d-c)/4.8,a/4.8,-d/4.8);
    skin(0,link.floor);skin(top(x,z),link.ceiling)
   }else{
    if(!cut(x,z))slab(a,b,c,d,0,tiles,warm&&(x<-5.3||x>10.7)?0xcbbdaa:white);
    slab(a,b,c,d,top(x,z),ceiling,white,true)
   }
   if(!area(rs,x,c-.001)&&!opening(x,c))wallAt(a,c,b,c,h);
   if(!area(rs,x,d+.001))wallAt(b,d,a,d,h);
   if(!area(rs,a-.001,z)&&!opening(a,z))wallAt(a,d,a,c,h);
   if(!area(rs,b+.001,z)&&!opening(b,z))wallAt(b,c,b,d,h)
  }
 }
 function light(x,z,a,w,h=3.6){
  const s=abs(sin(a)),c=abs(cos(a));
  box(x,h-.074,z,s*.28+c*w,.12,s*w+c*.28,0x858c89,plain);
  box(x,h-.143,z,s*.19+c*w*.94,.021,s*w*.94+c*.19,0xfff9e1,plain)
 }
 function hang(x,z,a,w,m,h=3.6,y=2.77,back=null){
  const d=.068,b=.76,s=sin(a),c=cos(a);
  box(x,y,z,abs(c*w)+abs(s*.12),b,abs(s*w)+abs(c*.12),dark,plain);
  panel(x+d*s,y,z+d*c,w,b,a,white,m);
  panel(x-d*s,y,z-d*c,w,b,a+PI,white,back||m);
  for(const k of [-1,1])box(x+k*w*.39*c,(h+y+b/2)/2,z-k*w*.39*s,.037,h-y-b/2,.037,metal,plain)
 }
 function tactile(x,z,w,d,y=.012){
  slab(x-w/2,x+w/2,z-d/2,z+d/2,y,plain,0xe5b73b);
  const along=w>d,n=Math.floor(max(w,d)/.21);
  if(n<140)for(let k=0;k<n;k++){
   const p=-max(w,d)/2+(k+.5)*.21;
   box(x+(along?p:0),y+.014,z+(along?0:p),along?.12:w*.71,.025,along?d*.71:.12,0xeed677,plain);
  }
 }
 function pier(x,z,r=.43,h=3.6){
  const t=.003;
  for(let j=0;j<24;j++){
   const a=2*PI*j/24,b=a+PI/12,p=(a,y)=>[x+r*sin(a),y,z+r*cos(a)];
   const g=155+Math.floor(25*cos(a)+18*cos(3*a)),c=g*0x010101;
   quad(p(a,0),p(b,0),p(b,h),p(a,h),c,plain)
  }
  block(x,z,2*r,2*r)
 }
 return {...q,plain,tiles,wall,ceiling,slab,shell,wallAt,light,hang,tactile,pier}
}
// Reuse the public hall on both sides of the fare line and from outdoors.
// Only the current scene owns collision boxes. At the street, register the
// scaled hall using the same entrance / gate tie points as the floor plan.
export function stationThresholds(world){
 for(const [id,door,gate] of [['stationCentral',-8.75,9.4],['stationNorth',-10.62,9.22]]){
  const [x,z]=facilityGrid(id,door,0),end=facilityGrid(id,gate,0)[0];
  const hall=new T.Group();
  hall.name=id+' • street sight lines';
  hall.scale.x=(end-x)/(gate-door);
  hall.position.set(x-door*hall.scale.x,.126,z);world.add(hall);
  if(id==='stationNorth'){northThreshold(hall);northPassageView(hall,true)}
  else centralHall(hall,()=>{},'street')
 }
}
// Four machines are a visual estimate. Entry and exit share the same
// lane widths, IC readers and closed paddles. No real ticket function.
function centralGates(k,block){
 const {box,panel,plain}=k,x=10.63,z=1.24;
 const board=d=>ink(1024,256,(g,r,t)=>{
  r(0,0,1024,256,'#faf9f0');r(0,150,1024,106,'#242a30');
  t('丸の内中央口',512,47,76,935,'#252623');t(d<0?'Marunouchi Central Entrance':'Marunouchi Central Exit',512,118,43,930,'#252623');
  t('交通系ICカード専用     IC Card Only',512,206,53,960);
 });
 box(x,2.93,z,.4,.97,4.32,dark,plain);
 for(const d of S){
  panel(x+d*.21,2.93,z,4.24,.92,H*d,white,board(d));
  box(x,3.69,z+d*1.61,.07,.57,.07,metal,plain)
 }
 for(let j=0;j<4;j++){
  const v=z+(j-1.5)*1.24;
  box(x,.09,v,1.81,.18,.29,0x293331,plain);
  box(x,.52,v,1.76,.77,.31,0x98a3a4,plain);
  box(x,.85,v,1.82,.2,.325,0x92c833,plain);
  box(x,.97,v,1.83,.1,.33,0x20282a,plain);
  for(const d of S){
   box(x+d*.61,1.027,v,.31,.02,.26,0xe2f5ff,plain);
   box(x+d*.61,1.042,v,.24,.014,.21,0x318adb,plain);
   box(x+d*.916,.73,v,.034,.34,.29,0x293837,plain);
   panel(x+d*.938,.74,v,.185,.088,d*H,0xafff66,plain);
   box(x,.49,v+.159*d,1.38,.024,.014,0xd3dad9,plain)
  }
  if(j<3)for(const d of S)box(x,.455,v+.62+.211*d,.088,.62,.394,0x4b9959,plain)
 }
 block(x,1.24,1.82,4.12);
 // Closed sides. Keep people on the public approach until the gate action.
 for(const [a,b] of [[-4.6,-.75],[3.23,4.6]]){
  for(let j=a;j<b;j+=.19)box(x,.55,j,.045,1.1,.037,0x95a2a1,plain);
  for(const y of [.12,1.09])box(x,y,(a+b)/2,.1,.077,b-a,0xc4cccc,plain);
  block(x,(a+b)/2,1.82,b-a)
 }
}
function centralHall(scene,block,view='room'){
 const k=kit(scene,block,'丸の内中央口　改札外',true);
 const {box,panel,slab,plain,light,tactile}=k;
 const paid=view==='paid';
 // Clear opening to the plaza on the west and to the paid concourse on
 // the east. The visitor crosses a short vestibule before the hall widens.
 const end=paid?10.64:24;
 k.shell([[-9,-5.3,-1.85,1.85],[-5.5,end,-4.6,4.6]],3.95,undefined,undefined,
  (x,z)=>x===-9||paid&&x===end);
 for(const side of S){
  for(const x of [-8.85,-5.58])box(x,1.93,1.795*side,.18,3.87,.1,0x686052,plain);
  // Pale limestone piers, warm cove, brass floor border.
  for(const [y,z,w,h,c] of [[3.64,4.38,.44,.16,0xb3a58f],[3.741,4.19,.12,.056,0xfff1c8],[3.86,4.32,.51,.1,0xfffae7]]){
   box(.25,y,side*z,11.28,h,w,c,plain)
  }
  for(const z of [3.74,3.88])box(.21,.016,side*z,11.21,.017,.066,0x776349,plain);
  if(side>0)for(const x of [-5.18,5.68]){
   box(x,3.64,0,.42,.16,8.64,0xb8a88d,plain);
   box(x,3.762,0,.44,.08,8.79,0xfff1cf,plain);
   box(x,.017,0,.088,.019,7.81,0x78634b,plain);
  }
  for(let x=-4.4;x<5.7;x+=1.97){
   box(x,3.93,side*3.81,.27,.036,.23,0x918674,plain);
   box(x,3.901,side*3.81,.18,.032,.16,0xfff9ed,plain);
  }
 }
 // Deep illuminated ceiling pockets and dark polished jambs at the door.
 for(const x of [-5.04,.33,5.39]){
  box(x,3.818,0,.81,.124,7.96,0x9d917c,plain);
  box(x,3.729,0,.68,.062,7.92,0xfff9d9,plain);
  box(x,3.681,0,.36,.048,7.88,0xfffef3,plain)
 }
 for(const x of [-8.4,-6.5,7.4,9.45])light(x,0,H,x<0?2.98:7,3.95);
 for(const side of S){
  for(const x of [-8.79,-5.62]){
   box(x,1.78,1.744*side,.35,3.54,.164,0x575145,plain);
   for(const y of [.36,1.32,2.41,3.36])box(x,y,1.744*side,.397,.081,.203,0xa69982,plain)
  }
  box(-7.25,3.71,1.76*side,3.5,.23,.18,0x423d37,plain);
  box(-7.25,3.68,1.651*side,3.43,.045,.065,0xffefca,plain)
 }
 // Left wall display. Abstract lights and shapes only, no copied poster.
 const display=ink(768,176,(g,r)=>{
  r(0,0,768,176,'#eee8d7');
  for(const [i,pal] of [['#19577c','#87d2d7','#d1e8df'],['#b76346','#edb26d','#f5e1a8'],['#6e8f78','#9dba8b','#e8e6c6']].entries()){
   const l=256*i;
   r(l+3,3,250,170,pal[2]);
   g.fillStyle=pal[1];g.beginPath();g.arc(l+86,78,62,0,Math.PI*2);g.fill();
   for(let j=0;j<14;j++)r(l+9+j*17,104-30*sin(j*.45+i),14,38+30*sin(j*.45+i),pal[0]);
   r(l+13,152,181,5,pal[0]);r(l+13,163,105,3,pal[0])
  }
 });
 box(-1.35,1.74,-4.515,6.11,1.51,.153,0x393734,plain);
 panel(-1.35,1.74,-4.423,5.96,1.357,0,white,display);
 // Right-shifted opening beyond the waiting area. The window, piers and
 // short return occupy different planes to keep real parallax from outside.
 for(const [a,b] of [[-4.6,-.69],[3.6,4.6]]){
  const z=(a+b)/2;
  box(5.84,1.95,z,.63,3.9,b-a,0xcbb798,plain);
  for(const y of [.09,.79,1.49,2.19,2.89,3.59])box(5.514,y,z,.03,.025,b-a,0xab9678,plain);
  box(5.838,.095,z,.685,.19,b-a,0x6d6254,plain);
  block(5.84,z,.63,b-a)
 }
 box(5.84,3.61,1.46,.68,.68,4.31,0xc1ab8f,plain);
 box(5.85,3.26,1.46,.69,.04,4.32,0x89785e,plain);
 box(5.48,2.01,-3.09,.13,2.91,1.54,0x524b40,plain);
 for(let i=0;i<4;i++)for(const s of S)box(5.404,1.02+i*.666,-3.09+s*.348,.045,.63,.66,[0x6e7776,0x809194,0x576565,0x535658][i],plain);
 box(5.38,.58,-3.09,.28,.1,1.78,0xe6dac3,plain);
 for(const x of [-3.94,-1.5,.94,3.38]){
  box(x,3.925,0,.36,.048,.31,0x969289,plain);
  box(x,3.89,0,.28,.026,.23,0xfffcef,plain)
 }
 tactile(.32,1.24,18.6,.32);
 tactile(-3.24,2.84,.32,3.32);
 // The guide route reaches the next hall instead of ending in the gate.
 if(!paid){
  tactile(11.95,1.24,2.73,.32);
  tactile(13.21,.62,.32,1.55);
  tactile(18.61,0,10.77,.32)
 }
 for(const x of [-5.33,9.1])slab(x-.24,x+.24,.98,1.5,.05,plain,0xedc542);
 centralGates(k,block);
 if(!paid){
  for(let x=12;x<end;x+=2.9){
   light(x,0,H,7.92,3.95);
   for(const side of S){
    box(x+.31,1.91,side*3.59,.49,3.82,.55,0xaaa99e,plain);
    box(x+.31,2.19,side*3.59,.51,.25,.58,0x558451,plain);
   }
  }
  for(const v of [-3.4,0,3.4])box(22,1.74,v,.5,3.48,.55,0x989a95,plain);
  box(20.6,2.93,0,.26,.56,6.76,dark,plain);
  for(const j of [-2,-1,0,1,2])box(20.454,2.94,j*1.23,.053,.24,.97,[0xe3cf55,0x9bb369,0xa8b2ba,0xebaa60,0xadbdcd][j+2],plain);
 }
 const timetable=ink(1024,340,(g,r,t)=>{
  r(0,0,1024,340,'#10191e');
  ['中央線','山手線','京浜東北線','上野東京ライン','東海道線'].forEach((n,i)=>{
   const y=15+i*63;r(10,y,14,45,['#ed7a28','#9dc94a','#42a8c9','#bd778c','#ec9633'][i]);t(n,163,y+23,38,259);
   for(let j=0;j<19;j++)r(336+34*j,y+3,24,12,j%4?'#97cef7':'#edd562');
   r(335,y+21,580,5,'#969fa4');r(335,y+35,470,6,'#72b581')
  });
 });
 // The coloured rows are schematic. Do not invent times or destinations.
 box(1.04,2.71,4.455,6.98,1.28,.25,0x464338,plain);
 panel(1.04,2.71,4.31,6.83,1.16,PI,white,timetable);
 for(let j=0;j<5;j++){
  const x=-1.6+j*1.32;
  box(x,1.18,4.535,1.19,1.44,.12,0x786c58,plain);
  box(x,1.18,4.465,1.11,1.35,.043,0xe7e2d1,plain);
  box(x,1.34,4.43,.97,.77,.04,[0x59799a,0x789073,0x916b57,0x759baa,0xaf715a][j],plain);
  for(let i=0;i<3;i++)box(x,.63+i*.099,4.433,.79,.032,.04,0x9c8c7b,plain)
 }
 if(view!=='street')stationOutlook(scene);
 k.finish()
}
// Keep the north corridor in the same metric frame on both sides of the
// fare barrier. From outdoors clip its far end inside the station envelope.
function northPassageView(scene,street=false){
 const corridor=new T.Group(),end=street?167:205;
 corridor.position.set(northGateX-147.5,0,-north);scene.add(corridor);
 const k=kit(corridor,()=>{},'東京駅　北口から見た北通路');
 // Start the low passage ceiling beyond the gate fascia, continuing
 // only the floor underneath. The cut falls directly on the east jamb.
 const jamb=147.5-northGateX+11.16;
 k.slab(147,jamb,north-5.3,north+5.3,0,k.tiles);
 k.shell([[jamb,end,north-5.3,north+5.3],[154,162,north-5.3,north+12]],3.72,undefined,undefined,x=>x===jamb);
 for(const s of S)k.wallAt(jamb,north+s*4.64,jamb,north+s*5.3,3.72);
 paidPassage(k,north,end);
 k.finish()
}
function paidPassage(k,z,end=205){
 const {panel,hang,light,tactile,pier}=k;
 for(let x=151;x<end;x+=4)for(const s of S)light(x,z+s*2.1,H,2.1,3.72);
 for(let x=164;x<end;x+=9)for(const s of S)pier(x,z+s*3.6,.36,3.72);
 hang(151.6,z,H,7.6,sign(z===north?'丸の内北口':'丸の内中央口',z===north?'Marunouchi North Exit':'Marunouchi Central Exit','↑',true),3.72,2.89,sign('JR線 1–10番線　京葉線 →','JR Lines 1–10    Keiyō Line →'));
 tactile((151+end)/2,z,end-151,.32);
 if(z===central){
  tactile(148.99,central+1.24,3.89,.32);tactile(151,central+.62,.32,1.56)
 }
 if(end<174)return;
 hang(173,z,-H,6.2,sign('在来線・新幹線','JR Lines / Shinkansen'),3.72,2.94);
 hang(194,z,H,6.2,sign('丸の内口・南通路','Marunouchi Exits / South Passage','←',true),3.72,2.94);
 // Known platform approach direction and line colour, not fictitious
 // stairs to train platforms where the surveyed positions are missing.
 for(const [i,n] of [[0,'中央線 1・2番線'],[1,'山手線・京浜東北線 3–6番線'],[2,'東海道線・上野東京ライン 7–10番線']]){
  const x=169+i*14;
  panel(x,2.34,z+4.5,5.8,.74,PI,white,sign(n,'JR Lines','←'))
 }
}
function paidHall(scene,block){
 const k=kit(scene,block,'東京駅　在来線改札内 1F');
 const {hang,light,tactile,pier}=k;
 k.shell([...paidRects,[146.9,152.1,61.9,72],[146.9,163,67,72]],3.72,undefined,undefined,(x,z)=>x===147&&(abs(z-central)<4.6||abs(z-north)<5.3));
 // Leave a single gate bank and a single floor across the north boundary.
 // Only the paid room registers the collision, matching the existing links.
 const dome=new T.Group();
 dome.position.set(147.5-northGateX,0,north);
 scene.add(dome);northPaidThreshold(dome);
 for(const s of S)k.wallAt(147,north+s*3.67,147,north+s*5.3,3.72);
 block(147.5,north,1.35,8.82);
 // The reverse view uses the very same vestibule, rather than terminating
 // immediately in a concourse wall behind the exit readers.
 const hall=new T.Group();
 hall.position.set(147-10.63,0,central);
 scene.add(hall);
 centralHall(hall,()=>{},'paid');
 block(147,central,1.82,9.2);
 for(const z of [north,central])paidPassage(k,z);
 // North/south 1F passages join via the public paid-side longitudinal
 // circulations. No transfer to the Shinkansen paid area is fabricated.
 for(let z=north+8;z<48;z+=5.5){
  for(const s of S)light(158+s*1.65,z,0,3.4,3.72);
  if((Math.round(z*2)%5)===0)pier(161.25,z,.24,3.72)
 }
 tactile(158,(north+53.5)/2,.32,53.5-north);
 tactile(153.75,51.5,8.5,.32);tactile(149.5,58,.32,16);
 for(let z=-100;z<48;z+=26)hang(158,z,0,5.7,sign('北通路・丸の内北口','North Passage / North Exit','↑',true),3.72,2.9,sign('南通路・京葉線','South Passage / Keiyō Line','↑'));
 hang(158,47.4,PI,5.7,sign('南通路・京葉線','South Passage / Keiyō Line','→'),3.72,2.9,sign('中央通路・北通路','Central / North Passage'));
 hang(149.5,54.5,PI,4.7,sign('南通路・京葉線','South Passage / Keiyō Line'),3.72,2.9,sign('中央通路・北通路','Central / North Passage'));
 k.finish()
}
function northB1(scene,block){
 const m=linkMaterials(),k=kit(scene,block,'東京駅 B1 北連絡通路',false,m);
 const {box,quad,panel,plain,slab,hang,light,tactile,pier}=k;
 // A single union drives the shell, collision and map. The extra stubs
 // are sight lines into adjoining scenes, never new walkable routes.
 const stairs=northExits.map(w=>w.span(-1,w.seam));
 const high=(x,z)=>z>m12-1.55&&z<m12+1.55&&x>104.99||area(stairs,x,z);
 k.shell([...B1Rects,...stairs,[105,118,m12-1.55,m12+1.55],[104,122,-140.6,-135.7],
  [117,122,-150,-136],[-26,-9.9,-90.25,-85.75],
  [axis-4.5,axis+4.5,northTies.central[1],-9.5],[axis-19,axis+5,-9.6,8],
  [axis-18,axis+5,7,18]],
  3.34,high,(x,z)=>high(x,z)?7.22:3.34,
  (x,z)=>x>96&&x<105&&z<northTies.oazo[1]);
 buildLink(k,plain,m,true);
 northStairViews(scene);
 const daylight=ink(128,256,(g,r)=>{
  const sky=g.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#a6d2f5');sky.addColorStop(.7,'#eef5ee');sky.addColorStop(1,'#cecec4');
  r(0,0,128,256,sky)
 });
 const names={8:'North Bus Stop',9:'Shin-Marunouchi Building',10:'Marunouchi oazo',11:'North Bus Stop'};
 const back=sign('丸ノ内線・JR線','Marunouchi Line / JR Lines');
 for(const w of northExits){
  const {n,width,label,yaw,axis:dir}=w;
  const [x,z]=w.at(w.seam+.78),[u,v]=w.at(-.84);
  const horizontal=dir==='x',face=PI-yaw;
  const [fx,fz]=w.at(w.seam+1.16);
  tactile(fx,fz,horizontal ? .36:width-.36,horizontal?width-.36:.36,.02);
  hang(x,z,face,width-.16,sign('M'+n+' '+label+'　地上',names[n],'↑',true),3.34,2.7,back);
  panel(u,5.5,v,width,3.48,face,white,daylight);
 }
 // At the public junctions, keep the centre line and its turn markers
 // clear of piers. All stations on the same line share the same grid.
 const lit=[];
 for(const [id,width,points] of northRoutes){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],length=Math.hypot(u-x,v-z);
   const horizontal=x!==u;
   tactile((x+u)/2,(z+v)/2,abs(u-x)||.32,abs(v-z)||.32);
   if(i<points.length-1)tactile(u,v,.49,.49,.019);
   if(id==='oazo'||(id==='gallery'&&i===points.length-1)||id==='east'||id==='M12')continue;
   const count=Math.max(1,Math.round(length/5.2));
   for(let j=0;j<count;j++){
    const t=(j+.5)/count,a=x+(u-x)*t,b=z+(v-z)*t;
    if(lit.some(([l,m])=>Math.hypot(a-l,b-m)<2.4))continue;
    lit.push([a,b]);light(a,b,horizontal?H:0,Math.min(3.65,width-1.1),3.34)
   }
  }
 }
 for(let z=-78;z< -20;z+=6.8)for(const s of S)pier(7.6+s*3.36,z,.35,3.34);
 for(let z=-149;z< -94;z+=8.65)for(const s of S){
  if(abs(z+123.4)>5)pier(7.6+s*3.21,z,.36,3.34)
 }
 // At the long west arcade, alternating stone reveals and lit wall bays
 // mark the direction back to the building, leaving the whole aisle open.
 for(let z=-142;z< -94;z+=6.8){
  for(const s of S){
   const x=-2.1+s*2.04;
   box(x,1.62,z,.105,3.24,.33,0xb0a697,plain);
   box(x-s*.058,2.93,z+2.99,.035,.095,5.68,0xffebce,plain)
  }
 }
 const centralSign=sign('丸の内地下中央口・南口','Central / South Underground Exit','↑',true);
 const jrSign=sign('JR 丸の内地下北口・大手町','JR North Gate / Otemachi');
 const plazaSign=sign('丸ノ内線・新丸ビル','Marunouchi Line / Shin-Marunouchi');
 const northSign=sign('北改札方面・M8〜M12','North Gate / Exits M8–M12');
 const way=(x,z,a,w,front,reverse)=>hang(x,z,a,w,front,3.34,2.69,reverse);
 way(33,-13.4,-H,5.9,sign('丸の内地下中央口・南口','Central / South Underground Exit','→',true),northSign);
 way(14,-13.4,H,5.8,sign('北改札方面・M8〜M12','North Gate / Exits M8–M12','→'),centralSign);
 way(7.6,-20,PI,5.9,sign('丸の内地下中央口・南口','Central / South Underground Exit','←',true),northSign);
 way(7.6,-78,0,6.1,sign('新丸ビル・M9 地上','Shin-Marunouchi Building','←',true),centralSign);
 way(2.3,-88,H,3.9,sign('M9 地上・新丸ビル前','Shin-Marunouchi / Street','→',true),sign('M8・M10〜M12　JR線','JR Lines / North Bus Stop','←',true));
 way(-9,-88,-H,3.94,sign('M9 地上・新丸ビル前','Shin-Marunouchi / Street','←',true),sign('新丸ビル　地下連絡口','Shin-Marunouchi Building'));
 way(-6.53,-149.6,PI,3.6,sign('新丸ビル・丸ノ内線','Shin-Marunouchi / Metro','←'),sign('M9  地上','Street','↑',true));
 way(-2.1,-140,0,3.6,sign('M9 地上','Street','←',true),plazaSign);
 way(-2.1,-127,PI,3.7,sign('新丸ビル・丸ノ内線','Shin-Marunouchi / Metro'),sign('M9 新丸ビル前 地上','Shin-Marunouchi / Street','↑',true));
 way(-2.1,-98,PI,3.7,sign('新丸ビル 地下連絡口','Shin-Marunouchi Building','→'),sign('M9  地上','Street','↑',true));
 way(-2.1,-93,PI,3.65,sign('丸ノ内線・JR線','Marunouchi Line / JR','←'),sign('M9  地上','Street','↑',true));
 way(7.6,-94,PI,5.9,sign('M9 新丸ビル・地上','Shin-Marunouchi / Street','→',true),northSign);
 way(7.6,-116,0,5.9,sign('M8 北口バスのりば','North Bus Stop','→',true),centralSign);
 way(7.6,-129,PI,5.9,sign('M8 北口バスのりば','North Bus Stop','←',true),sign('M10・JR線・オアゾ','JR Lines / Marunouchi oazo','↑'));
 panel(29.4,1.9,-120.76,3.8,.74,PI,white,sign('丸ノ内線・JR線','Marunouchi Line / JR','→'));
 way(22,-123.4,-H,4.2,sign('M8 北口バスのりば','North Bus Stop','←',true),plazaSign);
 panel(7.6,1.85,-163.29,4.7,.76,0,white,sign('M10・M11・M12・JR線','JR Lines / Marunouchi oazo','→'));
 way(7.6,-153,0,6.1,sign('M10・M11・M12・JR線','JR Lines / Marunouchi oazo','→'),plazaSign);
 way(11.8,-159.2,-H,5.3,sign('M10 オアゾ前 地上','Marunouchi oazo / Street','←',true),sign('丸ノ内線・新丸ビル','Marunouchi Line','←'));
 way(20.4,-159.2,H,5.3,sign('M10 オアゾ前 地上','Marunouchi oazo / Street','→',true),jrSign);
 way(16.1,-164,0,4.1,sign('M10 地上','Street','→',true),sign('JR線・オアゾ','JR Lines / Marunouchi oazo','←'));
 way(25,-166.7,-H,4,sign('M10 地上','Street','←',true),sign('丸ノ内線・JR線','Marunouchi Line / JR','←'));
 way(30.5,-172,0,4,sign('M10 地上','Street','←',true),sign('丸ノ内線・JR線','Marunouchi Line / JR','→'));
 panel(24.45,1.9,-175.26,3.8,.74,PI,white,sign('丸ノ内線・JR線','Marunouchi Line / JR','←'));
 way(36.2,-159.2,-H,5.3,sign('M11 北口バスのりば','North Bus Stop','→',true),plazaSign);
 way(39.5,-144,H,3.1,sign('丸ノ内線・JR線','Marunouchi Line / JR','→'),sign('M11 地上','Street','↑',true));
 way(41.74,-149,PI,3.5,sign('M11 地上','Street','←',true),sign('JR線・M12・オアゾ','JR Lines / Marunouchi oazo','↑'));
 way(41.74,-154,0,3.6,sign('丸ノ内線・M10','Marunouchi Line','←'),sign('M11 地上','Street','↑',true));
 way(41.74,-163.8,0,4.3,sign('JR線・M12・オアゾ','JR Lines / Marunouchi oazo','→'),sign('丸ノ内線・M10','Marunouchi Line','→'));
 tactile(axis,-8.1,.32,4);
 for(const z of [-6,0,6,12]){
  light(axis,z,0,3.8,3.34);
  for(const s of S)box(axis+s*3,1.67,z,.57,3.34,.57,0x8b8a87,plain)
 }
 way(axis,-3,PI,4.6,centralSign,northSign);
 for(const x of [108,113,118])light(x,-138.2,H,3.5,3.34);
 tactile(111.8,-138.2,13.9,.32);
 way(104.1,m12,-H,2.8,sign('M12 丸の内北口','Marunouchi North Exit','↑',true),sign('丸ノ内線・JR線','Metro / JR Lines','←'));
 // Ascending from the underground corridor toward its real street exit.
 // Stair dimensions are approximate; smooth actor floor follows treads.
 for(const f of m12Flights)for(let j=0;j<f.n;j++){
  const run=(f.b-f.a)/f.n,x=f.a+(j+.5)*run,y=f.h+(j+1)*f.rise;
  box(x,y-.2,m12,run+.007,.4,3.07,0xb6b8b9,plain);
  box(x-run/2+.025,y+.005,m12,.045,.01,3.03,0x35474f,plain)
 }
 slab(105,106.05,m12-1.53,m12+1.53,0,plain,pale);
 slab(110.32,111.52,m12-1.53,m12+1.53,1.9,plain,pale);
 slab(115.66,116.35,m12-1.53,m12+1.53,3.8,plain,pale);
 for(const s of S){
  box(110.7,3.62,m12+s*1.52,11.46,7.24,.11,0xc0c3c2,plain);
  for(const f of m12Flights)k.beam([f.a,f.h+.84,m12+s*1.4],[f.b,f.h+f.n*f.rise+.84,m12+s*1.4],.065,metal);
  for(const [a,b] of [[105,106.05],[110.32,111.52],[115.66,116.4]])k.beam([a,m12Rise(a)+.84,m12+s*1.4],[b,m12Rise(b)+.84,m12+s*1.4],.065,metal);
  for(let j=0;j<5;j++){const x=105+j*2.5,y=m12floor(x,m12);k.beam([x,y,m12+s*1.4],[x,y+.91,m12+s*1.4],.044,metal)}
 }
 slab(116.35,118,m12-1.53,m12+1.53,3.8,plain,pale);
 box(118.03,5.49,m12,.13,3.45,3.1,0xb0c8d6,plain);
 slab(105,118,m12-1.53,m12+1.53,7.21,k.ceiling,white,true);
 hang(113.4,m12,-H,2.8,sign('M12 地上・丸の内北口','Marunouchi North Exit','↑',true),7.2,6.3);
 k.finish()
}
export function stationNorthCanopy(scene,block,{p,h}){
 const {box,beam,quad,panel,finish,solid}=facadeTools(scene,block,'丸の内北口 上屋・M12',0,0,0);
 const plain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const v=(i,y)=>[p[i][0],y,p[i][1]];
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
  quad(v(i,h),v(k,h),v(j,h),v(i,h),0x555f61);
  quad(v(i,h-.3),v(j,h-.3),v(k,h-.3),v(i,h-.3),0xd0d5d3)
 }
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;quad(v(i,h-.3),v(i,h),v(j,h),v(j,h-.3),0x54605f);
  beam(v(i,h-.3),v(j,h-.3),.052,0x9faaa8)
 }
 // Low profile luminaires follow the sheltered pedestrian path.
 for(const [x,z,w,a] of [[100.3,-90,2.25,0],[100.5,-106,2.25,0],[109,-121,2.3,0],[113,-131,3.4,0],[118,-142,3.2,0],[119,-111,3.4,H]]){
  box(x,h-.37,z,abs(sin(a))*w+abs(cos(a))*.17,.11,abs(cos(a))*w+abs(sin(a))*.17,0x8c9695);
  box(x,h-.436,z,abs(sin(a))*w+abs(cos(a))*.13,.022,abs(cos(a))*w+abs(sin(a))*.13,0xfff5da,plain)
 }

 for(const [x,z] of [[100,-82],[100,-96],[101.5,-109],[108.9,-125],[110.2,-137],[125.2,-150],[120.5,-101],[115.6,-108]]){
  if(abs(z-m12)<3)continue;
  box(x,h/2-.16,z,.29,h-.32,.29,0x767e7e);solid(x,z,.35,.35)
 }
 finish();
 buildM12Street(scene,block)
 buildNorthExits(scene,block)
}
