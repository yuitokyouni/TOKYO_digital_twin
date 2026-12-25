// A short stretch of Naka-dori along the western face of Shin-Marunouchi.
// Keep the planting strip to the street side of the tactile guide and leave
// the cross passage and the two views of the construction site unobstructed.
import {surface,facadeTools} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
import {frontage} from './frontage.js';
const {PI,sin,cos,hypot,sqrt}=Math,white=0xffffff,dark=0x333835;
function bark(){
 return surface('shin-z-bark',160,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#7f7564');
  for(let j=0;j<1450;j++){
   const x=R()*w,y=R()*h;
   r(x,y,1+R()*4,7+R()*37,['#51483975','#b8b49e6a','#645a4a84','#cfbaa736'][j%4])
  }
 },true)
}
function dapple(){
 const m=surface('shin-dapple',512,512,(g,w,h,r,R)=>{
  for(let i=0;i<250;i++){
   const a=i*2.4,d=209*sqrt(R()),x=256+cos(a)*d,y=256+sin(a)*d;
   for(let k=0;k<18;k++){
    const b=R()*6.28,l=R()*41;
    g.fillStyle=d>170?'#18212d20':'#14242955';
    g.beginPath();g.ellipse(x+l*cos(b),y+l*sin(b),3+R()*12,3+R()*7,b,0,2*PI);g.fill()
   }
  }
 });
 m.transparent=true;m.depthWrite=false;m.opacity=.36;
 return m
}

