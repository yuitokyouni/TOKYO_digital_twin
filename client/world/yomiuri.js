// Yomiuri Shimbun Building. South view: Nikken Journal 19 (pp. 4–5),
// https://www.shimz.co.jp/works/jp_off_201310_yomiuri_shinbun.html
// Lobby: https://www.locationbox.metro.tokyo.lg.jp/catalog/7108/
// The offsets of the door, canopy and mullions are estimated from photos.
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {ShapeUtils,Vector2} from '../lib/three.js';

const {cos,sin,PI,round,hypot}=Math, white=0xffffff, ink=0x242c32;
function granite(){
 return surface('yomiuri-piers',256,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#b9b7b2');
  for(let j=0;j<20000;j++){
   r(R()*w,R()*h,1+R()*2,1+R()*1.2,R()<.52?'#493f302e':'#fcfcf85f')
  }
  for(let k=0;k<4;k++){r(0,k*128,w,2,'#767571');r(0,k*128+2,w,1,'#efede6')}
  const t=g.createLinearGradient(0,0,w,0);
  t.addColorStop(0,'#272e3422');t.addColorStop(.08,'#fff7ef22');
  t.addColorStop(.91,'#fff7ef06');t.addColorStop(1,'#39302b22');r(0,0,w,h,t)
 },true)
}
function windows(){
 return surface('yomiuri-silver',768,512,(g,w,h,r,R)=>{
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=i*96,y=j*128,t=g.createLinearGradient(0,y,0,y+128);
   ['#263846','#455865','#7f929a','#253a49','#5b747c'].forEach((c,k)=>t.addColorStop([0,.2,.69,.7,1][k],c));
   r(x,y,96,128,t);r(x,y,96,128,R()<.5?'#fff5ca0d':'#11153224');
   if(R()<.5){
    const size=15+R()*66;
    r(x+3,y+2,91,size,'#dbe0d941');
    for(let k=0;k<size;k+=3)r(x+3,y+k,91,1,'#233b4444')
   }else if(R()<.56)r(x+15,y+9,63,3,'#fff8cbbf');
   r(x,y,4,128,'#1d2b37');r(x+4,y,3,128,'#b7c5ca');
   r(x+46,y,3,128,'#2b424b');r(x+49,y,1,128,'#c1cbcc');
   r(x,y+88,96,3,'#d4dad9');r(x,y+117,96,11,'#b2c2c7');
   r(x,y+120,96,3,'#526771');r(x,y+126,96,2,'#253a40')
  }
 })
}
// Reflections of the opposite street interleaved with the timber ceiling,
// a pale light wall and reception desks. No photographic material.
function lobby(upper){
 return surface('yomiuri-lobby-'+upper,1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  (upper?['#385163','#7c9098','#566876','#504534']:['#30251b','#9f744e','#604b3a','#274455','#202830'])
   .forEach((v,i,a)=>t.addColorStop(i/(a.length-1),v));
  r(0,0,w,h,t);
  if(!upper){
   for(let i=0;i<44;i++)r(i*24,0,5,186,'#34251c95');
   r(0,169,w,12,'#211a18');r(0,186,w,4,'#b29578');
   for(let i=0;i<14;i++){
    const x=i*76,y=180+R()*28;
    r(x,y,69,206,i<4?'#cac4b3':'#b07740');
    r(x,y+22,69,86,i<4?'#eee6ce':'#332a22');
    r(x+2,206,63,6,'#ffedc9')
   }
   r(0,284,w,125,'#151c1e61');r(0,409,w,3,'#877c70');
   for(let i=0;i<7;i++){
    const x=i*164;
    r(x+12,310,85,37,'#645041');r(x+10,309,90,3,'#e4c195');
    r(x+42,287,23,22,'#292523')
   }
  }
  // Bay-by-bay reflected windows and pale stone across the street.
  for(let i=0;i<12;i++){
   const x=i*w/12,y=upper?0:140;
   r(x,y,11,390,'#c2d0dd43');r(x+10,y,5,390,'#1b222b7a');
   for(let j=0;j<5;j++){
    const a=y+j*87;
    r(x+15,a,71,73,R()<.35?'#263c5075':'#35556b59');
    r(x+15,a,71,6,'#2d383967');r(x+15,a+74,71,11,'#bac7c950');
    r(x+47,a,3,72,'#a1b1b340')
   }
  }
  if(upper){
   for(let i=0;i<110;i++)r(i*9.4,385,6,128,'#a6794959');
   for(let i=0;i<12;i++)r(i*87,426,31,3,'#ffdeb890')
  }else{
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=70+256*i+j*39,y=87+j*37;
    const t=g.createRadialGradient(x,y,0,x,y,48);
    t.addColorStop(0,'#ffcf8070');t.addColorStop(1,'#ffda7900');r(x-48,y-48,96,96,t);
    r(x-6,y-2,12,5,'#fff1d3')
   }
   // Distant street tree reflections taper toward the threshold.
   for(const x of [107,770]){
    r(x-3,221,5,198,'#111f2873');
    for(let j=0;j<64;j++){
     const a=x+(R()-.5)*160,b=198+R()*109;
     g.beginPath();g.moveTo(x,381);g.lineTo(x+(a-x)*.35,b+40);g.lineTo(a,b);
     g.strokeStyle='#222c3339';g.lineWidth=.4+R();g.stroke();
     for(let h=0;h<56;h++)r(a+(R()-.5)*73,b+(R()-.5)*52,R()*7,1+R()*4,R()<.55?'#1c2e2c59':'#68744f59')
    }
   }
   r(0,328,w,98,'#1223305d');r(0,422,w,90,'#738b9880');
   for(let j=0;j<4;j++)r(0,423+j*j*6,w,1.5,'#dce0de80');
   for(let j=0;j<15;j++){
    const x=j*w/14;
    g.strokeStyle='#162637ad';g.beginPath();g.moveTo(x,424);g.lineTo(x+(x-w/2)*.35,512);g.stroke()
   }
   r(0,475,w,37,'#1a263482')
  }
  for(let i=0;i<8;i++)r(128*i+4,0,116,512,R()<.56?'#eef2ec0d':'#14243218')
 })
}
function letters(){
 return surface('yomiuri-door-lettering',1536,320,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#776e68','#b5aca0','#a29a94','#7b746d'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let i=0;i<34000;i++)r(w*R(),h*R(),1+R(),2,R()<.5?'#27221e30':'#ffffff30');
  for(let k=0;k<=6;k++){
   r(k*256,0,2,320,'#645c56');r(k*256+2,0,1,320,'#d5cfc5')
  }
  g.translate(384,88);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 101px "Yu Mincho","Noto Serif CJK JP",serif';
  Array.from('讀賣新聞').forEach((ch,i)=>{
   const x=169+142*i;
   g.fillStyle='#59534e';g.fillText(ch,x+3,79);
   g.fillStyle='#d5cec5';g.fillText(ch,x,72);
   g.fillStyle='#242527';g.fillText(ch,x,74)
  })
 })
}
function portico(kit,c,stone){
 const {box,solid,panel}=kit,{lathe,opal}=frontage(kit,surface);
 const silver=0xb4b8b8,dark=0x373d40;
 // Shallow tapered lip, shadow gap and aluminium ceiling panels.
 box(c,4.605,2.56,22.8,.19,5.29,0x363a3e);
 box(c,4.479,2.56,22.65,.127,5.18,0xd5d8d5);
 box(c,4.594,5.222,22.79,.046,.055,0x828a8d);
 box(c,4.673,5.225,22.8,.057,.059,ink);
 box(c,4.497,5.164,22.68,.141,.074,0xd2d5d3);
 for(let i=-11;i<=11;i++){
  const x=c+i*.966;
  box(x,4.411,2.65,.012,.012,4.986,0x7e8585);
  if(i%2===0)for(const z of [1.2,3.44]){
   box(x,4.398,z,.17,.021,.17,0x54575a);box(x,4.381,z,.106,.018,.106,white,opal)
  }
 }
 for(let i=1;i<5;i++)box(c,4.412,i*1.022,22.53,.01,.013,0x777f83);
 // Pair of stone piers and three glazed spans, the central two sliding.
 for(const k of [-1,1]){
  const x=c+k*9.04;
  box(x,2.247,.119,1.32,4.45,1.24,white,stone,1.3,3.7);
  box(x,.298,.143,1.36,.254,1.27,0x565553);
  solid(x,.38,1.36,.79);
  box(c+5.09*k,2.247,.074,.82,4.45,.48,0xb1b2af,stone,.82,3.7);
  solid(c+5.09*k,.19,.82,.34)
 }
 // An inner screen behind the sliding doors gives the glazing real depth.
 const entry=surface('yomiuri-vestibule',768,320,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#302416','#a17c57','#5f6464','#a6a7a0'].forEach((col,i)=>t.addColorStop(i/3,col));
  r(0,0,w,h,t);
  for(let k=0;k<6;k++){
   const x=k*128;
   r(x,36,126,232,k%2?'#21303eaa':'#67452d63');
   r(x,36,7,233,'#1d2328');r(x+7,36,2,233,'#cfd9d9');r(x+11,46,106,7,'#dcb588');
   for(let i=0;i<8;i++)r(x+14+13*i,63,5,146,'#24272c4e');
   r(x+13,171,101,62,'#1f2e3b98');r(x+8,170,111,4,'#c8b899');
   for(let j=0;j<6;j++)r(x+18+j*15,158,3+R()*10,12,'#bdd7de61')
  }
  for(let i=0;i<17;i++)r(i*45+10,13,18,4,'#fedfb1');
  r(0,273,w,4,'#454645');r(0,291,w,2,'#757a77')
 });
 panel(c,1.274,-1.18,9.39,2.49,0,white,entry);
 box(c,3.38,.073,9.32,1.96,.324,0x85796b);
 panel(c,3.383,.243,9.32,1.939,0,white,letters());

 for(const dir of [-1,1]){
  const x=c+dir*2.34;
  for(let i=-2;i<=2;i++){
   const a=x+i*1.155;
   box(a,1.32,.114,.053,2.4,.166,dark);
   box(a+.026,1.32,.205,.015,2.4,.017,silver)
  }
  for(const k of [-1,1]){
   box(x+k*.139,1.256,.237,.035,.747,.059,silver);
   for(let j=-2;j<=2;j++){
    const u=x+k*.584+j*.187;
    box(u,1.199,.221,.092,.024,.008,0xc5d2d5)
   }
  }
  panel(x,1.331,.222,.005,2.21,0,ink);
  box(x,2.446,.213,4.698,.121,.1,0x45474a);
  box(x,2.34,.247,.287,.066,.081,ink);
  box(x,.191,.218,4.69,.065,.411,0x747a7b)
 }
 for(const t of [-1,1]){
  const x=c+t*6.93;
  for(let j=-1;j<=1;j++)box(x+j*.938,2.27,.076,.046,4.29,.119,0x555c60);
  for(const y of [2.451,3.357])box(x,y,.092,2.91,.055,.142,0x474d52)
 }
 for(const k of [-3,-1,1,3]){
  const x=c+k*1.71,z=4.83;
  lathe(x,z,[[.13,.112],[.259,.111,0x202429],[.947,.094,ink],[.968,.094,0xb9b2a3],[1.039,.094,ink],[1.065,.064,ink],[1.072,0,0x4e5557]],10);
  solid(x,z,.214,.214)
 }
}
export function yomiuri(scene,block,b){
 const [[ex,ez],[wx,wz]]=b.p.slice(1,3);
 const theta=Math.atan2(wz-ez,ex-wx),co=cos(theta),si=sin(theta);
 const X=(ex+wx)/2,Z=(ez+wz)/2;
 const local=([x,z])=>[(x-X)*co-(z-Z)*si,(x-X)*si+(z-Z)*co];
 const {box,beam,panel,quad,solid,finish}=facadeTools(scene,block,'読売新聞東京本社',X,Z,theta);
 const [level,section]=b.sections[0],plinth=b.p.map(local),ring=section.map(local);
 const stone=granite(),office=windows(),low=lobby(false),high=lobby(true);
 const left=plinth[2][0],right=plinth[1][0],lobbyH=18.57;
 const c=ring[1][0],start=c-21.5;
 function roof(p,y){
  const points=p.map(([x,z])=>new Vector2(x,z));
  const pos=p.map(([x,z])=>[x,y,z]);
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[]))quad(pos[a],pos[c],pos[b],pos[b],0x788382)
 }
 function side(p,i,base,top){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=hypot(u-x,v-z),a=Math.atan2(v-z,x-u);
  const n=Math.max(1,round(w/3.05)),nx=sin(a),nz=cos(a);
  const face=(d,y,h,col,m,U=1,V=1)=>panel((x+u)/2+nx*d,y+h/2,(z+v)/2+nz*d,w,h,a,col,m,U,V);
  const upper=base===level;
  if(!upper&&i!==1){
   face(0,0,lobbyH,0xc4c5bc,high,n/6,1);
   face(.098,.13,.42,0x636261);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    panel(x+(u-x)*t+nx*.091,lobbyH/2,z+(v-z)*t+nz*.091,j%3===0?1.01:.09,lobbyH,a,j%3===0?0xc7c6bf:0x8d9b9c,stone,1,4)
   }
  }
  const bottom=upper?base:lobbyH;
  face(0,bottom,top-bottom,upper?0xd6efff:0xacaeb2,office,n/8,upper?5.25:2);
  // Dense silver fins over the hall and on the lower part of the east wing.
  if(!upper){
   const finCount=n*2;
   for(let j=0;j<=finCount;j++){
    const t=j/finCount;
    const xx=x+(u-x)*t,zz=z+(v-z)*t,wide=i!==1||xx>start;
    const depth=wide?.416:.21,h=wide?27.65:level-bottom;
    const size=wide?.305:.123;
    panel(xx+nx*depth,bottom+h/2,zz+nz*depth,size,h,a,wide?0xc8c8c0:0x95a3a8);
    for(const sign of [-1,1]){
     panel(xx+nx*depth/2+nz*size*.5*sign,bottom+h/2,zz+nz*depth/2-nx*size*.5*sign,depth,h,a+sign*PI/2,0x8e9090)
    }
   }
   face(.15,45.84,.535,0x899298);
   face(.18,46.32,.12,0x344748)
  }
  if(upper&&w>5){
   for(let j=1;j<n;j++){
    const t=j/n;
    panel(x+(u-x)*t+nx*.12,(bottom+top)/2,z+(v-z)*t+nz*.12,.141,top-bottom,a,j%5===0?0xcdd4d3:0x9ca7ad)
   }
   face(.139,top-12.96,7.76,0x697980,office,n/8,.25);
   face(.154,top-5.2,5.2,0xabb3b4);
   for(let j=0;j<10;j++)face(.161,top-5+j*.51,.122,0x6a787d)
  }
  face(.191,top-.45,.45,0xa2a9aa)
 }
 for(let i=0;i<4;i++)side(plinth,i,0,level);
 roof(plinth,level);
 // The very thin, returning east rim in the 68 m profile is a screen on
 // the roof garden. Separate it from the main tower and its north wing.
 const shape=[...ring.slice(0,8),...ring.slice(-2)];
 for(let i=0;i<shape.length;i++)side(shape,i,level,b.h);
 roof(shape,b.h);
 for(let i=7;i<16;i++){
  const [x,z]=ring[i],[u,v]=ring[i+1];
  beam([x,level+1.37,z],[u,level+1.37,v],.084,0x9ba9af);
  panel((x+u)/2,level+.68,(z+v)/2,hypot(u-x,v-z),1.36,Math.atan2(v-z,x-u),0x9cb4bc)
 }
 // Long, south-facing glass wall. Set the braces behind the front glazing.
 const wall=(x,u,y,h,d,t,col,U=1,V=1)=>panel((x+u)/2,y+h*.5,d,u-x,h,0,col,t,U,V);
 wall(left,c-4.638,0,4.62,-.047,low,white,2.5,1);
 wall(c+4.638,right,0,4.62,-.047,low,white,1.5,1);
 const glass=low.clone();
 glass.transparent=true;glass.opacity=.51;glass.depthWrite=false;
 wall(c-4.638,c+4.638,0,4.62,-.047,glass,white,.46,1);
 for(const t of [-1,1])panel(c+t*4.682,1.278,-.607,1.22,2.487,-t*PI/2,0x9e9d97,stone);
 box(c,2.472,-.627,9.39,.06,1.19,0x595952);
 box(c,.14,-.64,9.39,.105,1.2,0x686d6f);
 wall(left,right,4.62,lobbyH-4.62,-.837,high,white,2,1);
 box(0,4.58,-.407,right-left,.147,.92,0x51575a);
 box(0,lobbyH-.058,-.352,right-left,.19,1.03,0x838b8d);
 for(const t of [-1,1]){
  panel(t*(right-.015),11.55,-.415,.84,13.92,t*PI/2,0x566067)
 }
 const panes=44,pitch=(right-left)/panes;
 for(let i=0;i<=panes;i++){
  const x=left+i*pitch;
  box(x,11.57,-.026,.048,13.87,.169,0x2a363b);
  if(Math.abs(x-c)>10)box(x,2.28,.007,.063,4.55,.117,ink)
 }
 for(let j=1;j<6;j++){
  const y=4.65+j*(lobbyH-4.65)/6;
  box(0,y,.053,right-left,.065,.113,0x25323a);
  box(0,y+.032,.115,right-left,.015,.017,0x858d95)
 }
 const screen=surface('yomiuri-clear',64,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#54758b');t.addColorStop(.44,'#d6dfdb');t.addColorStop(1,'#617a90');r(0,0,w,h,t)
 });
 screen.transparent=true;screen.opacity=.198;screen.depthWrite=false;
 wall(left,right,4.62,lobbyH-4.62,-.009,screen,white);
 for(let i=0;i<8;i++){
  const a=left+(right-left)*i/8,b=a+(right-left)/8;
  beam([a,i%2?4.66:lobbyH,-.486],[b,i%2?lobbyH:4.66,-.486],.44,0x747671);
  if(i%2===0){
   box(a,11.537,-.459,.502,13.94,.39,0xa2a29c)
  }
 }
 const ribbon=surface('yomiuri-blue',128,32,(g,w,h,r)=>{
  r(0,0,w,h,'#133370');r(0,0,w,4,'#5071ae');r(0,24,w,8,'#112347');
  for(let i=0;i<42;i++)r(i*3,5,1,17,'#3682d5')
 });
 wall(left,right,4.91,.332,.071,ribbon,white,21);
 box(0,4.866,.078,right-left,.071,.171,0x182032);
 box(0,5.258,.078,right-left,.043,.171,0x383f42);
 for(let j=0;j<=8;j++){
  const x=left+.71+j*(right-left-1.42)/8;
  if(Math.abs(x-c)<11)continue;
  box(x,2.32,.107,1.234,4.64,.6,white,stone,1.23,3.83);
  solid(x,.195,1.234,.43)
 }
 portico({box,quad,panel,beam,solid},c,stone);
 finish()
}
