import {avenueGlass} from './maruGlass.js';

// Marunouchi Building. The 31 m datum, crown and finishes follow Mitsubishi
// Jisho Sekkei's account: https://www.precon-system.info/ex/ex27_5.html
// Local +Z is the station, +X Gyoko-dori. Radii and reveals are photo fits.
const {sin,cos,PI,abs}=Math,H=PI/2,white=0xffffff;
const eaves=31/1.49,crown=179.02/1.49;
function finishes(surface){
 // Keep the small relief in the map. Horizontal string courses, deep jambs,
 // projecting ribs and the shadow line at the parapet are actual geometry.
 const tile=surface('maru-ribbed-tile',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#b8b6b1');
  for(let i=0;i<24;i++)for(let j=0;j<16;j++){
   const x=i*16,y=j*24,v= Math.floor(223+R()*10);
   r(x+.5,y+.5,15,23,'rgb('+v+','+(v-3)+','+(v-10)+')');
   for(let k=1;k<16;k+=4){
    r(x+k,y,1,23,'#fffefa48');r(x+k+1,y,1.6,23,'#46392d13')
   }
   r(x,y+1,15,1,'#ffffff55')
  }
 },true);
 const stone=surface('maru-dressed-stone',256,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#dcddda');
  for(let i=0;i<13500;i++)r(R()*w,R()*h,1+R(),1,R()<.45?'#3c393217':'#ffffff67');
  r(0,0,1.5,h,'#73797d');r(0,0,w,1.5,'#7a7c7b');r(2,2,w,1,'#fffef6')
 },true);
 const slot=surface('maru-sash',192,320,(g,w,h,r)=>{
  const a=g.createLinearGradient(0,0,0,h);
  ['#182632','#546778','#93a3ae','#607784','#24363d'].forEach((c,i)=>a.addColorStop(i/4,c));
  r(0,0,w,h,a);
  r(0,6,w,33,'#1c242a');r(0,39,w,4,'#839197');
  r(0,126,w,47,'#394855');r(0,126,w,6,'#101b22');r(0,173,w,6,'#19252c');
  r(0,180,w,3,'#a3b0b2');r(6,3,19,h,'#0a151c85');
  for(let i=0;i<12;i++)r(17,190+i*9,166,5,'#b9c4c720');
  for(const x of [0,w-9])r(x,0,9,h,'#13222c');
  r(0,h-14,w,14,'#233038');r(0,h-4,w,4,'#c6cbcb')
 });
 // Four panes wide, five floor repeats high. Finer horizontal glazing bars
 // continue right up to each sharp external seam of the corner lantern.
 const clear=surface('maru-corner-sky',384,640,(g,w,h,r,R)=>{
  for(let i=0;i<5;i++){
   const y=i*128,a=g.createLinearGradient(0,y,0,y+128);
   ['#5983a5','#9bc1de','#b6d2e7','#85a2b7'].forEach((c,j)=>a.addColorStop(j/3,c));
   r(0,y,w,128,a);
   for(let j=0;j<4;j++){
    const x=j*96;
    r(x,y,96,128,R()>.45?'#dfeffa23':'#23436217');
    r(x,y,3,128,'#30485c');r(x+3,y,1,128,'#dee7ec')
   }
   for(const s of [0,38,82]){
    r(0,y+s,w,s?3:8,'#233744');r(0,y+s+(s?3:8),w,1.5,'#dde6e4')
   }
   r(0,y+120,w,8,'#495d70');r(0,y+117,w,3,'#a7bbc6')
  }
 });
 const office=surface('maru-tower-sash',384,512,(g,w,h,r,R)=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=j*96,y=i*128,a=g.createLinearGradient(0,y,0,y+128);
   ['#263747','#6d8daa','#a6c3da','#51728e'].forEach((c,k)=>a.addColorStop(k/3,c));
   r(x,y,96,128,a);
   r(x,y,96,6,'#1f303d');r(x,y+7,96,3,'#a1adb9');
   r(x,y+10,96,12+R()*45,'#24384940');
   if(R()>.66)for(let k=0;k<15;k++)r(x,y+14+k*4,96,2,'#d5dee760');
   r(x,y+72,96,4,'#294457');r(x,y+94,96,32,'#344859');
   r(x,y+96,96,2,'#92abbe');r(x,y+117,96,6,'#798994');
   r(x,y,12,128,'#1824337c');r(x+89,y,7,128,'#162434a3')
  }
 });
 return {tile,stone,slot,clear,office}
}

