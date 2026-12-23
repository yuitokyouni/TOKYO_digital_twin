// Tokyo Sankei Building, looking west across FLAT from the east sidewalk.
// https://www.nikkenren.com/kenchiku/pdf/705/0705.pdf pp.1–2
// https://www.metrosquare.jp/theme/metrosquare/Eventspace/flat.pdf
// https://www.sankeibldg.co.jp/tsb/images/gallery/gallery07.jpg
// https://www.metrosquare.jp/theme/metrosquare/img/floormap_1f.png
// PLATEAU axis, height and physical footprint. The event surface uses the published
// trapezoid. Setbacks, cladding dimensions and the enclosed stairs are inferred.
import {surface,facadeTools,masonry} from './marunouchi.js';
import {frontage} from './frontage.js';
const {PI,cos,sin,hypot,round}=Math;
const silver=0xb4bec3,white=0xffffff,edge=0x293e48,graphite=0x334f59;

function glazing(lobby=false){
 return surface('sankei-glass-'+lobby,1024,512,(g,w,h,r,R)=>{
  const tint=g.createLinearGradient(0,0,9,h);
  (lobby?['#1c3442','#405158','#674838','#302f2c','#465459']:
   ['#41647f','#7399b4','#9eb9c7','#4c7385','#5b7992']).forEach((c,i)=>tint.addColorStop(i/4,c));
  r(0,0,w,h,tint);
  if(lobby){
   for(let i=0;i<6;i++){
    const x=i*w/6;
    r(x,125,151,262,i%3?'#a56946':'#4d3b2e');
    for(let j=0;j<18;j++)r(x+j*8.4,125,1.6,261,'#1a181447');
    r(x+28,193,99,181,'#2e3032');r(x+33,196,89,178,'#566065');
    r(x+76,196,2,178,'#2e3032');
    r(x+47,183,56,4,'#ffe098');
    r(x-7,111,18,302,'#b1a698');r(x-7,111,5,302,'#ded2ba');
    for(let j=0;j<4;j++){
     const u=x+63+35*j;
     r(u,84+j*10,16-2*j,4,'#ffedc6')
    }
   }
   r(0,396,w,116,'#92959061');r(0,0,w,h,'#102e4147')
  }
  for(let i=0;i<16;i++){
   const x=i*64,y=56+R()*215;
   r(x,0,64,h,R()>.56?'#27405824':'#bedae712');
   r(x,y,64,h-y,'#0e2a4122');r(x,y,9,h-y,'#1228382c');r(x+10,y,2,h-y,'#cee1dc36');
   for(let j=y+36;j<h;j+=66)r(x,j,64,11,'#10253e20');
   if(!lobby&&i%3===1){
    r(x,0,64,y*.65,'#8b9fa763');
    for(let k=0;k<y*.65;k+=6)r(x,k,64,1.3,'#29445170')
   }
   r(x,0,2.3,h,'#1f3442');r(x+3,0,1,h,'#a8cad5');
   if(!lobby&&R()>.38)r(x+11,94,42,3,'#fff8df8a');
  }
  for(let j=0;j<(lobby?1:2);j++){
   const y=256*j;r(0,y,w,5,'#233d49');r(0,y+6,w,2,'#c0c8c2');
   if(!lobby){r(0,y+199,w,57,'#1c405d87');r(0,y+195,w,5,'#a4c7d5');r(0,y+57,w,2,'#344b5c')}
  }
  if(lobby){r(0,373,w,4,'#d9e4deab');r(0,381,w,1,'#e3eedbb3')}
 })
}
function clearPane(){
 const pane=surface('sankei-pane',512,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(30,0,0,h);
  ['#184a68','#8db7c9','#a4c7cd','#488799'].forEach((c,i)=>t.addColorStop(i/3,c));r(0,0,w,h,t);
  for(const x of [15,31,209,297,313,413]){
   g.fillStyle='#f9fffa82';g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+55,h);g.lineTo(x+42,h);g.fill()
  }
 });
 pane.name='Lobbies';pane.transparent=true;pane.opacity=.36;pane.depthWrite=false;
 return pane
}
function paving(){
 return surface('sankei-square',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#726d69');
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
   const x=i*64,y=j*h/12,t=150+R()*20;
   r(x+1,y+1,63,h/12-1,'rgb('+(t+4)+','+(t+1)+','+(t-6)+')');r(x+1,y+1,62,1,'#fff6e557')
  }
  for(let i=0;i<16000;i++)r(w*R(),h*R(),2,1.25,R()>.5?'#332a2517':'#ffffed1c')
 },true)
}

