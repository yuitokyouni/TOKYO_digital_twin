// Tokyo Station, JR paid side of the Marunouchi South Gate. Orientation,
// lift sequence and junctions from the JR East plan (west at top).
// https://www.jreast.co.jp/estation/stations/img/floormap/1039_1f.png
// https://1rankup.jp/tokyoeki/c-ms.html photos 152–154
// https://1rankup.jp/tokyoeki/k-ms.html photos 156–160
// All surfaces drawn in code. The side passage to A is compressed.
// Visitors can approach the vertical circulation, not board a train.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {abs,PI,cos,sin,hypot}=Math,H=PI/2;
const white=0xffffff,steel=0xb2b6b6,black=0x263137;
const footprint=(x,z)=>x>0&&x<14&&abs(z)<3.56||
 x>3&&x<8&&z<0&&z> -40||
 x>5&&x<15&&z>=-17.55&&z<=5.65||
 x>13.8&&x<19&&z<2.94&&z> -27||
 x>=19&&x<54&&z< -9&&z> -27||
 (abs(x-25)<3.13||abs(x-46)<3.13)&&z>=-31&&z<=-26;
export const jrSouthRoom={
 label:'東京駅　南通路（改札内）',start:[2.5,0,H],build,
 contains:(x,z,r=0)=>[-r,r].every(i=>[-r,r].every(j=>footprint(x+i,z+j))),
 edge:(x,z)=>x>52||z< -38||x>19&&z< -29.5||x>8&&x<14&&z< -14.5&&z> -18.5,
 links:[{x:.83,z:0,yaw:-H,width:6.76,to:'southDome',arrive:[8.04,0,-H],label:'丸の内南口の改札を出る'}]
};
function ink(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const t=(s,x,y,n,v,c='#16202d')=>{
  g.fillStyle=c;g.font='bold '+n+'px "Noto Sans CJK JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,v)
 };
 let seed=3321;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(g,r,t,R);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function board(jp,en,arrow,exit=false,line){
 const m=ink(1024,196,(g,r,t)=>{
  r(0,0,1024,196,exit?'#ffda28':'#f7fbff');
  if(line)r(0,161,1024,35,line);
  t(arrow,92,87,128,161);
  t(jp,595,line?49:58,66,806);
  t(en,595,line?122:140,37,824)
 });
 m.side=T.FrontSide;
 return m
}
function build(scene,block){
 const {box,beam,panel,quad,finish}=facadeTools(scene,block,'JR Marunouchi South',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const floor=ink(768,768,(g,r,t,R)=>{
  r(0,0,768,768,'#76736f');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const n=159+Math.floor(R()*22);
   r(i*96+.8,j*96+.8,94.5,94.5,'rgb('+n+','+n+','+(n-4)+')');
   r(i*96+1,j*96+1,93,1.1,'#f7f7f144')
  }
  for(let i=0;i<82000;i++)r(R()*768,R()*768,1.4,1.2,i%2?'#272b3030':'#ffffff40');
  for(const x of [53,110,350,636]){
   const f=g.createLinearGradient(x-44,0,x+44,0);
   f.addColorStop(0,'#edfaff00');f.addColorStop(.5,'#f2fafc4c');f.addColorStop(1,'#edfaff00');
   r(x-44,0,88,768,f)
  }
  for(let i=0;i<5;i++){
   const x=R()*530+120,y=R()*530+120;
   const f=g.createRadialGradient(x,y,5,x,y,105);f.addColorStop(0,'#fff9cd59');f.addColorStop(1,'#fff9cd00');
   r(x-107,y-107,214,214,f)
  }
 });
 const ceiling=ink(384,384,(g,r)=>{
  r(0,0,384,384,'#908e8b');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)r(96*i+.7,96*j+.7,94.5,94.5,'#d7d6cc');
  for(let j=0;j<12;j++)r(135,155+j*4,114,2,'#7a7976')
 });
 const granite=(dark)=>ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,dark?'#454240':'#7d7770');
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const k0=(dark?28:171)+Math.floor(R()*17);
   r(k*128+1,j*64+.7,126.8,62.8,'rgb('+k0+','+(k0+1)+','+(k0+(dark?0:-5))+')');
   r(k*128+1,j*64+.8,126.8,1,'#fff2')
  }
  for(let j=0;j<33000;j++)r(R()*512,R()*512,R()*2,R()*3,j%2?'#0003':'#fff3');
  for(const x of [53,247,320]){
   const g0=g.createLinearGradient(x-54,0,x+54,0);
   g0.addColorStop(0,'#fff0');g0.addColorStop(.55,'#f6fcfe22');g0.addColorStop(1,'#fff0');
   r(x-54,0,108,512,g0)
  }
 });
 const greyTile=granite(false),darkTile=granite(true);
 const paving=ink(128,128,(g,r)=>{
  r(0,0,128,128,'#d9af24');r(0,0,128,2,'#987b1f');
  for(let j=0;j<4;j++){
   r(8+j*32,7,18,116,'#b58f20');r(8+j*32,7,13,111,'#f6d634');r(8+j*32,7,3,111,'#fff18d')
  }
 });
 const dots=ink(128,128,(g,r)=>{
  r(0,0,128,128,'#e6bd23');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   g.fillStyle='#aa821f';g.beginPath();g.arc(14+i*25,14+j*25,8,0,PI*2);g.fill();
   g.fillStyle='#f8dc57';g.beginPath();g.arc(12+i*25,12+j*25,7,0,PI*2);g.fill()
  }
 });
 const bright=ink(480,320,(g,r,t)=>{
  r(0,0,480,320,'#7d878b');
  for(let i=0;i<9;i++){
   const k=Math.pow(.78,i),x=240-240*k,y=160-160*k,w=480*k,h=320*k;
   r(x,y,w,h,'#b4b7b7');r(x,y,w,.16*h,'#cdcfc9');
   r(x+.18*w,y+.06*h,.64*w,.041*h,'#fffeef');
   r(x,y+.7*h,w,.3*h,'#a8a5a1');
   r(x+.07*w,y+.2*h,.11*w,.48*h,'#616563');r(x+.81*w,y+.2*h,.12*w,.48*h,'#545955');
   r(x+.48*w,y+.05*h,.038*w,.9*h,'#e5c346');
   if(i%3===1)r(x+.2*w,y+.2*h,.6*w,.06*h,'#ffdb35')
  }
 });
 const side=(x,y,z,w,h,a,col,m=lit)=>panel(x,y,z,w,h,a,col,m);
 const horizontal=(x,l,z,d,y,c,m=lit,u=1,v=1)=>quad([x,y,d],[l,y,d],[l,y,z],[x,y,z],c,m,u,v);
 const shell=(a,b,c,d,cap=true)=>{
  horizontal(a,b,c,d,0,white,floor,(b-a)/5.6,(d-c)/5.6);
  if(cap)horizontal(a,b,c,d,3.57,white,ceiling,(b-a)/3.6,(d-c)/3.6)
 };
 const tactile=(x,z,X,Z,w=.32,y=.011)=>{
  const L=hypot(X-x,Z-z),a=(Z-z)*w/(2*L),b=(x-X)*w/(2*L);
  quad([x-a,y,z-b],[x+a,y,z+b],[X+a,y,Z+b],[X-a,y,Z-b],white,paving,1,L/.33)
 };
 const pad=(x,z,l=.56,d=.55)=>horizontal(x-l/2,x+l/2,z-d/2,z+d/2,.023,white,dots,l/.32,d/.32);
 const hang=(x,z,a,w,y,m)=>{
  const s=sin(a),c=cos(a),h=w*.191;
  box(x,y,z,abs(c)*w+.086,h+.075,abs(s)*w+.086,black);
  side(x+.062*s,y,z+.062*c,w,h,a,white,m);
  for(const k of [-1,1])box(x+k*w*.38*c,(3.57+y)/2,z-k*w*.38*s,.041,3.57-y,.041,steel)
 };
 function lamp(x,z){
  box(x,3.49,z,.29,.16,.29,steel);
  horizontal(x-.101,x+.101,z-.101,z+.101,3.404,0xfffdf0)
 }
 function post(x,z,r=.51){
  for(let i=0;i<28;i++){
   const a=2*i*PI/28,p=(j,h)=>[x+r*sin(j),h,z+r*cos(j)];
   const n=131+Math.floor(39*cos(6*a)+46*sin(a));
   quad(p(a,0),p(a+PI/14,0),p(a+PI/14,3.58),p(a,3.58),n*0x010101,lit)
  }
  block(x,z,2*r,2*r)
 }
 // A deliberately longer visual envelope extends beyond the walk limits.
 // Leave ceiling apertures over both the stairways and the escalators.
 shell(-7,8,-3.72,3.72);
 shell(8,14,-17.55,3.72);
 shell(5,8,-17.55,-3.72);
 shell(3,5,-17.55,-3.72);
 shell(3,8,-68,-17.55);
 shell(5,14,3.72,5.72);
 shell(14,19,-27,2.98);
 shell(19,87,-27,-9);
 side(87,1.785,-18,18,3.58,-H,white,bright);
 side(5.5,1.785,-68,5,3.58,0,white,bright);
 const wall=(x,z,X,Z,col=0xc9c7c0)=>{
  const n=hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
  panel((x+X)/2,1.79,(z+Z)/2,n,3.58,a,white,col===black?darkTile:greyTile,n/3.6,1);
  for(const k of [-1,1]){
   const p=k*.009;
   for(const [y,h,c] of [[.14,.28,0x666560],[2.8,.058,0x9a938d],[3.19,.034,0xb6b3ae]])
    side((x+X)/2+p*sin(a),y,(z+Z)/2+p*cos(a),n,h,a,c)
  }
 };
 for(const b of [[-7,-3.72,3,-3.72,black],[-7,3.72,5,3.72,black],[3,-68,3,-3.72],[8,-68,8,-17.55],[5,3.72,5,5.72,black],[5,5.72,14,5.72,black],[14,5.72,14,2.98],[14,2.98,19,2.98],[19,2.98,19,-9],[19,-9,87,-9],[14,-27,14,-17.55],[14,-27,21.8,-27],[28.2,-27,42.8,-27],[49.2,-27,87,-27]])wall(...b);
 for(let x=1;x<19;x+=2.65)for(let z=-1.82;z<3;z+=2.89)lamp(x,z);
 for(let z=-5.2;z> -63;z-=2.8){
  lamp(5.67,z);
  if(z> -17)lamp(11,z);
  if(z> -27)lamp(16,z)
 }
 for(let x=20.5;x<83;x+=2.78)for(let z=-11;z> -27;z-=3.35)lamp(x,z);
 for(let x=16;x<81;x+=6.74)box(x,3.464,-18,.26,.245,17.99,0xb6b6b1);
 // Gate at west end. The tall aperture beyond frames the outside concourse.
 const gate=ink(1024,512,(g,r,t)=>{
  r(0,0,1024,512,'#2a221c');r(145,107,734,301,'#918a74');
  r(234,131,556,275,'#d1e0d9');r(235,234,554,170,'#f0ece2');
  for(let j=0;j<12;j++){r(241+j*45,212,44,36,'#7e9858');r(252+j*45,213,3,63,'#57564a')}
  r(0,393,1024,119,'#dcd2be');r(241,119,542,57,'#25262a');r(241,119,148,57,'#ffdb2d');
  t('↑ 出口',317,144,38,114);t('皇居方面　丸の内駅前広場',590,144,31,362,'#fff');
  for(const x of [66,167,858,955]){r(x,0,23,422,'#b6ada2');r(x+3,0,6,422,'#f3ead2')}
  for(const x of [472,501,530,559])r(x,370,4,142,'#ae966d')
 });
 side(-6.95,1.77,0,7.47,3.62,H,white,gate);
 for(let i=-3;i<=3;i++){
  const z=i*1.06;
  box(-.27,.478,z,1.37,.92,.28,0x4e554e);
  box(-.27,.74,z,1.46,.45,.32,steel);
  box(-.27,.95,z,1.54,.16,.33,0x428340);
  box(.31,1.052,z,.24,.046,.24,0x407ccd);
  side(.51,.79,z,.17,.13,H,0xc6f771);
  box(.43,.53,z,.09,.41,.281,0x368947);
  if(i<3)box(-.19,.44,z+.53,.07,.61,.73,0x356e4e)
 }
 for(const k of [-1,1])box(0,1.79,3.68*k,1.31,3.58,.49,0x363738);
 hang(1.12,0,H,4.35,2.77,board('丸の内南口','Marunouchi South Exit','↑',true));
 const towards=board('南通路　1〜10 番線','South Passage    Tracks 1–10','←');
 hang(10.08,0,-H,4.38,2.83,towards);
 side(10.143,2.83,0,4.38,.835,H,white,board('丸の内南口','Marunouchi South Exit','↑',true));
 const platformList=ink(1024,678,(g,r,t)=>{
  r(0,0,1024,678,'#252831');r(11,97,1002,569,'#fafbfa');
  t('南通路    South Passage',510,51,58,951,'#fff');
  const bands=[
   ['1・2','中央線（快速）','Chūō Line (Rapid)','#f16a28'],
   ['3','京浜東北線　上野・大宮方面','Keihin-Tōhoku Line  for Ueno & Ōmiya','#189aca'],
   ['4','山手線　上野・池袋方面','Yamanote Line  for Ueno & Ikebukuro','#88b72d'],
   ['5','山手線　品川・渋谷方面','Yamanote Line  for Shinagawa & Shibuya','#88b72d'],
   ['6','京浜東北線　品川・横浜方面','Keihin-Tōhoku Line  for Shinagawa & Yokohama','#189aca']
  ];
  bands.forEach(([n,jp,en,c],i)=>{
   const y=104+112*i;
   r(19,y+4,22,101,c);r(17,y+107,982,3,'#aaadb4');
   t(n,134,y+51,70,153);t(jp,591,y+32,43,728);t(en,591,y+79,29,744)
  })
 });
 box(18.92,1.6,-1.88,.21,2.04,3.15,black);
 side(18.8,1.6,-1.88,3.07,1.97,-H,white,platformList);
 for(const x of [15.1,17.5]){
  box(x,1.58,2.86,1.69,2.77,.26,steel);
  side(x,1.51,2.716,1.53,2.43,PI,0x919697);
  side(x,1.51,2.693,.041,2.43,PI,0x484c4e);
  for(let k=0;k<7;k++)side(x,2.38+k*.046,2.679,1.39,.024,PI,0x54595b)
 }
 const cassette=ink(384,896,(g,r,t,R)=>{
  r(0,0,384,896,'#ada6a0');
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){
   const x=96*i,y=128*j;
   r(x+3,y+4,90,122,'#c6c0b8');r(x+7,y+9,81,12,'#a69f95');
   r(x+10,y+34,13,29,R()>.4?'#84a574':'#997675');r(x+29,y+34,38,8,'#eeeee7');
   r(x+11,y+90,71,4,'#aca79d');r(x+11,y+100,71,4,'#aca79d')
  }
 });
 for(const x of [15.42,17.66]){
  box(x,1.41,-26.69,2.18,2.82,.52,0x8d8782);
  for(const k of [-1,1])side(x+k*.523,1.43,-26.42,1.02,2.75,0,white,cassette)
 }
 block(16.55,-26.69,4.4,.52);
 for(const z of [-26.2,-28.36,-30.52]){
  box(8.24,1.37,z,.5,2.73,2.17,0x807b76);
  for(const k of [-1,1])side(7.971,1.35,z+.522*k,1.037,2.66,-H,white,cassette)
 }
 // Illuminated information stand at the decision point, with the same
 // route colours on both approaches. No live departures are displayed.
 const directory=ink(416,914,(g,r,t)=>{
  r(0,0,416,914,'#24282b');t('ⓘ　ご案内',207,58,45,366,'#fff');
  r(15,113,386,753,'#f2f0e8');r(62,277,286,108,'#bed7df');r(177,277,84,521,'#bed7df');
  for(const [j,k,c] of [[0,'1・2','#e76423'],[1,'3・4','#189bc8'],[2,'5・6','#8cb735']]){
   const y=305+j*174;
   r(222,y,148,46,c);t(k,298,y+19,35,131,'#fff')
  }
  t('丸の内南口',113,188,30,196);r(66,215,26,102,'#033d66');
  t('南通路',103,561,35,120);t('八重洲方面 ↓',189,809,38,337)
 });
 box(16.94,1.18,-9,.69,2.36,1.24,black);
 for(const k of [-1,1])side(16.94+k*.356,1.24,-9,1.08,2.22,k*H,white,directory);
 block(16.94,-9,.69,1.24);

 hang(9.02,-4.77,PI,3.97,2.79,board('丸の内南口','Marunouchi South Exit','↗',true));
 const settle=ink(512,310,(g,r,t)=>{
  r(0,0,512,310,'#b6b6b2');r(6,9,500,64,'#279755');t('のりこし精算機',256,41,40,465,'#ffffff');
  r(36,112,244,113,'#30373b');r(50,122,211,87,'#93bfd2');
  r(314,130,143,25,'#222932');r(316,176,67,44,'#508167');r(68,232,392,48,'#707b7d')
 });
 for(let j=0;j<2;j++){
  const z=-5.35-j*1.45;
  box(3.45,1.19,z,.85,2.38,1.39,0xb7b4ac);
  side(3.9,1.28,z,1.31,1.06,H,white,settle)
 }
 block(3.45,-6.06,.86,2.89);
 tactile(.4,0,10,0);tactile(10,0,10,-10);
 tactile(10,-10,5.89,-18);tactile(5.89,-18,5.89,-64);
 tactile(10,-10,24.9,-15.2);tactile(24.9,-15.2,84,-15.2);
 for(const p of [[10,0],[10,-10],[5.89,-18]])pad(...p);
 side(9.02,2.79,-4.705,3.97,.757,0,white,board('1・2　中央線（快速）','Chūō Line (Rapid)','↑',false,'#f16a20'));
 const left=board('1・2　中央線（快速）','Chūō Line (Rapid)','↑',false,'#f16a20');
 const west=board('丸の内南口','Marunouchi South Exit','↖',true);
 const east=board('八重洲南口　新幹線','Yaesu South Exit   /   Shinkansen','↑',true);
 hang(10.98,-16.65,0,4.15,2.77,left);
 hang(15.35,-16.65,0,4.15,2.77,board('南通路　3〜6 番線','South Passage   Tracks 3–6','↗'));
 hang(5.59,-22.6,0,3.58,2.86,board('中央通路','Central Passage','↑'));
 hang(5.59,-27.32,PI,3.68,2.84,board('丸の内南口','Marunouchi South Exit','↑',true));
 for(const x of [21.1,40.8,62.7]){
  hang(x,-14.77,-H,4.64,2.77,east);
  hang(x+.15,-14.77,H,4.52,2.77,x>25?board('丸の内南口','Marunouchi South Exit','↑',true):west)
 }
 // Rounded newels, black steps and parallel handrails. The upper reaches
 // of the flights extend beyond their visible openings in the ceiling.
 function moving(x,z){
  for(let i=0;i<34;i++){
   const t=Math.max(0,i-2);
   box(x,.157*t-.11,z-.303*i-.152,1.03,.212,.314,0x34393c);
   side(x,.157*t-.024,z-.303*i+.009,1.02,.029,0,0xe8be34)
  }
  for(const d of [-1,1]){
   const X=x+.599*d;
   for(const [a,b,h,k] of [[0,.79,0,0],[.79,10.22,0,4.89]]){
    const p=(s,v)=>[X,v,z-s];
    quad(p(a,h-.18),p(a,h+.89),p(b,k+.89),p(b,k-.18),0x69777c,lit);
    for(const [y,r,c] of [[.04,.132,steel],[.79,.113,0xb7c3c4],[.9,.115,black]])beam(p(a,h+y),p(b,k+y),r,c)
   }
   for(let j=0;j<12;j++){
    const p=t=>[X,.48+.42*cos(t),z+.42*sin(t)];
    beam(p(j*PI/12),p((j+1)*PI/12),.107,black)
   }
   box(X,.41,z+.03,.153,.81,.31,0x69777c)
  }
 }
 for(const x of [10.31,11.71])moving(x,-18.33);
 for(const x of [8.62,13.37]){
  box(x,2.63,-24,1.24,5.26,12.94,0xc3c9c8)
 }
 horizontal(8,14,-27,-17.55,-.053,0x444851);
 horizontal(8,14,-27,-17.55,5.64,0xe4dbc6);
 tactile(10,-10,10.96,-17.11);pad(11,-17.09,3.85,.59);
 function blade(x,z,number,name,line,colour){
  const m=ink(270,768,(g,r,t)=>{
   r(0,0,270,768,'#252b31');r(6,6,258,222,'#fbfbf8');
   t(number,135,116,170,226);r(2,230,266,24,colour);
   t(name,135,305,39,258,'#fff');t(line,135,359,24,247,'#fff');
   for(let j=0;j<19;j++){r(65,422+j*16,133,5,'#a8acac');r(34,418+j*16,14,14,colour)}
  });
  box(x,1.39,z,.79,2.78,.51,black);side(x,1.38,z+.264,.76,2.64,0,white,m);
  block(x,z,.79,.51)
 }
 blade(8.57,-17.25,'1・2','中央線','Chūō Line','#f36a18');
 // Lift A opens toward the west passage. B and D face south, toward the
 // tactile strip. The green glazed enclosures match the South Passage.
 function lift(x,z,a,tag,tracks){
  const paint=ink(650,154,(g,r,t)=>{
   r(0,0,650,154,'#1e272b');r(8,9,141,136,'#f3bd2a');
   t(tag,79,74,101,124);t('↑↓  '+tracks+' 番線',398,50,58,463,'#fff');
   t('エレベーター   Elevator',397,113,34,465,'#fff')
  });
  const L=3.23;
  block(x,z,L,L);
  // The granite plinth wraps the shaft, stopping at the door jambs.
  // A 1.62m strip remains clear between the two cheeks down to tile level.
  const C=abs(cos(a)),S=abs(sin(a));
  box(x-.14*sin(a),.32,z-.14*cos(a),L-.28*S,.64,L-.28*C,0x77746d);
  for(const u of [-1.205,1.205]){
   box(x+u*cos(a)+1.475*sin(a),.32,z-u*sin(a)+1.475*cos(a),.81*C+.28*S,.64,.81*S+.28*C,0x77746d)
  }
  box(x,2.02,z,L-.17,2.91,L-.17,0x374440);
  const face=(q,u,y,d,w,h,c,m=lit)=>side(x+d*sin(q)+u*cos(q),y,z+d*cos(q)-u*sin(q),w,h,q,c,m);
  for(let i=0;i<4;i++){
   const q=a+i*H;
   for(const k of [-1,1]){
    face(q,k*1.45,1.99,1.55,.17,2.78,0x768f35);
    face(q,k*1.23,2,1.56,.065,2.76,0xa0b1a9)
   }
   for(const y of [.81,2.83,3.34])face(q,0,y,1.55,L-.12,.17,0x839937);
   for(let j=0;j<5;j++)face(q,-1+.5*j,1.84,1.547,.34,1.83,j%2?0x3f5354:0x495d5b);
   if(i!==2)face(q,0,2.84,1.61,2.12,.505,white,paint)
  }
  face(a,0,1.16,1.587,1.65,2.32,0x262f33);
  for(const k of [-1,1]){
   face(a,.39*k,1.15,1.6,.77,2.3,0x959d9d);
   face(a,.39*k,1.3,1.615,.52,1.6,0x415459);
   face(a,.39*k,1.33,1.619,.53,.09,0xc1c3bd)
  }
  face(a,1.01,1.32,1.6,.27,.72,0xd3d7d6);
  face(a,1.01,1.4,1.612,.14,.14,0x344a47)
 }
 lift(9.34,-35,-H,'A','1・2');
 tactile(5.89,-35,7.57,-35);pad(7.41,-35);
 // Bays B / D. Platforms 3 and 5 are to the left when facing the stairs.
 for(const x of [25,46]){
  const b=x===25,num=b?'3・4':'5・6',name=b?'京浜東北線':'山手線',line=b?'Keihin-Tōhoku':'Yamanote Line';
  const colour=b?'#1398cf':'#86ba29';
  const direction=b?'上野・大宮方面':'品川・横浜方面';
  const m=board(num+'　'+direction,b?'for Ueno & Ōmiya':'for Shinagawa & Yokohama','↑',false,colour);
  lift(x,-20.35,0,b?'B':'D',num);
  tactile(x,-15.2,x,-18.52);pad(x,-15.2);pad(x,-18.42);
  tactile(x+3.18,-15.2,x+3.18,-24.4);tactile(x+3.18,-24.4,x+1.14,-27.53);tactile(x+1.14,-27.53,x+1.14,-30.32);
  pad(x+3.18,-15.2);
  post(x,-11.56,.82);
  hang(x-4.56,-24.12,-H,3.67,2.85,board(num+' '+direction,b?'for Ueno & Ōmiya':'for Shinagawa & Yokohama','←',false,colour));
  side(x-4.503,2.85,-24.12,3.67,.7,H,white,board(num+' '+direction,b?'for Ueno & Ōmiya':'for Shinagawa & Yokohama','→',false,colour));
  hang(x,-26.49,0,4.52,2.74,m);
  side(x,2.74,-26.55,4.52,.86,PI,white,board('丸の内南口','Marunouchi South Exit','→',true));
  shell(x-3.22,x+3.22,-31,-27,false);
  horizontal(x-3.2,x+3.2,-46,-27,7.19,0xc4c5bf);
  for(let k=0;k<7;k++){
   const z=-28.3-k*2.63;
   box(x,6.82,z,6.47,.3,.27,0x61696e);
   horizontal(x-1.94,x+1.94,z-.22,z+.05,6.57,0xfffce4)
  }
  for(const k of [-1,1]){
   const X=x+3.24*k;
   box(X,3.71,-36.4,.13,7.44,18.81,0xd4d6d0);
   for(let j=0;j<7;j++)side(X-.073*k,j+.36,-36,17.94,.215,-k*H,0x929eaa)
  }
  side(x,5.24,-45,6.42,4.2,0,white,bright);
  horizontal(x-3.21,x+3.21,-46,-42.2,5.42,0x62504a);
  moving(x+2.43,-31.55);
  blade(x-2.65,-29.6,b?'3':'5',name,line,colour);
  pad(x-.69,-30.34,4.32,.58);
  for(let j=0;j<36;j++){
   const z=-31.16-.315*j,h=.151*(j+1);
   box(x-.51,h-.103,z,4.39,.204,.327,0x854e37);
   side(x-.51,h-.021,z+.166,4.36,.03,0,0xc8aa70)
  }
  for(const k of [-1,1]){
   const X=x-.52+k*2.17;
   for(const y of [.66,.94])beam([X,y,-30.74],[X,y+5.57,-42.4],.05,steel);
   for(let j=0;j<6;j++)beam([X,j*.95,-30.74-2*j],[X,j*.95+.96,-30.74-2*j],.045,steel)
  }
 }
 // Continue the concourse past the reconstructed area. Low recesses
 // suggest later boarding bays without inventing a dead-end wall.
 for(let x=63;x<84;x+=16){
  side(x,1.63,-26.96,6.4,3.26,0,white,bright);
  box(x,3.15,-26.62,6.55,.41,.62,0x55524f)
 }
 for(let z=-47;z> -65;z-=7)post(3.8,z);
 for(let x=61;x<84;x+=7)for(const z of [-21,-11])post(x,z);
 finish()
}
