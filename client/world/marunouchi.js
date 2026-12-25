import {canvasTexture} from '../render/texture.js';
// Street-scale interpretations of five Marunouchi buildings.
// Origin is the centre of each lot. Public door faces +Z and sits at z=26.
import * as T from '../lib/three.js';
import {shinTower} from './shinTower.js';
import {forum} from './forum.js';
import {museumGarden} from './museumGarden.js';
import {frontage} from './frontage.js';
const {sin,cos,PI,abs,hypot,round}=Math, H=PI/2;
const materials=new Map();
function surface(name,w,h,draw,lit=false){
 if(materials.has(name))return materials.get(name);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');let seed=395;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,l,b,col)=>{g.fillStyle=col;g.fillRect(x,y,l,b)};
 draw(g,w,h,rect,rand);
 const map=canvasTexture(c);map.name=name;map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const mat=new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map,vertexColors:true});
 materials.set(name,mat);return mat;
}
const plain=new T.MeshLambertMaterial({vertexColors:true});
function masonry(brick){
 return surface(brick?'red-brick':'tile',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,brick?'#704539':'#bab9b3');
  const n=brick?26:16,m=brick?12:8,a=w/m,b=h/n;
  for(let j=0;j<n;j++)for(let i=-1;i<m;i++){
   const k=round((R()-.5)*(brick?38:10)),x=(i+.5*(j%2))*a,y=j*b;
   r(x+1,y+1,a-1.65,b-1.75,brick?'rgb('+(159+k)+','+(70+k*.5)+','+(49+k*.5)+')':'rgb('+(233+k)+','+(230+k)+','+(220+k)+')');
   r(x+1,y+1,a-3,1.2,'#fff8d120');
  }
  for(let i=0;i<6600;i++)r(R()*w,R()*h,1+R()*3,1.1,R()<.5?'#1311111c':'#ffeed921')
 },true)
}
function glass(type){
 return surface('glass-'+type,512,512,(g,w,h,r,R)=>{
  const shop=type==='retail',rail=type==='post',forum=type==='blue',bronze=type==='bronze';
  const n=shop||rail?4:8,m=shop?1:rail?2:4;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=w/n,b=h/m,x=a*i,y=b*j;
   const t=g.createLinearGradient(x,y,x+.1*a,y+b);
   const colors=shop?['#2e3536','#c4a87b','#454d4d','#19292e']:rail?['#162122','#304046','#657780','#2b393d']:forum?['#1f4c61','#427d8d','#a9c3c6','#376882']:bronze?['#262d30','#534e47','#809191','#3b403e']:['#1a374b','#4d7186','#869faa','#304459'];
   colors.forEach((col,k)=>t.addColorStop([0,.27,.78,1][k],col));
   r(x,y,a,b,t);r(x,y,a,b,R()>.44?'#111e2725':'#ddf1ff0c');
   if(shop){
    r(x+8,y+46,98,8,'#fff2b6');r(x+31,y+88,70,4,'#ffeab2');r(x+45,114,45,3,'#ffebb2');
    if(i%2){r(x+22,152,81,228,'#806452');for(let k=0;k<11;k++)r(x+22+k*7,152,4,227,'#c5b181')}
    else {r(x+9,187,73,130,'#292f32');r(x+14,193,63,116,'#9b8064');r(x+16,194,59,92,'#e5dcc0')}
    r(x,351,a,9,'#e8e7e76d');r(x,366,a,3,'#ffffff77');r(x,472,a,36,'#142529');
   }else if(rail){
    for(let k=1;k<4;k++){r(x+a*k/4,y,4,b,'#131c20');r(x,y+b*k/4,a,4,'#11191b')}
    r(x+3,y+3,a-6,13,'#0b1119dd');
   }else{
    if(R()<.35&&!forum){let low=b*(.2+.42*R());r(x,y,a,low,'#bdc7c25a');for(let l=4;l<low;l+=4)r(x,y+l,a,1,'#17232441')}
    // Slender split mullions, recessed spandrels and top-edge shadows.
    if(!forum){
     r(x,y+b*.81,a,b*.16,bronze?'#4a443f':'#374e5a');
     r(x,y+b*.81,a,3,'#0f1d24aa');r(x,y+b*.86,a,1.8,'#fff3cc52');
     r(x+a*.5,y,1.8,b*.82,'#10161998');r(x+a*.5+2,y,1,b*.82,'#d1eeea91')
    }
    r(x+5,y+6,2,b-8,'#000b1541');r(x+8,y+6,a-8,6,'#0d1b2139');
    if(R()>.35){r(x+a*.63,y+12,a*.22,b*.62,'#efffff0b');r(x+a*.63,y+12,1,b*.62,'#fffefc21')}
    if(R()>.58)r(x+6,y+12,a-11,2,R()>.5?'#ffefbd':'#b9d5e2');
    r(x,y+2,a,5,'#17222e77');
   }
   r(x,y,shop?6:3,b,rail?'#10181b':'#17292f');r(x+3,y,2,b,'#d5e4e86a');r(x,y,a,3,'#122129');r(x,y+b-3,a,2,'#8a9699');
  }
 })
}
const titles={
 kitte:['KITTE','丸 の 内','#313536','#fff8e8'],post:['JP　東京中央郵便局','TOKYO CENTRAL POST OFFICE','#faf8ef','#2e3337'],
 museum:['三菱一号館美術館','MITSUBISHI ICHIGOKAN MUSEUM, TOKYO','#2a2927','#f3e9d0'],
 forum:['東京国際フォーラム','TOKYO INTERNATIONAL FORUM','#193642','#f9feff'],
 maru:['丸 ビ ル','MARUNOUCHI BUILDING','#514239','#ffedcb'],
 shin:['新 丸 ビ ル','SHIN-MARUNOUCHI BUILDING','#302c28','#efd8b6']
};
function plaque(kind){
 return surface('plate-'+kind,768,160,(g,w,h,r)=>{
  const [jp,en,bg,ink]=titles[kind];r(0,0,w,h,bg);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=ink;g.font=(kind==='kitte'?'bold 108px Arial':'600 77px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif');g.fillText(jp,w/2,59,w-56);
  g.font=kind==='maru'?'bold 37px Georgia,serif':'30px Georgia,serif';g.fillText(en,w/2,kind==='maru'?127:132,w-56);
  if(kind==='post'){r(28,24,127,76,bg);g.fillStyle='#ce3119';g.font='italic bold 76px Arial';g.fillText('JP',91,64)}
  else if(kind!=='forum'){r(0,2,w,2,'#b49b68');r(0,155,w,2,'#b49b68')}
 })
}
function stationClock(){
 return surface('jp-clock',384,384,(g,w,h,r)=>{
  r(0,0,w,h,'#f2f1eb');g.translate(192,192);
  for(const [d,col] of [[184,'#4a5055'],[175,'#23272a'],[165,'#e0e1dc']]){
   g.fillStyle=col;g.beginPath();g.arc(0,0,d,0,2*PI);g.fill()
  }
  for(let i=0;i<60;i++){g.rotate(PI/30);r(i%5?-1.7:-5,-156,i%5?3.4:10,i%5?8:23,'#242528')}
  for(let [a,b] of [[-.924,103],[1.05,135]]){g.save();g.rotate(a);r(-6,-b,12,b+19,'#11181d');g.restore()}
  g.fillStyle='#302e29';g.beginPath();g.arc(0,0,13,0,2*PI);g.fill()
 })
}
function museumWindow(){
 return surface('arch',256,512,(g,w,h,r)=>{
  r(0,0,w,h,'#a04e3a');r(2,87,252,421,'#d9c9ac');r(15,95,226,413,'#302e2b');
  for(let j=0;j<2;j++){g.fillStyle=j?'#2e3031':'#e1ceb4';g.beginPath();g.arc(128,125,j?109:126,PI,2*PI);g.fill()}
  const t=g.createLinearGradient(0,32,0,493);t.addColorStop(0,'#1b252b');t.addColorStop(.47,'#3c505b');t.addColorStop(1,'#17232c');
  r(28,125,200,366,t);g.fillStyle=t;g.beginPath();g.arc(128,125,100,PI,2*PI);g.fill();
  for(let i=0;i<4;i++)r(26,123+i*94,206,7,'#b8aa93');
  for(let i=0;i<3;i++)r(74+50*i,126,6,365,'#a39581');
  for(let i=-2;i<=2;i++){g.save();g.translate(128,126);g.rotate(i*PI/6);r(-3,-100,6,100,'#bdae94');g.restore()}
  r(22,466,208,27,'#242b2a');r(5,496,246,13,'#cec6b8')
 })
}
// Station-side public entrance, looking west. The office entrance facing
// Gyoko-dori and its historic bronze doors are a different part of the building.
// https://happyfull.net/seikatsubouei/maru-buil-access.pdf p.1, steps 3–4
// https://store.united-arrows.co.jp/ua_columns/news/conte/13163
// https://www.marunouchi.com/tenants/20051/ and /tenants/1043/
function stationEntrance({box,beam,panel,solid,opal}){
 const white=0xffffff,pale=0xe6e1d9,edge=0x847e76,bronze=0x393633;
 // The public passage continues behind the doors. Recessed lighting and
 // the narrower ceiling bays recede into the arcade, above a free aisle.
 const passage=surface('maru-station-passage',1024,512,(g,w,h,r,R)=>{
  const grad=(y,H,palette)=>{
   const t=g.createLinearGradient(0,y,0,y+H);
   palette.forEach((c,i)=>t.addColorStop(i/(palette.length-1),c));r(0,y,w,H,t)
  };
  grad(0,384,['#1c1b1a','#5f5547','#877c6c','#ad9b7d','#5c5345']);
  grad(384,128,['#83745c','#c2b89f','#7c7369']);
  for(const s of [-1,1])for(let i=0;i<7;i++){
   const x=512+s*(106+62*i);
   r(x-30,180,60,239,i%2?'#44392f':'#211d19');
   r(x-27,210,54,193,i%2?'#66584b':'#786e61');
   r(x-27,387,54,20,'#4d493e');
   for(let j=0;j<9;j++)r(x-28+j*6,227,2,127,'#302d2a72');
   r(x-27,206,54,3,'#fff2c4');
   for(let j=0;j<2;j++)r(x-16+j*29,233,6,5,'#f5dfb0');
   r(x-11,302,23,58,R()>.5?'#958b7a':'#47413d');r(x-9,306,19,52,'#e5e2d551')
  }
  for(let j=0;j<=5;j++){
   const t=.765**j,L=round(512-136*t),U=1024-L,T=round(365-267*t),B=round(365+86*t);
   r(L,T,U-L,B-T,'#524637');
   r(L+6,T+8,U-L-12,B-T-15,'#877454');
   r(L+8,T+13,U-L-16,B-T-20,'#40392f');
   if(j<5){
    for(let i=0;i<4;i++){
     const y=T+37+25*i;
     for(const x of [L+17,U-34])r(x,y,17,20,'#8c7655')
    }
    for(let i=0;i<3;i++)r(L+(i+1)*(U-L)/4-3*t,T+18,6*t,3*t,'#fffadc')
   }
   for(let i=1;i<=5;i++)r(L+(U-L)*i/6-5*t,T+4,10*t,5*t,'#fff2ce');
   for(const x of [L,U-13]){
    r(x,T+9,13,B-T-8,'#b4a187');r(x,T+8,2,B-T-6,'#ffeac9');
    r(x+8,T+12,5,B-T-13,'#766857')
   }
  }
  const ramp=g.createLinearGradient(0,368,0,463);
  ramp.addColorStop(0,'#958774');ramp.addColorStop(1,'#c0b9a4');
  g.fillStyle=ramp;g.beginPath();g.moveTo(488,380);g.lineTo(536,380);g.lineTo(655,459);g.lineTo(369,459);g.fill();
  for(let j=0;j<6;j++){
   const x=488+j*8;
   r(x,311,8,71,'#aea78e');r(x,311,1,71,'#494f4e');r(x+1,338,6,28,'#ddd1b9');
   r(x,321,8,1,'#534e46');r(x,354,8,1,'#534e46');r(x,376,8,1,'#534e46')
  }
  for(let j=0;j<6;j++){
   const d=8*1.54**j;
   r(512-1.5*d,377+d,3*d,.92,'#514a402e')
  }
  for(const k of [-2,-1,1,2]){
   g.strokeStyle='#302d2740';g.beginPath();g.moveTo(512+7*k,382);g.lineTo(512+69*k,460);g.stroke()
  }
  for(const x of [72,267,754,942]){
   r(x-21,0,46,430,'#a59b89');r(x-14,0,23,431,'#c5b396');r(x+23,0,8,430,'#655745');
   r(x-19,423,48,21,'#665447')
  }
  for(let i=0;i<17;i++)r(i*64,113,18,5,'#fff1c7');
  for(const x of [137,249,789,917]){
   r(x,0,2,183,'#27221e');r(x-12,182,25,28,'#815c36');r(x-9,186,19,26,'#f5d298');r(x-7,190,15,19,'#fffadc')
  }
  for(let i=0;i<40;i++)r(i*26,465,2,46,'#3f3a3529');
  for(const x of [325,704]){r(x-15,312,31,110,'#403b35');r(x-12,317,25,64,'#bdb3a6');r(x-12,317,25,9,'#57463d')}
 });
 const reflection=surface('maru-station-reflection',512,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#17272d','#45616c','#72919c','#484641','#899192'].forEach((c,i)=>t.addColorStop([0,.42,.6,.78,1][i],c));r(0,0,w,h,t);
  for(let i=0;i<22;i++){
   const x=i*24;
   r(x,238,20,152,'#393b3d92');r(x+5,264,12,112,'#767a7d87');r(x,320,20,5,'#e2e2dc73')
  }
  // Reflected street foliage and slivers of the sky between the trees.
  for(let i=0;i<28;i++){
   const x=R()*w,y=78+R()*209;
   for(let j=0;j<284;j++){
    const a=2*PI*R(),d=R()**.5;
    g.fillStyle=['#273834','#526547','#67735d','#3a5044'][j%4];
    g.beginPath();g.ellipse(x+67*d*cos(a),y+58*d*sin(a),3+R()*3,1+R()*2,a,0,2*PI);g.fill()
   }
  }
  for(const x of [6,195,446])r(x,0,4,h,'#e7f0ee77')
 });
 reflection.transparent=true;reflection.opacity=.292;reflection.depthWrite=false;
 // Narrow joints and square sections on both the stone exterior and
 // the darker reveals. All dimensions are local to the scaled podium.
 const granite=surface('maru-entrance-granite',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#e8e7e2');
  for(let j=0;j<21500;j++)r(w*R(),h*R(),R()*2.12,1+R(),R()<.5?'#554c3e24':'#fffefa6c');
  for(let j=0;j<6;j++){
   r(0,64*j,w,1.6,'#877d72');r(0,64*j+2,w,1,'#fffefa');
   r(0,64*j,w,63,j%2?'#78522c06':'#77717b0a')
  }
 },true);
 // Looking across the aisle, the rails sit behind the glass. The displays
 // are drawn at pedestrian scale, independent of the floor-to-floor height.
 const shopfront=surface('maru-station-boutiques',1536,576,(g,w,h,r,R)=>{
  const fabric=['#373638','#816443','#ede6d1','#655249','#f0ebdd','#332c2c','#bbb5a1','#555d55'];
  for(let side=0;side<2;side++){
   const left=768*side;
   const t=g.createLinearGradient(0,0,0,h);
   (side?['#535655','#a49b81','#694433','#ffdea0','#c2976e','#fff8e7']:
    ['#403e3d','#777165','#4a4038','#e3cdad','#bfa589','#f7ede1']).forEach((s,i)=>t.addColorStop(i/5,s));
   r(left,0,768,h,t);
   for(let k=0;k<14;k++)r(left+56*k,0,1,h,'#28231d4a');
   for(let k=0;k<4;k++){
    const x=left+5+k*192;
    r(x,300,166,228,k%2?'#624b3e9f':'#51413066');
    r(x+4,307,158,218,k%2?'#daba89':'#c8af95');
    for(let u=0;u<3;u++)r(x+4,318+57*u,158,3,'#755133');
    for(let u=0;u<11;u++)r(x+R()*125,362,32,11,'#574339')
   }
   r(left,204,768,75,side?'#674432':'#2c2624');
   r(left,284,768,6,'#fff3ce');r(left,290,768,4,'#ffce86');
   for(let j=0;j<14;j++)r(left+28+j*55,269,11,4,'#ffefbf');
   r(left,532,768,44,'#e5d7be');
   for(let rail=0;rail<2;rail++){
    const x=left+18+rail*465,y=333+R()*39;
    r(x,y,256,4,'#856847');r(x,y,256,1,'#ffedc4');
    for(const u of [5,248])r(x+u,y,3,215-R()*19,'#6f583d');
    for(let k=0;k<9;k++){
     const u=x+22+26*k,F=78+R()*74;
     r(u,y,1.7,17,'#73502e');
     g.fillStyle=fabric[Math.floor(R()*fabric.length)];g.beginPath();
     for(let [a,b] of [[-17,24],[-6,15],[5,15],[16,22],[19,92],[13,99],[10,57],[11,F],[-12,F],[-10,53],[-14,98],[-20,94]])g.lineTo(u+a,y+b);
     g.fill();r(u-5,y+23,3,F-23,'#fff3d13b');r(u+9,y+26,3,F-26,'#140e1c46')
    }
   }
   r(left+294,287,186,262,'#4f443332');r(left+297,290,180,5,'#fcdfaa');
   r(left+320,357,39,127,'#eadac5');r(left+410,356,37,132,'#755641');
   r(left+300,482,180,48,'#94755a');r(left+300,482,180,3,'#ddc599')
  }
 });
 const silver=0xb0ada4,dark=0x413d38,metal=0x79736a;
 const half=2.34,shop=(49.58-3.54)/7,head=5.49;
 const pier=(x,w,front)=>{
  const depth=front-23.86;
  box(x,2.82,front-depth*.5,w,5.58,depth,pale,granite,2.72,2.72);
  box(x,.159,front-depth*.5,w+.038,.275,depth+.036,0x7e7a74);
  if(abs(x)<4){
   const s=Math.sign(x);
   box(s*(half+.013),2.806,25.02,.06,5.43,1.195,0x6d6a67,granite,2.72,2.72);
   panel(s*(half+.057),2.814,front+.004,.031,5.31,0,0x918a7e)
  }
 };
 for(const s of [-1,1]){
  pier(s*(half+.484),.968,25.631);
  for(let j=0;j<3;j++)pier(s*(j+1.5)*shop,.714,24.64)
 }
 box(0,.077,25.033,2*half,.065,1.26,0x857f75);
 box(0,5.593,24.936,6.59,.285,1.412,pale,granite,2.72,2.72);
 // An open view down the public passage through the glazed entry.
 // Keep the pavement and the door plane in front of the retail plinth.
 panel(0,2.79,24.43,4.693,5.408,0,white,passage,.543,1,.228);
 // The interior bridge is visible behind the upper glazing.
 box(0,3.385,24.519,4.746,.32,.135,0x746957);
 box(0,3.562,24.527,4.746,.044,.14,silver);
 box(0,4.156,24.542,4.746,.041,.066,silver);
 for(let i=-4;i<=4;i++)box(i*.534,3.849,24.533,.018,.588,.044,silver);
 box(0,3.214,24.532,4.728,.02,.13,white,opal);
 panel(0,2.79,24.793,4.677,5.411,0,white,reflection);
 for(let i=-3;i<=3;i++){
  const x=half*i/3;
  box(x,(head+2.04)/2,24.827,.019,head-2.04,.087,dark);
  for(const y of [2.13,3.235,4.344,5.358]){
   for(const dx of [-.042,.042])if(abs(x+dx)<half){
    box(x+dx,y,24.855,.082,.021,.047,metal);
    box(x+dx*1.71,y,24.887,.033,.044,.024,silver)
   }
  }
 }
 for(const y of [3.259,4.362])box(0,y,24.813,4.675,.014,.026,dark);
 // Brushed steel lintel and sliding leaves with two rows of marker dots.
 box(0,2.037,24.882,4.677,.13,.208,silver);
 box(0,1.976,24.875,4.68,.022,.231,dark);
 for(const s of [-1,1]){
  for(let i=1;i<=3;i++)box(s*half*i/3,1.04,24.859,.023,1.874,.068,metal);
  box(s*.011,1.04,24.918,.016,1.874,.043,silver);
  box(s*1.17,.139,24.907,2.337,.047,.073,metal);
  box(s*.782,1.041,24.902,.098,.094,.024,0xb3aa82)
 }
 for(const y of [.872,.919])for(let j=-36;j<=36;j++)panel(j*.063,y,24.955,.03,.014,0,0xeae8da);
 // A shallow horizontal canopy. Its edge stays above the approach and
 // leaves the full width of the existing pedestrian trigger accessible.
 box(0,2.812,25.58,4.694,.267,1.146,bronze);
 box(0,2.939,25.58,4.743,.056,1.219,edge);
 box(0,2.702,25.605,4.713,.051,1.151,0x262728);
 for(let i=-5;i<=5;i++)box(i*.425,2.67,25.623,.014,.026,1.04,metal);
 for(let i=-2;i<=2;i++)box(i*.845,2.659,25.687,.157,.031,.087,white,opal);
 const mark=surface('maru-station-mark',512,96,(g,w,h,r)=>{
  r(0,0,w,h,'#393633');
  g.textAlign='center';g.textBaseline='middle';
  g.font='600 69px "Noto Serif CJK JP",serif';g.fillStyle='#fff4e1';g.fillText('丸 ビ ル',256,46,435)
 });
 panel(0,2.816,26.164,1.22,.213,0,white,mark);
 for(const s of [-1,1]){
  // Pale planters sit in the corners, outside the 7 m crossing width.
  const x=s*2.112;
  box(x,.277,25.222,.406,.326,.49,0xe5decd);
  box(x,.435,25.222,.444,.049,.517,0xf5f0dc);
  for(let j=0;j<9;j++){
   const h=.18+.293*(.5+.5*cos(j*2.77)),a=2.4*j;
   beam([x,.44,25.22],[x+.17*cos(a),.44+h,25.22+.18*sin(a)],.116,[0x38502c,0x606f31,0x819348][j%3])
  }
  // Shop 05 (north) and 04 (south) flank the public aisle on the 1F plan.
  const label=surface(s>0?'maru-conte':'maru-muse',512,128,(g,w,h,r)=>{
   r(0,0,w,h,s>0?'#483330':'#1e1d1b');g.textAlign='center';g.textBaseline='middle';
   g.font=s>0?'75px sans-serif':'bold 58px serif';g.fillStyle='#fff4d3';
   g.fillText(s>0?'conte':'MUSE',256,s>0?65:45);
   if(s<0){g.font='24px serif';g.fillText('de Deuxième Classe',256,95)}
  });
  panel(s*shop,2.848,24.344,shop+.034,5.37,0,white,shopfront,.499,1,s>0?.5:.001);
  panel(s*shop,2.848,24.439,shop+.034,5.37,0,white,reflection);
  box(s*shop,.162,24.437,shop,.152,.24,metal);
  box(s*shop,2.766,24.463,shop,.067,.128,bronze);
  box(s*shop,2.492,24.469,1.896,.486,.093,bronze);
  panel(s*shop,2.492,24.522,1.858,.462,0,white,label);
  for(let i of [-1,1]){
   box(s*shop+i*.926,1.218,24.501,.044,2.024,.077,metal);
   box(s*shop+i*.063,1.022,24.565,.031,.527,.064,silver)
  }
  for(let i=-3;i<=3;i++){
   const u=s*(shop+.928*i);
   box(u,2.882,24.459,.013,5.31,.024,metal);
   for(const y of [.31,2.36,3.615,4.91])box(u,y,24.486,.075,.033,.027,silver)
  }
 }
 solid(0,25.04,9.82,1.28)
}
function facadeTools(scene,block,kind,x,z,rotation,projectQuad){
 const root=new T.Group();root.name=titles[kind]?.[0]??kind;root.position.set(x,0,z);root.rotation.y=rotation;scene.add(root);
 const bins=new Map(),color=new T.Color(),co=cos(rotation),si=sin(rotation);
 function solid(a,b,w,d){block(x+a*co+b*si,z-a*si+b*co,abs(co)*w+abs(si)*d,abs(si)*w+abs(co)*d)}
 const quad=projectQuad?projectQuad(emit):emit;
 function emit(A,B,C,D,c,m=plain,u=1,v=1,u0=0,v0=0){
  if(!bins.has(m))bins.set(m,{p:[],c:[],uv:[],i:[]});
  const b=bins.get(m),k=b.p.length/3;color.set(c);
  for(const p of [A,B,C,D]){b.p.push(...p);b.c.push(color.r,color.g,color.b)}
  b.uv.push(u0,v0,u0+u,v0,u0+u,v0+v,u0,v0+v);b.i.push(k,k+1,k+2,k,k+2,k+3)
 }
 function panel(X,Y,Z,w,h,a,c,m=plain,u=1,v=1,u0=0,v0=0){
  const i=w*cos(a)/2,j=w*sin(a)/2,l=Y-h/2,r=Y+h/2;
  quad([X-i,l,Z+j],[X+i,l,Z-j],[X+i,r,Z-j],[X-i,r,Z+j],c,m,u,v,u0,v0)
 }
 function box(X,Y,Z,w,h,d,c,m=plain,u=0,v=0){
  const a=X-w/2,b=X+w/2,l=Z-d/2,r=Z+d/2,top=Y+h/2,base=Y-h/2;
  const f=v?h/v:1;
  for(const k of [-1,1]){
   panel(X,Y,Z+k*d/2,w,h,k>0?0:PI,c,m,u?w/u:1,f);
   panel(X+k*w/2,Y,Z,d,h,k*H,c,m,u?d/u:1,f)
  }
  quad([a,top,r],[b,top,r],[b,top,l],[a,top,l],c);
  quad([a,base,l],[b,base,l],[b,base,r],[a,base,r],c)
 }
 function beam(A,B,w,c){
  const start=new T.Vector3(...A),end=new T.Vector3(...B),dir=end.clone().sub(start).normalize();
  const dx=new T.Vector3(0,1,0);if(abs(dir.y)>.96)dx.set(1,0,0);
  dx.cross(dir).normalize().multiplyScalar(w*.5);
  const dy=dir.clone().cross(dx);let a=[],b=[];
  for(let [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
   const p=dx.clone().multiplyScalar(i).addScaledVector(dy,j);
   a.push(start.clone().add(p).toArray());b.push(end.clone().add(p).toArray())
  }
  for(let k=0;k<4;k++)quad(a[k],a[(k+1)%4],b[(k+1)%4],b[k],c)
 }
 function finish(){
  for(let [m,b] of bins){
   const g=new T.BufferGeometry();
   for(let [n,v,l] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(n,new T.Float32BufferAttribute(v,l));
   g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,m);mesh.castShadow=!m.transparent;mesh.receiveShadow=true;root.add(mesh)
  }
 }
 return {box,quad,beam,solid,panel,finish}
}
export function marunouchi(scene,block,kind,x,z,rotation=0,ground=.155){
 if(kind==='forum')return forum(scene,block,{facadeTools,surface,glass});
 const {box,quad,beam,solid,panel,finish}=facadeTools(scene,block,kind,x,z,rotation);
 const {slab,lathe,arch,display,wallLamps,door,opal}=frontage({box,quad,beam,panel},surface);
 const kit=kind==='kitte',shin=kind==='shin',dark=0x25323a,cream=0xe4dfd3,edge=0xaaa89e,gold=0xb49667,white=0xffffff;
 const face=(n,a,y,d,w,h,c,m=plain,u=1,v=1)=>panel(a*cos(n*H)+d*sin(n*H),y,d*cos(n*H)-a*sin(n*H),w,h,n*H,c,m,u,v);
 const pier=(n,a,y,d,w,h,t,c)=>box(a*cos(n*H)+d*sin(n*H),y,d*cos(n*H)-a*sin(n*H),n%2?t:w,h,n%2?w:t,c);
 function portal(top,trim,cap,style=kind){
  const h=top-1.7,classic=kind==='museum',metal=kit?0x72848b:0x58432e;
  // Recessed vestibule with projecting fascia, lit soffit and glazed double doors.
  if(classic)panel(0,h/2+.1,24.98,8.86,h,0,white,glass('post'),.75,.5);
  for(const t of [-1,1]){
   const x=4.73*t;
   if(kit){
    slab(x,top*.5,25.08,.68,top,1.25,.21,white,masonry(false),3.5,2);
   }else{
    lathe(x,25.12,[[.12,.48],[.45,.48,metal],[.53,.39,gold],[.67,.33,trim],[top-.54,.28,trim],[top-.44,.36,gold],[top-.24,.43,trim],[top,.43,metal]],10);
   }
   for(let j=0;j<3;j++)beam([x+t*(.15+j*.13),.46,25.58],[x+t*(.15+j*.13),h,25.58],.063,metal)
  }
  door(0,25.29,0,8.64,h);
  wallLamps(0,25.29,0,4.23,h*.69);
  slab(0,top-.82,25.1,9.84,1.7,1.06,.41,cap);
  panel(0,top-.82,25.645,8.34,1.54,0,white,plaque(style));
  slab(0,top+.08,25.09,11.24,.24,2.13,.59,trim);
  slab(0,h+.05,25.54,10.57,.12,1.57,.48,metal);
  box(0,h-.03,25.97,9.26,.042,.13,white,opal);
  for(let n=-4;n<=4;n++){
   beam([n*1.06,h-.024,24.31],[n*1.06,h-.024,26.22],.076,metal);
   if(n%2)box(n*1.06,h-.053,25.52,.27,.041,.25,white,opal)
  }
  for(const d of [24.6,25,25.4,25.8])beam([-5,d===24.6?h+.22:h+.13,d],[5,d===24.6?h+.22:h+.13,d],.07,trim);
  if(classic)arch(0,top+.06,24.64,0,5.07,1.33,.24,.56,trim,16);
  solid(0,25.04,9.82,1.28)
 }
 // Shin-Marunouchi: east faces Tokyo Station, south faces Gyoko-dori.
 // Exterior framework and the east–west passage. Entry and passage axes follow the official access plan.
 // https://www.mjd.co.jp/projects/29049/
 // https://www.kikukawa.com/product/shinmarunouchi-building/
 // The street nameplates are scaled wayfinding aids, not surveyed signs.
 function shinFront(n,depth){
  const bronze=0x433e3a,joint=0x211f1f,lip=0x9b9285;
  const band=(u,y,d,w,h,t,c)=>pier(n,u,y,depth+d,w,h,t,c);
  const plate=surface('shin-bay-title',1024,162,(g,w,h,r)=>{
   r(0,0,w,h,'#242524');r(0,0,w,3,'#81796b');r(0,h-4,w,4,'#6b6156');
   g.textBaseline='middle';g.fillStyle='#f4ebd9';g.font='bold 83px "Noto Sans CJK JP",sans-serif';
   g.fillText('新丸ビル',46,84,341);r(424,37,2,88,'#968a74');
   g.font='bold 43px sans-serif';g.fillText('SHIN-MARUNOUCHI',468,58,521);
   g.font='37px sans-serif';g.fillText('B U I L D I N G',469,110,513)
  });
  if(n%2){
   // No nameboards across piers. The display bay is 4.48 wide and the
   // horizontal spandrel starts at y=5.485; the rail stays below it.
   const u=-2.24;
   band(u,4.92,.016,3.72,.68,.62,bronze);
   band(u,4.56,.055,3.74,.05,.73,lip);
   face(n,u,4.92,depth+.344,3.53,.588,white,plate);
   return
  }
  // The conference facility map locates the east/west through-entrance
  // south of the building centre, not in the central display bay. The
  // existing world lot transforms this shared offset to z=-102.1176.
  // The passage is modelled behind the glass rather than painted on a door.
  const u=n===0?-8.96:8.96,edge=2.205,back=.12;
  const frosted=surface('shin-quiet-glazing',640,480,(g,w,h,r)=>{
   const t=g.createLinearGradient(0,0,0,h);
   ['#6b807e','#657372','#b7b5a4','#4e5350','#2d302e'].forEach((c,i)=>t.addColorStop(i/4,c));r(0,0,w,h,t);
   r(0,66,w,7,'#e3dcc385');r(0,319,w,4,'#e3e3cd75');
   for(let j=0;j<10;j++){r(64*j,0,3,h,'#292b28');r(64*j+3,0,2,h,'#e3e5d44f')}
   for(let j=0;j<5;j++)r(29+128*j,13,6,423,'#c5d1c13a');
  });
  const floor=0xa9967c,stone=0x92816d;
  for(let i=-5;i<5;i++){
   const l=Math.max(i*4.48,n===2?-19.0:-25),r=Math.min((i+1)*4.48,n===0?19.0:25);
   if(r-l<.03)continue;
   for(const [a,b] of [[l,Math.min(r,u-edge)],[Math.max(l,u+edge),r]]){
    if(b-a<.03)continue;const x=(a+b)/2,w=b-a;
    band(x,2.88,-.68,w,5.72,1.0,0x41443f);
    face(n,x,2.88,depth-.15,w,5.64,white,frosted,w/3.2,1);
    for(const t of [a,x,b])band(t,2.84,-.08,.065,5.67,.12,joint);
    for(const y of [.18,2.66,5.62])band(x,y,.012,w,.11,.17,bronze)
   }
  }
  // Clear sliding leaves at the central opening, with no column or solid
  // shop texture across the pedestrian path. The other leaves are parked.
  for(const s of [-1,1]){
   band(u+s*(edge+.055),2.84,back,.21,5.69,.73,bronze);
   band(u+s*(edge-.42),1.25,back,.073,2.5,.12,joint);
   band(u+s*(edge-.86),1.25,back,.073,2.5,.12,joint);
   band(u+s*(edge-.43),1.26,back-.075,.75,2.51,.08,0x80918c);
  }
  band(u,2.56,back,4.52,.13,.15,joint);
  face(n,u,3.15,depth+back,4.35,1.02,white,frosted);
  band(u,3.76,back,4.59,.31,.38,bronze);
  band(u,3.76,back+.26,4.01,.66,.09,bronze);
  face(n,u,3.76,depth+back+.32,3.87,.595,white,plate);
  band(u,4.3,back+.65,4.68,.13,1.46,bronze);
  // Recessed west vestibule: the real portal has bronze steel frames,
  // stone floor, pendant lighting and repeated arches behind the threshold.
  band(u,.305,-6.72,4.46,.1,13.7,0xc1ac8d);
  band(u,4.65,-6.72,4.46,.15,13.7,0xe7d7b6);
  for(const s of [-1,1])band(u+s*2.26,2.42,-6.72,.1,4.84,13.7,0x8d7b65);
  const pt=(v,y,d)=>[v*cos(n*H)+(depth+d)*sin(n*H),y,(depth+d)*cos(n*H)-v*sin(n*H)];
  for(const d of [-1.1,-3.8,-6.45,-9.1,-11.75]){
   for(const s of [-1,1])band(u+s*2.1,1.43,d,.2,2.87,.22,bronze);
   for(let i=0;i<14;i++){
    const a=i*PI/14,b=(i+1)*PI/14;
    beam(pt(u+2.1*cos(a),2.86+1.27*sin(a),d),pt(u+2.1*cos(b),2.86+1.27*sin(b),d),.114,bronze)
   }
   for(const s of [-1,1]){
    const v=u+s*.97;beam(pt(v,4.5,d),pt(v,3.58,d),.035,joint);
    band(v,3.32,d,.18,.47,.18,0xffefc8)
   }
  }
  face(n,u,2.39,depth-13.7,4.45,4.78,white,frosted);

 }
 if(kind==='museum'){
  // L-shaped three-storey brick frontage and a steep hipped slate roof.
  const red=0x964632,stone=0xe1cdb0,slate=0x344149;
  function wing(X,Z,w,d){
   const a=X-w/2,b=X+w/2,l=Z-d/2,r=Z+d/2;
   solid(X,Z,w+.42,d+.42);
   box(X,7.36,Z,w,14.52,d,white,masonry(true),6.5,4.45);
   for(let y of [.62,5.06,9.58,14.36])box(X,y,Z,w+.41,y<1?1:.23,d+.41,stone);
   box(X,14.62,Z,w+.78,.32,d+.78,slate);
   const W=w>d?4:5.2,D=w>d?5.2:4;
   const A=[a,14.77,r],B=[b,14.77,r],C=[b,14.77,l],E=[a,14.77,l],F=[a+W,19,r-D],G=[b-W,19,r-D],I=[b-W,19,l+D],J=[a+W,19,l+D];
   quad(A,B,G,F,slate);quad(B,C,I,G,slate);quad(C,E,J,I,slate);quad(E,A,F,J,slate);quad(F,G,I,J,0x1d272e);
   for(let i of [-1,1])for(let j of [-1,1]){
    box(X+i*(w/2-.19),7.48,Z+j*(d/2-.19),.78,14.48,.78,red);
    for(let n=0;n<15;n++)box(X+i*(w/2-.19),.98+n*.91,Z+j*(d/2-.19),.88,.32,.93,stone)
   }
   for(let n=0;n<4;n++){
    const width=n%2?d:w,depth=(n%2?w:d)/2,nx=sin(n*H),nz=cos(n*H),N=Math.floor(width/3.55);
    for(let j=0;j<N;j++){
     const u=(j-(N-1)/2)*width/N,cx=X+nx*(depth+.044)+nz*u,cz=Z+nz*(depth+.044)-nx*u;
     for(let k=0;k<3;k++){
      if(k===0&&n===0&&X===0&&abs(u)<5.65)continue;
      const y=2.88+k*4.43;
      panel(cx,y,cz,1.87,3.23,n*H,white,museumWindow());
      if(k===0&&(n===0||n===1)){
       arch(cx,y+.824,cz,n*H,.759,.71,.15,.14,stone,8);
       for(let t of [-1,1]){
        const ux=cx+t*.835*nz,uz=cz-t*.835*nx;
        beam([ux,y-1.51,uz],[ux,y+.85,uz],.137,stone)
       }
      }
      box(cx,y-1.59,cz,n%2?.52:2.17,.163,n%2?2.17:.52,stone)
     }
    }
   }
  }
  // The vertical limb of the L runs along the east (station) side.
  // Its counterpart to the west is the open garden, facing the clock.
  wing(15.8,-17.04,17.8,54.66);wing(0,17.45,49.8,14.32);
  for(let t of [-1,1]){
   for(let j=0;j<3;j++){
     const u=t*(5.2+j*7.1);
     box(u,16,21.67,2.05,2.24,2.42,slate);
     panel(u,16.08,22.9,1.33,1.89,0,white,museumWindow());
     for(let s of [-1,1])beam([u+s*1.23,16.72,22.86],[u,17.83,22.86],.22,stone);
     box(u+1.45,18.44,15.9,1.3,5.3,1.68,red);
     box(u+1.45,21.05,15.9,1.67,.38,1.97,stone)
   }
   beam([t*5.3,14.83,24.86],[0,18.67,24.86],.36,stone)
  }
  quad([-5.1,14.73,24.69],[5.1,14.73,24.69],[.01,18.44,24.69],[-.01,18.44,24.69],white,masonry(true),1.72,.74);
  panel(0,16.21,24.72,1.6,2.11,0,white,museumWindow());
  portal(4.94,stone,0x462e21);
  museumGarden({quad,solid},surface,ground);
 }else{
  const stone=kit?0xe9e7dd:shin?0x554e4a:0xc8a586;
  const trim=kit?0xbfc1bc:shin?0x302e29:0x967758;
  const low=kit?23.82:shin?20.84:28.92;
  const mat=glass(shin?'bronze':'sky');
  // The northern six local metres of Shin-Maru are open underneath the
  // podium. The front piers and physical walls are registered by shinNorth.
  const cut=shin?6:0;
  solid(-cut/2,-.56,50.66-cut,50.46);
  const merchandising=kind==='maru'?(side,point,k)=>side===0&&abs(point[0])<10?2:(k*3+side)%5:kit?1:shin?2:0;
  // East/west faces are drawn by shinFront; the north face belongs to
  // shinNorth. Preserve the six-unit recess introduced in v28 AND the
  // southern offset of the public east–west passage introduced in v27.
  display(-cut/2,-.56,49.58-cut,49.26,5.8,merchandising,shin?[3]:null);
  if(shin){for(const [a,b] of [[-25.06,-11.165],[-6.755,25.06-cut]])slab((a+b)/2,.33,-.56,b-a,.43,49.7,.42,trim)}
  else slab(0,.33,-.56,50.12,.43,49.7,.56,trim);
  const floors=kit||shin?4:6,step=(low-5.76)/floors;
  slab(0,(5.76+low)*.5,-.56,50,low-5.76,49.62,.69,kit?white:stone,masonry(false),6.25);
  for(let n=0;n<4;n++){
   const centre=n%2?25:n===0?24.25:25.37;
   for(let i=-5;i<=5;i++){
    const u=i*4.48;
    // The Maru Building has a separate set of ground-level piers on this face.
    const arcade=shin&&(n===1||n===0&&i===5||n===2&&i===-5);
    if(!arcade&&(n!==0||shin||(abs(i)>0&&kind!=='maru'))){
     const X=u*cos(n*H)+(centre-.096)*sin(n*H),Z=(centre-.096)*cos(n*H)-u*sin(n*H);
     if(!shin&&n===0&&abs(i)===1)continue;
     if(shin&&n%2===0&&i===(n===0?-2:2))continue;
     if(kit||n!==0){
      pier(n,u,2.97,centre-.096,kit?.58:.77,5.82,.76,stone);
      pier(n,u,.57,centre-.096,kit?.71:.92,.88,.9,trim);
      if(n===0)for(let h of [1.03,2.34,3.71,5.04])pier(n,u,h,centre-.096,.6,.039,.78,trim)
     }else{
      lathe(X,Z,[[.14,.53],[.53,.53,trim],[.64,.45,gold],[.74,.38,trim],[4.43,.345,stone],[4.58,.47,trim],[5.72,.51,stone]],8);
     }
    }
    if(!kit)pier(n,u,(low+5.7)*.5,centre+.18,shin?.49:.94,low-5.58,.61,stone)
   }
   for(let i=0;i<floors;i++){
    let y=5.76+step*(i+.5);
    if(kit){
     for(let j=-6;j<=6;j++){
      if(n===0&&i===3&&j===0)continue;
      face(n,j*3.8,y,centre+.035,3.19,2.88,white,glass('post'),.25,.5);
      pier(n,j*3.8,y-1.47,centre+.095,3.49,.115,.19,0x949696)
     }
    }else{
     face(n,0,y,centre+.052,48.72,step*.82,white,mat,3.125,.25);
     pier(n,0,y-step*.43,centre+.11,49,.31,.35,trim)
    }
   }
   if(shin&&n===0)for(let k=-5;k<5;k++){
    if(k===-3||k===-2||k>=2)continue;
    const U=(k+.5)*4.48;
    for(let t of [-1,1])beam([U+t*1.83,3.24,centre+.12],[U+t*1.11,4.5,centre+1.04],.094,gold)
   }
   if(shin){
    // 31 m at the existing 1.49 vertical scale (roof incl. plant ~197.5 m).
    // https://www.jssi.or.jp/bussiness/shuppan_detail/kaishiback/57-seishinshokai-shinmarubuild.pdf
    // https://office.mec.co.jp/search/detail/011402/
    for(let i=-5;i<=5;i++){
     const u=i*4.48;
     for(const sign of [-1,1])pier(n,u+sign*.239,(low+5.7)/2,centre+.489,.046,low-5.68,.097,0x89837b);
     if(n!==1&&!(n===0&&i===5||n===2&&i===-5)&&(n%2||i!==(n===0?-2:2)))for(const sign of [-1,1])pier(n,u+sign*.336,3.26,centre+.306,.045,4.42,.078,0x91877d)
    }
    for(const y of [5.69,low-.15]){
     for(const dy of [-.203,.203])pier(n,0,y+dy,centre+.581,49.24,.064,.099,0x8b847c);
     for(let j=-21;j<=21;j++)pier(n,j*1.12,y,centre+.551,.045,.391,.134,trim)
    }
    shinFront(n,centre)
   }else if(n%2&&kind==='maru'){
    // Fit a single nameplate between the piers, below the horizontal
    // stone course. Keep the south-west approach to Marucube clear.
    const u=n===1?-2.24:2.24;
    pier(n,u,4.92,centre+.016,3.68,.78,.62,trim);
    face(n,u,4.92,centre+.344,3.52,.69,white,plaque(kind))
   }else if(n%2){
    pier(n,0,5.43,centre+.12,9.82,1.91,.69,trim);
    face(n,0,5.43,centre+.483,9.45,1.88,white,plaque(kind))
   }
  }
  for(let h of [5.69,low-.15])slab(0,h,-.56,51.08,.41,50.62,.91,stone);
  if(kit){
   panel(0,low-step*.5,24.33,3.57,3.57,0,white,stationClock());
   panel(0,low+1.15,24.37,9.18,1.92,0,white,plaque('post'));
   box(0,low+1.15,24.16,9.36,2,.36,stone);
   for(let t of [-1,1]){
    box(15.75*t,4.18,24.15,9.54,1.92,.48,0x2a3031);
    panel(15.75*t,4.18,24.618,8.96,1.72,0,white,plaque(t<0?'post':'kitte'))
   }
  }else{
   // Set-back terrace parapets on the bronze building; lintel arcade on the ochre one.
   // The curved station-side terrace and handrail now follow shinNorth.
   if(!shin){
    box(0,low+.55,-.68,49.83,1.31,49,0x354047);
    box(0,low+1.21,-.68,50.03,.17,49.3,stone)
   }
   for(let t of [-1,1])for(let j=0;j<4;j++){
    const q=t*(6.72+4.48*j);
    if(shin){
     if(abs(q+8.96)<4.3||t===1&&j>=1)continue;
     slab(q,4.86,24.42,3.83,.31,2.28,.43,trim,plain,5,1);
     box(q,4.69,24.58,3.36,.063,1.67,white,opal)
    }else{
     if(kind!=="maru"||j>0)box(q,5.49,24.52,4.1,.16,.79,gold)
    }
   }
  }
  if(kind==='maru')stationEntrance({box,beam,panel,solid,opal});
  else if(!shin)portal(5.47,kit?0xb4bab9:gold,trim);
  if(shin)shinTower({box,panel,surface},low);
  else{
   const top=kit?113:114,W=kit?42:39.4,D=kit?36:34,dz=kit?-5.7:-2.8;
   const pitch=(top-low)/round((top-low)/3.81);
   box(0,(low+top)/2,dz,W,top-low,D,white,mat,W/2.88,pitch*4);
   for(let t of [-1,1]){
    const count=kit?17:13;
    for(let i=0;i<=count;i++){
     const u=i/count-.5;
     box(W*u,(top+low)/2,dz+t*D*.5,kit?.14:.61,top-low,.51,kit?edge:stone);
     box(t*W*.5,(top+low)/2,dz+D*u,.51,top-low,kit?.15:.58,kit?edge:stone)
    }
   }
   for(let y=low+pitch;y<top-.5;y+=pitch)box(0,y,dz,W+.29,kit?.17:.58,D+.29,trim);
   box(0,top,dz,W+.58,.68,D+.58,stone);box(0,top+1.94,dz,W-3,3.29,D-3,dark);
   for(let j=0;j<7;j++)box(0,top+.5+j*.49,dz,W-2.75,.132,D-2.75,edge)
  }
 }
 finish()
}
export {surface, plain, masonry, glass, facadeTools, stationClock, plaque};