export function sankei(scene,block,b){
 const [xr,zr]=b.p[4],[xl,zl]=b.p[5],cx=(xr+xl)/2,cz=(zr+zl)/2;
 const yaw=Math.atan2(zl-zr,xr-xl),C=cos(yaw),S=sin(yaw);
 const kit=facadeTools(scene,block,b.name,cx,cz,yaw);
 const {box,panel,beam,quad,solid,finish}=kit,{lathe,opal}=frontage(kit,surface);
 const brick=masonry(true),office=glazing(),lobby=glazing(true),pane=clearPane();
 const local=([x,z])=>[(x-cx)*C-(z-cz)*S,(x-cx)*S+(z-cz)*C];
 const ring=b.p.map(local),front=ring[5][1];
 const base=29.3,band=82.5,cap=b.h-5.2;
 // Street walls follow the individual oblique edges of the source parcel.
 for(let j=0;j<ring.length;j++){
  const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length],len=hypot(x-u,z-v);
  const wall=(y,t,col,m,U,V)=>quad([u,y,v],[x,y,z],[x,t,z],[u,t,v],col,m,U,V);
  const dx=(u-x)/len,dz=(v-z)/len;
  if(j!==4){
   wall(-.1,5.7,white,lobby,len/14,1);
   wall(5.7,base,0xc8d5d7,office,len/20,3);
   const n=Math.max(1,round(len/4.6));
   for(let k=0;k<=n;k++){
    const X=x+dx*len*k/n,Z=z+dz*len*k/n;
    box(X,base/2,Z,.39,base,.39,0x989c9b)
   }
   for(let k=0;k<=5;k++)beam([x,5.7+k*4.66,z],[u,5.7+k*4.66,v],.31,edge);
  }
  // Two office zones separated by the darker recessed mechanical strip.
  wall(base,band,white,office,len/21.5,6.5);
  wall(band,band+5.23,0x48637a,office,len/20,.5);
  wall(band+5.23,cap,white,office,len/21.5,6);
  wall(cap,b.h,0xbac8cb,office,len/18,.5);
  const n=Math.max(1,round(len/2.1));
  for(let k=0;k<=n;k++){
   const X=x+dx*len*k/n+.13*dz,Z=z+dz*len*k/n-.13*dx;
   beam([X,base,Z],[X,b.h,Z],k%4===0?.21:.108,silver)
  }
  for(const y of [base,band,band+5.23,cap,b.h-.21])beam([x,y,z],[u,y,v],.42,silver);
  quad([0,b.h,-28],[u,b.h,v],[x,b.h,z],[0,b.h,-28],0x8c928c)
 }
 // Lower facade facing the plaza. A high glass hall is framed by brick,
 // with long metallic spandrels and a continuous projecting steel canopy.
 const wall=(l,r,y,t,d,c,m,U,V)=>panel((l+r)/2,(y+t)/2,d,r-l,t-y,0,c,m,U,V);
 wall(-18.59,18.59,-.1,5.7,front,white,lobby,4,1);
 wall(-18.59,18.59,5.7,base,front,white,office,2.75,2.5);
 for(const [x,w,d] of [[14.28,8.38,5.18]]){
  box(x,17.34,front+d/2,w,23.75,d,0xf2dbd1,brick,3.02,2.4);
  for(let j=0;j<12;j++)box(x,6.25+j*1.96,front+d+.017,w,.063,.05,0x75402e);
  box(x,29.23,front+d/2,w+.24,.31,d+.21,silver)
 }
 // Stepped southern return behind the video board. The brick plinth
 // gives way to pale horizontal slats and a glazed roof edge.
 box(-23.46,9.43,.11,10.09,7.69,3.62,0xe3c8b8,brick,3,2.37);
 box(-23.46,21.2,-.297,10.09,15.84,2.84,0xb6d1d2,office,14,14);
 for(let j=0;j<=7;j++)box(-28.47+j*1.43,21.37,1.241,.112,16.03,.234,silver);
 for(let j=0;j<=3;j++){
  box(-23.46,13.34+5.26*j,1.26,10.22,.237,.51,edge);
  for(let t=0;t<6;t++)box(-23.46,13.48+5.26*j+t*.13,1.52,10.23,.093,.146,silver)
 }
 for(const x of [-28.22,-18.93]){
  box(x,17.33,1.706,.27,23.71,.753,silver);
  box(x,17.33,2.122,.052,23.71,.101,edge)
 }
 for(let j=0;j<=5;j++){
  const y=5.72+j*4.67;
  box(-4.24,y,front+.61,28.98,.36,1.3,graphite);
  box(-4.24,y+.15,front+1.28,29.09,.092,.128,0xaebebf);

  if(j<5){
   for(let k=0;k<5;k++)box(-4.24,y+.47+k*.15,front+1.09,28.98,.077,.109,0x758997)
  }
 }
 for(let k=0;k<=14;k++)box(-18.52+k*2.04,17.45,front+.355,.12,23.58,.71,silver);
 for(let k=0;k<5;k++){
  const X=-17.53+k*6.78;
  lathe(X,front+1.315,[[.03,.42],[.51,.42,edge],[.53,.39,silver],[29.31,.39,0x9da7a6]],12);
  solid(X,front+1.315,.85,.85)
 }
 for(let j=0;j<=14;j++){
  const x=-17.53+1.937*j;
  box(x,2.86,front+.128,.087,5.7,.266,graphite);
  if(j>=2&&j<=9){
   box(x+.968,3.01,front+.213,1.934,.138,.13,silver);
   box(x+.968,1.55,front+.19,.055,2.95,.09,edge);
   for(const s of [-1,1])box(x+.968+s*.131,1.17,front+.32,.038,1.03,.066,silver)
  }
 }
 box(-4,.075,front+.253,27.17,.15,.51,edge);
 box(-4,4.97,front+.225,27.17,.19,.39,edge);
 const name=surface('sankei-letters',1024,96,(g,w,h,r)=>{
  r(0,0,w,h,'#2d424b');g.fillStyle='#dfe4e2';g.textAlign='center';g.font='500 72px sans-serif';
  g.fillText('東 京 サ ン ケ イ ビ ル',w*.5,73,887)
 });
 wall(-10.06,-4.64,3.31,3.916,front+.35,white,name);
 for(let j=0;j<=17;j++){
  const x=-24.08+2.186*j;
  box(x,5.39,front+3.19,.098,.255,6.43,edge);
  if(j<17){
   box(x+1.093,5.25,front+2.52,.91,.041,.1,white,opal);
   beam([x,5.58,front+5.86],[x,8.32,front+1.17],.041,silver)
  }
 }
 for(let j=0;j<=6;j++)box(-5.5,5.46,front+1.04*j,37.32,.16,.091,silver);
 quad([-24.08,5.49,front],[13.08,5.49,front],[13.08,5.49,front+6.35],[-24.08,5.49,front+6.35],white,pane,5,1);
 box(-5.48,5.5,front+6.39,37.31,.287,.145,0x9bacaf);
 box(-5.48,5.375,front+6.49,37.36,.074,.065,edge);
 // Official event surface: 30.8 m wide and 18.0 to 19.5 m deep.
 const floor=paving(),y=.151;
 quad([-29,y,33],[26,y,33],[26,y,-2],[-29,y,-2],white,floor,10,7);
 for(let j=0;j<9;j++){
  const x=-20+3.85*j;
  const z=30.5+1.5*j/8;
  box(x,y+.011,(z+12.5)/2,.129,.017,z-12.5,0x85888a)
 }
 for(let k=0;k<=5;k++){
  const z=12.5+k*3.6,u=z+k*.3,Y=y+.023;
  quad([-20,Y,z+.06],[10.8,Y,u+.06],[10.8,Y,u-.06],[-20,Y,z-.06],0x85888a)
 }
 const shade=surface('sankei-shadow',256,128,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [k,t] of [[0,1],[.47,.69],[.74,.54],[1,0]])grad.addColorStop(k,'rgba(21,29,38,'+t+')');
  r(0,0,w,h,grad);
  g.globalCompositeOperation='destination-in';
  const e=g.createLinearGradient(0,0,w,0);
  ['#0000','#000','#000','#0000'].forEach((c,i)=>e.addColorStop([0,.09,.91,1][i],c));r(0,0,w,h,e)
 });
 shade.transparent=true;shade.opacity=.6;shade.depthWrite=false;
 for(const [a,c,d,t] of [[-30.6,16,-.87,8.29],[-28.8,-16.31,4.4,15.92],[6.4,23,2.1,17.8]])quad([a,.181,t],[c,.181,t],[c,.181,d],[a,.181,d],white,shade);
 for(const X of [-17.53,-10.75,-3.97,2.81]){
  box(X,.3,1.31,.892,.298,.904,graphite)
 }
 stairs(kit,pane,brick,office,lobby);
 lift(kit,pane,brick,lobby);
 finish()
}

