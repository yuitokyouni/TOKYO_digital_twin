// Four planted islands in the museum courtyard. All distances here are
// museum-local. Keep the paths and the planted edges in the same coordinates.
import * as T from '../lib/three.js';
const {sin,cos,PI,sqrt,abs,max,min,hypot}=Math;
const tau=2*PI;

// Alpha-tested botanical atlas. The four small specimens are a groundcover,
// a rose spray, ornamental grass and a translucent-looking leafy crown.
export function leaves(surface){
 const mat=surface('courtyard-plants',1024,1024,(g,w,h,rect,R)=>{
  function oval(x,y,r,s,a,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,s,a,0,tau);g.fill()
  }
  function blade(x,y,a,l,b,c){
   const u=cos(a)*l,v=sin(a)*l,s=sin(a)*b,t=cos(a)*b;
   g.fillStyle=c;g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+u*.47+s,y+v*.47-t,x+u,y+v);
   g.quadraticCurveTo(x+u*.60-s,y+v*.60+t,x,y);g.fill();
   g.strokeStyle='#edffb031';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+u*.87,y+v*.87);g.stroke()
  }
  function flower(x,y,r,pink){
   const c=pink?['#8c2e3f','#c24659','#ec7882','#ffa29a','#fff1d1']:['#84572c','#d09961','#ffdeb2','#fff9e1','#fffefa'];
   oval(x,y+2,r*.94,r*.85,0,c[0]);
   for(let i=0;i<15;i++){
    const a=i*2.4,q=1-i/19;
    oval(x+r*.74*q*cos(a),y+r*.62*q*sin(a),r*.55*q,r*.37*q,a+PI*.5,c[1+((i+R()*6)/6|0)])
   }
   oval(x,y,r*.135,r*.11,0,'#e4ad40')
  }
  for(let tile=0;tile<4;tile++){
   g.save();g.translate(tile%2*512,tile>1?512:0);g.beginPath();g.rect(4,4,504,504);g.clip();
   if(tile===2){
    for(let j=0;j<195;j++){
     const x=256+(R()-.5)*127,a=R()*2-1,y=32+190*abs(a)+145*R();
     const root=483+R()*22,d=155*a;
     g.fillStyle=['#24422e','#385f2d','#688338','#91a64c','#bdbe6b'][min(4,(j/48+R())|0)];
     g.beginPath();g.moveTo(x-7,root);g.quadraticCurveTo(x+.35*d,y-35,x+d,y);
     g.quadraticCurveTo(x+.43*d,y-11,x+6,root);g.closePath();g.fill()
    }
   }else{
    const crown=tile===3,roses=tile===1;
    const greens=crown?['#163f28','#245434','#3c7531','#619737','#92b944','#b6d467']:
      roses?['#142919','#1d442c','#386038','#527634','#699249','#8db052']:
      ['#12291c','#1c3d26','#305a2a','#4b722e','#73993c','#9fbc51'];
    const tips=[];
    for(let j=0;j<(roses?40:84);j++){
     const a=R()*tau,r=sqrt(R()),x=256+189*r*cos(a),y=(crown?257:292)+(crown?165:197)*r*sin(a);
     const rootX=crown?245:256+(x-256)*.36,rootY=crown?319:508;
     g.strokeStyle=crown?'#564629':'#384724';g.lineWidth=crown?3:4;
     g.beginPath();g.moveTo(rootX,rootY);g.lineTo(x,y);g.stroke();
     const n=roses?11:16;
     for(let k=0;k<n;k++){
      const t=k/(n-1),u=rootX+(x-rootX)*t,v=rootY+(y-rootY)*t;
      const b=Math.atan2(y-rootY,x-rootX)+(k%2?1:-1)*(.32+.88*R());
      const L=(crown?25:21)+R()*28;
      blade(u,v,b,L,L*(.28+.23*R()),greens[min(5,max(0,(R()*2.6+t*2.3+(257-v)*.007)|0))])
     }
     if(roses&&y<330&&R()<.63)tips.push([x,y,10+R()*15,R()<.78])
    }
    for(const f of tips)flower(...f)
   }
   g.restore()
  }
 });
 mat.side=T.DoubleSide;mat.alphaTest=.31;
 return mat
}

