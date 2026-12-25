import {canvasTexture} from '../render/texture.js';
// C10 二重橋前〈丸の内〉 — island platform, looking along the Chiyoda Line.
// Plan & directions: https://www.tokyometro.jp/station/toppdf/nijubashimae.pdf#page=3
// Finishes and former stairwell: 交建設計「東京メトロ 千代田線 二重橋前駅」
// Doors & station names: https://ekimeguri.com/lines/private-kanto/metro-chiyoda/10.html
// Interpretive dimensions, not a surveyed station plan. All textures drawn here.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {gates} from '../sim/access.js';

const {PI,abs,sin,cos}=Math, H=PI/2, X=-13, Z=-139.5;
const white=0xffffff, lamp=0xfffef7, coal=0x262932, steel=0x84929d, edge=0x596169;
const sides=[-1,1];
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};
 function text(v,x,y,size,width,color='#1b2941',align='center'){
  g.font='600 '+size+'px Arial, "Yu Gothic", sans-serif';
  g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.fillText(v,x,y,width)
 }
 function grad(a,b,c,d,...colors){
  const t=g.createLinearGradient(a,b,c,d);
  colors.forEach((v,i)=>t.addColorStop(i/(colors.length-1),v));
  return t
 }
 draw(g,rect,text,grad);
 const map=canvasTexture(c);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true})
}
function roundel(g,t,x,y,n,r){
 g.fillStyle='#fff';g.strokeStyle='#00a27c';g.lineWidth=r*.235;
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();g.stroke();
 t('C',x,y-r*.4,r*.7,r);t(n,x,y+r*.3,r*.82,r*1.36)
}
function station(){
 return paint(1024,256,(g,r,t)=>{
  r(0,0,1024,256,'#fffffa');roundel(g,t,115,113,'10',82);
  t('二重橋前〈丸の内〉',590,74,90,757);
  t('にじゅうばしまえ〈まるのうち〉',590,144,38,693);
  t('Nijubashimae 〈Marunouchi〉',590,195,46,742);
  r(0,239,1024,17,'#009f79')
 })
}
function platformSign(west){
 return paint(960,176,(g,r,t)=>{
  r(0,0,960,176,'#213049');r(west?819:7,7,134,162,'#fbfcff');t(west?'2':'1',west?886:75,96,148,138);
  roundel(g,t,west?769:191,49,'10',34);roundel(g,t,west?769:191,130,west?'20':'01',34);
  t(west?'大手町・北千住・綾瀬・北綾瀬方面':'霞ケ関・代々木上原・伊勢原方面',west?376:586,50,56,697,'#fffef8');
  t(west?'for Otemachi, Kita-senju, Ayase & Kita-ayase':'for Kasumigaseki, Yoyogi-uehara, Isehara',west?376:586,103,31,696,'#ffffff');
  t(west?'JR常磐線直通　Thru to JR Joban Line':'小田急線直通　Thru to Odakyu Line',west?378:582,148,28,673,'#f9fbff')
 })
}
function gateSign(north){
 return paint(1024,176,(g,r,t)=>{
  r(0,0,1024,176,'#ffda32');r(0,0,1024,5,'#f5ea96');
  t('↑',89,79,149,153);t('出口',225,61,62,137);t('Exit',225,127,43,128);
  r(323,22,3,130,'#273138');
  t(north?'東京駅方面改札':'皇居・二重橋方面改札',673,59,67,640);
  t(north?'Tokyo Station Gate':'Imperial Palace Gate',673,127,40,620)
 })
}
function finishes(){
 let state=810;
 const R=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const paving=paint(1200,600,(g,r,t,grad)=>{
  r(0,0,1200,600,'#787875');
  for(let i=0;i<20;i++)for(let j=0;j<10;j++){
   const v=177+Math.floor(R()*12);
   r(i*60+.5,j*60+.5,59,59,'rgb('+v+','+(v+1)+','+(v+1)+')');
   r(i*60+1,j*60+1,58,1,'#ffffff38');
   if((i>=6&&i<=8||i>=11&&i<=13)&&j<=2&&(i+j)%2===0)
    r(i*60+.5,j*60+.5,59,59,'#454446')
  }
  for(let i=0;i<38000;i++)r(R()*1200,R()*600,1.4,1.1,i%2?'#131d252a':'#ffffff46');
  for(const x of [52,197,340,512,688,860,1003,1148]){
   r(x-55,0,110,600,grad(x-55,0,x+55,0,'#fffffb00','#fffffb69','#fffffb00'))
  }
  for(const x of [0,946]){
   r(x,0,254,600,'#43454e6a');
   r(x,0,254,600,grad(x,0,x+254,0,'#1a253057','#ffffff17','#19232b38'))
  }
  r(0,0,1200,600,grad(0,0,1200,0,'#16202990','#dddcd600','#4854651a','#dddcd600','#16202990'))
 });
 const dots=paint(128,128,(g,r)=>{
  r(0,0,128,128,'#926d1f');r(1,1,126,126,'#f3b634');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   for(const k of [2,0]){
    g.fillStyle=k?'#b9771c':'#ffdf63';g.beginPath();g.arc(13+i*25+k,13+j*25+k,7,0,PI*2);g.fill()
   }
  }
 });
 const roof=paint(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,512,0,'#a9acac','#d4d5d1','#dfdfda','#cdcdca','#aeaead'));
  for(let i=0;i<5;i++){
   r(i*102.4,0,1,512,'#82857f');
   r(0,i*102.4,512,1,'#858781')
  }
  r(83,32,106,48,'#757a80');
  for(let i=0;i<9;i++)r(85,34+i*5,102,2,'#b8b9b9');
  r(238,282,94,65,'#8a8983');r(239,283,92,63,'#d5d6d4')
 });
 const wood=paint(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,512,0,'#fed7ae','#b38665','#a47a58','#bc926f','#ffdfbf'));
  for(let j=0;j<3500;j++)r(R()*512,R()*512,R()*128,1,R()>.48?'#61412818':'#fef0d420');
  for(let i=0;i<8;i++)r(0,i*64,512,1,'#58462f39')
 });
 const lampSpot=paint(128,128,(g,r)=>{
  const t=g.createRadialGradient(64,64,0,64,64,64);
  [[0,'#ffffff'],[.16,'#fffffd'],[.2,'#fffcf3'],[.26,'#604838'],[.29,'#ffebc088'],[1,'#ffedd300']].forEach(([a,c])=>t.addColorStop(a,c));
  r(0,0,128,128,t)
 });
 lampSpot.transparent=true;lampSpot.depthWrite=false;
 const shaft=paint(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,0,512,'#a2a3a0','#d9dbda','#eeeeeb','#e2e3df','#c2c1bf'));
  for(const x of [54,190,309,461]){
   r(x-27,0,54,512,grad(x-27,0,x+27,0,'#ffffff00','#ffffff65','#ffffff00'))
  }
  r(0,482,512,30,'#383535');r(0,483,512,1,'#60564e')
 });
 const tile=paint(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,0,512,'#262932','#52545a','#4b4c52','#5a5b5c','#36393c'));
  for(let j=0;j<42;j++)for(let i=-1;i<7;i++){
   const x=i*85.33+(j%2)*42.66,y=j*512/42;
   r(x,y,85,11.7,'rgba(196,192,181,'+R()*.126+')');r(x,y,85,.9,'#1d1b1c');r(x,y,1,12,'#2a282a')
  }
  for(let i=0;i<8500;i++)r(R()*512,R()*512,1.5,1,'#cbc6c218')
 });
 const glass=paint(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,0,512,'#adced2','#d8eff1','#b5dde2','#d1e7e7','#a3b9c0'));
  r(0,0,4,512,'#56636e');r(4,0,2,512,'#e6f4f9');
  r(6,0,502,512,grad(0,0,488,155,'#fff0','#fefefa4a','#fffffb10'));
  for(let i=0;i<5;i++)r(18,358+i*17,484,2,'#f8ffff46')
 });
 return {paving,dots,roof,tile,glass,wood,lampSpot,shaft}
}
function doors(){
 const fixed=paint(320,512,(g,r,t,grad)=>{
  r(0,0,320,512,grad(0,0,0,512,'#f4f3ee','#e3e4dc','#eae9db','#dcded7','#b1afa8'));
  r(0,30,320,10,'#008d6c');r(0,425,320,41,'#00996e');r(0,486,320,26,'#4e5152');
  r(6,0,2,484,'#faf7f3');r(313,0,2,484,'#838585');
  r(73,24,183,42,'#21334f');t('千代田線',164,47,26,155,'#fff');
  r(76,79,179,5,'#e5b742');r(76,88,179,4,'#454e64');
  r(52,153,215,183,'#b9b8af');r(54,155,211,179,'#e1e0d8');
  for(const x of [61,254])for(const y of [169,320])r(x,y,4,5,'#777d80')
 });
 const glazing=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,depthWrite:false});
 const mark=paint(128,512,(g,r,t)=>{
  r(0,0,128,512,'#354264');
  for(const y of [104,408]){
   g.strokeStyle='#ebeded';g.lineWidth=9;g.beginPath();g.arc(65,y,37,0,2*PI);g.stroke()
  }
  g.translate(64,256);g.rotate(H);t('乗 車 口',0,0,49,191,'#fff')
 });
 return {fixed,glazing,mark}
}
function tracks(){
 const stripes=paint(1024,288,(g,r,t,grad)=>{
  r(0,0,1024,288,grad(0,0,0,288,'#535461','#b7b9c1','#c3c4c8','#93989e','#2e353c'));
  for(let j=0;j<26;j++)r(0,j*11,1024,1,'#666972');
  for(let i=0;i<13;i++)r(i*85.33,0,i%3===1?4:1.3,288,'#454344')
 });
 const dark=paint(768,192,(g,r,t,grad)=>{
  r(0,0,768,192,grad(0,0,0,192,'#18191b','#432f2d','#272527','#18191b'));
  for(let i=0;i<12;i++){r(i*64,0,26,192,'#0e1116');r(i*64+2,0,2,192,'#3a3c40')}
  for(const y of [51,132]){r(0,y-5,768,12,'#11181d');r(0,y-3,768,5,'#636568')}
 });
 return {stripes,dark}
}
export function platform(scene,block){
 const {box,beam,panel,quad,finish}=facadeTools(scene,block,'二重橋前〈丸の内〉　B2',0,0,0);
 // No global material cache. disposeHall releases this visit's textures.
 const light=new T.MeshBasicMaterial({vertexColors:true});
 const {paving,dots,roof,tile,glass,wood,lampSpot,shaft}=finishes();
 const {fixed,glazing,mark}=doors(),{stripes,dark}=tracks();
 const name=station(),gatesigns=[gateSign(true),gateSign(false)];
 const plain=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,light);
 function plane(x,y,z,w,d,m=light,u=1,v=1,col=white,down=false){
  const a=w/2,b=(down?-d:d)/2;
  quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],col,m,u,v)
 }
 function hang(x,z,y,w,h,front,back,drop=3.143){
  plain(x,y,z,w+.055,h+.055,.129,coal);
  for(const s of sides){
   const h1=drop-y-h*.5;
   box(x+s*w*.4,drop-h1*.5,z,.045,h1,.06,edge);
   panel(x,y,z+s*.067,w,h,s>0?0:PI,white,s>0?front:back)
  }
 }
 const voidMid=-189.5; // Approximate position of the former stairwell.
 for(let i=0;i<43;i++){
  const z=-244.5+5*i;
  plane(X,0,z,10,5,paving);
  for(const s of sides){
   plane(X+s*3.94,.01,z,.34,5,dots,1,16);
   plane(X+s*3.746,.011,z,.034,5,light,1,1,0xf0bf38);
   // White metal soffits flank the timber strip above the island.
   plane(X+s*6.79,3.16,z,3.58,5,light,1,1,0x212732,true);
   plane(X+s*3.29,3.14,z,3.42,5,roof,.76,1,white,true);
   plain(X+s*4.97,3.045,z,.07,.19,5,0x3a3938);
   plane(X+s*4.81,3.108,z,.116,4.998,light,1,1,lamp,true);
   if(abs(z-voidMid)>=8&&!gates.some(q=>abs(z-q.step+5*q.side)<6)){
    plain(X+s*1.553,3.08,z,.12,.139,5,0xe6e0d8);
    plane(X+s*1.47,3.06,z,.074,5,light,1,1,lamp,true)
   }
   plane(X+s*3.01,3.125,z,.38,.38,lampSpot,1,1,white,true);
   plane(X+s*6.82,-1.09,z,3.64,5,dark,1,1);
   panel(X+s*8.59,1.035,z,5,4.27,-s*H,white,stripes,.5,1,(i%2)*.5,0);
   panel(X+s*5,-.55,z,5,1.11,s*H,0x25272b,light)
  }
  if(abs(z-voidMid)<8||gates.some(q=>abs(z-q.step+5*q.side)<6))continue;
  plane(X,3.157,z,3.18,5,wood,1,2,white,true);
  for(const k of sides){
   const v=z+1.25*k;
   plain(X,3.131,v,3.03,.053,.158,0x433630);
   for(const t of sides)plane(X+t*.89,3.096,v,.5,.5,lampSpot,1,1,white,true)
  }
 }
 for(const s of sides){
  block(X+s*4.81,Z,.4,215);
  const wall=X+s*8.54,wallAngle=-s*H;
  const head=platformSign(s<0);
  for(let i=0;i<10;i++){
   const z=Z-90+i*20;
   panel(wall,1.48,z,4.51,3.3,wallAngle,0x478f99,glass,1,1);
   plain(wall-s*.05,1.48,z,.125,1.06,4.23,0x858883);
   panel(wall-s*.125,1.48,z,4.1,1.01,wallAngle,white,name);
   // Transparent sliding screens and a smaller window through the fixed
   // casing. The rail bed and wall remain visible through both openings.
   for(let j=0;j<4;j++){
    const u=z-7.5+j*5,x=X+s*4.8;
    const xg=x+.062*s;
    panel(xg,.718,u,2.28,1.124,wallAngle,0x66817e,glazing);
    plain(xg,.105,u,.088,.21,2.28,0xe8e8db);
    plain(xg-.048*s,.105,u,.014,.097,2.28,0x00936c);
    plain(xg,1.264,u,.083,.108,2.28,0xf4f2e7);
    plain(xg-.046*s,1.253,u,.016,.042,2.28,0x00966c);
    plain(xg,.707,u,.087,1.119,.042,0xf6f5e9);
    const b=u+2.5;
    for(const k of sides){
     const a=b+.993*k;
     plain(x-.01*s,.698,a,.347,1.396,.766,0xdddcd4);
     panel(x-.187*s,.692,a,.766,1.384,wallAngle,white,fixed);
     plain(x-.025*s,1.412,a,.262,.044,.286,0xfac837);
     plane(X+s*4.34,.013,u+k*.86,.44,.08,light,1,1,0xf1de79)
    }
    plain(x,.159,b,.304,.318,1.23,0xe2e2d7);
    plain(x,1.322,b,.304,.148,1.23,0xf7f7eb);
    plain(x,.78,b,.277,1.012,.086,0xebebe6);
    panel(x,.782,b,1.24,.954,wallAngle,0x66817e,glazing);
    const a=X+s*3.22;
    quad([a-.132*s,.011,u+.705*s],[a+.132*s,.011,u+.705*s],
      [a+.132*s,.011,u-.705*s],[a-.132*s,.011,u-.705*s],white,mark)
   }
  }
  // Keep the first pair of signs visible from each stair landing.
  for(const v of [-206.8,-171.86,-131.86,-91.86,-67.05])
   hang(X+s*1.56,v,2.545,2.606,.478,head,head)
  for(const d of sides){
   const span=d<0?8.88:6.12,z=Z+d*(107.5-span/2);
   box(X+s*4.81,.676,z,.33,1.353,span,steel);
   panel(X+s*4.633,.68,z,span,1.347,wallAngle,0xcad5d7,fixed,3,1);
   panel(X+s*6.81,1.03,Z+107.5*d,3.62,4.29,d<0?0:PI,0x0e1219,light)
  }
  panel(X,1.575,Z+s*107.5,10,3.15,s<0?0:PI,white,tile,3,1);
  panel(X,1.69,Z+s*107.49,3.9,.974,s<0?0:PI,white,name)
 }
 // The double-height former staircase has frosted panels on one wall
 // and opaque spandrels on the opposite side. Orientation is approximate.
 plane(X,6.52,voidMid,3.2,15,wood,1,6,white,true);
 const stone=paint(384,512,(g,r,t,grad)=>{
  r(0,0,384,512,grad(0,0,0,512,'#858386','#c5c2c3','#aba8ad','#a4a2a4','#77787b'));
  for(let i=0;i<9;i++)r(0,i*64,384,1,'#545251');
  r(0,0,1,512,'#656363')
 });
 for(const s of sides){
  const x=X+s*1.58;
  panel(x,4.816,voidMid,15,3.42,-s*H,white,stone,11,1);
  if(s>0){
   panel(x-.018*s,4.899,voidMid,15,3.18,-s*H,0x539099,glass,15,1);
   for(let i=-7;i<=7;i++)plain(x-.05*s,4.889,voidMid+i,.06,3.18,.052,0x282725)
  }else{
   panel(x-.018*s,5.505,voidMid,15,1.974,-s*H,0x534c46,glass,15,1);
   panel(x-.029*s,3.934,voidMid,15,1.176,-s*H,0xffffff,roof,2.3,.22);
   for(let i=-7;i<=7;i++)plain(x-.05*s,5.506,voidMid+i,.06,2,.052,0x3d3734);
   for(let i=0;i<3;i++)plain(x-.08*s,4.645+i*.124,voidMid,.06,.055,15,0x29292b)
  }
  for(let i=0;i<7;i++)plain(x-.071*s,3.143+i*.037,voidMid,.1,.035,15,0x2a2525);
  panel(X,4.824,voidMid+s*7.5,3.19,3.42,s<0?0:PI,0xd6d4d1,roof,.76,.33);
  plain(X,3.129,voidMid+s*7.48,3.12,.089,.092,0x383433)
 }
 for(let i=-3;i<=3;i++){
  const z=voidMid+2.39*i;
  plain(X,6.459,z,3.16,.124,.16,0x2d2421);
  for(const s of sides)plane(X+s*.83,6.39,z,.534,.534,lampSpot,1,1,white,true)
 }
 const strip=paint(176,640,(g,r,t)=>{
  r(0,0,176,640,'#f8f9f7');roundel(g,t,88,73,'10',48);
  t('二重橋前',88,182,41,164);t('〈丸の内〉',88,228,34,166);t('Nijubashimae',88,268,21,160);
  r(0,306,176,147,'#008d6a');r(0,325,176,5,'#fff');
  t('千代田線',88,507,33,156);t('Chiyoda Line',88,565,24,159)
 });
 // Ambient occlusion under footings, benches and stair walls.
 const shade=paint(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,'#18212a00','#18212aad','#18212ade','#18212aad','#18212a00'));
  g.globalCompositeOperation='destination-in';
  r(0,0,256,256,grad(0,0,0,256,'#0000','#000','#000','#000','#0000'))
 });
 shade.transparent=true;shade.depthWrite=false;
 // The cylindrical columns clear both through aisles and the centre of
 // the stair landings. The taller former stairwell has dark square piers.
 function pier(z,s,tag){
  const x=X+s*1.93;
  block(x,z,.842,.842);
  plane(x,.008,z,1.88,1.9,shade);
  for(let i=0;i<32;i++){
   const a=PI*i/16,b=a+PI/16;
   const pt=(u,y)=>[x+.421*sin(u),y,z+.421*cos(u)];
   const c=new T.Color(.865+.104*cos(2*a-.9),.87+.105*cos(2*a-.9),.876+.104*cos(2*a-.9));
   quad(pt(a,0),pt(b,0),pt(b,3.149),pt(a,3.149),c,shaft,1/32,1,i/32,0)
  }
  if(tag)for(const d of sides){
   for(let i=-2;i<2;i++){
    const a=i*.189,b=a+.189;
    const pt=(u,y)=>[x+d*.426*sin(u),y,z+d*.426*cos(u)];
    quad(pt(a,.928),pt(b,.928),pt(b,2.084),pt(a,2.084),white,strip,.25,1,(i+2)/4,0)
   }
  }
 }
 for(let i=0;i<=40;i++){
  const z=Z-100+i*5;
  if(gates.some(q=>abs(z-q.step+q.side*3.2)<10.8)||abs(z-voidMid)<8.2)continue;
  for(const s of sides)pier(z,s,i%3===0||z===-204.5)
 }
 for(const z of [voidMid-5,voidMid+5])for(const s of sides){
  const x=X+1.812*s;
  block(x,z,.844,2.13);
  plane(x,.008,z,1.758,3.12,shade);
  box(x,3.253,z,.812,6.506,2.11,0x433b39);
  plain(x,.071,z,.831,.142,2.136,0x252325);
  for(const k of sides)
   panel(x-.413*s,3.292,z+k*.556,.923,6.323,-s*H,white,stone,1,1.5)
 }
 // A narrow line of seats between the two rows of columns. Leave the
 // landing-to-landing centre line walkable without changing the controls.
 function seats(z,s){
  const x=X+s*.785;
  block(x,z,.685,3.052);
  plane(x,.009,z,1.42,3.83,shade);
  plain(x,.318,z,.32,.093,2.841,coal);
  for(let i=-2;i<=2;i++){
   const v=z+i*.561;
   plain(x,.411,v,.49,.097,.529,0x242325);
   plain(x,.465,v,.495,.012,.519,0x484445);
   plain(x+.154*s,.61,v,.116,.307,.511,0x2a292d);
   plain(x+.202*s,.825,v,.115,.216,.505,0x343333);
   plain(x+.202*s,.933,v,.108,.019,.511,0x686562);
   for(const k of sides)plain(x+.183*s,.699,v+k*.257,.114,.404,.013,0x575658);
   if(i%2===0){
    box(x,.171,v,.237,.298,.106,0x222225);
    plain(x,.035,v,.371,.052,.185,0x171a1b)
   }
  }
  for(const k of sides){
   box(x,.607,z+k*1.418,.416,.041,.049,steel);
   box(x-s*.186,.489,z+k*1.418,.038,.239,.049,steel)
  }
 }
 for(const z of [-202,-157,-122,-82])seats(z,-1);
 const guide=side=>paint(704,512,(g,r,t)=>{
  r(0,0,704,512,'#edead9');r(0,0,704,82,'#1b2942');
  t('二重橋前〈丸の内〉',186,45,35,339,'#fff');t('Nijubashimae',530,47,34,271,'#fff');
  r(0,82,704,228,'#ffdb3a');
  for(const [i,dest] of ['東京駅方面改札','皇居・二重橋方面改札'].entries()){
   const x=178+i*349;
   t(dest,x,129,30,331);t(i?'Imperial Palace Gate':'Tokyo Station Gate',x,172,20,311);
   t(i?'1・2・3':'4・5a・5b・6・7',x,244,36,297)
  }
  r(352,99,2,182,'#534c34');r(0,411,704,10,'#009675');
  for(const [i,n] of ['日比谷','二重橋前','大手町'].entries()){
   const x=352+244*side*(i-1);
   t(n,x,353,28,201);roundel(g,t,x,417,i===0?'09':String(9+i),37)
  }
 });
 const guides=[guide(-1),guide(1)];
 for(const z of [-167,-97]){
  const a=X+.798;
  block(a,z,.214,2.12);
  plain(a,1.43,z,.154,1.41,2.03,0x202939);
  for(const k of sides){
   plain(a,1.081,z+k*1.014,.118,2.159,.082,0x202939);
   panel(a+k*.082,1.435,z,1.92,1.349,k*H,white,guides[k<0?0:1])
  }
 }
 // Repeated two-sided exit signs face the appropriate concourse.
 for(const z of [-176,-141,-106]){
  hang(X,z,2.525,2.79,.483,gatesigns[0],gatesigns[1])
 }
 for(const {step:z,side:s} of gates){
  const north=s>0;
  const angle=north?0:PI;
  const end=z-10*s,mid=z-5*s;
  const opening=north?-222:-57;
  plane(X,6.93,opening,4.68,10,roof,1.87,4,white,true);
  for(const d of sides){
   panel(X+2.313*d,5.02,opening,10,3.88,-H*d,white,tile,3,1);
   panel(X,5.02,opening+5*d,4.66,3.88,d<0?0:PI,white,tile,1.5,1);
   plane(X,6.81,opening+2*d,3.24,.215,light,1,1,lamp,true)
  }
  hang(X,z+s*1.51,2.603,3.32,.57,gatesigns[0],gatesigns[1]);
  plane(X,.015,z+.83*s,3.25,.58,dots,11,2);
  plane(X,.019,z+1.9*s,7.55,.33,dots,25,1);
  for(const k of sides){
   const x=X+k*1.689;
   box(x,1.582,mid,.122,3.164,10,white,tile,2.7,3.16);
   plain(x,1.562,z+.036*s,.144,3.124,.076,steel);
   plain(x,.133,mid,.16,.266,10,0x252a30);
   plain(x,.276,mid,.16,.02,10,steel);
   plain(x,2.18,z+.08*s,.111,.069,.021,0xffcf25);
   plain(x-.066*k,3.091,mid,.112,.053,9.91,lamp);
   beam([x-.173*k,.918,z+.152*s],[x-.173*k,5.01,end],.055,steel);
   for(let j=0;j<7;j++)box(x-.111*k,.904+j*.588,z-j*1.44*s,.154,.047,.058,steel)
  }
  block(X,mid,3.5,10);
  panel(X,3.46,end,3.495,6.93,angle,0xb9c4ca,light);
  panel(X,5.4,end+.02*s,2.87,2.4,angle,white,glass,2,1);
  panel(X,1.58,end-s*.01,3.495,3.16,angle+PI,white,tile);
  panel(X,1.694,end-s*.025,3.01,.752,angle+PI,white,name);
  for(let j=0;j<28;j++){
   const v=z-(j+.5)*(10/28)*s,y=(j+1)*.149;
   panel(X,y-.0745,v+.1786*s,3.26,.149,angle,j%2?0x808781:0x818782,light);
   plane(X,y,v,3.26,.358,light,1,1,0xbebfb7);
   plain(X,y-.044,v+.18*s,3.21,.012,.003,0x585b59);
   plain(X,y,v+.147*s,3.254,.02,.051,j===0?0xf1cc56:0xe4e7e4)
  }
 }
 finish()
}