function tower({box,face,pier},{clear,stone,office}){
 const dz=-2.8,top=crown-3.6,ht=top-eaves,mid=eaves+ht/2,pitch=ht/31;
 const w=19.7,d=17;
 // Inset roof screen, shadow behind the fins and darker horizontal vents.
 box(0,mid,dz,w*2-1.98,ht,d*2-1.98,0x293841);
 box(0,top+1.3,dz,2*w-5.2,2.6,2*d-5.2,0x485462);
 for(let j=0;j<6;j++)box(0,top+.25+j*.42,dz,2*w-5.02,.09,2*d-5.02,0x808991);
 for(let n=0;n<4;n++){
  const span=n%2?d:w,plane=n%2?w:d;
  const front=plane+dz*cos(n*H),shift=-dz*sin(n*H);
  const bar=(x,y,z,b,h,t,c)=>pier(n,x+shift,y,front+z,b,h,t,c);
  const pane=(x,y,z,b,h,c,mat,u,v)=>face(n,x+shift,y,front+z,b,h,c,mat,u,v);
  const corner=n%2?3.12:3.85,edge=span-corner,field=edge-1.59;
  for(const s of [-1,1]){
   const x=s*(span-corner/2);
   pane(x,mid,0,corner,ht,white,clear,1,31/5);
   bar(s*(span-.041),mid,0,.082,ht,.102,0x344959);
   for(let i=0;i<=31;i+=2)bar(x,eaves+i*pitch,.04,corner,.075,.14,0x4e6579);
   // A broad dressed-stone spine flanks the return. Leave a dark reveal
   // on both edges. The recessed glass never wraps across this surface.
   const a=s*(edge-.78);
   bar(a,mid+1.8,-.02,1.56,ht+3.6,1.19,0x8f9da9);
   pane(a,mid+1.8,.58,1.54,ht+3.6,0xf1f6ff,stone,2,(ht+3.6)/1.76);
   bar(a+s*.735,mid+1.8,.6,.065,ht+3.6,.12,0xc3cdd9);
   bar(a-s*.78,mid+1.8,.31,.073,ht+3.6,.47,0x657588)
  }
  // One recessed central glass slit. The main windows are set well behind
  // the individual continuous projecting blades, not a flat gridded wall.
  const slit=n%2?1.21:.88;
  pane(0,mid,-.45,slit*2,ht,0xc4daee,clear,.5,31/5);
  const count=n%2?9:11,step=(field-slit)/count;
  for(const s of [-1,1]){
   const x=s*(field+slit)/2;
   pane(x,mid,-.185,field-slit,ht,0xe8f4ff,office,count/4,31/4);
   for(let i=0;i<=count;i++){
    const a=s*(slit+i*step),outer=i===0||i===count;
    const high=1.29+(i%2)*.46+(outer?.96:0);
    const width=outer?.39:.26,depth=outer?.68:.42;
    bar(a,mid+high/2,-.235+depth/2,width,ht+high,depth,0x778492);
    pane(a,mid+high/2,depth-.229,width,ht+high,0xeff4f9,stone,1,32);
   }
   for(let i=0;i<=31;i++){
    const y=eaves+i*pitch;
    bar(x,y,i%4===0?.003:-.116,field-slit,i%4===0?.143:.074,i%4===0?.48:.18,0x7e8994)
   }
   bar(x,top+.42,-.52,field-slit,1.07,.21,0x404956)
  }
  bar(0,top,-.7,span*2-1.2,.22,1.5,0x91a0ad)
 }
}