function stonework(surface){
 return surface('courtyard-stone',512,256,(g,w,h,rect,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#fbf8f0','#c5c4bb','#e8e4dd','#bcb9ac','#7b796e'].forEach((c,i)=>grad.addColorStop([0,.09,.26,.81,1][i],c));
  rect(0,0,w,h,grad);
  for(let i=0;i<24500;i++){
   rect(R()*w,R()*h,.4+R()*3,.7+R()*2.2,R()<.4?'#28282537':'#fffbef42')
  }
  rect(0,0,4,h,'#423e37ad');rect(4,0,4,h,'#fff5da90')
 },true)
}
export function shadows(surface){
 const m=surface('courtyard-shade',256,256,(g,w,h,rect)=>{
  const radial=g.createRadialGradient(128,128,0,128,128,126);
  radial.addColorStop(0,'#191d24f0');radial.addColorStop(.53,'#151a22ba');radial.addColorStop(1,'#15222400');
  rect(0,0,w,h,radial)
 });
 m.transparent=true;m.depthWrite=false;m.opacity=.53;
 return m
}

export const islands=[
 // centre x, centre z, length, end radius, tree offset, tree size
 [-2,-15,10,1.63,-1.6,1.05],[-2,-.96,9.85,1.53,1.82,.91],
 [-20,-14.82,10.36,1.59,2.6,1.14],[-20,-1.14,10.27,1.64,-1.25,.86]
];
// Approximate the round ends with successively narrower collision strips.
// They replace the old full-length walls. Keep each piece inside the original plot.
export function bedBlocks(solid){
 for(const [x,z,len,r] of islands){
  solid(x,z,2*r,len-2*r);
  for(let i=0;i<4;i++)for(const sign of [-1,1]){
   const d=r/4;
   solid(x,z+sign*(len/2-r+d*(i+.5)),2*r*sqrt(1-((i+.5)/4)**2),d)
  }
 }
}

