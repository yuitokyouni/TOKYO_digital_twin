// https://www.belca.or.jp/belca-prize/initiatives/b196.pdf pp. 5, 14
// https://www.belca.or.jp/fwp/wp-content/uploads/2026/01/b196-1-edited.jpg
// https://www.dai-ichi-building.co.jp/_pdf/building/283.pdf pp. 1, 8
// Door detailing and setbacks estimated from the plan. No bank logo or
// transfer to a fictional office lobby. All materials drawn procedurally.
import {surface,facadeTools,masonry,glass} from './marunouchi.js';
import {axis,half,porch,pitch,pier,depth,hibiyaAxis} from './hibiyaLayout.js';
const white=0xffffff,bronze=0x37332d,light=0xffefd2;
function lobby(){
 return surface('hibiya-lobby',512,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#151f21','#344042','#6f6046','#3c3529','#8f8672'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<6;i++){
   const y=55+42*i;
   r(i*16+26,y,460-i*32,3,'#ffdf94');
   for(const x of [110,390])r(x,y+15,9,4,'#fff7c9')
  }
  for(const x of [39,89,372,430]){
   r(x,165,29,232,'#84765d');r(x,165,6,232,'#d3c6a8');r(x,165,30,8,'#423c2f')
  }
  for(let i=0;i<64;i++)r(R()*w,62,R()*12,332,R()<.5?'#526c6720':'#e6e0bd0e');
  r(0,302,w,4,'#e4e6e284');r(0,309,w,1,'#eff3f2aa')
 })
}
function casements(){
 return surface('hibiya-cut-windows',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#e3e0d8');
  for(let j=0;j<6;j++)r(0,42.67*j,w,1,'#bcbab4');
  for(let i=0;i<5400;i++)r(R()*w,R()*h,1.8,1.7,'#877f7226');
  r(68,48,120,156,'#f6f3ea');r(69,49,119,151,'#4a5051');r(75,54,111,146,'#858785');
  r(76,55,103,140,'#262e30');r(80,60,93,128,'#435259');r(80,62,93,19,'#232c32');
  r(80,113,93,5,'#303436');r(80,187,95,3,'#9d9b90')
 },true)
}
export function hibiyaFirst(scene,block,{p,h,sections}){
 const {x,z,width,rotation}=hibiyaAxis(p);
 const {box,panel,quad,solid,finish}=facadeTools(scene,block,'第一生命館',x,z,rotation);
 const tile=masonry(false),win=casements(),metal=glass('bronze');
 const stone=(u,y,v,w,t,d,c=white)=>box(u,y,v,w,t,d,c,tile,11,11);
 const span=9*pitch+pier,side=(width-span)/2;
 // Model the deep returns of the west front, including the space
 // between the four piers at the public doors.
 const length=92.05;
 stone(0,20.7,-(length+depth)/2,width,23.6,length-depth);
 const body=(a,b)=>stone(0,4.45,-(a+b)/2,width,8.9,b-a);
 body(depth,36);body(63.3,length);
 const w=axis-half,e=axis+half;
 stone(0,4.45,-(36+w)/2,2*porch,8.9,w-36);
 for(const k of [-1,1])stone(k*(width/2+7.5)/2,4.45,-(e+63.3)/2,width/2-7.5,8.9,63.3-e);
 for(const s of [-1,1]){
  stone(s*(span+side)/2,16.25,-depth/2,side,32.5,depth);
  panel(s*(width/2+.01),20.5,-length/2,length-.4,23.2,s*Math.PI/2,white,win,28,5);
  for(const [lo,hi] of [[.2,36],[e,length-.2]]){
   panel(s*(width/2+.012),4.6,-(lo+hi)/2,hi-lo,8.54,s*Math.PI/2,white,win,9,1)
  }
  for(const y of [9,31.9])box(s*width/2,y,-length/2,.18,.18,length,0xbdb8ae)
 }
 stone(0,27.63,-depth/2,span,9.74,depth);
 panel(0,27.58,.014,9*pitch,8.7,0,white,win,18,2);
 box(0,32.46,0,width+.21,.33,.46,0xbdb9af);
 for(let j=0;j<10;j++){
  const u=(j-4.5)*pitch;
  stone(u,11.43,-1.55,pier,22.86,3.1);
  stone(u,.42,-1.52,pier+.08,.84,3.15,0xb0aaa1);
  for(const s of [-1,1])box(u+s*(pier/2-.06),11.79,.025,.065,21.93,.064,0xc5c1ba)
 }
 for(let j=-4;j<=4;j++){
  const u=j*pitch,w=pitch-pier,door=Math.abs(j)<=1;
  if(!door)stone(u,3.1,-(depth+2.82)/2,w,6.2,depth-2.82);
  stone(u,14.42,-(depth+2.9)/2,pitch,16.89,depth-2.9,0xccc8c0);
  for(let k=0;k<4;k++){
   const y=8.08+4.08*k;
   panel(u,y,-2.875,w,2.45,0,0xc0bdba,metal,.5,.25);
   box(u,y-1.28,-2.8,w,.14,.18,bronze)
  }
  if(!door){
   panel(u,3.45,-2.79,w,4.89,0,0x9d9990,metal,.5,.5);
   for(let i=-5;i<=5;i++)box(u+i*.34,3.46,-2.735,.038,4.94,.065,bronze);
   for(let i=0;i<6;i++)box(u,1.17+i*.91,-2.68,w,.041,.05,bronze);
   stone(u,.58,-1.44,w,1.16,2.9,0xcac6be);
   box(u,.98,-1.12,w-.25,.62,1.56,0x3e5b35);
   continue
  }
  // Glazed automatic leaves set back from the public footway.
  box(u,3,-depth+.03,pitch,6,.06,bronze);
  panel(u,2.99,-depth+.075,pitch-.26,5.57,0,white,lobby());
  for(const a of [-2.87,-1.51,0,1.51,2.87]){
   box(u+a,3,-depth+.105,a ? .095 : .047,5.78,.11,bronze);
   box(u+a+.025,3,-depth+.17,.012,5.67,.016,0xc5b38d)
  }
  for(const y of [.22,2.83,4.32,5.85])box(u,y,-depth+.12,pitch,.126,.15,bronze);
  for(const a of [-.75,.75])box(u+a,1.19,-depth+.16,1.44,.061,.016,0xd8dbd4);
  box(u,2.78,-depth+.185,.28,.078,.092,0x161b1a);
  box(u,5.97,-depth/2,pitch,.16,depth,0x766e5e);
  for(const v of [-1.2,-4.1])box(u,5.865,v,1.65,.05,.14,light);
  box(u,.138,-3.98,3.3,.024,2.3,0x45443d)
 }
 box(0,.05,-2.6,pitch*3,.125,5.68,0xaea99d);
 for(let j=-7;j<=7;j++)box(j*1.13,.116,-2.55,.013,.006,5.54,0x817f76);
 for(let j=0;j<7;j++)box(0,.117,-.72*j,pitch*3,.006,.013,0x87837b);
 // Low clerestory and setback office tower. Footprint and heights from
 // the second PLATEAU ring. Window repetitions on secondary faces approximate.
 box(0,34.7,-46,width-4.6,4.4,85,white,glass('post'),34,8.8);
 for(let i=-4;i<=4;i++)box(i*6.85,34.7,-3.43,.48,4.4,.52,0xdddcd8);
 box(0,36.64,-46,width-3,.72,87.5,0xe5e1d7);
 // Eastern return of the former Norinchukin Bank building.
 const back=-length;
 panel(0,16.4,back-.02,width-.3,31.8,Math.PI,white,win,19,7);
 stone(0,10.34,back-.4,35,20.68,.88);
 solid(0,back-.55,35,1.1);
 for(const side of [-1,1])stone(side*18.45,10.34,back-.42,1.9,20.68,.95);
 for(let i=-2;i<=2;i++){
  const u=i*5.8;
  panel(u,11.64,back-.86,4.08,8.8,Math.PI,0xe1cdb8,metal,.5,.25);
  panel(u,3.76,back-.864,4.08,6.93,Math.PI,0xf4e2d3,lobby());
  box(u,7.32,back-.91,4.15,.81,.16,bronze);
  if(Math.abs(i)<2){
   const arc=(t,y)=>[u+1.18*Math.sin(t),y,back-.87-.73*Math.cos(t)];
   for(let n=0;n<12;n++){
    const a=(n-6)*Math.PI/12,b=a+Math.PI/12;
    quad(arc(b,.43),arc(a,.43),arc(a,3.42),arc(b,3.42),0xdbd0bb,lobby(),1/12,.65,n/12,0);
    for(const y of [.33,3.48])quad(arc(b,y-.16),arc(a,y-.16),arc(a,y+.16),arc(b,y+.16),bronze);
    if(n%3===0){const [px,,pz]=arc(a,0);box(px,1.96,pz,.053,3.15,.061,bronze)}
   }
   solid(u,back-1.26,2.4,.78)
  }
  for(const t of [-1,1])box(u+t*1.92,3.72,back-.93,.12,7.16,.12,bronze);
  if(Math.abs(i)<2){
   for(const s of [-1,1])stone(u+s*1.74,4.19,back-1,.45,7.93,.48);
   stone(u,8.25,back-1,4.47,.58,.59)
  }
 }
 for(let i=-2.5;i<3;i++){
  const u=i*5.8;
  const at=(a,y)=>[u+.78*Math.cos(a),y,back-.87+.78*Math.sin(a)];
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
   quad(at(b,.85),at(a,.85),at(a,17.55),at(b,17.55),white,tile,.032,1.38)
  }
  solid(u,back-1.34,2.02,.92);
  for(const y of [.6,17.68])stone(u,y,back-.87,2.02,.63,1.86)
 }
 for(const y of [18.18,18.74,20.2])stone(0,y,back-.6,35.9,.29,2.27);
 finish();
 passage(scene,block,p);
 const [[offset,ring]]=sections;
 const head=hibiyaAxis([ring[1],ring[0]]);
 const top=facadeTools(scene,block,'日比谷ファースト 高層棟',head.x,head.z,head.rotation);
 const a=head.width,d=Math.hypot(ring[2][0]-ring[1][0],ring[2][1]-ring[1][1]),height=h-offset;
 top.box(0,offset+height/2,-d/2,a,height,d,white,tile,11,11);
 for(const s of [-1,1]){
  top.panel(s*(a/2+.03),offset+34,-d/2,d-4,67.9,s*Math.PI/2,white,win,15,17);
  for(let i=-3;i<=3;i++){
   const u=i*6.12,v=s===1?0:-d;
   top.panel(u,offset+33.5,v+s*.03,4.37,67,s===1?0:Math.PI,white,glass('blue'),.5,4.25);
   top.panel(u,offset+68.8,v+s*.03,4.37,3.61,s===1?0:Math.PI,0x2a3032);
   for(const t of [-1,1])top.box(u+t*2.24,offset+35.3,v,.16,70.6,.37,0xb1afa8)
  }
 }
 top.finish()
}

