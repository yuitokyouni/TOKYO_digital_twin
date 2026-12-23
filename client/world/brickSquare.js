// Brick Square Annex. Outer faces follow the unlabelled PLATEAU footprint.
// Inside the corner, the clock connects the two wings above a public walk.
import {DoubleSide,ShapeUtils,Vector2} from '../lib/three.js';
import {facadeTools,surface,masonry,glass} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
import {shops} from './brickLayout.js';
import {brickClock} from './brickClock.js';
import {brickDisplays} from './brickDisplays.js';
const {sin,cos,PI,hypot,atan2,round,max,min}=Math,white=0xffffff,ink=0x1e2322,iron=0x282d2b,trim=0x51534b;
function sign(f){
 return surface('brick-store-'+f,1024,138,(g,w,h,r)=>{
  r(0,0,w,h,f?'#202622':'#161718');
  g.fillStyle=f?'#fffbe1':'#ef4c42';g.textAlign='center';g.textBaseline='middle';
  g.font=f?'62px Georgia,serif':'bold 60px Georgia,serif';
  g.fillText(f?'H A N A H I R O   C Q':'La Boutique de Joël Robuchon',w/2,72,w*.93);
  r(0,2,w,2,'#716c60');r(0,131,w,2,'#67614c')
 })
}
function trimMaterials(){
 const cotton=surface('brick-canvas',128,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#aeafa9');
  for(let i=0;i<128;i+=16){
   r(i,0,7,h,'#525858');r(i+7,0,3,h,'#e0dfd5')
  }
  for(let j=0;j<1300;j++)r(R()*w,R()*h,2,1.65,'#f8f4e526');
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#171911b7');a.addColorStop(.72,'#5f646100');a.addColorStop(1,'#ffffff38');
  r(0,0,w,h,a)
 });
 const pane=surface('brick-shop-reflection',512,512,(g,w,h,r,R)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  ['#84acbd','#c8dade','#597383','#474f3b','#2a3935','#d2d1be'].forEach((c,i)=>sky.addColorStop(i/5,c));
  r(0,0,w,h,sky);
  for(let i=0;i<12;i++){
   r(i*46,0,8,294,'#14283a75');
   for(let j=0;j<4;j++)r(i*46,74*j,45,8,'#ffffff85')
  }
  for(let i=0;i<450;i++){
   const x=R()*w,y=230+R()*170;
   r(x,y,R()*17,4,R()>.55?'#151c14b0':'#abc27d70')
  }
 });
 pane.transparent=true;pane.opacity=.167;pane.depthWrite=false;
 const ashlar=surface('brick-beige-stone',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#ccc3b0');
  for(let y=0;y<8;y++){
   r(0,64*y,w,2,'#645b50');r(0,64*y+2,w,2,'#e8dfcb');
   for(let x=0;x<3;x++)r(171*x,64*y,2,64,'#8e887c')
  }
  for(let i=0;i<27000;i++)r(R()*512,R()*512,1.5+R()*2,R()*2,i%2?'#fffbea42':'#4938261b')
 },true);
 return {cotton,pane,ashlar}
}
function shopWing(scene,block,ring,flowers,h,materials){
 const {bread,flowers:bloom,cotton,pane,ashlar}=materials;
 const kit=facadeTools(scene,block,flowers?'HANAHIRO CQ':'La Boutique de Joël Robuchon',0,0,0);
 const {panel,beam,quad,finish}=kit;
 const brick=masonry(true),window=glass('bronze'),logo=sign(flowers);
 for(const [a,b,c] of ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[])){
  const p=k=>[ring[k][0],h,ring[k][1]];
  quad(p(a),p(c),p(b),p(b),0x45443d)
 }
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=hypot(x-u,z-v);
  const a=atan2(v-z,x-u),nx=sin(a),nz=cos(a);
  const xyz=(t,y,d)=>[(x+u)/2+nz*t+nx*d,y,(z+v)/2-nx*t+nz*d];
  const wall=(t,d,l,y,Y,c,m,U=1,V=1)=>{
   const [X,_,Z]=xyz(t,0,d);panel(X,(y+Y)/2,Z,l,Y-y,a,c,m,U,V)
  };
  const bar=(t,d,l,y,Y,c,depth=.12,m)=>{
   wall(t,d,l,y,Y,c,m);
   for(const side of [-1,1]){
    const k=t+side*l/2,p=(y,q)=>xyz(k,y,q);
    quad(p(y,d),p(y,d-depth),p(Y,d-depth),p(Y,d),side<0?0x3a3935:0x58574f);
    quad(p(Y,d),p(Y,d-depth),p(y,d-depth),p(y,d),side<0?0x3a3935:0x58574f)
   }
  };
  // Street and gallery-facing shop windows. The end facing the next
  // property and the narrow service returns stay opaque.
  const street=flowers?i===ring.length-1:i===2;
  const corner=flowers?i===ring.length-2:i===3;
  const inner=flowers?i===7||i===8:i===4||i===5||i===6;
  const rear=flowers?i===0||i===3:i===0;
  const count=max(1,round(w/5.25)),pitch=w/count;
  const hasDisplay=street||corner||inner||rear;
  wall(0,-.06,w+.1,.03,h,white,ashlar,w/4.8,h/4.6);
  wall(0,.013,w,.035,.357,iron);
  // The corner shoulders are lower than the outer wings.
  const mark=flowers?-1:1;
  for(let n=0;n<count;n++){
   const t=(n+.5)*pitch-w/2;
   const p=pitch-.25;
   const closeToCorner=street&&n===(flowers?count-1:0);
   if(hasDisplay&&pitch>1.55){
    const [wx,_,wz]=xyz(t,0,.017);
    const [U,V,u0,v0]=corner?[1,1,0,0]:[[-.75,.88,.95,.08],[.7,.91,.03,.09],[-.62,.86,.86,0]][n%3];
    const louvered=street&&!flowers&&!closeToCorner&&n%2===0;
    panel(wx,1.941,wz,p,3.354,a,corner?0xf0f7f2:inner?0xb5c1bf:louvered?0x484441:0xa6b0af,flowers?bloom:bread,U,V,u0,v0);
    if(louvered)for(let j=0;j<31;j++)wall(t,.174,p*.989,.33+j*.103,.404+j*.103,0x51483d);
    wall(t,.083,p,.237,3.62,white,pane);
    for(const k of [-1,1])bar(t+k*(pitch-.223)*.5,.18,.238,.11,6.14,iron,.24);
    const modules=max(2,round(p/1.543));
    for(let j=1;j<modules;j++){
     const x=t+p*(j/modules-.5);
     bar(x,.14,.047,.256,3.66,ink,.078);
     if(j===1&&(closeToCorner||inner)){
      for(const k of [1,-1])beam(xyz(x+.113*k,.96,.195),xyz(x+.113*k,1.88,.195),.029,0xbba681)
     }
    }
    wall(t,.147,p,.18,.305,ink);wall(t,.155,p,3.55,3.657,ink);
    wall(t,.044,p,3.65,6.18,0x767063,window,.425,.254);
    wall(t,.164,p,3.658,4.231,ink);
    if(corner||inner&&n===0&&p>=4){
     const sw=min(4.4,p*.96);
     wall(t,.189,sw,3.702,4.19,white,logo)
    }
    for(const s of [-1,1])bar(t+s*p*.208,.106,.068,4.23,6.2,iron);
    if((street&&closeToCorner)||corner){
     const q=(sign,y,d)=>xyz(t+sign*p*.525,y,d);
     const c=flowers?white:0x3e3e3a;
     const l=q(-1,3.254,1.073),r=q(1,3.254,1.073),b=q(1,3.664,.185),e=q(-1,3.664,.185);
     quad(l,r,b,e,c,cotton,Math.max(1,round(p*1.35)),1);
     quad(e,b,r,l,0x393938);
     quad(q(-1,3.131,1.073),q(1,3.131,1.073),r,l,flowers?0xd5d6d4:0x242424);
     for(const k of [-1,1])beam(q(k,3.236,1.073),q(k,3.117,.127),.046,ink)
    }
   }else if(w>2){
    wall(t,.021,p,.49,5.97,white,brick,p/3.2,1.7);
    for(let j=0;j<27;j++)wall(t,.074,p*.71,.977+j*.155,1.054+j*.155,iron)
   }
   const glazing=street||inner||corner||rear;
   if(glazing){
    wall(t,.057,p,6.24,15.71,0xb1ad9e,window,.48,.5);
    for(let j=1;j<3;j++)bar(t+p*(j/3-.5),.19,.104,6.22,15.9,iron,.168);
    for(const y of [7.64,10.83,11.31,14.8])bar(t,.23,p,y,y+.156,iron,.23);
    if(street){
     const side=t+mark*(pitch-.457)*.5;
     wall(side,.253,.53,.344,h-.19,0xfaf2e6,ashlar,.32,3.148);
     wall(side,.26,.53,.443,.68,trim)
    }
   }
  }
  for(const [y,size,d,c] of [[5.98,.39,.22,iron],[6.41,.09,.25,trim],[7.51,.23,.25,ink],[10.67,.39,.27,iron],[11.13,.095,.276,trim],[15.7,.74,.342,iron],[16.44,.26,.39,trim]]){
   wall(0,d,w+.09,y,y+size,c);
   const pts=(t,D)=>xyz(t*w*.5,y,D);
   quad(pts(-1,0),pts(1,0),pts(1,d),pts(-1,d),ink)
  }
 }
 finish()
}
export function brickSquare(scene,block,b){
 const [flowers,bread]=shops(b);
 const m={...brickDisplays(surface),...trimMaterials()};
 shopWing(scene,block,flowers,true,b.h,m);shopWing(scene,block,bread,false,b.h,m);
 brickClock(scene,block);
 landscaping(scene,block)
}
function landscaping(scene,block){
 const kit=facadeTools(scene,block,'ブリックスクエア 植栽と石畳',0,0,0);
 const {box,quad,beam,panel,solid,finish}=kit,{lathe,opal}=frontage(kit,surface);
 const stone=surface('brick-pavement',768,768,(g,w,h,r,R)=>{
  r(0,0,w,h,'#6c6461');
  for(let i=0;i<12;i++)for(let j=-1;j<8;j++){
   const v=139+round(43*R()),x=j*96+(i%2)*48,y=i*64;
   r(x+1,y+1,94,62,'rgb('+v+','+(v-9)+','+(v-12)+')');
   r(x+1,y+1,93,1,'#ffffff75')
  }
  for(let k=0;k<45000;k++)r(R()*768,R()*768,1+R()*2,1,R()<.5?'#fffbe628':'#4a33122e')
 },true);
 quad([-101,.143,376],[-65,.143,376],[-65,.143,340],[-101,.143,340],white,stone,5,5);
 const shadow=shadows(surface),foliage=leaves(surface);
 function shade(x,z,w,d){
  quad([x-w,.16,z+d],[x+w,.16,z+d],[x+w,.16,z-d],[x-w,.16,z-d],white,shadow)
 }
 shade(-88,362.7,10,9.5);shade(-93,367.8,8.2,5.2);
 for(const [j,x,z,size] of [
  [1,-98.58,363.62,.91],[2,-97.91,364.11,.65],[1,-97.18,363.73,.78],[3,-96.43,363.63,.63],
  [0,-95.56,363.62,.94],[1,-94.84,363.4,.69],[0,-89.17,370.9,.62],[3,-89.37,371.55,1.06],
  [0,-89.23,372.34,.92],[0,-89.13,373.12,.7],[3,-89.24,373.91,.86]
 ]){
  const h=.145+.43*size;
  lathe(x,z,[[.14,.224*size],[h,.334*size,0x494e47],[h+.04,.34*size,0x726a5e],[h+.04,.01,0x392f25]],12);
  solid(x,z,.59*size,.59*size);shade(x,z,size,size*.78);
  for(let k=0;k<6;k++){
   const a=k*2.418+j,index=k%2?j:0,sx=.7*size*cos(a),sz=.7*size*sin(a);
   const dx=-sin(a)*.3*size,dz=cos(a)*.3*size,y=h+(j===3?1.68:1)*size*(.84+.17*cos(a*2));
   quad([x-sx,h-.13,z-sz],[x+sx,h-.13,z+sz],[x+sx+dx,y,z+sz+dz],[x-sx+dx,y,z-sz+dz],
    k%2?white:0xd8e6ba,foliage,.496,.496,.002+.5*(index%2),.002+(index<2?.5:0))
  }
 }
 // The stair against the inner north shop wall leads to the upper gallery.
 for(let k=0;k<26;k++){
  const x=-74.43-k*.324,y=.158+.198*k;
  box(x,y-.05,349.00,.332,.145,1.835,0x928777);
  box(x+.162,y+.012,349.00,.033,.025,1.826,0xeae9cf)
 }
 for(const z of [348.06,349.94]){
  beam([-74.14,.04,z],[-82.95,5.33,z],.31,0x75766c);
  beam([-74.14,1.19,z],[-82.95,6.48,z],.083,ink);
  for(let j=0;j<=8;j++){
   const x=-74.19-j*1.083,y=.208+j*.65;
   box(x,y+.42,z,.058,1.113,.059,trim)
  }
 }
 solid(-78.527,349.00,8.83,2.23);
 box(-84.05,5.1,349.01,2.63,.418,2.11,trim);
 finish()
}