// North edge of the forecourt, seen on the right from the east sidewalk.
// Two sloping tracks are visible from the square through the glass screen.
// Entrances and stair runs are visual only, with the collision at the landing.
function stairs({box,panel,beam,quad,solid},pane,brick,office,lobby){
 const l=11.02,r=21.18,w=r-l,x=(l+r)/2;
 const h=7.95,end=16.61,mid=end*.5;
 box(x,4.26,-.13,w,8.53,.19,white,lobby,14.3,5);
 box(r-.08,4.04,mid,.16,8.04,end,0xb4cbcf,office,16,12);
 box(x,h-.25,mid,w+.07,.455,end,0x718287);
 box(x,h-.06,mid,w+.21,.13,end+.18,silver);
 box(x,.315,mid,w,.39,end,0x5f635e);
 solid(x,mid,w,end);
 for(const u of [l+1.59,l+3.22]){
  // Graduated landings and the slatted balustrade edge at the upper level.
  const steps=29,rise=4.94/steps,run=9.75/steps;
  box(u,.55,13.25,1.42,.19,1.82,edge);
  for(let i=0;i<steps;i++){
   const y=.658+i*rise,z=12.5-i*run;
   box(u,y,z,1.19,.196,run+.007,0x343f44);
   box(u,y+.098,z+.14,1.19,.018,.032,0xcac7b5)
  }
  for(const side of [-1,1]){
   const a=u+.652*side;
   const slant=(lo,hi,m,c=white)=>{
    const p=[[a,.65+lo,12.5],[a,5.59+lo,2.75],[a,5.59+hi,2.75],[a,.65+hi,12.5]];
    quad(...(side<0?p:p.reverse()),c,m)
   };
   slant(-.84,.1,undefined,0x7a8789);slant(.1,1,pane);
   for(const [dy,t,c] of [[-.58,.103,silver],[.035,.18,silver],[.96,.108,edge]]){
    beam([a,.65+dy,12.5],[a,5.59+dy,2.75],t,c)
   }
   beam([a,1.61,12.5],[a,1.61,13.72],.112,edge);
   beam([a,.61,13.72],[a,1.61,13.72],.103,edge)
  }
 }
 for(const u of [r-1.24,r-3.4]){
  box(u,3.8,mid,1.99,7.05,3.18,0xc9c9bd);
  for(let i=0;i<12;i++)box(u,1.48+i*.35,10.05,1.91,.089,.14,edge)
 }
 for(const [X,Z,W,n,a] of [[l,mid,end,9,-PI/2],[x,end,w,6,0],[r,mid,end,9,PI/2]]){
  for(let j=0;j<=n;j++){
   const s=(j/n-.5)*W;
   box(X+s*cos(a),h/2,Z-s*sin(a),.096,h,.096,graphite)
  }
  for(let j=0;j<=4;j++){
   const t=.52+j*1.816;
   beam([X-W*cos(a)/2,t,Z+W*sin(a)/2],[X+W*cos(a)/2,t,Z-W*sin(a)/2],.081,graphite)
  }
  panel(X,4.07,Z,W,7.76,a,white,pane,n/4,1)
 }
 for(const s of [-1,1]){
  box(x+s*2.45,1.58,end+.06,4.81,3,.11,white,lobby,19,5);
  box(x+s*2.45,3.13,end+.12,4.91,.2,.29,edge)
 }
 // Wide white steps climb towards the meeting rooms beside the glass.
 const a=4.88,b=10.86,c=(a+b)/2;
 solid(c,5.98,b-a,12.17);
 for(let j=0;j<32;j++){
  const z=11.86-j*.312,y=.336+j*.163;
  box(c,y*.5,z,b-a,y,.313,0xdfdfd9);
  box(c,y,z+.124,b-a,.039,.066,0x8f9695)
 }
 box(c,2.72,.95,b-a,5.44,1.9,0x918e83);
 for(const u of [a+.09,b-.09,c]){
  beam([u,1.27,11.86],[u,6.323,2.188],.071,silver);
  for(let k=0;k<=8;k++){
   const y=.335+k*.636,z=11.86-k*1.209;
   box(u,y+.469,z,.044,.95,.044,silver)
  }
 }
 for(const u of [a,b]){
  const p=[[u,.2,12],[u,.2,1],[u,5.92,1],[u,.66,12]];
  quad(...(u===a?p:p.reverse()),0x8c979b);
 }
 // Brick return in front of the exhibition floors.
 box(14.16,14.9,7.09,8.29,13.61,4.22,white,brick,2.72,2.16);
 for(let j=0;j<4;j++)box(14.16,8.17+4.54*j,7.16,8.51,.141,4.35,0x8a7263);
 for(let j=0;j<6;j++){
  const u=10.795+1.347*j;
  panel(u,13.78,9.235,.71,8.73,0,0x8dadbb,office,.0625,1);
  box(u,13.725,9.39,.056,9,.39,silver)
 }
}