export function museumGarden({quad,solid},surface,ground){
 let state=8547;
 const R=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const foliage=leaves(surface),stone=stonework(surface),shadow=shadows(surface);
 const bark=surface('courtyard-bark',128,256,(g,w,h,rect,r)=>{
  rect(0,0,w,h,'#907562');
  for(let i=0;i<1050;i++)rect(r()*w,r()*h,1+r()*3,5+r()*45,r()<.6?'#38281f4c':'#c5b9a438')
 },true);
 function shade(x,z,w,d){
  quad([x-w,ground,z+d],[x+w,ground,z+d],[x+w,ground,z-d],[x-w,ground,z-d],0xffffff,shadow)
 }
 // Broken sunlight under the crowns supplements the soft contact shadows
 // on devices without shadow maps.
 const dapple=surface('courtyard-light',512,512,(g,w,h,rect,r)=>{
  for(let j=0;j<135;j++){
   const a=tau*r(),radius=197*sqrt(r()),x=256+radius*cos(a),y=256+radius*sin(a);
   g.fillStyle='#13212e16';
   for(let i=0;i<18;i++){
    g.beginPath();g.ellipse(x+65*r()-32,y+65*r()-32,4+12*r(),3+6*r(),tau*r(),0,tau);g.fill()
   }
  }
 });
 dapple.transparent=true;dapple.opacity=.46;dapple.depthWrite=false;
 function planter(x,z,len,r){
  const end=len/2-r,points=[];
  for(const sign of [1,-1]){
   for(let i=0;i<=10;i++){
    const a=(i/10-.5)*PI;
    points.push([sign*sin(a),sign*cos(a),sign*end])
   }
   for(let i=1;i<7;i++)points.push([sign,0,sign*end*(1-i/3.5)])
  }
  // Dark recessed plinth, hand-set masonry and a chamfered cap. Each edge
  // is a separate stone with a continuous return across the top.
  const profile=[[-.07,r-.095],[.085,r-.095,0x645f59],[.112,r-.04,0xc3b7a6],
    [.35,r-.04,0xc9c4b8],[.36,r-.015,0x62574e],[.373,r,0xbab5a6],
    [.45,r,0xe3ded0],[.472,r-.019,0xeae4db],[.472,r-.251,0xd4d2c8],
    [.442,r-.28,0xb5afa2],[.373,r-.28,0x81776a]];
  function at([dx,dz,off],[height,radius]){
   return [x+dx*radius,height,z+off+dz*radius]
  }
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   for(let j=1;j<profile.length;j++){
    const p=profile[j-1],q=profile[j];
    quad(at(a,p),at(b,p),at(b,q),at(a,q),q[2],stone,1,j===3?1:.43,0,j===3?0:.29)
   }
   const centre=[x,.378,z];
   quad(at(a,[.378,r-.28]),at(b,[.378,r-.28]),centre,centre,0x382e22);
  }
  for(let k=-end;k<end+.5;k+=1.36)shade(x,z+k,2.41,2.43)
 }
 // Crossed and pitched leaf sprays provide thickness from above, either
 // side of the path and the low first-person camera.
 function spray(x,y,z,w,h,angle,lean,index,tint){
  const ax=w*.5*cos(angle),az=w*.5*sin(angle);
  const dx=-lean*sin(angle),dz=lean*cos(angle);
  quad([x-ax,y,z-az],[x+ax,y,z+az],[x+ax+dx,y+h,z+az+dz],[x-ax+dx,y+h,z-az+dz],
    tint,foliage,.496,.496,.002+.5*(index%2),.002+(index<2?.5:0))
 }
 function bush(x,z,w,h,tile){
  const base=R()*PI,colour=tile===2?(R()<.5?0xc2df98:0xeffbc2):[0xfff9db,0xe8f7c3,0xd0e2b8,0xffffff,0xbccf97][5*R()|0];
  for(let i=0;i<4;i++){
   const a=base+tau*i/4;
   spray(x,.37,z,w,h*(.89+.2*R()),a,w*(.19+R()*.19),tile===1&&i%2?0:tile,colour)
  }
  if(tile!==2)spray(x+.42*w*sin(base),.37+.53*h,z-.42*w*cos(base),w,.22*h,base,.84*w,0,colour)
 }
 function branch(a,b,r,s){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();
  const east=new T.Vector3(1,0,0).cross(v).normalize(),north=v.clone().cross(east);
  const point=(p,w,t)=>p.clone().addScaledVector(east,w*cos(t)).addScaledVector(north,w*sin(t)).toArray();
  const sides=r>.08?8:5;
  for(let i=0;i<sides;i++){
   const t=i*tau/sides,u=(i+1)*tau/sides;
   quad(point(A,r,t),point(A,r,u),point(B,s,u),point(B,s,t),0xe1ddcf,bark,.27,1.1)
  }
 }
 function maple(x,z,size){
  shade(x-.84,z-.83,size*3.69,size*3.3);
  const dx=x-1.8,dz=z-1.6,t=4.1*size;
  quad([dx-t,ground,dz+t],[dx+t,ground,dz+t],[dx+t,ground,dz-t],[dx-t,ground,dz-t],0xffffff,dapple);
  const root=[x,.36,z],fork=[x-.16,1.58*size,z+.06];
  branch(root,fork,.205,.118);
  for(let i=0;i<6;i++){
   const a=2.39996*i+R()*.54+z*.72;
   const d=(i<2?.33:1.09)*size;
   const elbow=[x+d*cos(a),size*(3.12-.125*i),z+d*sin(a)];
   const bend=[(fork[0]+elbow[0])/2+.125*cos(3*a),fork[1]+.33*size,(fork[2]+elbow[2])/2+.16*sin(3*a)];
   branch(fork,bend,.088,.072);
   branch(bend,elbow,.072,.055);
   for(let k=-1;k<=1;k++){
    const spread=a+k*.56,span=(d+(.58+R())*size);
    const X=x+span*cos(spread),Z=z+span*sin(spread),Y=(5.3-i*.36+R()*.82)*size;
    const tip=[X,Y,Z];
    const mid=[(elbow[0]+X)/2+.166*sin(5*spread),.6*elbow[1]+.4*Y,(elbow[2]+Z)/2+.17*cos(spread*6)];
    branch(elbow,mid,.055,.038);
    branch(mid,tip,.038,.012);
    for(let j=0;j<5;j++){
     const b=j*2.4+a,width=(2.05+.85*R())*size;
     const tint=[0xefffdc,0xc1e498,0xffffdb,0xffffff,0xadd9a8][5*R()|0];
     spray(X+.53*sin(b),Y-(.9+R()*.41)*size,Z-.53*cos(b),
      width,width*(.44+R()*.36),b,1.3*size,3,tint)
    }
   }
  }
 }
 bedBlocks(solid);
 for(const [x,z,len,r,offset,size] of islands){
  planter(x,z,len,r);
  const end=len/2-r;
  // Stagger the three rows. Short grasses spill between taller rose bushes.
  for(let row=-1;row<=1;row++)for(let v=-end-.68+R()*.46;v<end+.87;v+=.63+.25*R()){
   const gap=max(0,abs(v)-end);
   const dx=row*(sqrt((r-.23)**2-gap**2)-.43)+.23*(R()-.5);
   const roses=row!==0 && sin(v*1.4+z+row)>.16;
   const type=roses?1:row&&R()<.53?2:0;
   const h=row===0?.97+R()*.58:roses?.64+R()*.54:type===2?.37+R()*.36:.52+R()*.36;
   bush(x+dx,z+v,type===2?.95:1.1+R()*.53,h,type)
  }
  for(const s of [-1,1])bush(x,z+s*(len/2-.76),1.35,.73,1);
  maple(x,z+offset,size)
 }
}
