// Nijubashimae, public B1 walk between the two entrances. A separate,
// bounded walk scene, not measured station geometry. No paid area or trains.
import * as T from '../lib/three.js';
import {facadeTools,plain} from './marunouchi.js';
import {halfWidth as A,halfLength as L,turnAt,exitX} from '../sim/access.js';
const {PI,abs}=Math,H=PI/2,white=0xffffff,ink=0x293139,steel=0x849099;
const glow=0xfffef3,ash=0xb9bec0;
export function concourse(scene,block){
 const {box,panel,beam,quad,finish}=facadeTools(scene,block,'二重橋前〈丸の内〉駅　地下通路',0,0,0);
 // Textures belong to this visit. CPU capture recycles the source canvases.
 const light=new T.MeshBasicMaterial({vertexColors:true});
 function inked(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),r=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};
  const text=(s,x,y,size,max,c='#20303a',align='left')=>{
   g.font='600 '+size+'px Arial, "Yu Gothic", sans-serif';
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,max)
  };
  paint(g,r,text);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return new T.MeshBasicMaterial({vertexColors:true,map})
 }
 let seed=108;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paving=inked(768,768,(g,r)=>{
  r(0,0,768,768,'#67534b');
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   const n=149+Math.floor(23*R());
   r(i*48+1,j*48+1,46.9,46.9,'rgb('+n+','+(n-26)+','+(n-36)+')');
   r(i*48+1,j*48+1,46,1,'#f8e2ca7a')
  }
  for(let i=0;i<47000;i++)r(R()*768,R()*768,1.4,1.3,i%2?'#542a1419':'#fff5dc21');
  for(let x of [125,643]){
   const t=g.createLinearGradient(x-98,0,x+98,0);
   t.addColorStop(0,'#fff7db00');t.addColorStop(.5,'#fff9ec4c');t.addColorStop(1,'#fff7db00');
   r(x-98,0,196,768,t)
  }
 });
 const wall=inked(768,512,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,512);
  ['#858b88','#d4d7d2','#e0e2df','#cbcfce','#acb3b5','#898f93'].forEach((c,i)=>t.addColorStop(i*.2,c));r(0,0,768,512,t);
  for(let i=0;i<7;i++){r(0,80*i+15,768,2,'#757c80');r(0,80*i+17,768,2,'#fbffff7a')}
  for(let i=0;i<2;i++){r(384*i,0,2,512,'#777c7e');r(384*i+2,0,2,512,'#fbffff66')}
  for(let i=0;i<12000;i++)r(R()*768,R()*512,2,.8,'#6666660c')
 });
 const tactile=inked(128,128,(g,r)=>{
  r(0,0,128,128,'#bc8730');r(1,1,126,126,'#eeb339');
  for(let i=0;i<4;i++){
   const x=9+i*31;r(x+2,10,14,111,'#9e6c24');r(x,8,13,111,'#ffd65f');r(x+2,8,4,111,'#ffe685')
  }
 });
 const dots=inked(128,128,(g,r)=>{
  r(0,0,128,128,'#eabb41');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   for(let k of [2,0]){g.fillStyle=k?'#965d21':'#ffde6c';g.beginPath();g.arc(14+25*i+k,14+25*j+k,7,0,2*PI);g.fill()}
  }
 });
 function horizontal(x,y,z,w,d,c,m=light,u=1,v=1,down=false){
  const p=w/2,q=down?-d/2:d/2;
  quad([x-p,y,z+q],[x+p,y,z+q],[x+p,y,z-q],[x-p,y,z-q],c,m,u,v)
 }
 // Reflections and shadows are baked into the surface colours so the walk
 // also works on devices without WebGL.
 for(let i=-10;i<10;i++){
  const z=i*5+2.5;
  horizontal(0,0,z,2*A,5,white,paving,1,1);
  horizontal(0,3.12,z,2*A,5,0xd7d9d7,light,1,1,true);
  for(const s of [-1,1]){
   const x=s*2.13;
   box(x,3.079,z,.44,.089,4.99,steel,light);
   box(x,3.031,z,.34,.019,4.95,glow,light);
   box(x,3.015,z,.018,.017,4.95,0xd4d6c8,light);
   box(s*2.88,3.085,z,.04,.072,5,0x6a7376,light);
   if(i%3===0){
    box(s*1.53,3.101,z,.34,.035,.32,steel);
    for(let k=0;k<7;k++)box(s*1.53,3.078,z-.117+.039*k,.316,.015,.015,ink)
   }
  }
  for(let j=-2;j<=2;j++)box(0,3.112,z+j,2*A,.018,.013,0x999b9a,light);
  horizontal(.98,.015,z,.32,5,white,tactile,1,16)
 }
 function flank(s,z,d){
  panel(s*A,1.56,z,d,3.12,-s*H,white,wall,d/4.8,1);
  box(s*(A-.03),.109,z,.073,.218,d,0x565a5c,light);
  box(s*(A-.052),.22,z,.088,.026,d,0x929692,light);
  box(s*(A-.04),2.956,z,.095,.057,d,0x848d94,light);
  horizontal(s*(A-.18),.012,z,.36,d,0x96837b,paving,.055,d/5)
 }
 flank(-1,0,L*2);flank(1,0,turnAt*2);
 const c10=(g,t,x,y,size)=>{
  g.beginPath();g.fillStyle='white';g.strokeStyle='#00a77b';g.lineWidth=size*.14;
  g.arc(x,y,size*.47,0,PI*2);g.fill();g.stroke();
  t('C',x,y-size*.164,size*.34,size*.58,'#232d38','center');
  t('10',x,y+size*.158,size*.334,size*.59,'#232d38','center')
 };
 const station=inked(1024,240,(g,r,t)=>{
  r(0,0,1024,240,'#f5f6f4');r(0,205,1024,35,'#00a477');
  c10(g,t,120,106,160);
  t('二重橋前〈丸の内〉',236,79,87,730);
  t('Nijubashimae 〈Marunouchi〉',239,159,43,709)
 });
 const line=side=>inked(768,320,(g,r,t)=>{
  r(0,0,768,320,'#f5f4f0');r(0,0,768,11,'#00a378');
  t('千代田線',35,55,51,300);t('Chiyoda Line',305,56,31,341);
  r(0,88,768,2,'#c7c7c3');r(0,209,768,12,'#009b75');
  for(let i=0;i<3;i++){
   const x=384-side*240*(i-1);
   t(['日比谷','二重橋前','大手町'][i],x,139,34,216,'#2a3941','center');
   t(['Hibiya','Nijubashimae','Otemachi'][i],x,175,20,230,'#464d58','center');
   g.beginPath();g.fillStyle=i===1?'#222d39':'#fafcfb';g.strokeStyle='#00a072';g.lineWidth=7;
   g.arc(x,215,14,0,2*PI);g.fill();g.stroke();
   t(['C 09','C 10','C 11'][i],x,270,29,180,'#242e36','center')
  }
 });
 // Fabricated line diagrams and destination boards. No map image or photo.
 const boards=new Map();
 function sign(n,arrow){
  const key=n+arrow;
  if(boards.has(key))return boards.get(key);
  const mat=inked(1024,196,(g,r,t)=>{
  r(0,0,1024,196,'#f8f7f2');r(0,0,438,196,'#ffcf24');
  t(arrow,17,90,145,147);t('出口',186,74,58,121);t('Exit',193,141,41,102);
  t(String(n),367,106,154,91,'#20272b','center');
  t(n===3?'明治安田生命ビル':'馬場先通り',469,72,66,524);
  t(n===3?'Meiji Yasuda Seimei Bldg.':'Babasaki-dori Ave.',472,146,36,521)
 });
  boards.set(key,mat);return mat
 }
 for(const s of [-1,1]){
  const dest=s<0?3:1,against=s<0?0:PI;
  const straight=sign(dest,'↑'),turn=sign(dest,s<0?'→':'←');
  for(const z of [s*12,s*42.4]){
   box(0,2.594,z,3.27,.656,.157,ink);
   for(const k of [-1,1])box(k*1.17,2.99,z,.058,.38,.057,steel);
   panel(0,2.6,z-s*.085,3.175,.607,against,white,abs(z)>42?turn:straight);
   panel(0,2.6,z+s*.085,3.175,.607,against+PI,white,sign(4-dest,'↑'))
  }
  // End return with the short stair flight on the east side.
  const z=s*47.9;
  panel((exitX-A)/2,1.56,s*L,A+exitX,3.12,against,white,wall,2.4,1);
  panel((A+exitX)/2,1.56,s*turnAt,exitX-A,3.12,against+PI,white,wall,1,1);
  horizontal((exitX+A)/2,0,z,exitX-A,L-turnAt,white,paving,1,1);
  horizontal((exitX+A)/2,3.12,z,exitX-A,L-turnAt,0xd1d5d2,light,1,1,true);
  box(5.3,3.08,z,3.89,.12,.28,glow,light);
  box(7.75,2.655,z,.297,.92,4.21,0x343c40);
  panel(7.59,2.65,z,3.59,.685,-H,white,straight);
  panel(10.53,2.83,z,4.2,5.74,-H,0xd7e7ee,light);
  for(const side of [-1,1]){
   box(9.11,2.019,z+side*1.93,3.31,4,.365,ash);
   beam([7.18,.91,z+side*1.57],[10.4,2.67,z+side*1.57],.066,steel);
   for(let k=0;k<3;k++)box(7.39+k*1.34,.51+k*.735,z+side*1.57,.048,.98,.052,steel)
  }
  for(let j=0;j<10;j++){
   const x=7.665+.3*j,y=.168*(j+1);
   box(x,y/2,z,.302,y,3.58,0x7a8285);box(x-.131,y,z,.047,.02,3.55,0xe2e2d6,light)
  }
  horizontal(4.12,.025,z,6.27,.32,white,dots,20,1);
  horizontal(.98,.027,z,.635,.635,white,dots,2,2);
  horizontal(6.99,.026,z,.59,2.96,white,dots,2,9);
  box(.67,1.61,s*49.914,3.29,.664,.084,ink);
  panel(.67,1.611,s*49.868,3.21,.61,against,white,turn);
  for(let j=0;j<2;j++){
   const pos=s*(17.63+j*21.87),side=j?-s:s;
   box(side*(A-.055),1.57,pos,.117,1.048,4.03,0x5c6468);
   panel(side*(A-.122),1.57,pos,3.97,.933,-side*H,white,station);
   box(-side*(A-.061),1.49,pos,.14,1.33,3.01,0x788787);
   panel(-side*(A-.14),1.49,pos,2.941,1.23,side*H,white,line(-side))
  }
 }
 // Recessed maintenance panels, corner guards and ventilation slots.
 for(const [s,z] of [[-1,26],[1,-7],[-1,-30],[1,31],[-1,4]]){
  const x=s*(A-.09);
  box(x,1.24,z,.19,2.48,2.096,0x56616c);
  block(x,z,.19,2.096);
  for(const k of [-1,1]){
   box(x-.109*s,1.218,z+k*.499,.063,2.368,.971,0x9da6a7,light);
   box(x-.166*s,1.065,z+k*.117,.103,.31,.048,ink);
   for(let j=0;j<13;j++)box(x-.158*s,.266+j*.033,z+k*.495,.038,.014,.717,0x444c51)
  }
 }
 finish()
}
// Only geometry, per-visit panels and their maps belong to this room.
export function disposeHall(scene){
 const used=new Set();
 scene.traverse(o=>{
  if(!o.isMesh)return;
  o.geometry.dispose();
  if(o.material!==plain&&!used.has(o.material)){
   used.add(o.material);o.material.map?.dispose();o.material.dispose()
  }
 })
}