function lift({box,panel,beam,quad,solid},pane,brick,lobby){
 // Glass-covered lift and subway connection on the south of the plaza.
 const x=-23.64,z=9.56;
 box(-23.77,2.91,1.44,8.05,5.89,6.26,0xebd7cb,brick,3.06,2.41);
 panel(-23.9,2.70,4.58,7.48,4.87,0,0xa6c8cf,lobby);
 for(let j=0;j<=6;j++)box(-27.64+1.25*j,2.69,4.671,.114,5.36,.26,edge);
 solid(-23.77,1.44,8.05,6.26);
 box(x,2.67,z,3.59,5.34,3.36,0xa2b4b1,lobby,6.8,6.1);
 box(x,2.62,z+1.696,1.81,4.87,.058,0x6f7776);
 for(const s of [-1,1]){
  box(x+s*.413,1.41,z+1.743,.801,2.58,.061,0xbcc3c3);
  box(x+s*1.801,2.74,z,.113,5.44,3.46,edge);
  panel(x+s*1.871,2.69,z,3.41,5.27,s*PI/2,white,pane);
  for(let k=1;k<7;k++)box(x+s*1.884,.753*k,z,.043,.053,3.46,silver)
 }
 solid(x,z,3.72,3.46);
 const ev=surface('sankei-ev',256,96,(g,w,h,r)=>{
  r(0,0,w,h,'#1f3339');g.font='bold 44px sans-serif';g.fillStyle='#f3f4e5';
  g.textAlign='center';g.fillText('EV   1F',128,66)
 });
 panel(x,3.178,z+1.759,1.42,.54,0,white,ev);
 for(let k=0;k<=3;k++)box(x,3.36+k*.565,z+1.809,3.62,.045,.111,silver);
 const y=6.12,l=-28.68,r=-18.81;
 for(const u of [l+.31,r-.31]){
  for(const v of [5.21,11.89]){
   box(u,y/2,v,.153,y,.153,edge);solid(u,v,.18,.18)
  }
  box(u,y-.13,8.35,.197,.231,8.08,edge)
 }
 quad([l,y,4.1],[r,y,4.1],[r,y,12.81],[l,y,12.81],white,pane,2,1);
 for(let i=0;i<=8;i++)box(l+i*(r-l)/8,y,8.46,.067,.121,8.72,graphite);
 for(let j=0;j<=6;j++)box((l+r)*.5,y+.033,4.1+8.71*j/6,r-l,.097,.12,silver);
 // Original, static title card. No live headlines or third-party imagery.
 const screen=surface('sankei-news',640,360,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,w,h);
  ['#11223a','#15557b','#408ea4'].forEach((c,i)=>t.addColorStop(i/2,c));r(0,0,w,h,t);
  for(let k=0;k<29;k++){
   const d=22+k%5*18;
   r(k*23,h-d,21,d,'#17304798')
  }
  r(0,73,640,4,'#c4e0df');r(185,228,267,5,'#abcbd5');
  g.fillStyle='white';g.textAlign='center';g.font='bold 58px sans-serif';g.fillText('産経 NEWS ビジョン',320,188,566);
  for(let j=0;j<h;j+=3)r(0,j,w,1,'#1b263833')
 });
 box(-22.65,9.34,4.12,9.79,5.62,1.91,edge);
 panel(-22.65,9.34,5.101,9.32,5.24,0,white,screen);
 for(const u of [-25.15,-20.12])beam([u,6.5,4.15],[u,5.57,1.75],.21,edge)
}
