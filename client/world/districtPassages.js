// Free passages outside C10. Compare the three official station plans, not
// just ticket gate names, for the relationship of 7 to D1 and the B5 turn.
// https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_nijubashimae_all.jpg
// https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_otemachi_all.jpg
// https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_hibiya_all.jpg
// https://www.gyokochika.com/about/about.html
// A continuous B1 mesh. Lengths, height changes and finishes are approximations.
// The exhibition artwork is original, not a current exhibition schedule.
import {mita,mitaDZ} from '../sim/mitaSeam.js';
import {b5} from '../sim/links.js';
import {shinGyoko as shin} from './interiorConnections.js';
import {drawGyokoEast} from './gyokoEast.js';
import {drawGyokoWest} from './gyokoWest.js';
import {drawMaruGyoko} from './maruGyoko.js';
import {drawGyokoGallery} from './gyokoGallery.js';
import {drawHibiya} from './hibiyaHall.js';
import {drawB5} from './nijuSquare.js';
const {sin,cos,PI,abs}=Math,H=PI/2,S=[-1,1],white=0xffffff;
const main=3.25, branch=3.2, top=2.88, gallery=-288;
export function extendPassages({box,panel,beam,quad,block,horizontal:slab,inked,paving,light,dots,tactile,wall,oak},partial=false){
 const ink=0x232a31, steel=0x9fa7aa, glow=0xfffcdf,grey=0x656b70;
 const fabric=inked(480,384,(g,r)=>{
  const grad=g.createLinearGradient(0,0,0,384);
  ['#696765','#b8b5ac','#e4e2da','#d7d5cf','#a09f9b','#777978'].forEach((a,i)=>grad.addColorStop(i/5,a));
  r(0,0,480,384,grad);
  for(let i=0;i<5;i++){
   r(i*96,0,1.2,384,'#524e4c80');r(i*96+2,0,.75,384,'#fff9');
   for(let k=0;k<8;k++)r(i*96,48*k,96,1,'#41424140')
  }
  for(let k=0;k<1450;k++)r(k*137%480,k*k*47%383,2.2,1,'#77665111')
 });
 const ceiling=inked(256,256,(g,r)=>{
  r(0,0,256,256,'#d4d1c7');
  for(let j=0;j<32;j++)r(8*j,0,2.3,256,'#928f8b');
  r(0,0,256,2,'#6e706f');r(0,254,256,2,'#e2dfdb')
 });
 const boardCache=new Map();
 function graphic(lines,accent='#ffce44'){
  const name=JSON.stringify([lines,accent]);if(boardCache.has(name))return boardCache.get(name);
  const mat=inked(880,lines.length*137,(g,r,t)=>{
   for(let i=0;i<lines.length;i++){
    const [dir,ja,en,code='']=lines[i],y=i*137;
    r(0,y,880,137,'#192229');r(0,y,880,2,'#7c898e');r(0,y,9,137,accent);
    t(dir,63,y+68,82,84,accent,'center');
    const w=code?574:720;
    t(ja,126,y+48,54,w,'#ffffff');t(en,128,y+104,28,w,'#dde6e7');
    if(code){r(722,y+15,139,108,accent);t(code,792,y+69,54,126,'#182227','center')}
   }
  });boardCache.set(name,mat);return mat
 }
 function face(x,y,z,a,w,h,m,offset=.075){
  panel(x+sin(a)*offset,y,z+cos(a)*offset,w,h,a,white,m)
 }
 function board(x,z,a,w,rows,back,y=0,tint){
  const count=Math.max(rows.length,back?.length||0);
  w=Math.min(w,count>1?2.18:2.45);
  const side=abs(a)===H,h=w*.156*count,Y=y+2.98-h/2;
  box(x,Y,z,side?.14:w+.07,h+.06,side?w+.07:.14,ink,light);
  face(x,Y,z,a,w,h,graphic(rows,tint));
  if(back)face(x,Y,z,a+PI,w,h,graphic(back,tint));
  for(let d of S)box(x+d*cos(a)*w*.4,y+3.058,z-d*sin(a)*w*.4,.028,.141,.028,steel)
 }
 const north=['↑','三田線 大手町駅','Otemachi Sta.  /  Mita Line','I09'];
 const toC10=['↑','二重橋前駅','Nijubashimae Sta.','C10'];
 const hibiya=['↑','日比谷駅・有楽町駅','Hibiya  /  Yurakucho','I08'];
 const miyuki=['↑','行幸地下通路・東京駅','Gyoko Gallery  /  Tokyo Sta.','7'];
 const c10via=['↑','二重橋前駅・大手町駅','Nijubashimae / Otemachi','7'];
 const turn=(r,d)=>[d,...r.slice(1)];
 const tokyo=['↑','JR 東京駅・丸ノ内線','JR Tokyo Sta.  /  Marunouchi Line','M17'];
 const toHibiya=['↑','三田線 日比谷駅','Hibiya Sta.  /  Mita Line','I08'];
 // Stone tiles, bright ceiling wells and edge strips. Keep the yellow path
 // on the east side at both existing joints with the concourse.
 const start=mita.edge-mitaDZ;
 const strip=z=>2.48*Math.min(1,Math.max(0,(z-start)/10));
 function run(a,b){
  const n=Math.ceil((b-a)/5),d=(b-a)/n;
  for(let i=0;i<n;i++){
   const z=a+d*(i+.5),feature=z<-347||z>271;
   slab(0,0,z,6.5,d,feature?0xf5efe5:0xfafafa,paving,1.13,d/5.76);
   slab(0,3.12,z,6.5,d,feature?0xf8f7f4:0xe9ebe9,ceiling,3.5,d/2.4,true);
   // Ease the centre strip out to the east side, matching I09 at the joint.
   const x0=strip(z-d/2),x1=strip(z+d/2);
   quad([x1-.16,.014,z+d/2],[x1+.16,.014,z+d/2],[x0+.16,.014,z-d/2],[x0-.16,.014,z-d/2],white,tactile,1,d/.32);
   for(let s of S){
    const x=s*(feature?1.28:2.04);
    slab(x,3.097,z,.36,d,ink,light,1,1,true);
    slab(x,3.09,z,.241,d-.11,feature?0xfff5dc:0xfbffff,light,1,1,true);
    slab(s*2.914,.006,z,.15,d,grey,paving,.08,1);
    if(i%3===0)slab(0,.004,z,6.5,.11,0x7b8084,paving,1,.06)
   }
   if(i%3===1)box(0,3.064,z,6.5,.103,.14,grey)
  }
 }
 function edge(s,a,b){
  const n=Math.ceil((b-a)/9.6),d=(b-a)/n;
  for(let i=0;i<n;i++){
   const z=a+d*(i+.5),v=z>125&&z<285,w=s*main;
   panel(w,1.56,z,d,3.12,-s*H,white,v?wall:fabric,d/4.8);
   panel(w-.02*s,.117,z,d,.234,-s*H,ink,light);
   panel(w-.021*s,2.935,z,d,.27,-s*H,0x475055,light);
   panel(w-.024*s,2.775,z,d,.058,-s*H,z<-300||z>285?0x3278ac:0x128c79,light);
   if(i%3===0){
    box(w-s*.10,1.55,z,.215,3.1,.48,0xa2a29d);
    panel(w-s*.212,1.55,z,.41,3.09,-s*H,0xb6b8b5,fabric,.1,1);
    block(w-s*.10,z,.215,.48)
   }else if(i%3===1){
    box(w-s*.07,1.26,z,.151,2.5,1.48,0x585f66);
    for(let f of S){panel(w-s*.15,1.26,z+f*.358,.703,2.43,-s*H,0x92999c,light);
     box(w-s*.181,.98,z+f*.107,.058,.224,.05,ink)}
    block(w-s*.084,z,.19,1.48);
   }else if(s>0||abs(z-b5.metro.z)>4){
    const m=z>300?toHibiya:z>50?hibiya:north;
    // Looking at the east wall (+x), Hibiya (+z) is on the right.
    face(w,1.53,z,-s*H,2.65,.414,graphic([turn(m,(z<0?-s:s)>0?'→':'←')]))
   }
  }
 }
 const b5Z=b5.metro.z;
 run(start,-265);
 edge(-1,start,-265);edge(1,start,gallery-branch);edge(1,gallery+branch,-265);
 slab(2.48,.027,gallery,.63,.64,white,dots,2,2);
 slab(2.94,.022,gallery,.62,.32,white,dots,2,1);
 const twoWay=[north,turn(miyuki,'→')];
 board(0,-279,0,3.1,twoWay,[toC10,hibiya]);
 board(0,-298,PI,3.1,[toC10,turn(miyuki,'←')],[north,['↑','行幸通り方面改札','Gyoko-dori Gate','D1']]);
 // Side facilities are landmarks on the free passage. They are not portals.
 for(const [s,z,ja,en,n] of [[1,-310,'行幸通り','Gyoko-dori Ave.','D1'],[-1,-321,'大手濠','Otemachi','D2'],[-1,201,'日比谷通り','Hibiya-dori','B6']]){
  if(partial&&z>0)continue;
  panel(s*3.18,1.36,z,4.28,2.72,-s*H,0x41505a,light);
  for(let d of [-1.5,-.5,.5,1.5]){
   panel(s*3.15,1.23,z+d, .96,2.42,-s*H,0x536069,wall,.52,1);
   panel(s*3.13,1.1,z+d,.935,.083,-s*H,0xe8edf2,light)
  }
  face(s*3.18,2.44,z,-s*H,2.45,.38,graphic([['',ja,en,n]]));
 }
 if(partial)return;
 run(50,330);
 edge(-1,50,330);edge(1,50,b5Z-2);edge(1,b5Z+2,330);
 board(0,61,PI,3.6,[hibiya],[toC10]);
 for(const z of [149,204,249,289])board(0,z,PI,3.4,[hibiya],[toC10]);
 // East side of Hibiya-dori. Coming south from C10, turn left at B5
 // before B6. Retain visibility of the stair and escalators through the door.
 const square=['←','丸の内二重橋ビル','Marunouchi Nijubashi Bldg.','B5'];
 board(0,b5Z-5.25,PI,3.42,[square,hibiya],[toC10]);
 board(0,b5Z+5.25,0,3.42,[turn(square,'→'),toC10],[hibiya]);
 drawB5({box,panel,beam,quad,block},main,b5Z,true);
 slab(2.48,.021,b5Z,.64,.64,white,dots,2,2);
 slab(3.04,.018,b5Z,.77,.32,white,dots,2,1);
 for(const s of S)box(main-.09,1.56,b5Z+s*2.06,.18,3.12,.12,0x736757);
 drawHibiya({box,panel,beam,quad,block,slab,inked,paving,light,dots,tactile,wall,ceiling});
 // Stair at exit 7. Eighteen 16 cm risers, continuous camera envelope.
 const kit={box,panel,beam,quad,block,slab,inked,paving,light,dots,tactile,wall,ceiling,board,oak};
 drawGyokoWest(kit);
 board(2.91,gallery,-H,4.4,[miyuki]);
 board(11.5,gallery,H,3.13,[turn(toC10,'←'),turn(north,'→')],[tokyo,['↑','行幸地下ギャラリー','Gyoko Underground Gallery','']],top);
 // Four original seasonal prints behind glass. Reflections and the strips
 // of light are drawn on the print so the CPU renderer sees the same cases.
 const prints=[
  ['霞','#db9e92','#ffe3c3','#a36a62','#4b494e'],['潮','#3f7484','#badecf','#457678','#203d47'],
  ['秋','#c2814b','#f7daaa','#9c4529','#4f3634'],['雪','#7f8e9f','#d0d8e0','#8b9da6','#263847']
 ].map(([name,sky,haze,first,last],i)=>inked(640,422,(g,r,t)=>{
  r(0,0,640,422,'#e8e1d2');const gradient=g.createLinearGradient(0,35,30,344);
  gradient.addColorStop(0,sky);gradient.addColorStop(1,haze);
  r(34,31,572,320,gradient);
  g.fillStyle=i===2?'#a82f1f':'#fff0c9';g.beginPath();g.arc(152+100*i,123,53,0,2*PI);g.fill();
  for(let j=0;j<3;j++){
   g.beginPath();g.moveTo(34,351);
   for(let x=34;x<=606;x+=4){
    g.lineTo(x,179+52*j+39*sin(x*.012+i+j*1.8)+15*cos(.023*x+i*j)+4*sin(x*.172))
   }
   g.lineTo(606,351);g.fillStyle=[haze,first,last][j];g.fill()
  }
  for(let j=0;j<13;j++)r(34,304+3.63*j,572,1.9,haze+'46');
  t(name,39,385,31,55,'#2f3641');t('MARUNOUCHI     /     TOKYO     '+('0'+(i+1)),102,386,13,408,'#394351');
  r(562,371,26,27,'#af4c37');r(0,0,640,37,'#fff8ca33')
 }));
 drawGyokoGallery({...kit,prints});
 drawMaruGyoko(kit);
 drawGyokoEast(kit);
 for(let x of [28,86,156,191])board(x,gallery,-H,3.34,[tokyo],[c10via],top);
 const toMaru=['↑','丸ビル B1','Marunouchi Bldg.',''];
 const toShin=['↑','新丸ビル B1','Shin-Marunouchi Bldg.',''];
 board(shin.x-4.18,gallery,-H,3.37,[turn(toShin,'←'),turn(toMaru,'→')],[c10via],top);
 board(shin.x+4.18,gallery,H,3.37,[turn(toMaru,'←'),turn(toShin,'→')],[tokyo],top);
 board(shin.x,gallery-6.1,0,3.8,[toShin],[toMaru],top);
 board(shin.x,gallery+5.98,PI,3.8,[toMaru],[toShin],top);
}
