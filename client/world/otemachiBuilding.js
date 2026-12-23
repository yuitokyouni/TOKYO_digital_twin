// 2022 renovation: https://www.mec.co.jp/news/archives/mec220524_otemachibuilding.pdf
// Approximate bay widths and setbacks. The PLATEAU ring remains the collision
// boundary. The two ends of the north/south glazed passage share one axis.
import {surface,facadeTools,masonry} from './marunouchi.js';

function stone(){
 return surface('otemachi-west',1024,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#877f75');
  for(let j=0;j<5;j++){
   const n=[5,7,6,5,6][j],a=w/n,b=h/5;
   for(let i=-1;i<n;i++){
    const x=(i+(j%2)*.5)*a,y=j*b,k=Math.round(175+R()*43);
    r(x+1,y+1,a-2,b-2,'rgb('+k+','+(k-4)+','+(k-13)+')');
    r(x+1,y+1,a-2,2,'#f5ede469');
    for(let q=0;q<160;q++)r(x+R()*a,y+R()*b,2+R()*6,1+R(),R()<.5?'#77655924':'#fffeeb40')
   }
  }
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#17293147');t.addColorStop(.22,'#48291400');t.addColorStop(1,'#41271618');r(0,0,w,h,t)
 },true)
}
function ribbon(center){
 return surface('otemachi-office-'+center,1024,512,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,60,h);
  grad.addColorStop(0,center?'#97b6cc':'#627f95');grad.addColorStop(.54,center?'#66859c':'#425668');grad.addColorStop(1,'#28363e');
  r(0,0,w,h,grad);
  for(let i=0;i<8;i++){
   const x=i*128;
   if(center){
    r(x,27,128,88,'#1d374b66');r(x,106,128,4,'#bdd2dc70');
    if(i%3!==0){r(x+6,149,116,188,'#69594e55');r(x+18,172,90,4,'#fff0babb')}
    r(x+14,340,2,170,'#e1f1ff4a');
   }else{
    if(i===0||i===2||i===6){
     const y=102+R()*292;r(x,0,128,y,'#cdc7b762');
     for(let p=4;p<y;p+=7)r(x,p,128,2,'#141a2538')
    }else if(R()>.54)r(x+13,127,98,8,'#fff4c691');
    r(x,0,128,27,'#10202690');r(x,392,128,9,'#22313a');r(x,401,128,3,'#acb5bc');
   }
   r(x,0,128,h,R()>.6?'#ffecd217':'#10293311');
   r(x,0,5,h,'#192836');r(x+5,0,2,h,'#96abb2');r(x,0,128,11,'#162533');r(x,h-6,128,6,'#25333b')
  }
 })
}
// A shallow perspective through closed glazing. No traversable interior.
function groundGlass(entrance){
 return surface('otemachi-ground-'+entrance,1536,512,(g,w,h,r,R)=>{
  function grad(a,b,c,d){
   const f=g.createLinearGradient(0,a,0,b);
   f.addColorStop(0,c);f.addColorStop(1,d);r(0,a,w,b-a,f)
  }
  function plant(x,y){
   r(x-12,y,24,28,'#836959');r(x-15,y,30,5,'#c9ad89');
   for(let i=0;i<60;i++){
    g.fillStyle=['#405047','#60714b','#799455'][i%3];
    g.beginPath();g.ellipse(x-24+48*R(),y-55*R(),4,9,R()*3,0,Math.PI*2);g.fill()
   }
  }
  grad(0,370,'#1c2524','#705543');grad(370,h,'#5e5147','#b8a99b');
  for(let i=0;i<11;i++){
   const x=i*149;
   r(x,170,140,200,i%3?'#8f7254':'#524439');
   for(let k=0;k<26;k++)r(x+5*k,170,2,200,'#26160945');
   if(i%3){
    r(x+13,206,110,114,'#533727');
    for(let j=0;j<3;j++){
     for(let q=0;q<11;q++){
      const l=7+21*R();r(x+19+q*9,239+j*37-l,6,l,R()<.4?'#bd8b5e':'#987246')
     }
     r(x+16,239+j*37,105,4,'#e1be81')
    }
    r(x+12,328,118,42,'#765438');r(x+8,324,125,5,'#c1956c')
   }else plant(x+73,340);
   r(x+14,150,108,3,'#ffde99');
   r(x,166,7,224,'#473d34');
   if(!entrance){
    const y=345+20*R();
    for(const q of [38,105]){
     r(x+q,y-16,3,59,'#372d27');r(x+q+19,y,3,43,'#372d27');
     r(x+q-3,y-27,27,19,'#5a4432');r(x+q,y,23,6,'#956e4c')
    }
    r(x+76,y,6,45,'#312723');r(x+48,y-6,64,7,'#c09975');
    if(i===2||i===5||i===9)plant(x+115,y+14);
    r(x+73,129,2,93,'#4d4436');
    g.shadowColor='#ffd700';g.shadowBlur=14;r(x+59,220,31,11,'#fff4cc');g.shadowBlur=0
   }
  }
  if(entrance){
   // Project the receding lintels and downlights into the entry bays.
   for(let i=0;i<10;i++){
    const t=1/(1+i*.57),span=351*t,x=w/2-span,y=294-180*t;
    r(x,y,2*span,300*t,'#332f2c');
    r(x,y,2*span,64*t,'#86694e');
    for(let j=-7;j<8;j++)r(w/2+j*span/8,y,3*t,64*t,'#47382a98');
    for(const s of [-1,1]){
     r(w/2+span*s*.52-19*t,y+33*t,38*t,6*t,'#ffebbe');
     r(w/2+span*s*.93-8*t,y+56*t,16*t,239*t,'#bda17f');
     r(w/2+span*s*.83-6*t,y+65*t,12*t,224*t,'#f4c584')
    }
    r(x,294+74*t,span*2,52*t,'#ac9981')
   }
   r(719,265,98,45,'#b7bab180');plant(394,362);plant(1141,365);
   r(476,436,579,34,'#453e38')
  }
  grad(0,h,'#273e5677','#4a667466');
  for(let i=0;i<8;i++){
   const x=i*w/8;
   r(x,0,w/8,h,R()<.5?'#d2edfe10':'#0b23371a');
   if(!entrance)r(x,0,8,h,'#1c2a2c');
   r(x+8,0,2,h,'#f8f4e744');
   r(x+72,0,22,h,'#fafbf50a')
  }
  r(0,387,w,3,'#fff9e99d');r(0,396,w,1,'#fff9e9ac')
 })
}
function namePlate(){
 return surface('otemachi-title',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#293232');r(0,h-6,w,3,'#a7987f');
  g.textAlign='center';g.fillStyle='#f4ebd7';g.font='500 65px sans-serif';g.fillText('大 手 町 ビ ル',w/2,73);
  g.font='24px sans-serif';g.fillText('O T E M A C H I    B U I L D I N G',w/2,109)
 })
}

