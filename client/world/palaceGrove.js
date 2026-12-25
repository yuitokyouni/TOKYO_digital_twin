// East bank of the Imperial Palace, looking west from the Hotoria side.
// Environment Ministry moat diagrams, pp.3 and 11 (Kikyo and Ote moats):
// https://www.env.go.jp/garden/content/000231287.pdf
// Sections [z, street-side bank x, rampart foot x] in the city's frame.
// The near edge follows the PLATEAU pavement, leaving the Otemon crossing
// open. Far-bank returns, tree cover and gate dimensions are estimates.
import {facadeTools,surface} from './marunouchi.js';
import {wadakuraMoat} from './wadakuraMoat.js';
import {leaves} from './museumGarden.js';
const {sin,cos,hypot,ceil,abs,min}=Math;
const ote=[
 [-840,-626,-693],[-798,-621,-674],[-766,-569,-615],
 [-753,-546,-610],[-751,-544,-571],[-701,-517,-540],
 [-618,-471,-498],[-572,-438,-474],[-561,-432,-472],
 [-557,-432,-479],[-458,-429,-475],[-401,-428,-474],
 [-398.7,-428,-474],[-398.3,-448,-474],[-395.3,-448,-474]
];
const kikyo=[
 [-380.8,-447,-506],[-378.4,-447,-506],[-378.1,-432,-506],
 [-341,-433,-506],[-338,-458,-506],[-292,-460,-506],
 [-291,-460,-500],[-230,-461,-501],[-229,-461,-495],
 [-171,-462,-495],[-107,-467,-501]
];
function rocks(){
 return surface('otebori-granite',768,512,(g,w,h,rect,R)=>{
  rect(0,0,w,h,'#363935');
  for(let j=0;j<8;j++){
   const y=j*h/8,n=5+j%3;
   let x=0;
   for(let i=0;i<n;i++){
    const b=i===n-1?w:(i+1)*w/n+(R()-.48)*47;
    const c=101+R()*69|0;
    g.fillStyle='rgb('+c+','+(c+1)+','+(c-6)+')';
    g.beginPath();g.moveTo(x+2,y+11);g.lineTo(x+10+R()*11,y+1);
    g.lineTo(b-13,y+1);g.lineTo(b-1,y+8);g.lineTo(b-6,y+56);
    g.lineTo(b-14,y+62);g.lineTo(x+17,y+62);g.lineTo(x+5,y+51);g.fill();
    rect(x+15,y+2,b-x-29,2,'#dedac448');
    for(let k=0;k<28;k++)rect(x+12+R()*(b-x-26),y+R()*54,1+R()*11,1+R()*9,'#453e3825');
    x=b
   }
  }
  for(let i=0;i<9800;i++)rect(w*R(),h*R(),2+4*R(),1+R()*2,i%2?'#fdfde132':'#23241c31')
 },true)
}
function ripples(){
 return surface('otebori-ripple',512,512,(g,w,h,rect,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [v,c] of [[0,'#283830'],[.08,'#3d5750'],[.28,'#56736e'],[.6,'#739495'],[.94,'#557470'],[1,'#394c45']])t.addColorStop(v,c);
  rect(0,0,w,h,t);
  for(let i=0;i<175;i++){
   const x=R()*w,y=R()*75;
   for(let k=0;k<38;k++)rect(x+13*R(),y+3*k,R()*43,2,'#13292020')
  }
  for(let i=0;i<7500;i++)rect(R()*w,R()*h,.5+R()*13,.44+R()*1.31,i%3?'#d6e7e128':'#1e34335d')
 })
}
export function palaceGrove(scene,block){
 if(typeof document==='undefined')return;
 const kit=facadeTools(scene,block,'大手濠・大手門・桔梗濠',0,0,0);
 const {box,quad,beam,finish}=kit;
 const stone=rocks(),water=ripples(),green=leaves(surface),white=0xffffff;
 let seed=81324;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Two crossing sprays per branch. Shorter broad pine crowns face the
 // water, with taller mixed trees behind and a continuous low understorey.
 function spray(x,y,z,w,h,a,c,bush=false){
  const u=.5*w*cos(a),v=.5*w*sin(a),s=(R()-.5)*.54;
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u-v*s,y+h,z+v+u*s],[x-u-v*s,y+h,z-v+u*s],
   c,green,.49,.49,bush?.005:.505,bush?.505:.005)
 }
 function tree(x,z,y,h,pine){
  const a=R()*6.28,fork=[x+cos(a)*.92,y+h*.37,z+sin(a)*.79];
  const wood=R()<.5?0x4d4336:0x5c5143;
  beam([x,y-.18,z],fork,.024*h,wood);
  const n=pine?6:4;
  for(let i=0;i<n;i++){
   const phi=a+i*2.4,v=i/n,t=h*(.17+R()*.17)*(1-v*.54);
   const u=x+t*cos(phi),b=z+t*sin(phi),p=y+h*(.44+.44*v+R()*.08);
   const w=h*(pine?.76:.81)*(1.05-v*.22),d=w*(pine?.49:.86);
   const c=pine?(v<.5?0x7aaba4:0xabc5ac):(v<.45?0x7c9781:R()<.5?0xd1d3a2:0xb4d2b3);
   if(pine)beam(fork,[u,p,b],h*(.02-v*.009),wood);
   spray(u,p-d*.31,b,w,d,phi,c);
   spray(u,p-d*.32,b,w*.94,d*.97,phi+1.57,c)
  }
 }
 // Low stone edge with a dark metal rail; do not register a long
 // diagonal as one axis-aligned obstacle over the footway.
 function rail(ax,az,bx,bz){
  const d=hypot(bx-ax,bz-az),n=ceil(d/3.6),c=0x444a42;
  const pt=(t,y)=>[ax+(bx-ax)*t,y,az+(bz-az)*t];
  beam(pt(0,.107),pt(1,.107),.275,0x979989);
  for(let j=0;j<n;j++){
   const [x,,z]=pt(j/n,0);
   box(x,.577,z,.108,1.06,.108,c);
   box(x,1.121,z,.145,.055,.145,0x646351)
  }
  for(const y of [.473,.744,1.07])beam(pt(0,y),pt(1,y),y===1.07?.066:.039,c);
  const m=ceil(min(abs(bx-ax),abs(bz-az))/.95)+1;
  for(let i=0;i<m;i++){
   const [x,,z]=pt((i+.5)/m,0);
   block(x,z,abs(bx-ax)/m+.24,abs(bz-az)/m+.24)
  }
 }
 // A staggered middle layer behind the coping breaks up long sky gaps.
 function undergrowth(x,z,y){
  if(z>-422&&z<-372)return;
  const a=R()+.91;
  spray(x-10,y-1.7,z,11.5,7.9+R()*4.8,a,0x738e83,true);
  spray(x-18,y-.95,z,14.1,8.4+R()*6.4,a+1.01,0x6e856d)
 }
 function reach(shape){
  let dist=0,next=3.3,low=1,tall=2;
  const H=5.95;
  for(let i=1;i<shape.length;i++){
   const [z,a,b]=shape[i-1],[v,c,d]=shape[i];
   const len=hypot(d-b,v-z);
   rail(a,z,c,v);
   // Reflection tones fade across the width, with a continuous UV along
   // the shore. The shared low ground remains below the water plane.
   quad([c,.018,v],[a,.018,z],[b,.018,z],[d,.018,v],white,water,len/15,1,-(dist+len)/15);
   quad([d,-.05,v],[b,-.05,z],[b-2.65,H,z],[d-2.65,H,v],0xd2d6c5,stone,len/10.5,1,dist/10.5);
   quad([b-2.65,H,z],[b-71,H,z],[d-71,H,v],[d-2.65,H,v],0x414e30);
   // Fixed distance spacing across section boundaries avoids clumps
   // where the stone wall changes direction.
   const at=s=>[b+(d-b)*(s-dist)/len,z+(v-z)*(s-dist)/len];
   for(;low<dist+len;low+=1.77+R()*1.63){
    const [x,k]=at(low);
    if(k< -420||k> -373)spray(x-2.43,H-.56,k,5.55,2.51+R()*2.1,1.02+R(),0x9aab91,true);
    undergrowth(x,k,H)
   }
   for(;next<dist+len;next+=4.2+R()*4.6){
    const [x,k]=at(next);
    if(k< -420||k> -373)tree(x-3.5-R()*3.9,k,H,5.8+R()*5.6,true)
   }
   for(;tall<dist+len;tall+=5.77+R()*6.42){
    const [x,k]=at(tall);
    if(k< -422||k> -373)tree(x-12-R()*11,k,H,10.6+7.7*R(),false)
   }
   dist+=len
  }
 }
 reach(ote);reach(kikyo);
 // Dry causeway: end both water surfaces before the surveyed crossing.
 rail(-474,-395.3,-448,-395.3);
 rail(-447,-380.8,-474,-380.8);
 const roof=0x484c4c,ivory=0xf3efe6,wood=0x382e27;
 // A shallow tiled hip with a raised ridge and slightly swept eaves.
 function tiled(x,y,z,w,d,h){
  const edge=(a,b,t)=>[x+a*w*(1-t)/2,y+h*(t*.72+t*t*.28),z+b*(d-w*t*.78)/2];
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const t=j/4,v=t+.25;
    quad(edge(s,s,t),edge(s,-s,t),edge(s,-s,v),edge(s,s,v),roof)
   }
   for(let i=0;i<d/.53;i++){
    const t=i*.53/d*2-1;
    beam(edge(s,t,0),edge(s,t,1),.059,0x646663)
   }
   for(let p of [-1,1]){
    beam(edge(s,p,0),edge(s,p,1),.164,0x656664);
    beam(edge(s,p,0),edge(-s,p,0),.155,0x494e4c)
   }
   quad(edge(-s,s,0),edge(s,s,0),edge(s,s,1),edge(-s,s,1),roof)
  }
  box(x,y-.12,z,w,.244,d,0x373937);
  box(x,y+h+.057,z,.354,.35,d-w*.78+.56,0x424747)
 }
 // Low white plaster parapets on battered walls on either side of the
 // timber gate. The higher part of the gatehouse is set farther back.
 function parapet(x,z,d){
  const a=z-d/2,b=z+d/2;
  quad([x,.015,b],[x,.015,a],[x-1.84,5.96,a],[x-1.84,5.96,b],white,stone,d/10,1);
  for(const s of [-1,1]){
   const k=z+s*d/2;
   quad([x-13,.015,k],[x,.015,k],[x-1.84,5.96,k],[x-13,5.96,k],white,stone,1.19,1)
  }
  box(x-5,5.9,z,6.53,.2,d,0x555550);
  box(x-2.64,6.85,z,1.37,1.84,d,ivory);
  tiled(x-2.64,7.92,z,2.37,d+.08,.5)
 }
 parapet(-475,-405.1,25.86);
 parapet(-475,-377.05,14.24);
 parapet(-485,-368.4,14.68);
 box(-495,8.01,-400.8,9.52,6.07,27.1,ivory);
 box(-495,5.01,-400.8,9.78,.61,27.51,wood);
 for(let k=0;k<6;k++){
  const z=-411.41+k*4.25;
  box(-490.21,9.03,z,.074,1.67,1.32,0x181a1a);
  for(let j=-2;j<=2;j++)box(-490.15,9.03,z+j*.236,.07,1.66,.064,ivory)
 }
 tiled(-495,11.27,-400.8,13.3,31.4,4.46);
 const gz=-388.18;
 // Visit Chiyoda, Otemon bridge. A low hedge, two young trees at
 // the gate, and a line of bollards frame a light pedestrian surface.
 // https://visit-chiyoda.tokyo/app/spot/detail/229
 const path=surface('ote-bridge-grit',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#a69f91');
  for(let k=0;k<20000;k++)r(R()*w,R()*h,1+R()*1.8,1+R(),k%2?'#fffde639':'#41362733')
 });
 quad([-474,.068,-384.52],[-428,.068,-384.52],[-428,.068,-392.28],[-474,.068,-392.28],white,path,7,1);
 for(const s of [-1,1]){
  const z=gz+s*4.28;
  box(-455,.457,z,37.9,.64,1.67,0x46572f);
  block(-455,z,37.9,1.67);
  box(-455,.16,z-s*.88,38,.19,.15,0xaaa18a);
  for(let j=0;j<106;j++)spray(-473.86+j*.36,.275,z-s*.69,1.41,.893,R()*3,0xc1c586,true);
  tree(-469.8,z,.1,8.9+s*.76,true);
  for(let i=0;i<2;i++){
   const a=gz+s*(1.5+i*1.53);
   box(-436,.61,a,.146,1.14,.146,wood);
   box(-436,1.07,a,.188,.08,.188,0x665e55);
   block(-436,a,.17,.17);
   if(!i)for(let j=0;j<8;j++){
    const v=t=>[-436,.92-.153*sin(t*Math.PI),a+s*1.53*t];
    beam(v(j/8),v((j+1)/8),.025,wood)
   }
  }
 }
 // Courtyard beyond the opening, ending in a plaster return wall.
 box(-482,.049,gz,14,.099,10.65,0xb6b0a3);
 box(-489,3.45,gz,.62,7.1,11.4,0xd8d6c2);
 box(-488.65,1.33,gz,.24,2.68,11.4,0x706961,stone,5,4);
 for(let j=0;j<4;j++)box(-488.48,3.68,gz-4.5+3*j,.28,2.43,.18,wood);
 box(-488.68,4.86,gz,.36,.24,11.5,wood);
 tiled(-489,5.34,gz,2.35,11.5,.85);
 for(const s of [-1,1]){
  box(-478.49,2.32,gz+s*3.08,3.75,4.61,.39,0x543e2b);
  for(let y=1;y<4.6;y+=1.14)box(-478.45,y,gz+s*2.87,3.7,.22,.13,wood);
  box(-476.3,2.93,gz+s*3.47,1.22,5.89,.97,wood);
  box(-476.2,.38,gz+s*3.47,1.26,.69,1.07,0x3b3c37);
  for(let y=1;y<5;y+=1.3)box(-476.22,y,gz+s*3.47,1.31,.13,1,0x262827)
 }
 box(-476.2,5.29,gz,1.22,.73,9.73,wood);
 tiled(-476.2,5.89,gz,4,11.8,1.85);
 for(let k=0;k<5;k++)tree(-505-R()*8,-394+k*5,2,11+R()*6,false);
 wadakuraMoat(kit,surface,stone,water,tree,spray,rail);
 finish()
}
