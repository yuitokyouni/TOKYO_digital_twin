// Between the atrium and Babasaki-dori. Distances estimated from the tiled
// floor and doors in the supplied views. Keep the public walk on its old axis.
import {galleryStone} from './galleryStone.js';
import {galleryShops} from './galleryShops.js';
const W=0xffffff, steel=0x687376, trim=0xb9c0bb, dark=0x353b3c, {PI}=Math;
const west=1.07,east=4.33;

function pavingAndLights({surface,paving,box,lathe,opal},{B,south,southWing},{glow}){
 const stone=surface('gallery-granite-pavers',768,1024,(g,w,h,r,R)=>{
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=128*i,y=256*j,a=201+Math.floor(R()*12);
   r(x,y,128,256,'rgb('+a+','+(a-3)+','+(a-8)+')');
   r(x,y,1.25,256,'#827c72');r(x,y,128,1.25,'#928b83');
   r(x+1.3,y+1.3,126,1,'#f3f0eb')
  }
  for(let i=0;i<68000;i++)r(R()*w,R()*h,2,1.3,R()<.5?'#ffffff3a':'#332e2a21');
  const a=g.createLinearGradient(0,0,w,0);
  for(const [x,c] of [[0,'#30241370'],[.17,'#5749381a'],[.53,'#f4fbff30'],[.9,'#e1ac6828'],[1,'#3f322f68']])a.addColorStop(x,c);
  r(0,0,w,h,a)
 });
 paving(west,B,east,south,.207,W,stone,east-west,4.35);
 paving(west+.3,B,east-.38,southWing,.211,W,glow,2.58,12);
 const z0=B+34;
 for(const x of [east-.23,east-.32])box(x,.212,(z0+southWing)/2,.018,.008,southWing-z0,steel);
 for(let i=0;i<3;i++){
  const z=B+7.4+i*1.089;
  box(1.89,.217,z,.555,.012,1.089,steel);
  box(1.89,.225,z,.523,.01,1.059,0x9fbab2)
 }
 for(let i=0;i<27;i++){
  const z=B+1.72+i*2.72;
  if((z>B+6.37&&z<B+10.78)||(z>48.95&&z<southWing))continue;
  lathe(1.712,z,[[.209,.088],[.218,.088,trim],[.22,.073,steel],[.221,.05,dark],[.222,.022,0x656762],[.223,.001,W,opal]],12)
 }
}

function roof({surface,box,quad,panel,beam},{B,southWing:s,laneX:x},{clear}){
 const sky=surface('gallery-sky',256,256,(g,w,h,r)=>{
  const a=g.createLinearGradient(0,0,w,0);
  for(const [u,c] of [[0,'#b3c7d1'],[.22,'#eaf8ff'],[.45,'#fefefe'],[.74,'#e0f1f9'],[1,'#c1d2d3']])a.addColorStop(u,c);
  r(0,0,w,h,a);r(0,0,w,3,'#a1b5bf');r(0,5,w,3,'#fff')
 });
 const y=26.24,l=s-B,d=east-west;
 quad([west,y,B],[east,y,B],[east,y,s],[west,y,s],W,sky,1,50);
 for(const u of [west+.11,x,east-.11])box(u,y-.096,(s+B)/2,.071,.16,l,steel);
 for(let j=0;j<=50;j++)box(x,y-.164,B+l*j/50,d,j%5?.082:.205,j%5?.054:.143,j%5?trim:steel);
 for(let j=0;j<=5;j++){
  const z=s-5.17*j,h=6.44+j*1.72;
  box(x,h,z,d,.107,.115,steel);
  for(const k of [-1,1])beam([x+1.58*k,h,z],[x-1.58*k,h+3.57,z],.077,steel);
 }
 for(const u of [west+.14,east-.14])box(u,14.59,s-.13,.16,23.27,.19,steel);
 for(let j=0;j<7;j++){
  const h=3.28+j*3.28;
  box(x,h,s-.14,d,.129,.22,steel);
  for(const a of [PI,0])panel(x,h+1.64,s-.15,d,3.28,a,W,clear);
  if(j%2)beam([west+.12,h,s-.157],[east-.12,h+3.28,s-.157],.075,steel)
 }
}

function vestibule({box,panel,solid,surface,opal},{laneX:x,southWing:s},{clear}){
 // The leaves are held open with a 1.76 m opening on both thresholds.
 const exit=surface('gallery-exit',256,112,(g,w,h,r)=>{
  r(0,0,w,h,'#fafcf3');r(4,4,w-8,h-8,'#139466');r(96,11,63,90,'#ffffff');
  g.fillStyle='#0a8554';g.beginPath();g.arc(135,29,10,0,2*PI);g.fill();
  g.strokeStyle='#0b8754';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(151,60);g.lineTo(124,44);g.lineTo(117,66);g.lineTo(136,75);g.lineTo(144,97);g.moveTo(117,66);g.lineTo(98,90);g.moveTo(124,44);g.lineTo(105,47);g.lineTo(99,60);g.stroke()
 });
 box(x,.217,s-1.51,2.793,.016,3.96,0x786f62);
 for(const z of [s-2.53,s-.26]){
  box(x,2.82,z,3.16,.246,.208,steel);
  box(x,2.686,z,3.15,.033,.21,trim);
  box(x,.23,z,3.05,.022,.126,trim);
  for(const a of [0,PI]){
   panel(x,3.08,z,3,.275,a,W,clear);
   panel(x,2.817,z+(a?-.107:.107),.478,.202,a,W,exit);
  }
  for(const side of [-1,1]){
   const u=x+side*1.219;
   for(const a of [0,PI])panel(u,1.451,z,.664,2.45,a,W,clear);
   for(const k of [-1,1])box(u+k*.324,1.45,z,.04,2.46,.067,trim);
   for(let j=-2;j<=2;j++)box(u+j*.124,1.302,z,.026,.026,.018,dark);
   box(u,.3,z,.66,.131,.072,steel);
   box(u,2.655,z,.66,.015,.071,W,opal);
   solid(u,z,.687,.082)
  }
 }
}

