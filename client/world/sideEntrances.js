import {avenueGlass} from './maruGlass.js';
import {leaves} from './museumGarden.js';
// Public approaches shown on the Marunouchi event plans and Forum plaza plan.
// Ground openings are fitted to the walkable pavement between the original
// buildings and trees. Street and B1 apertures share a registration.
import {naka,second,step} from '../sim/maruLinks.js';
import {streetFlight} from './streetFlight.js';
import * as T from '../lib/three.js';
import {surface,facadeTools,masonry} from './marunouchi.js';
const {PI,cos,sin}=Math,H=PI/2,white=0xffffff,ink=0x263239,alloy=0x929e9d;
function label(key,ja,en,isJR=false){
 return surface('maru-letter-'+key,1024,173,(g,w,h,r)=>{
  const color=isJR?'#17232c':'#233837';
  r(0,0,w,h,color);r(1,h-7,w-2,5,isJR?'#c72e4c':'#d9c290');
  g.fillStyle='#fafafa';g.textAlign='center';g.textBaseline='middle';
  if(ja){
   g.font='bold 72px sans-serif';g.fillText(ja,w/2,64,w-36);
   g.font='500 34px sans-serif';g.fillText(en,w/2,132,w-64)
  }else{
   g.font='500 91px sans-serif';g.fillText(en,w/2,h/2,w-38)
  }
 })
}
function mirrored(high){
 return surface('maru-corner-'+high,1536,768,(g,w,h,r,R)=>{
  let c=g.createLinearGradient(0,0,0,h);
  ['#425963','#82969b','#abb9b2','#344f51','#5e6c63'].forEach((s,i)=>c.addColorStop(i/4,s));
  r(0,0,w,h,c);
  // Angular reflections of the opposite facades and the ribs of the hall.
  for(let j=0;j<2;j++){
   g.save();g.transform(1,.085-j*.17,-.09+j*.12,1,j*837,20);
   for(let i=0;i<8;i++){
    r(i*109,95,106,600,i%3?'#354d554a':'#c1c6bd40');
    for(let k=0;k<6;k++){
     r(i*109+6,108+k*92,94,65,'#2034412e');
     r(i*109+5,177+k*92,96,7,'#e8e7dd50')
    }
   }
   g.restore()
  }
  if(!high){
   for(let i=0;i<12;i++){
    const x=i*128;
    r(x,44,125,625,'#0f181a59');r(x,360,125,12,'#1e302f');
    r(x+11,247,89,5,'#e7e3cd8a');
    for(let l=0;l<3;l++)r(x+23+l*39,394-l*4,12,6,'#fffcd9');
    r(x+8,459,103,164,i%4?'#69584b':'#383535');
    r(x+11,465,96,13,'#e3b479');
    for(let j=0;j<6;j++)r(x+12+j*15,488+R()*10,9,85+R()*21,['#433933','#c5b697','#232628','#6f7779'][j%4]);
    r(x,630,125,138,'#bcb9a760'); r(x,646,125,5,'#efe9d690')
   }
  }
  for(let j=0;j<5;j++){
   const x=60+388*j,y=415+R()*160;
   g.strokeStyle='#22332d8c';g.lineWidth=10;g.beginPath();g.moveTo(x,y+230);g.lineTo(x+14,y);g.lineTo(x-42,y-99);g.stroke();
   for(let i=0;i<1800;i++){
    let a=R()*2*PI,d=R()**.5;
    r(x+cos(a)*d*190,y-98+sin(a)*d*169,6+R()*12,7+R()*11,['#5168415c','#1d392e66','#88a27656','#2646356b'][i%4])
   }
  }
  r(0,0,w,h,high?'#b0ced745':'#617e8736');
  for(let i=0;i<12;i++){
   r(128*i,0,5,h,'#182e34');r(128*i+5,0,2,h,'#b3bfc1');
   r(128*i+10,0,9+R()*7,h,'#fbffff12');
   r(128*i+99,0,11,h,'#1b4b5815')
  }
 })
}
// Distant interior behind the tinted sliding doors. Use the sight lines
// of the room itself: eastern cafe from Naka-dori, north shop from 2nd.
function interiorView(west){
 return surface('maru-sw-hall-'+west,960,608,(g,w,h,r,R)=>{
  const poly=(c,...ps)=>{
   g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
   g.fillStyle=c;g.fill()
  };
  const gradient=(a,b,...cols)=>{
   const c=g.createLinearGradient(0,a,0,b);
   cols.forEach((k,i)=>c.addColorStop(i/(cols.length-1),k));return c
  };
  const line=(a,b,c,d,size,col)=>{
   g.strokeStyle=col;g.lineWidth=size;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
  };
  const name=(txt,x,limit)=>{
   g.fillStyle='#fff9de';g.font='bold 15px Georgia, serif';g.textAlign='center';g.fillText(txt,x,257,limit)
  };
  // Daylight in the upper glazing, gallery handrail and wooden soffit.
  r(0,0,w,h,gradient(0,179,'#d8e9f5','#83989f','#576569'));
  for(let i=0;i<32;i++){
   const x=i*30;
   r(x,0,1.8,149,'#37454c');r(x+3,0,2,157,'#c6d5dc');
   if(i%3===0)r(x,0,9,157,'#cbbca8');
   if(R()>.6)for(let y=0;y<78;y+=4)r(x+3,y,27,2,'#dbe2e65e');
   r(x+8,11,14,2,'#ffe7c6')
  }
  r(0,74,w,9,'#cbbba6');r(0,98,w,4,'#19292d');r(0,102,w,30,'#9dc4e349');
  r(0,133,w,100,gradient(133,233,'#3f2f26','#a47651','#563e32','#efd8b9','#fff6dd','#cfb79b'));
  for(let i=0;i<215;i++)r(i*4.5,137,1.8,15,'#412818');
  for(let j=0;j<12;j++){
   r(j*84,97,3,35,'#384649');r(j*84,154,73,3,'#ffe29e');
   r(j*84+18,180,14,4,'#ffffdf');r(j*84,199,1,34,'#877369')
  }
  // BEAMS display cases, clothing rails and merchandise.
  r(0,232,w,39,'#2a2522');r(0,271,w,107,gradient(271,378,'#fff0ca','#bb9877','#644b3b'));
  for(let i=0;i<16;i++){
   const x=i*60;
   r(x,270,4,108,'#39322b');r(x+4,270,1.8,108,'#dbc9b0');r(x+5,275,53,3,'#fffbcb');
   if(i%3){
    r(x+8,298,47,2,'#594539');
    for(let j=0;j<5;j++)r(x+10+j*8,301,7,21+R()*11,['#454146','#dfd3b6','#9c826e','#e0c7ba','#f6e6d5'][(i+j)%5])
   }else for(let j=0;j<5;j++){
    r(x+8,294+14*j,48,3,'#826245');
    for(let k=0;k<4;k++)r(x+10+k*11,285+14*j,8,9,'#fff4c391')
   }
  }
  name('B E A M S',west?208:554,158);
  if(west){
   r(423,231,210,146,'#273233');r(431,270,194,108,gradient(270,378,'#9aaeb0','#dbebeb','#8c938b'));
   for(let i=0;i<7;i++)r(432+i*32,270,4,108,'#434744');
   name('東京駅方面',531,125);name('THE FRONT ROOM',786,203);
   r(637,345,302,34,'#78513a');r(637,342,300,3,'#fbdeb2');
   for(let i=0;i<9;i++){
    r(644+i*35,350,3,28,'#3d302a');r(641+i*35,272,2,28,'#3d302a');
    r(636+i*35,298,12,7,'#ffefb8')
   }
  }
  r(0,377,w,231,gradient(377,608,'#a69680','#eee4d9','#c3bfb9','#867e70'));
  for(let i=-10;i<=10;i++)line(480+i*32,377,480+i*172,608,1.4,'#81796a63');
  for(let i=0;i<8;i++)r(0,367+11*1.54**i,w,1.2,'#78675875');
  line(485,378,408,608,4,'#faf3d6');
  if(west){
   poly('#a88a70',[0,34],[203,229],[203,378],[0,491]);
   poly('#332823',[0,105],[203,229],[203,270],[0,189]);
   for(let i=0;i<9;i++){
    const x=211-235*.74**i;
    r(x,190+x*.395,7,298-x*.95,'#382e25');
    r(x+8,196+x*.39,12,262-x*.93,'#eccf996e')
   }
  }else{
   // Glass corner, green avenue and the ascending pair on the right.
   poly('#9cb7bf',[0,0],[185,0],[309,210],[309,378],[0,548]);
   for(let j=0;j<630;j++){
    let a=R()*PI*2,d=R()**.5;
    r(88+144*cos(a)*d,206+113*sin(a)*d,11,9,['#394b31','#73874b','#9fae66'][j%3])
   }
   for(let x of [26,162,234,296])r(x,0,9,534-x*.5,'#253537');
   poly('#40484b',[590,478],[960,225],[960,608],[728,608]);
   for(let i=0;i<12;i++)r(730+i*20,574-i*17,244,4,'#d7b771');
   line(677,488,1020,196,25,'#1e2225');line(686,496,1029,204,5,'#d5d9d3');
   line(665,348,960,149,12,'#202429');r(657,345,14,143,'#292829');
  }
  // Indoor topiary and reflections of the avenue on the exterior glass.
  const x=west?803:308;
  r(x-4,312,8,81,'#513b28');
  poly('#d3cbb8',[x-32,385],[x+32,385],[x+23,421],[x-25,421]);
  for(let i=0;i<435;i++){
   let a=R()*PI*2,d=R()**.5;
   r(x+cos(a)*d*39,309+sin(a)*d*61,6,7,['#213328','#49663d','#96a54a'][i%3])
  }
  r(0,0,w,h,gradient(0,h,'#34454775','#46626833','#3043446b'));
  for(let i=0;i<10;i++)r(i*106,0,R()*32+8,h,'#bddeea1a');
  for(let i=0;i<1300;i++)r(R()*w,180*R()**2,6+13*R(),8,['#1e373031','#62715b21','#c1d1ac21'][i%3]);
 })
}
// These display doors are north of the stair canopy. The working entrance
// to Marucube stays centred on the transverse gallery at local x=0.
function beamsWindow({box,panel,beam}){
 const door=-20.7,wall=-16.2;
 const display=surface('maru-beams',288,160,(g,w,h,r,R)=>{
  const c=g.createLinearGradient(0,0,0,h);
  ['#263732','#537770','#627d74','#355655'].forEach((v,i)=>c.addColorStop(i/3,v));
  r(0,0,w,h,c);
  for(let i=0;i<6;i++){
   r(i*48,0,1,h,'#18393892');r(i*48+1,0,1,h,'#c5dcd92b');
   r(i*48+3,0,8,h,'#9bc7be18')
  }
  for(let i=0;i<2350;i++)r(w*R(),h*R(),1.5,1,'#e0ddd80b')
 });
 panel(wall,2.16,.036,5.38,3.95,0,white,display);
 panel(door,1.69,.066,3.56,3.04,0,0x728a89,interiorView(true),.39,.8,0,.029);
 for(const x of [-22.5,-21.6,door,-19.8,-18.9]){
  box(x,1.72,.12,.052,3.06,.13,ink);
  box(x+.02,1.72,.191,.012,3.05,.015,alloy)
 }
 for(const k of [-1,1])box(door+k*.1,1.37,.222,.038,1.05,.085,alloy);
 for(const y of [.24,1.14,1.19,3.18])box(door,y,.159,3.6,y>3?.056:.018,.045,alloy);
 box(door,3.66,.081,3.6,.87,.093,0x29423f);
 // Shallow extruded returns make the two lines read at oblique angles.
 const glyphs={
  B:[[[0,0],[0,1],[.57,1],[.73,.9],[.73,.64],[.6,.525],[0,.525]],[[.58,.525],[.77,.4],[.77,.12],[.6,0],[0,0]]],
  E:[[[.72,1],[0,1],[0,0],[.72,0]],[[0,.52],[.6,.52]]],
  A:[[[0,0],[.39,1],[.79,0]],[[.14,.32],[.65,.32]]],
  M:[[[0,0],[0,1],[.4,.29],[.8,1],[.8,0]]],
  S:[[[.72,.88],[.6,1],[.14,1],[0,.88],[0,.69],[.13,.56],[.58,.45],[.72,.32],[.72,.14],[.57,0],[.12,0],[0,.12]]],
  H:[[[0,0],[0,1]],[[.72,0],[.72,1]],[[0,.49],[.72,.49]]],
  O:[[[.2,0],[0,.2],[0,.8],[.2,1],[.55,1],[.75,.8],[.75,.2],[.55,0],[.2,0]]],
  U:[[[0,1],[0,.21],[.19,0],[.55,0],[.74,.21],[.74,1]]]
 };
 function row(name,x,y,pitch,w,h,z,t,color){
  [...name].forEach((letter,j)=>{
   for(const path of glyphs[letter])for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=(c-a)*w,dy=(d-b)*h;
    const e=.35*t/Math.hypot(dx,dy);
    const point=(u,v,k)=>[x+pitch*(j-2)+w*(u-.38)+k*dx,y+h*v+k*dy,z];
    beam(point(a,b,-e),point(c,d,e),t,color)
   }
  })
 }
 row('BEAMS',door,3.47,.582,.43,.396,.168,.069,0xeeefec);
 row('BEAMS',wall,2.48,1.014,.719,1.06,.107,.141,0x462827);
 row('HOUSE',wall,1.02,1.014,.55,.71,.092,.108,0x462827)
}
function lobby(scene,block,west){
 const kit=facadeTools(scene,block,'マルキューブ',west?-89.31:-80,west?80:103.64,west?-H:0);
 const {panel,box,quad,finish,solid}=kit;
 const length=west?46.6:33.3,mid=west?-.05:7.1;
 const frame=0x525e60,limestone=0xe2e0d8;
 box(mid,4.34,-.23,length,8.4,.46,0x253132);
 // Match the outer glass. Both door triggers are on the pavement in front
 // of this plane. The older shared footprint begins up to 0.8 m behind it.
 solid(mid,-.23,length,.46);
 if(west){
  // Close the reveal where the west and south frames meet.
  box(23.36,5.99,.075,.58,11.72,.39,limestone);
  solid(23.36,.075,.58,.39)
 }
 if(west)panel(mid,4.33,.02,length,8.36,0,white,avenueGlass(surface),length/21.6,1,(mid-length/2)/21.6);
 else panel(mid,4.33,.02,length,8.36,0,white,mirrored(false),length/20.34,1);
 // At the exposed ends, return the reveal into the older masonry facade.
 const end=mid+(west?-1:1)*(length/2-.22);
 box(end,4.37,-.89,.45,8.46,1.81,limestone);
 solid(end,-.89,.45,1.81);
 const ay=west?8.91:9.37;
 for(const side of [-1,1]){
  const x=mid+side*(length/2-.24);
  const h=west&&side<0?8.28:11.9;
  box(x,.15+h/2,.04,.52,h,.52,limestone);
  solid(x,-.31,.55,1)
 }
 for(let i=-14;i<=14;i++){
  const x=i*1.8;
  if(x<mid-length/2||x>mid+length/2)continue;
  if(west){
   const base=Math.abs(i)<=1||i<=-11?4.19:.19;
   box(x,(8.31+base)/2,.199,.021,8.31-base,.035,0x293d40);
   for(const y of [3.88,4.62,5.57,6.47,8.12]){
    if(y<base)continue;
    box(x,y,.212,.048,.104,.051,frame);
    for(const k of [-1,1])box(x+.064*k,y,.21,.08,.034,.048,alloy)
   }
   continue
  }
  if(Math.abs(i)>1)box(x,4.38,.083,.051,8.42,.1,frame);
  else box(x,6.23,.083,.05,4.43,.1,frame);
  for(const y of [2.96,5.59,8.22]){
   if(y<4&&Math.abs(i)<2)continue;
   box(x,y,.136,.06,.11,.06,alloy);
   for(let k of [-1,1])box(x+k*.07,y,.137,.059,.041,.04,0xb6bcb9)
  }
 }
 for(const y of [.28,4.63,8.5])box(mid,y,.091,length,.092,.079,frame);
 // The sheltered colonnade runs out under the upper glazing on 2nd Street.
 const span=west?1.6:3.21;
 box(mid,ay-.39,span/2-.32,length+.1,.47,span+.69,limestone);
 box(mid,ay-.61,span-.26,length,.11,.46,frame);
 for(let i=mid-length/2+.3;i<mid+length/2;i+=1.8){
  box(i,ay-.635,span/2-.24,.03,.025,span,0x687478);
  if(i+.71<mid+length/2)box(i+.61,ay-.662,span*.5,.17,.035,.17,0xfffce0)
 }
 // Stop the opaque upper backing at the atrium jamb. At the shop the
 // projecting soffit steps back to the tiled podium at world x=-87.816.
 const backMid=west?11.1:mid,backLength=west?24.3:length;
 if(west){
  box(mid,8.58,-1.088,length,.29,1.05,0xc2c6c5);
  box(mid,8.762,.006,length+.1,.108,3.23,0xbec6c5);
  box(-.922,15.48,-.83,.23,13.67,1.66,limestone,masonry(false),4,4);
  box(backMid,22.16,-.817,backLength,.16,1.737,0xa0aab1)
 }
 box(backMid,ay+6.94,.31,backLength,14.69,.67,0xe6e6e4,masonry(false),5,4);
 const width=west?22:24.36,center=west?10.3:3.1;
 panel(center,ay+6.34,.696,width,12.98,0,white,mirrored(true),1.3,1);
 for(let j=0;j<17;j++)box(center+(j-8)*width/16,ay+6.39,.757,.127,13,.17,frame);
 for(const y of [ay-.04,ay+6.4,ay+12.84])box(center,y,.73,width,.117,.127,frame);
 for(const y of [ay+.26,ay+13.25])box(backMid,y,.69,backLength,.395,.48,limestone);
 // Vestibule glimpsed through separate sets of sliding leaves.
 const hall=interiorView(west);
 panel(0,2.01,.218,5.68,3.68,0,white,hall);
 for(const x of [-2.89,-1.51,0,1.51,2.89]){
  box(x,2.03,.257,.082,3.71,.131,frame);
  if(x)box(x+Math.sign(x)*.05,2.03,.303,.018,3.71,.061,0xced6c9)
 }
 for(const y of [.255,1.2,1.24,3.77])box(0,y,.279,5.8,y===1.2||y===1.24?.019:.095,.042,0xb3bfbd);
 // A graphite portal projects in front of the slender glass leaves.
 const face=west?1.07:.552;
 box(0,3.96,(face+.102)/2,west?6.6:5.99,west?.49:.32,face-.102,west?0x34363b:0x374447);
 panel(0,4.02,face+.01,2.43,.372,0,white,label('sw','丸 ビ ル','MARUNOUCHI BUILDING'));
 box(0,.173,.86,5.85,.043,1.49,0x3c4243);for(let i=0;i<14;i++)box(0,.195,.31+.086*i,5.79,.011,.027,0x525858);
 if(west){
  for(const k of [-1,1]){
   box(k*3.125,1.98,.59,.35,3.71,.96,0x34363b);
   solid(k*3.125,.59,.35,.96);
   box(k*2.926,2,.51,.035,3.66,.72,alloy)
  }
  // Flush square pavement lights and stainless borders, clear of the stair.
  for(let i=-2;i<3;i++)for(let j=0;j<3;j++){
   const a=i*1.23,b=2.29+j*1.23;
   box(a,.152,b,1.19,.033,1.19,0x637b7e);
   box(a,.17,b,1.118,.016,1.118,0x9fbcc0);
   for(let m=0;m<6;m++)box(a-.46+.185*m,.181,b,.018,.009,1.11,0xc8dad7)
  }
  beamsWindow(kit);
  for(const y of [4.79,6.48])box(mid,y,.12,length,.034,.069,0x849b99);
  // Pair of planters in the strip between the glass return and outer wall.
  for(const b of [1.46,2.29]){
   const a=-4.34;
   solid(a,b,.48,.48);
   for(let i=0;i<12;i++){
    const tip=(j,r,y)=>[a+cos(j*PI/6)*r,y,b+sin(j*PI/6)*r];
    quad(tip(i+1,.183,.14),tip(i,.183,.14),tip(i,.29,.6),tip(i+1,.29,.6),0x99745c);
    box(a+cos(i*2.4)*.178,.66+.06*cos(i*5),b+sin(i*2.4)*.178,.19,.19,.17,[0x558638,0x4e792d,0x334d27][i%3])
   }
  }
 }
 for(let side of [-1,1]){
  const x=side*3.91,z=.48;
  box(x,4.3,z,.59,8.34,.61,limestone);solid(x,z,.67,.69);
  for(let j=0;j<6;j++)box(x,1.21+j*1.3,z,.6,.018,.615,0x807f79)
 }
 finish()
}
function descent(scene,block,x,z,width,length,type,indoor=null){
 const {panel,box,quad,beam,finish,solid}=facadeTools(scene,block,'地下連絡口',x,z,type===0?PI:0);
 const forum=type===2,tall=type===0,half=width/2;
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.31,side:T.DoubleSide});
 const t=forum?1.23:tall?3.52:2.86,blue=0x588e98;
 // Naka-dori glass slopes down to the south, away from the street mouth.
 const top=v=>tall?t+.199*v:t;
 const depth=length/2+.15;
 if(forum){
  // The separate Keiyo entrance uses its own street depiction.
  const steps=surface('keiyo-street-treads',512,1024,(g,w,h,r)=>{
   let c=g.createLinearGradient(0,0,0,h);c.addColorStop(0,'#0d1519');c.addColorStop(.73,'#313637');c.addColorStop(1,'#777972');r(0,0,w,h,c);
   // The occluded flight projects into the existing surface aperture.
   // Converging side walls accentuate the descending handrails.
   for(let i=1;i<=18;i++){
    let v=h*(i/19)**2;
    r(1,v,w,2+i*.19,'#959691');r(1,v-5,w,2,'#141617');
    for(let k of [14,493])r(k,v-2,6,7,'#bca453')
   }
   for(const side of [-1,1]){
    const x=side>0?w:0;
    g.fillStyle='#21292b';g.beginPath();g.moveTo(x,h);g.lineTo(x,0);g.lineTo(x-side*151,0);g.fill();
    for(let j of [0,12,26]){
     g.beginPath();g.moveTo(x-side*j,h);g.lineTo(x-side*(151+j*.4),0);
     g.lineWidth=j===12?11:4;g.strokeStyle=j===12?'#14191a':'#818a87';g.stroke()
    }
   }
  });
  box(0,.168,-depth,width,.034,length,ink);
  quad([-half,.268,-.15],[half,.268,-.15],[half,.192,-length-.15],[-half,.192,-length-.15],white,steps);
 }
 // The street collision volume protects against walking through a side
 // railing or the back. At the mouth the registered B1 walk takes over.
 solid(0,-depth-.3,width+.29,length-.6);
 for(const k of [-1,1]){
  const u=k*half;
  box(u,.425,-depth,.27,.55,length+.29,0x667275);
  quad([u,.63,-.15],[u,.63,-length-.15],[u,top(-length-.15),-length-.15],[u,top(-.15),-.15],blue,mat);
  for(let j=0;j<=4;j++){
   const v=-.12-length*j/4;
   box(u,(top(v)+.18)/2,v,.073,top(v)-.18,.093,alloy);
   box(u,1.02,v,.16,.087,.061,ink)
  }
  beam([u,top(-.03),-.03],[u,top(-length-.27),-length-.27],tall?.136:.097,frameColor(t));
  for(const y of [.71,1.13])box(u,y,-depth,.11,.074,length+.24,frameColor(y));
  if(forum)beam([u-k*.2,1.09,.08],[u-k*.2,.293,-1.92],.082,ink);
  else solid(u,-depth,.27,length+.29)
 }
 function frameColor(y){return y>1.2?0x566569:0xb2bcbc}
 const low=top(-length-.11);
 panel(0,(low+.44)/2,-length-.11,width,low-.44,0,blue,mat);
 box(0,type===1?.40:.34,-length-.17,width,type===1?.27:.39,.26,ink);
 if(!forum){
  quad([-half,top(-.06),-.06],[half,top(-.06),-.06],[half,low,-length-.2],[-half,low,-length-.2],0xa7d2ce,mat);
  for(let i=0;i<=4;i++)box(0,top(-.1-length*i/4),-.1-length*i/4,width,.072,.116,tall?alloy:ink);
 }else{
  for(const k of [-1,1])box(k*half,1.56,-.18,.144,2.77,.127,ink)
 }
 if(type===1){
  // Low evergreen border on 2nd. Keep steps, tactile strip and exits clear.
  for(const k of [-1,1]){
   const u=k*(half+.52);
   box(u,.217,-depth,.73,.15,length-.18,0x726f68);
   solid(u,-depth,.73,length-.18);
   box(u,.31,-depth,.66,.06,length-.25,0x453d31);
   let seed=711;
   const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let j=0;j<42;j++){
    const y=.53+R()*.13,z=-.46-j*.077;
    for(let i=0;i<25;i++){
     const a=i*2.4,x=u+cos(a)*R()*.29,b=z+sin(a)*R()*.15;
     const v=y+R()*.14-Math.abs(x-u)*.5;
     const c=[0x324927,0x4d6b36,0x25402a,0x658341,0x405c34][i%5];
     quad([x-.08,v-.075,b+.04],[x+.057,v-.044,b+.074],[x+.085,v+.018,b-.086],[x-.045,v+.062,b-.055],c)
    }
   }
  }
 }
 if(forum)beam([0,1.06,.04],[0,.31,-1.93],.093,alloy);
 const sy=forum?2.88:t-.29;
 box(0,sy,-.18,width+.16,.614,.214,ink);
 if(!forum)panel(0,sy,-.294,width-.09,.56,PI,white,label('maru-exit','↑  地上   1F','Street Level'));
 panel(0,sy,-.063,width-.09,.56,0,white,forum?label('keiyo','↓  JR  東京駅　京葉線','Tokyo Station    Keiyo Line',true):indoor||label('b1','↓  丸チカ   B1','Maruchika    /    Tokyo Station'));
 for(let i=-4;i<=4;i++){
  box(i*width/9,.177,.426,width/9-.02,.042,.416,0xe1bc46);
  for(let j=0;j<5;j++)for(let m=-2;m<=2;m++)
   box(i*width/9+m*width/53,.203,.28+.069*j,.033,.015,.033,0xf1cd5c)
 }
 finish()
}
// Both frames share the canopy and handrail geometry. Recreate sign
// canvases per indoor visit because the CPU renderer consumes its source.
export function maruWell(scene,block,w,kit=null){
 const road=w.sign>0,span=road?4.1:3.8,hood=road?w.length:4.06;
 const lip=.152,grade=kit?kit.floor+step:lip;
 const down=kit?kit.inked(1024,173,(g,r,t)=>{
  r(0,0,1024,173,'#233837');r(0,166,1024,5,'#d9c290');
  t('丸チカ　　東京駅方面',512,64,72,988,'#fafafa','center');
  t('Maruchika    /    Tokyo Station',512,132,34,960,'#fafafa','center')
 }):label('chikaStairs','丸チカ　　東京駅方面','Maruchika    /    Tokyo Station');
 streetFlight(scene,w,grade,!!kit,down);
 if(!kit){descent(scene,block,w.x,w.z,span,hood,road?0:1);return}
 const group=new T.Group();group.position.y=grade-lip;scene.add(group);
 const sign=kit.direction('丸チカ','Maruchika    /    Tokyo Station','B1','↓');
 descent(group,()=>{},w.u,w.v,span,hood,road?0:1,sign);
 // Compact outside shell for cold-start bookmarks in B1. Keep the
 // elevated apron over the rest of the underground scene so that no
 // adjacent roofs or shopfronts are visible through the glass.
 const {box,beam,panel,finish}=facadeTools(group,()=>{},'歩道',w.u,w.v,road?PI:0);
 box(0,lip-.1,12,32,.2,24,0xb0b1ac);
 box(0,lip-.1,-w.length-3,32,.2,6,0xb0b1ac);
 for(const k of [-1,1]){
  box(k*(w.half+7),lip-.092,-w.length*.5,14,.184,w.length,0xb0b1ac);
  for(let j=0;j<8;j++){
   box(k*(w.half+2),lip+.006,-j*1.2,4,.01,.016,0x878b85);
   box(k*(w.half+2),lip+.006,j,4,.01,.016,0x878b85)
  }
 }
 const front=road?-w.length-.12:-4.48;
 const row=(x,d,width,angle)=>{
  const dx=sin(angle),dz=cos(angle);
  panel(x,15.15,d,width,30,angle,0x769097);
  for(let i=0;i<9;i++)panel(x+dx*.02,1+i*3.42,d+dz*.02,width,1.69,angle,0xc3c7c1);
  for(let j=0;j<width/2;j++){
   const q=-width/2+2*j;
   panel(x+dx*.05+dz*q,15.16,d+dz*.05-dx*q,.16,30,angle,0x53646a)
  }
 };
 row(0,21,32,PI);row(-4,5,34,H);row(15,7,32,-H);
 if(!road)row(0,front,25,0);
 else{
  box(0,.063,front-1,9,.176,2,0xa3aaa9);
  row(0,front-2,24,0)
 }
 const crown=leaves(surface);
 for(const [x,d] of [[4,4],[5,13],[9,1],[-2.3,12]]){
  box(x,2.47,d,.22,4.84,.21,0x574c3d);
  for(let j=0;j<14;j++){
   const dx=1.3*cos(j*2.4),dz=1.4*sin(j*2.4),h=4.15+j%4*.72;
   beam([x,2.2,d],[x+dx,h,d+dz],.064,0x504531);
   panel(x+dx,h,d+dz,3.52,3.18,j*.6,[0xdcf1c9,0xfffddf,0xe6fbe3][j%3],crown,.496,.496,.502,.002)
  }
 }
 finish()
}
export function sideEntrances(scene,block){
 lobby(scene,block,true);lobby(scene,block,false);
 maruWell(scene,block,naka);maruWell(scene,block,second);
 descent(scene,block,111,438,4.65,7.9,2)
}