export function maruFacade(tools){
 const {face,pier,quad,panel,box,plaque,surface,lathe,opal}=tools;
 const materials=finishes(surface),{stone,tile,slot,clear}=materials;
 const radius=3.85,cz=-.56,base=5.76,band=18.24,step=(band-base)/4;
 const glass=avenueGlass(surface),trim=0xd6d6d0,shadow=0x64696d;
 const arcs=12;
 for(let n=0;n<4;n++){
  const a=n*H,dx=cos(a),dz=-sin(a),nx=sin(a),nz=cos(a);
  const half=(n%2?24.81:25)-radius,outer=n%2?25:24.81;
  const offset=-cz*nx,depth=outer+cz*nz;
  const f=(u,y,t,...args)=>face(n,u+offset,y,depth+t,...args);
  const p=(u,y,t,...args)=>pier(n,u+offset,y,depth+t,...args);
  // The last point of each quadrant is the first tangent of the next face.
  const at=(i,y,t)=>{
   const angle=a+Math.max(0,i)*H/arcs,along=i===-1?-half:half;
   return [along*dx+(outer-radius)*nx+(radius+t)*sin(angle),y,
    cz+along*dz+(outer-radius)*nz+(radius+t)*cos(angle)]
  };
  function skin(low,high,t,material,c,repeatX,repeatY,omitFront=false){
   for(let j=omitFront?0:-1;j<arcs;j++){
    const length=j<0?2*half:(radius+t)*H/arcs;
    const u=j<0?0:j*length/repeatX;
    quad(at(j,low,t),at(j+1,low,t),at(j+1,high,t),at(j,high,t),c,material,length/repeatX,(high-low)/repeatY,u)
   }
  }
  // Solid top, shaded underside and curved nose share the same profile.
  function course(y,h,t,c,fill=false){
   const lo=y-h/2,hi=y+h/2;
   for(let j=-1;j<arcs;j++){
    const inner=(k,b)=>fill?[0,b,cz]:at(k,b,-1.75);
    const A=at(j,lo,t),B=at(j+1,lo,t),C=at(j+1,hi,t),D=at(j,hi,t);
    quad(A,B,C,D,c);
    quad(D,C,inner(j+1,hi),inner(j,hi),c);
    quad(B,A,inner(j,lo),inner(j+1,lo),0x918e86)
   }
  }
  // Recessed retail glass, with fine point fixings instead of opaque
  // merchandising piers. The station vestibule and Marucube fit in front.
  const pitch=n%2?1.18:.98;
  skin(.03,base,-1.12,glass,n===2?0xf4fafc:0xb5c6cd,12*pitch,base);
  for(let i=1;i<2*half/pitch;i++){
   const u=i*pitch-half;
   if((n===0&&abs(u)<10)||(n===2&&u>.35)||(n===3&&u<-4.7))continue;
   p(u,2.88,-1.103,.02,5.64,.036,0x35494c);
   for(const y of [2.04,3.1,4.29]){
    f(u,y,-1.042,.128,.024,0x26393b);
    f(u,y,-1.03,.032,.049,0xa4b5b7)
   }
  }
  for(const y of [.18,3.06,5.43])p(0,y,-1.095,half*2,.033,.058,0x39474a);
  for(let i=-4;i<=4;i++){
   const u=i*half/4;
   if((n===0&&abs(u)<18)||(n===2&&u>-.1)||(n===3&&u<-4.7))continue;
   const width=n===2?.46:.72;
   const x=u*dx+(outer-.18)*nx,z=cz+u*dz+(outer-.18)*nz;
   box(x,base/2,z,width,base,width,white,stone,1.22,1.18);
   p(u,.22,-.18,width+.031,.32,width+.032,0x868885);
   p(u,5.47,-.18,width+.059,.14,width+.059,trim)
  }
  // Independent granite columns support the broad round ends of the arcade.
  const [x,,z]=at(6,0,-.18);
  lathe(x,z,[[.04,.49,0x92928a],[.37,.49,0x858882],[.4,.43,trim],[5.39,.43,trim],[5.42,.48,0xadaca6],[base,.48,trim]],16);
  for(let i=0;i<8;i++){
   const u=(i-3.5)*half/4;
   p(u,5.512,-.36,.152,.025,.12,white,opal);
   p(u,5.529,-.36,.202,.028,.164,0x4e5353)
  }
  course(5.658,.22,.21,trim,true);
  course(5.83,.147,.264,0xedece7);
  if(n%2){
   const u=n===1?-2.24:2.24;
   pier(n,u,4.92,25.016,3.68,.78,.62,0x807a6d);
   face(n,u,4.92,25.344,3.52,.69,white,plaque('maru'))
  }
  // Four courses of triple punched windows. Each reveal has two stone
  // returns and its own recessed sash. Larger panels flank Gyoko-dori.
  const spacing=2*half/7;
  skin(base,band,0,tile,white,2,3,true);
  for(let i=-3;i<=3;i++){
   const u=i*spacing,glazed=n===1&&i===0;
   const opening=glazed?4.79:3.16,gap=(spacing-opening)/2;
   for(const s of [-1,1]){
    const v=u+s*(spacing-gap)/2;
    f(v,(band+base)/2,0,gap,band-base,white,tile,gap/2,4);
    p(u+s*(opening/2+.045),(band+base)/2,-.12,.09,band-base,.36,trim)
   }
   if(glazed){
    f(u,(band+base)/2,-.18,opening,band-base,0xc3cfd7,clear,1,.8);
    for(let j=-2;j<=2;j++)p(u+j*opening/5,(band+base)/2,-.096,.043,band-base,.19,0x758389);
    continue
   }
   // Continuous reveals share their uprights across the four storeys.
   const sw=opening/3,head=n===2?.77:.54;
   for(let j=0;j<=3;j++){
    const v=u+(j-1.5)*sw;
    p(v,(band+base)/2,-.039,.155,band-base,.226,0x969797);
    f(v,(band+base)/2,.079,.132,band-base,0xe5e3df)
   }
   for(let k=0;k<4;k++){
    const y=base+step*k;
    f(u,y+(step-head)/2,-.136,opening,step-head,0xd5e1eb,slot,3);
    p(u,y+step-head/2,-.071,opening,head,.13,0xcacac4);
    f(u,y+step-head-.03,-.011,opening,.061,0x666d72)
   }
  }
  for(let k=0;k<4;k++){
   const y=base+k*step;
   // Narrow single sash at the apex, bent on the same radius as the tile.
   for(let j=5;j<=6;j++)quad(at(j,y+.11,.014),at(j+1,y+.11,.014),at(j+1,y+step-.28,.014),at(j,y+step-.28,.014),white,slot,.5,1,(j-5)/2);
   for(const j of [5,7]){
    const [u,,v]=at(j,0,.025);
    panel(u,y+step/2,v,.108,step,a+j*H/arcs,0xb2b3af)
   }
   course(y+.068,.093,.198,0xf1efe7);
   course(y-.044,.13,.142,0xb8bab8);
   course(y-.158,.095,.037,shadow)
  }
  // Open shadow band under the projecting double cornice.
  course(band-.129,.274,.29,0xe6e4dd,true);
  course(band+.05,.108,.39,0xf7f6f2);
  skin(band,eaves-.4,-1.36,clear,0x353d44,5.4,9.2);
  for(let i=-4;i<=4;i++){
   const u=i*half/4;
   lathe(u*dx+(outer-.46)*nx,cz+u*dz+(outer-.46)*nz,[[band,.321,0x93979b],[eaves-.38,.321,0xa5a7a5]],12)
  }
  course(eaves-.55,.37,.41,0x7a858e,true);
  course(eaves-.289,.164,.58,0xe2e2df);
  course(eaves-.166,.09,.505,0x838787);
  course(eaves-.06,.12,.661,0xf6f5ec,true)
 }
 tower(tools,materials)
}