function directory({surface,box,panel,solid,shade},s){
 // Use the historic glass directory proportions with a selection of present
 // shop names. The 2014 photograph predates the centre's name change.
 const guide=surface('gallery-directory',640,1024,(g,w,h,r)=>{
  const a=g.createLinearGradient(0,0,520,h);
  a.addColorStop(0,'#bac6af');a.addColorStop(.6,'#96aa99');a.addColorStop(1,'#637f76');
  r(0,0,w,h,a);g.textAlign='center';
  function line(t,x,y,size,c,bold=false,max=570){
   g.fillStyle=c;g.font=(bold?'bold ':'')+size+'px sans-serif';g.fillText(t,x,y,max)
  }
  line('明 治 安 田 ヴ ィ レ ッ ジ',320,79,39,'#f9f7e2',true);
  line('M E I J I  Y A S U D A  V I L L A G E',320,122,22,'#f9f7e2');
  line('丸 の 内',320,172,24,'#f9f7e2');
  line('SHOPS & RESTAURANTS',320,325,33,'#495952');
  r(48,344,544,3,'#ae7154');
  const groups=[['1F','HermanMiller','USM','TIFFANY & CO.','Rose Bakery','Berwick','L’Appartement'],['B2F','猿田彦珈琲','CRISP SALAD WORKS','La PASTA BAR','有薫バル','épais','Bulls Tokyo','相馬庵','丸亀製麺','おむすび 権米衛']];
  for(let [j,[level,...names]] of groups.entries()){
   const top=381+j*230;
   line(level,86,top,25,'#253b36',true);
   names.forEach((t,i)=>{
    const u=48+184*(i%3),v=top+16+Math.floor(i/3)*91;
    r(u,v,175,82,'#f4efdd');line(t,u+87,v+49,20,['#a4372b','#39423d','#417069'][i%3],true,159)
   })
  }
  line('↑    アトリウム    ATRIUM',320,966,29,'#fff9e0',true);
 });
 const x=5.89,z=s+2.43;
 box(x,.27,z,1.29,.11,.488,steel);
 for(const side of [-1,1])box(x+side*.528,1.29,z,.053,2.11,.098,steel);
 box(x,1.405,z,1.216,1.942,.07,0x758678);
 for(const side of [-1,1]){
  panel(x,1.405,z+.036*side,1.186,1.908,side>0?0:PI,W,guide);
  for(const p of [-1,1])for(let i=0;i<3;i++)box(x+p*.549,.578+i*.82,z+.043*side,.034,.034,.019,0xc8b881)
 }
 shade(x,z,1.8,.83);solid(x,z,1.29,.488)
}

export function southGallery(tools,lot,mat){
 const {box,solid,panel,surface}=tools,{left,right,B,south,southWing:s}=lot;
 solid((left+1.26)/2,(B+south)/2,1.26-left,south-B);
 solid((east+right)/2,(B+s)/2,right-east,s-B);
 galleryStone(tools,lot);
 galleryShops(tools,lot);
 // Cap both returns at the atrium without changing the main building footprints.
 const a=left-.6,b=west-.022;
 for(const z of [B,south]){
  const dir=z===B?-1:1,t=z===B?1.22:.38;
  box((a+b)/2,15.56,z+dir*(t/2-.3),b-a,30.74,t,W,mat.chalk,5.16,5.16);
  for(const [y,h] of [[.55,.68],[1.14,.17],[5.05,.263],[5.47,.261],[6.23,.18],[25.27,.346],[26,.468]]){
   box((a+b)/2,y,z+dir*(t-.26),b-a+.13,h,.22,0xd5caba)
  }
 }
 const mid=(east+right)/2,w=right-east;
 box(mid,2.64,B+.027,w,4.94,.27,0xe3dccb,tools.tile,5,5);
 for(const z of [B,s]){
  box(mid,18.03,z,w,25.96,.21,0xc8c9c2);
  panel(mid,17.86,z+(z===B?-.111:.111),w,25.35,z===B?PI:0,W,mat.curtain,.5,2);
  for(let j=0;j<=6;j++)box(mid,5.29+4.16*j,z,w,.192,.374,steel)
 }
 const name=surface('gallery-furniture',768,144,(g,w,h,r)=>{
  r(0,0,w,h,'#edeae0');g.textAlign='center';g.fillStyle='#b22b1b';g.font='bold 93px sans-serif';g.fillText('HermanMiller',w/2,107,665)
 });
 box(mid,4.477,s,w,1.189,.24,0xdedcd4);
 box(right-.35,2.01,s,.7,3.7,.28,0xd8d6ce);
 for(let i=0;i<=2;i++)box(east+1.188*i,2.018,s,.056,3.632,.079,steel);
 panel(east+1.19,2.02,s,2.376,3.62,0,W,mat.clear);
 panel(east+1.19,3.437,s+.047,2.27,.429,0,W,name);
 pavingAndLights(tools,lot,mat);
 roof(tools,lot,mat);
 vestibule(tools,lot,mat);
 directory(tools,s)
}