export function otemachiBuilding(scene,block,b){
 const {box,quad,beam,finish}=facadeTools(scene,block,b.name,0,0,0);
 const white=0xffffff,metal=0x343d3f,brick=masonry(true),granite=stone(),office=ribbon(false),atrium=ribbon(true),shop=groundGlass(false);
 const floors=8,lobby=4.65,pitch=3.55,roof=lobby+floors*pitch;
 const ring=b.p,centerX=-100,half=7.45;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L;
  // Positive depth is streetward. u follows the footprint clockwise.
  const at=(u,y,d=0)=>[x+dx*u+dz*d,y,z+dz*u-dx*d];
  const face=(a,c,base,top,d,col,m,u=1,v=1,off=0)=>quad(at(c,base,d),at(a,base,d),at(a,top,d),at(c,top,d),col,m,u,v,off);
  function ledge(a,c,base,top,back,d,col,m,scale=1){
   const trim=m===brick?0x924530:m===granite?0xbdb5a7:col;
   face(a,c,base,top,d,col,m,(c-a)/scale,m===brick?(top-base)/1.94:1);
   quad(at(c,base,back),at(a,base,back),at(a,base,d),at(c,base,d),0x4e504e);
   quad(at(c,top,d),at(a,top,d),at(a,top,back),at(c,top,back),trim);
   for(const u of [a,c]){
    const h=u===a?d:back,k=u===a?back:d;
    quad(at(u,base,h),at(u,base,k),at(u,top,k),at(u,top,h),trim)
   }
  }
  function wing(a,c,east){
   const span=c-a,n=Math.max(1,Math.round(span/4.65)),step=span/n,skin=east?brick:granite;
   const tone=east?0xfaf9f7:white;
   face(a,c,-.1,lobby,0,white,shop,n/3);
   ledge(a,c,.07,.29,0,.08,metal);
   ledge(a,c,3.81,lobby,0,.34,metal);
   face(a,c,3.98,4.09,.35,0x918d80);
   for(let j=0;j<=n;j++){
    const q=a+step*j;
    ledge(Math.max(a,q-.17),Math.min(c,q+.17),0,3.82,0,.25,metal);
    if(j<n)face(q+.17,q+step-.17,3.11,3.22,.025,metal);
    if(east&&j>0&&j<n)ledge(q-.135,q+.135,lobby,roof-.26,0,.32,tone,skin,2.65)
   }
   for(let k=0;k<floors;k++){
    const y=lobby+pitch*k;
    face(a,c,y+.99,y+pitch,0,k<2?0xb5bebe:white,office,n*.5,1,(k*3%8)/8);
    ledge(a,c,y,y+1.08,0,.215,tone,skin,east?2.65:4.85);
    ledge(a,c,y+1.08,y+1.145,0,.27,0x665f58)
   }
   ledge(a,c,roof-.26,roof+.48,0,.36,tone,skin,east?2.65:4.85);
   ledge(a,c,roof+.48,roof+.56,0,.39,metal)
  }
  if(Math.min(x,X)<centerX-half&&Math.max(x,X)>centerX+half){
   const mid=(centerX-x)/dx,s=half/Math.abs(dx),a=mid-s,c=mid+s;
   wing(0,a,x>centerX);wing(c,L,X>centerX);
   face(a,c,lobby,roof+.56,.04,white,atrium,1,floors);
   for(let q=0;q<=8;q++){
    const u=a+q*s/4;beam(at(u,lobby,.135),at(u,roof+.56,.135),q===0||q===8?.18:.069,metal)
   }
   for(let k=0;k<=floors;k++){
    const y=lobby+(roof+.56-lobby)*k/floors;
    face(a,c,y-.065,y,.096,0x23333a);
   }
   // Glazed doors and lit soffit, with a dark metal fascia.
   face(a,c,0,lobby,0,white,groundGlass(true));
   ledge(a,c,3.76,4.08,0,2.34,metal);face(a,c,3.81,3.85,2.35,0xb3a18b);
   face(mid-3.65,mid+3.65,3.28,4.19,2.37,white,namePlate());
   for(let j=-4;j<=4;j++){
    const u=mid+j*s/4;
    beam(at(u,0,.09),at(u,3.75,.09),.108,metal);
    if(Math.abs(j)<=1)for(const sign of [-1,1])beam(at(u+sign*.15,.76,.22),at(u+sign*.15,1.61,.22),.043,0xe1d5c2);
    if(j<4)beam(at(u+.32,3.735,1.28),at(u+s/4-.32,3.735,1.28),.075,0xffe9c1)
   }
   for(const u of [a+.24,c-.24])beam(at(u,0,1.48),at(u,3.79,1.48),.31,metal);
   for(const y of [.12,2.63])face(a,c,y-.05,y+.05,.153,metal);
   face(a,c,1.02,1.06,.151,0xcccac1)
  }else wing(0,L,(x+X)/2>centerX);
  const apex=[centerX,roof+.47,-540];
  quad(apex,at(L,roof+.47),at(0,roof+.47),apex,0x85877e)
 }
 // Set-back rooftop service volumes. Keep the surveyed peak elevation.
 for(const u of [-161,-101,-43]){
  const h=u===-101?b.h-roof:7.3;
  box(u,roof+h/2,-540,26,h,16,0x9e9e95);
  for(let k=0;k<4;k++)box(u,roof+h-1-.34*k,-540,26.2,.16,16.2,0x515b5b)
 }
 finish()
}