// The photograph on p.6 looks south. The office threshold must appear
// on the LEFT there. Neither of the street-facing shopfronts leads here.
function passage(scene,block,p){
 const {point,rotation,width}=hibiyaAxis(p);
 const [x,z]=point(0,axis);
 const {box,solid,finish,panel,quad}=facadeTools(scene,block,'日比谷ファースト 貫通通路',x,z,rotation+Math.PI/2);
 const dark=0x343132,walnut=0x57463a,stone=0xccc8bc;
 const wall=surface('first-etched',256,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#746857','#b29f7b','#bdb79b','#f5e4b1','#fff0c5'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<75;i++)r(R()*w,0,1,h,'#412d2618');
  r(0,0,2,h,'#514c44');r(0,0,w,4,'#d4b87b')
 });
 const foliage=surface('first-plants',512,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#202c22');
  const leaves=['#273822','#55713b','#8b995a','#293b26','#4c6b2e'];
  for(let i=0;i<7800;i++){
   const x=R()*w,y=R()*h;
   r(x,y,1+R()*7,3+R()*7,leaves[Math.floor(5+R()+x/92+Math.sin(y/50))%5])
  }
  r(0,0,w,4,'#ffede1')
 });
 const slabs=surface('first-limestone',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#716c64');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const v=155+R()*10;
   r(128*i+1,128*j+1,126,126,'rgb('+v+','+(v-3)+','+(v-9)+')')
  }
  for(let i=0;i<35000;i++)r(R()*w,R()*h,2,1,R()<.45?'#31282012':'#fffdfa22');
  for(let i=0;i<2;i++){
   const x=125+i*262,y=250,t=g.createRadialGradient(x,y,0,x,y,213);
   t.addColorStop(0,'#fff3d739');t.addColorStop(1,'#ffeaba00');r(0,0,w,h,t)
  }
 });
 const floor=(x,z,w,d)=>{
  box(x,.226,z,w,.506,d,0xbcb6a7);
  const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
  quad([l,.482,t],[r,.482,t],[r,.482,b],[l,.482,b],white,slabs,w/4.8,d/4.8)
 };
 floor(0,0,half*2,porch*2);
 floor(6.85,0,8.51,15);
 // Suspended panels, centre joints, recessed lights and short illuminated walls.
 box(0,4.63,0,2*half,.28,2*porch,0xb8b7b0);
 for(const u of [-1.87,1.87]){
  box(u,4.475,0,.025,.024,55.4,0x5a5955);
  box(u,4.45,0,.014,.023,55.4,0xc7b69c)
 }
 for(let i=-13;i<=13;i++){
  box(0,4.481,i*2,half*2,.018,.021,0x645f56);
  if(i%2===0){
   box(0,4.462,i*2+1,1,.04,.19,dark);
   for(let j=-2;j<=2;j++)box(j*.181,4.429,i*2+1,.102,.034,.114,light)
  }
 }
 for(const k of [-1,1]){
  for(const s of [-1,1]){
   box(k*2.59,2.46,s*17.66,.12,4,20.25,walnut);
   panel(k*2.51,2.48,s*17.66,19.98,3.76,-k*Math.PI/2,white,wall,15,1);
   box(k*2.487,.68,s*17.66,.053,.24,20.2,dark)
  }
  // Each end has three glazed bays. Leave the east bay open on axis.
  const awning=width/2-porch,mid=k*(porch+awning/2);
  floor(-6.8,mid,18.8,awning);
  box(-6.8,.069,k*(width/2+.56),18.8,.16,1.18,0xaba99f);
  for(let step=0;step<3;step++)box(-6.8,.202+.055*step,k*(width/2+.9-.36*step),18.8,.109+.11*step,.362,stone);
  box(-6.8,8.91,mid,18.82,.09,awning,stone);
  for(let i=-2;i<=0;i++){
   const u=6.11*i,b=k*porch;
   box(u,6.38,b,6.1,4.96,.14,0x8b9996,glass('post'),12,9.94);
   for(const a of [-1,1]){
    box(u+a*1.95,2.25,b,1.44,3.54,.16,0x45616c,glass('post'),11.2,7);
    box(u+a*1.22,2.22,b,.077,3.54,.19,dark)
   }
   if(i!==0)box(u,2.2,b,2.42,3.54,.24,0x68645c,glass('post'),9.7,7);
   for(const a of [-1,1]){
    if(i===0)solid(a*1.78,b,1.66,1.79);
    else solid(u+a*.9,b,.63,1.8);
    box(u+a*1.35,2.12,b,.13,3.36,.42,0x3d3831)
   }
   box(u,3.67,b,5.8,.49,.38,dark);
   const at=(a,y,r=1.32)=>[u+r*Math.cos(a),y,b+r*Math.sin(a)];
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,t=(j+1)*Math.PI/12;
    quad(at(t,3.38),at(a,3.38),at(a,3.99),at(t,3.99),dark);
    quad([u,3.38,b],at(t,3.38),at(a,3.38),[u,3.38,b],0xb49975);
    if(Math.abs(Math.cos((t+a)/2))>.7){
     quad(at(t,.48),at(a,.48),at(a,3.38),at(t,3.38),0x847e71,glass('post'),.056,.46);
     const [vx,,vz]=at(t,0);box(vx,1.94,vz,.056,2.94,.055,dark)
    }
   }
  }
  for(let i=-3;i<=0;i++){
   const u=6.11*i+3.055;
   box(u,4.67,mid,1.07,8.44,awning,white,masonry(false),10,9);
   solid(u,mid,1.07,awning)
  }
  for(let j=-2;j<=0;j++)box(j*6.11,8.784,mid,.58,.085,1.41,light)
 }
 // Restrict visitors to the lobby edge. Gates beyond are closed.
 box(-2.56,2.45,0,.17,4,15,walnut);
 panel(-2.46,2.49,0,14.9,3.8,Math.PI/2,white,wall,11,1);
 box(6.82,4.64,0,8.56,.31,15,0xb9b2a5);
 for(const s of [-5,-2,2,5])box(6.75,4.469,s,4.33,.046,.12,light);
 for(const u of [-6.9,-2.42,2.42,6.9]){
  box(3.32,2.48,u,1.58,4,1.21,walnut);
  panel(2.52,2.49,u,1.04,3.81,-Math.PI/2,white,wall);
  solid(3.32,u,1.58,1.21)
 }
 box(10.91,2.46,0,.37,4,15,dark);
 panel(10.69,2.57,-2.9,7.92,3.29,-Math.PI/2,white,foliage);
 box(10.33,.81,-2.9,.9,.21,7.95,0x956440);
 box(10.66,3.96,-2.88,.11,.11,7.98,light);
 for(let i=0;i<5;i++){
  box(9.28,1.02,1.64+i*1.32,1.64,1.06,.29,0x606974);
  box(9.28,1.61,1.64+i*1.32,1.69,.14,.32,dark);
  box(8.41,1.57,1.64+i*1.32,.038,.054,.19,0x62cddd)
 }
 solid(9.94,0,3.07,15);
 finish()
}
