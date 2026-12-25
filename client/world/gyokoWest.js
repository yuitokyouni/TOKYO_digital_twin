// Nijubashimae exit 7, looking towards the gallery (+X). The escalator
// runs uphill only. Reference section 3, dimensions and finishes estimated.
// https://tokyo.feel-log.net/chiyoda-line/nijubashimae-to-marubiru-shinmaru-kitte/
import * as T from '../lib/three.js';

export function drawGyokoWest({box,panel,beam,quad,block,slab,inked,paving,light,dots,tactile,wall,ceiling}){
 const {PI,cos,sin}=Math,H=PI/2,white=0xffffff,steel=0xa6aeae,dark=0x25282b;
 const gallery=-288,branch=3.2,main=3.25,begin=4,end=9.76,top=2.88;
 const lane=gallery+2.2,half=.768,split=lane-half,left=gallery-branch;
 const stairZ=(left+split)/2,width=split-left;
 // Match the continuous height used by the camera on both routes.
 const point=(x,h,z)=>[x,h+top*Math.min(1,Math.max(0,(x-begin)/(end-begin))),z];
 const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});
 const tiles=inked(512,384,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,384);
  ['#807e73','#d8d4c7','#efece2','#dfdccf','#c4bfae','#8b887d'].forEach((v,i)=>t.addColorStop(i/5,v));
  r(0,0,512,384,t);
  for(let i=0;i<6;i++){
   r(i*512/6,0,1.25,384,'#77746185');
   for(let j=0;j<8;j++)r(i*512/6,j*48,86,1,'#706e6580')
  }
 });
 const comb=inked(96,256,(g,r)=>{
  r(0,0,96,256,'#4c5355');
  for(let i=0;i<32;i++){
   r(0,8*i,96,3,'#282d2f');r(0,8*i+3,96,1,'#bcc3c0')
  }
 });
 const apron=(main+begin)/2;
 slab(apron,0,gallery,begin-main,6.4,white,paving,.16,1);
 slab(apron,3.12,gallery,begin-main,6.4,white,ceiling,.4,2,true);
 quad(point(begin,3.12,left),point(end,3.12,left),point(end,3.12,gallery+branch),
  point(begin,3.12,gallery+branch),white,ceiling,2.8,2.6);
 for(const side of [-1,1]){
  const z=gallery+side*branch;
  panel(apron,1.56,z,begin-main,3.12,side<0?0:PI,white,tiles,.15,1);
  const pts=[point(begin,0,z),point(end,0,z),point(end,3.12,z),point(begin,3.12,z)];
  quad(...(side>0?pts.reverse():pts),white,tiles,1.25,1);
  const a=z-side*.03;
  beam(point(begin,.12,a),point(end,.12,a),.116,0x4a4946);
  for(const h of [2.71,2.77])beam(point(begin,h,a),point(end,h,a),.047,h===2.71?0xa48b59:0x665e50);
  const strip=gallery+side*1.91;
  for(let i=0;i<3;i++){
   const x=begin+i*1.92;
   quad(point(x,3.063,strip-.105),point(x+1.84,3.063,strip-.105),
    point(x+1.84,3.063,strip+.105),point(x,3.063,strip+.105),0xfffdeb,light)
  }
 }
 // Eighteen fixed risers retain the centre line at z=-288.
 for(let j=0;j<18;j++){
  const x=begin+j*.32,y=(j+1)*.16;
  slab(x+.16,y,stairZ,.32,width,0xc6c6c2,paving,.07,1.3);
  slab(x+.032,y+.004,stairZ,.057,width,0x524f48);
  panel(x,y-.08,stairZ,width,.161,-H,0x85847d,light)
 }
 for(const [z,side] of [[left+.133,-1],[split-.172,1]]){
  for(const h of [.72,.94])for(const [a,b] of [[3.65,begin],[begin,end],[end,10.36]])
   beam(point(a,h,z),point(b,h,z),.054,steel);
  for(let i=0;i<=4;i++){
   const x=begin+i*1.44;
   if(side<0){
    for(const h of [.72,.94])beam(point(x,h,z),point(x,h,left),.036,steel)
   }else beam(point(x,0,z),point(x,.94,z),.056,steel)
  }
 }
 // Bring the tactile guide to the stair, not the moving stair's comb plate.
 quad([3.21,.02,gallery-.16],[3.21,.02,gallery+.16],[3.53,.02,gallery+.16],[3.53,.02,gallery-.16],white,tactile);
 for(const [x,y] of [[3.66,0],[10.23,top]])slab(x,y+.028,stairZ,.58,width-.52,white,dots,2,13);
 // The adjacent flight shares both landings, but has ribbed metal treads,
 // yellow edges, glass balustrades, continuous handrails and return wheels.
 for(let j=0;j<16;j++){
  const x=begin+.36*j,y=.18*(j+1);
  slab(x+.18,y,lane,.36,1.4,white,comb,1,3);
  panel(x,y-.09,lane,1.4,.181,-H,0x333a3c,light);
  slab(x+.017,y+.004,lane,.034,1.4,0xf6c632);
  for(const s of [-1,1])slab(x+.18,y+.004,lane+s*.681,.36,.035,0xf6c632)
 }
 for(const [x,h,s] of [[begin,0,-1],[end,top,1]]){
  slab(x+s*.314,h+.014,lane,.621,1.529,0xb7bcbd,comb,1,2);
  slab(x+s*.046,h+.021,lane,.077,1.406,0xedbe35);
  slab(x+s*.638,h+.023,lane,.087,1.522,0x404745)
 }
 const indicators=[true,false].map(up=>inked(160,160,(g,r,t)=>{
  r(0,0,160,160,'#1b2121');
  g.beginPath();g.arc(80,80,67,0,2*PI);g.fillStyle=up?'#11916a':'#d24337';g.fill();
  if(up)t('↑',80,73,127,110,'#fff','center');
  else r(34,68,92,24,'#fff')
 }));
 for(const s of [-1,1]){
  const z=lane+s*half;
  block((begin+end)/2,z,end-begin+1.08,s<0?.451:.204);
  const p=(x,h)=>point(x,h,z);
  for(const [a,b] of [[3.69,begin],[begin,end],[end,10.07]]){
   quad(p(a,.196),p(b,.196),p(b,.954),p(a,.954),0x83bfcd,glass);
   for(const sign of [-1,1]){
    const q=(x,h)=>point(x,h,z+sign*.086);
    const skirt=[q(a,-.015),q(b,-.015),q(b,.197),q(a,.197)];
    quad(...(sign<0?skirt.reverse():skirt),0xbac1c1,wall,1,.23)
   }
   beam(p(a,.208),p(b,.208),.162,steel);
   beam(p(a,.927),p(b,.927),.037,0xd1d9d8);
   beam(p(a,.98),p(b,.98),.085,dark)
  }
  for(const [x,y,sign] of [[3.69,0,-1],[10.07,top,1]]){
   const arc=a=>p(x+sign*.256*sin(a),.724+.256*cos(a));
   for(let i=0;i<10;i++){
    const a=i*PI/10,b=(i+1)*PI/10;
    beam(arc(a),arc(b),.085,dark);
    quad(arc(a),arc(b),p(x,.724),p(x,.724),0x83bfcd,glass)
   }
   box(x+sign*.111,y+.242,z,.452,.459,.196,steel,light);
   panel(x+sign*.343,y+.265,z,.181,.184,sign*H,white,indicators[sign<0?0:1])
  }
 }
}