export function shinAvenue(scene,block){
 if(typeof document==='undefined')return;
 const kit=facadeTools(scene,block,'新丸ビル 仲通りの並木',0,0,0);
 const {solid,box,beam,panel,quad,finish}=kit,{lathe,slab}=frontage(kit,surface);
 const leaf=leaves(surface),shade=shadows(surface),mottled=dapple(),wood=bark();
 let seed=5012;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function shadow(x,z,y,w,d,m=shade){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],white,m)
 }
 function spray(x,y,z,w,h,a,bush,tint){
  const u=cos(a)*w*.5,v=sin(a)*w*.5,s=bush?0:(R()-.5)*.94;
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u-v*s,y+h,z+v+u*s],[x-u-v*s,y+h,z-v+u*s],
   tint,leaf,.492,.492,bush?.004:.504,bush?.504:.004)
 }
 function hedge(x,z,y,d){
  shadow(x,z,y+.009,1.75,d+1.33);
  slab(x,y+.101,z,1.16,.221,d,.113,0x978f7f);
  slab(x,y+.222,z,1.05,.042,d-.128,.117,0x443e2e);
  solid(x,z,1.12,d);
  for(let k=0;k<d*2.6;k++)for(let j=-1;j<=1;j++)
   spray(x+.318*j,y+.21,z-d/2+.26+k*(d-.49)/(Math.ceil(d*2.6)-1),.986,.645+R()*.22,k*2.4+j,true,j===0?0xd9e7be:0xb3cea8)
 }
 // Six-sided tapering limbs use a perpendicular frame at each fork.
 function limb(a,b,r,s,c){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const norm=hypot(dx,dy,dz),p=hypot(dx,dz)||1,u=dz/p,v=-dx/p;
  const ring=(pt,l,k)=>{
   const q=PI*k/3,co=cos(q)*l,si=sin(q)*l/norm;
   return [pt[0]+u*co+dy*v*si,pt[1]+(dz*u-dx*v)*si,pt[2]+v*co-dy*u*si]
  };
  for(let k=0;k<6;k++)quad(ring(a,r,k),ring(a,r,k+1),ring(b,s,k+1),ring(b,s,k),c,wood,.52,1,.13*k)
 }
 function tree(x,z,h,small=false){
  const y=.142,wide=small?2.65:6.58+R()*1.48;
  if(!small)shadow(x-1.93,z-1.12,.048,wide*2.43,wide*2.2,mottled);
  shadow(x,z-1.45,y+.026,5.53,9.42,mottled);
  shadow(x,z,y+.032,2.39,2.87);
  lathe(x,z,[[y,.683],[y+.032,.68,0x62635a],[y+.035,.592,0x484843],[y+.036,.201,0x4e3b2d]],12);
  solid(x,z,.505,.505);
  const mid=[x+R()*.25-.125,2.76+R()*.7,z+R()*.216],upper=[mid[0]+R()*.55-.275,h*.678,z+R()*.91-.44];
  limb([x,y,z],mid,.243,.172,0xcdc7bc);limb(mid,upper,.186,.091,0xd3c9ad);
  for(let k=0;k<8;k++){
   const a=(k+.44*R())*2.4,t=k/9;
   const reach=k===0?wide:k===1?wide*.79:small?1.44+R():2.14+R()*1.94;
   const dx=k<2?-reach:cos(a)*reach,dz=k<2?(k?2:-1.92):sin(a)*reach;
   const b=mid.map((v,j)=>v+(upper[j]-v)*t);
   const e=[x+dx,h*(.61+.264*t+.061*R()),z+dz];
   const p=[b[0]+dx*.24,b[1]+(e[1]-b[1])*.52,b[2]+dz*.32];
   const q=[x+dx*.638,e[1]-.83,z+dz*.712];
   limb(b,p,.124-.066*t,.094-.046*t,0xb8b3a6);
   limb(p,q,.094-.046*t,.067-.033*t,0xb6ab99);
   limb(q,e,.067-.033*t,.021,0xa5a292);
   const tint=small?(k<3?0xa39c72:0xc9b078):k<3?0x97afad:k<5?0xc0d7bb:0xe2e7c5;
   for(let j=0;j<3;j++){
    const angle=2.16*j+a,m=j===0?q:e,tx=m[0]+cos(angle)*.71,tz=m[2]+sin(angle)*.71;
    beam(m,[tx,m[1]+.93,tz],.047,0x665d50);
    spray(tx,m[1]-.94,tz,small?2.51:4.59,small?2.32:3.98,angle,false,tint);
    spray(tx,m[1]-.61,tz,small?2.1:4.03,small?2.54:3.35,angle+1.36,false,tint)
   }
  }
 }
 const name=surface('shin-west-pylon',256,2048,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#4c5763');t.addColorStop(.54,'#29313c');t.addColorStop(1,'#232c37');
  r(0,0,w,h,t);r(0,0,3,h,'#656975');r(w-5,0,5,h,'#151b23');
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f7f9fd';
  for(let i=0;i<5;i++){
   g.beginPath();g.arc(128,87+i*94,22,0,2*PI);g.fill()
  }
  g.shadowColor='#0c0d13';g.shadowOffsetX=5;g.shadowOffsetY=6;
  g.font='bold 118px sans-serif';
  [...'新丸ビル'].forEach((c,i)=>g.fillText(c,128,627+i*127));
  g.font='bold 34px serif';
  ['SHIN-MARUNOUCHI','BUILDING'].forEach((line,k)=>{
   [...line].forEach((c,i)=>g.fillText(c,153-51*k,1132+i*37))
  })
 });
 function pillar(x,z){
  shadow(x,z,.16,3.17,4.23);hedge(x,z,.142,3.56);
  box(x,3.48,z,.826,6.52,.826,dark);
  for(let a of [0,PI/2,PI,-PI/2])
   panel(x+.418*sin(a),3.48,z+.418*cos(a),.826,6.52,a,a===PI?white:0xd1d6e5,name);
  box(x,6.758,z,.836,.038,.836,0x4c5560)
 }
 const cloth=surface('nakadori-banner',224,640,(g,w,h,r,R)=>{
  r(0,0,w,h,'#224571');
  for(let i=0;i<75;i++)r(w*R(),0,6,h,R()<.5?'#09245411':'#94b1d911');
  g.fillStyle='#faf1c8';g.textAlign='center';g.font='18px serif';
  g.fillText('MARUNOUCHI',112,292);g.fillText('NAKA-DORI',112,324);
  for(let i=0;i<2;i++)for(let j=1;j<19;j++){
   const a=j*PI/19;r(110+cos(a)*85,48+i*543+(i?1:-1)*28*sin(a),4,4,'#efdcab')
  }
  r(37,266,150,1,'#ddcc9c');r(37,347,150,1,'#ddcc9c')
 });
 function lamp(x,z){
  solid(x,z,.31,.31);
  shadow(x,z,.16,1.1,1.3);
  lathe(x,z,[[.14,.19],[.25,.19,dark],[.32,.127,dark],[1.35,.104,dark],
   [1.46,.078,dark],[6.64,.068,dark],[6.74,.091,dark],[6.85,.002,dark]],10);
  box(x,6.44,z,.875,.094,.23,dark);
  for(let s of [-1,1]){
   const p=x+s*.46;
   box(p,6.48,z,.36,.134,.45,dark);
   box(p,6.4,z,.29,.031,.396,0xfff8cf);
   box(p,4.94,z,.93,.046,.046,dark);
   box(p,3.21,z,.93,.035,.035,dark);
   for(let a of [0,PI])panel(p,4.075,z+.003*cos(a),.649,1.711,a,white,cloth)
  }
 }
 const curb=z=>-95.5-.0105*(z+168);
 pillar(-91.8,-169.52);
 for(const z of [-163.8,-153.6,-143.5,-133.5,-105,-94.5,-84,-74.8])tree(curb(z),z,9.8+R()*1.34);
 for(const z of [-167.6,-147,-126.5,-111,-89,-79])lamp(curb(z),z);
 for(const [z,length] of [[-165.7,1.96],[-158.7,6.9],[-151,2.65],[-138.5,6.96],[-129.66,4.03],[-108.5,2.72],[-99.46,7.6],[-92.3,2.05],[-81.61,2.35]])
  hedge(curb(z),z,.142,length);
 for(const z of [-162.6,-149.7])tree(-91.82,z,7.47,true);
 finish()
}
