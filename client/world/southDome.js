// Marunouchi South, outside the JR fare gates. The eight bays, restored
// clerestory and central paving follow Kajima's completion photos 01 and 02.
// https://www.kajima.co.jp/tech/tokyo_station/album/dome.html
// https://rekichiri.com/tokyo-station-dorin-square-access/ photos 1–4
// The apron and stairs are compressed. No paid-area or hotel access here.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,sin,cos,tan,abs,max,min}=Math,H=PI/2,Q=PI/4,TAN=tan(Q/2);
const white=0xffffff,dark=0x2b2420,ivory=0xfff2d1,bronze=0x6b5544,steel=0xb0aba1;
const footprint=(x,z)=>max(abs(x),abs(z))<11.12&&abs(x)+abs(z)<15.71||
  x< -10&&(x> -13.63&&abs(z)<3.74||x> -15.6&&abs(z)<1.96);
export const domeRoom={
 label:'東京駅　丸の内南口',start:[-9,0,H],build,
 contains:(x,z,r=0)=>[-r,r].every(a=>[-r,r].every(b=>footprint(x+a,z+b))),
 floor:x=>min(0,(x+13.6)*.5),
 links:[
  {x:9.22,z:0,yaw:H,width:6.75,to:'jrSouth',manual:true,label:'改札内の南通路へ'},
  {x:-14.8,z:0,yaw:-H,width:3.74,to:'tokyoSouth',arrive:[5,24,-H],label:'B1 動輪の広場へ'},
  ...[-1,1].map(k=>({x:-12.4,z:3.14*k,yaw:k<0?0:PI,width:2.47,to:'stationDoor',label:'丸の内駅前広場へ'}))
 ]
};

function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,u,v,col)=>{g.fillStyle=col;g.fillRect(x,y,u,v)};
 const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
 const txt=(s,x,y,size,width,col='#ffffff')=>{
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='600 '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(s,x,y,width)
 };
 draw(g,rect,disc,txt);
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
 return new T.MeshBasicMaterial({map:m,side:T.DoubleSide,vertexColors:true})
}
function pavement(){
 return paint(1536,1536,(g,r,c)=>{
  g.translate(768,768);
  r(-768,-768,1536,1536,'#b29e85');
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
   r(i*80+.6,j*80+.6,79,79,(i+j)%2?'#d6c7b3':'#e6d9c9');
   g.save();g.translate(i*80,j*80);g.rotate(Q);r(-8,-8,16,16,'#574b41');g.restore()
  }
  for(const [a,col] of [[475,'#65554a'],[468,'#ede3d1'],[442,'#514236'],[423,'#d9cbbb'],[409,'#625148']])c(0,0,a,col);
  for(let j=0;j<48;j++){
   g.rotate(PI/24);r(-13,154,26,251,'#d9c8b2');r(-11,349,22,38,'#f4ebd3')
  }
  for(const [a,col] of [[333,'#dccab3'],[327,'#695747'],[315,'#54473e'],[200,'#e7d4b8'],[185,'#494039'],[156,'#fff3d8']])c(0,0,a,col);
  for(let j=0;j<24;j++){g.rotate(PI/12);r(-24,210,48,90,'#cebda3');r(-22,220,44,70,'#e6d8c7')}
  for(let i=-10;i<10;i++){r(i*54,-483,1.1,966,'#705e503d');r(-483,i*54,966,1.1,'#705e503d')}
  for(const x of [-605,-344,-297,-202,-84,-60,72,198,257,292,515]){
   const f=g.createLinearGradient(x-30,0,x+30,0);
   f.addColorStop(0,'#fff0');f.addColorStop(.47,'#fff5d955');f.addColorStop(1,'#fff0');r(x-30,-750,60,1500,f)
  }
  let seed=1193;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<98000;i++)r(1536*rand()-768,1536*rand()-768,2,2,i%2?'#1c1b1910':'#fff2');
  const vignette=g.createRadialGradient(0,0,180,0,0,890);
  vignette.addColorStop(0,'#fff1');vignette.addColorStop(1,'#3e2d207e');r(-768,-768,1536,1536,vignette)
 })
}
function clerestory(){
 return paint(768,960,(g,r,c)=>{
  r(0,0,768,960,'#e9c784');
  for(const [rad,col] of [[383,'#a48665'],[377,'#fff4da'],[360,'#cabaa5'],[352,'#fffff4'],[339,'#decaa9'],[328,'#fffae2'],[319,'#dfb962']])c(384,414,rad,col);
  for(let i=0;i<64;i++)c(384-347*cos(i*PI/63),414-347*sin(i*PI/63),3.7,'#a08659');
  for(const x of [30,738]){
   for(const [d,col] of [[47,'#f7e5c1'],[39,'#a38e68'],[32,'#466c60'],[13,'#f9ecd4']])c(x,68,d,col)
  }
  for(const x of [244,506]){
   r(x-12,118,30,276,'#9b7e52');r(x-9,120,28,272,'#fff4db');
   for(const j of [140,163,183])c(x+5,j,9,'#cbab7f')
  }
  for(const y of [365,389,882,906]){r(0,y,768,26,'#b99f76');r(0,y,768,18,'#fff1d3')}
  for(const x of [47,257,511,721]){
   r(x-26,356,52,532,'#b89d77');r(x-22,362,38,526,'#f4e6cb');r(x-17,362,7,515,'#fffce9');
   for(let i=-2;i<=2;i++)c(x+12*i,360,14,'#fffae5')
  }
  for(const x of [150,384,618]){
   const w=x===384?174:118;
   r(x-w/2-9,412,w+18,455,'#fff2d2');r(x-w/2-4,424,w+8,440,'#624f3b');
   for(let j=0;j<6;j++)for(let k=-1;k<=0;k++){
    r(x+k*w/2+4,430+j*71,w/2-8,64,j%3?'#3d5051':'#2b393c');r(x+k*w/2+4,434+j*71,w/2-8,6,'#a7bcb0')
   }
  }
 })
}
const sign=(jp,en,exit=false)=>{
 const m=paint(1024,154,(g,r,c,t)=>{
 r(0,0,1024,154,'#1e2227');
 if(exit){r(0,0,273,154,'#ffdb59');t('↑ 出口',136,77,66,254,'#202022')}
 t(jp,exit?648:512,51,67,exit?686:982);t(en,exit?648:512,117,35,exit?715:976)
 });
 m.side=T.FrontSide;return m
};
function build(scene,block){
 const {box,quad,beam,panel,finish}=facadeTools(scene,block,'Marunouchi South Dome',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const arch=clerestory();
 const shadow=paint(96,96,(g,r)=>{
  const f=g.createRadialGradient(48,48,8,48,48,48);
  f.addColorStop(0,'#2b1d1188');f.addColorStop(.5,'#34201037');f.addColorStop(1,'#34201000');r(0,0,96,96,f)
 });
 shadow.transparent=true;shadow.depthWrite=false;
 const slab=(a,b,c,d,y,col,m=lit)=>quad([a,y,d],[b,y,d],[b,y,c],[a,y,c],col,m);
 slab(-11.2,11.2,-11.2,11.2,0,white,pavement());
 const point=(a,d,y,u=0)=>[d*sin(a)+u*cos(a),y,d*cos(a)-u*sin(a)];
 function cylinder(x,z,y,Y,r,R,c,n=24){
  for(let i=0;i<n;i++){
   const p=(j,t,h)=>[x+t*sin(PI*2*j/n),h,z+t*cos(PI*2*j/n)];
   quad(p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y),c)
  }
 }
 for(let i=0;i<8;i++){
  const a=i*Q, P=(u,y,d)=>point(a,d,y,u);
  function wall(d,y,h,c,mat=lit,w=2*d*TAN+.005,u=0){
   panel(...P(u,y,d),w,h,a+PI,c,mat)
  }
  function band(d,y,D,Y,c){
   quad(P(-d*TAN,y,d),P(-D*TAN,Y,D),P(D*TAN,Y,D),P(d*TAN,y,d),c,lit)
  }
  // Street doors are west, JR gates east. The centre line is kept open.
  if(i===6||i===2){
   for(const side of [-1,1])wall(11.16,2.39,4.8,dark,lit,.98,4.15*side);
   wall(11.17,4.07,1.44,0x322720);
  }else{
   wall(11.16,2.44,4.89,0xcbb99d);
   wall(11.13,.27,.53,bronze);wall(11.12,4.19,1.13,dark);
   for(let j=-4;j<=4;j++)wall(11.13,2.1,3.1,0xb49c84,lit,.018,j);
   if(i!==3&&i!==1){
    for(let j=-1;j<=1;j++){
     wall(11.11,1.59,3.16,0x41372d,lit,2.11,2.27*j);
     wall(11.07,1.65,2.72,0x4c5352,lit,1.84,2.27*j);
     wall(11.06,2.67,.15,0x8d9084,lit,1.83,2.27*j);
     for(const k of [-1,1])wall(11.02,1.5,2.94,0xaca088,lit,.047,2.27*j+k*.46)
    }
   }else if(i===3){
    wall(11.04,2.49,1.73,0xfff7df,lit,5.3);
    for(let j=-5;j<=5;j++)wall(11.02,2.44,1.27,0xb6c1bb,lit,.29,j*.45);
    wall(10.99,2.68,.047,0x3aa367,lit,4.92);
    for(let j=-2;j<=2;j++){
     wall(11,.85,1.54,0x79786e,lit,.92,j);
     wall(10.94,1.28,.57,0xc8e3d3,lit,.69,j);
     wall(10.92,1.59,.11,0x29a257,lit,.84,j);
     wall(10.91,.65,.24,0x24292c,lit,.54,j)
    }
   }else{
    wall(11.07,1.46,2.9,0x362f2a,lit,3.88);
    wall(11.04,1.32,2.63,0x94252c,lit,1.24);
    wall(11.02,2.98,.54,0xfffee9,lit,3.64)
   }
  }
  for(const [d,y,h,c] of [[11.12,4.8,.2,0xfff7da],[11.05,5.06,.31,ivory],[10.99,6.72,3.06,0xe8d6b0],[10.96,8.3,.16,0xfffbea]])wall(d,y,h,c);
  for(let j=-3;j<=3;j++){
   wall(10.86,6.81,2.46,0x514532,lit,1.04,j*1.26);
   for(const u of [-.23,.23])wall(10.84,6.81,2.22,0x494945,lit,.41,j*1.26+u);
   wall(10.82,7.51,.076,bronze,lit,1.06,j*1.26)
  }
  band(11.2,5.15,9.64,5.15,ivory);
  wall(9.64,5.33,.37,0xc3ae8e);wall(9.67,5.92,.9,0x9c9d88);
  for(let j=-12;j<=12;j++)wall(9.6,5.91,.94,bronze,lit,.04,j*.32);
  wall(9.58,6.39,.067,dark);
  band(11.18,8.38,6.72,8.38,ivory);
  for(let j=-4;j<=4;j++)beam(P(j*.75,8.36,11),P(j*.62,8.36,6.69),.043,bronze);
  for(const d of [7,8,9,10])wall(d,8.36,.075,bronze);
  const [x,,z]=P(6.84*TAN,0,6.84);
  slab(x-1.02,x+1.02,z-1.02,z+1.02,.008,white,shadow);
  cylinder(x,z,0,8.06,.333,.294,steel);
  block(x,z,.7,.7);
  for(const [y,Y,r,R] of [[0,.18,.47,.42],[.18,.49,.42,.34],[7.65,8.13,.31,.57],[8.13,8.36,.56,.62]])cylinder(x,z,y,Y,r,R,steel);
  for(let j=0;j<12;j++){
   const t=j*PI/6;
   beam([x+.334*sin(t),.34,z+.334*cos(t)],[x+.291*sin(t),7.7,z+.291*cos(t)],.037,0x83796a)
  }
  wall(6.67,8.69,.78,0xac9671);
  for(let j=-9;j<=9;j++)wall(6.65,8.7,.56,ivory,lit,.12,j*.28);
  band(6.64,9.04,8.15,9.04,0xebd2a6);
  wall(8.14,13.12,8.18,white,arch);
  for(const y of [9.07,9.75,9.88])wall(6.65,y,.071,dark);
  for(let j=-17;j<=17;j++)wall(6.62,9.47,.81,dark,lit,.021,j*.16);
  for(const [d,y,h,c] of [[8.1,17.22,.34,ivory],[7.94,17.46,.21,0xcbb294],[7.84,17.66,.28,ivory]])wall(d,y,h,c);
  band(8.14,17.17,7.51,17.89,ivory);
  // Each clerestory bay feeds three bright windows and four curved ribs.
  wall(7.51,18.76,1.76,0xe1b764);
  for(const j of [-1,0,1])wall(7.49,18.8,1.57,0xfffee9,lit,1.19,j*1.45);
  for(const [d,y,D,Y,c] of [[7.52,19.62,7.09,20.91,ivory],[7.09,20.91,5.81,22.21,0xe8ce97],[5.81,22.21,4.33,22.62,ivory],[4.33,22.62,1.58,22.69,0xe7bd61],[1.58,22.69,0,22.7,0x603725]]){
   band(d,y,D,Y,c);
   for(const t of d>4.4?[-1,-.7,-.23,.23,.7]:[-1])beam(P(t*d*TAN,y-.065,d),P(t*D*TAN,Y-.065,D),.142,0x4c291e)
  }
  for(const d of [4.33,1.59])beam(P(-d*TAN,22.5,d),P(d*TAN,22.5,d),.21,0x4c291e);
  for(let j=0;j<5;j++)for(const side of [-1,1]){
   beam(P(4.33*TAN,22.36,4.33),P(4.33*TAN+side*(.83-.088*j),22.37-.075*j,4.66+j*.08),.135,ivory)
  }
 }
 // Rail-facing throat. Only the public side of the gates is accessible.
 const face=(x,y,z,w,h,m,c=white)=>panel(x,y,z,w,h,-H,c,m);
 slab(11.12,22,-4,4,-.005,0xb9b3a3);
 slab(11.12,22,-4,4,3.43,0xddd7c1);
 const rear=paint(768,352,(g,r,c)=>{
  r(0,0,768,352,'#d6d9d0');r(0,234,768,118,'#adafa7');
  for(let j=0;j<10;j++){
   const x=80*j;r(x,76,69,152,'#818d94');r(x+4,79,61,120,'#adc7cf');
   r(x+6,116,59,26,'#d8e3dc');r(x+6,124,22,15,'#648976');
   r(x+30,213,6,24,'#465254')
  }
  for(const x of [81,522]){
   r(x,60,26,184,'#bdbbb4');r(x+19,64,9,180,'#a5a096');
   r(x-12,191,54,44,'#b8b6ab');r(x-12,177,54,9,'#747772');
   r(x-8,43,217,36,'#2e3435');r(x,49,34,23,'#e4bf45');r(x+52,53,108,9,'#f3f4e1')
  }
  for(let i=0;i<4;i++)r(0,4+i*15,768,7,'#fffef5')
 });
 face(21.85,1.79,0,8,3.72,rear);
 for(let i=0;i<5;i++){
  const x=11.88+i*2.09;
  slab(x,x+.23,-3.98,3.98,3.42,0xfffeee);
  for(const k of [-1,1]){
   box(x+.72,1.68,k*3.8,2.12,3.42,.21,0xa49886);
   box(x,1.73,k*3.2,.32,3.46,.37,0xc8c2ba)
  }
 }
 const trains=paint(1024,212,(g,r,c,t)=>{
  r(0,0,1024,212,'#191d22');
  for(let i=0;i<2;i++){
   const x=i*512;
   t(i?'新幹線　Shinkansen':'在来線　JR Lines',x+256,24,29,430);
   for(let j=0;j<5;j++){
    const y=52+j*30;
    r(x+22,y,29,20,['#65b750','#349cce','#f08e21','#e8cd36','#33828b'][j]);
    for(let k=0;k<39;k++)if((k+4*j)%9)r(x+69+11*k,y+1,6+(k*j)%4,13-j%3,k%12<4?'#a9e6ac':'#ece6de')
   }
  }
 });
 face(11.03,4.2,0,5.92,.84,sign('丸の内南口','Marunouchi South Gate'));
 face(11.01,3.23,0,5.16,1.07,trains);
 const clock=paint(256,256,(g,r,c)=>{
  r(0,0,256,256,'#252420');c(128,128,117,'#423a2c');
  g.translate(128,128);
  for(let i=0;i<60;i++){g.rotate(PI/30);r(-2,-108,4,i%5?9:22,'#e1d896')}
  g.rotate(.87);r(-5,-94,10,107,'#fff2ab');g.rotate(-1.9);r(-7,-67,14,74,'#fff2ab')
 });
 face(11,3.24,-3.07,.86,.86,clock);
 for(let j=-3;j<=3;j++){
  const z=j*1.05;
  slab(9.21,11.61,z-.62,z+.62,.006,white,shadow);
  box(10.51,.48,z,1.44,.91,.28,0x534f48);
  box(10.48,.69,z,1.48,.49,.31,steel);
  box(10.48,.94,z,1.56,.14,.32,0x323535);
  box(9.88,1.03,z,.29,.04,.24,0x64bae4);
  face(9.686,.8,z,.21,.13,lit,0xa2ec70);
  if(j!==3)box(10.76,.4,z+.53,.064,.53,.75,0x344348)
 }
 block(10.72,0,2.03,7.43);
 for(const k of [-1,1]){
  box(10.5,1.76,3.91*k,1.58,3.53,.48,0x4c443d);
  block(10.5,3.91*k,1.58,.48)
 }
 // Emperor's Palace side. Straight ahead from the ticket gates is the
 // descending flight. The two sides of the covered landing open to the plaza.
 const west=(x,y,z,w,h,m,c=white)=>panel(x,y,z,w,h,H,c,m);
 west(-11,3.66,0,7.14,.93,sign('皇居方面　丸の内駅前広場','Imperial Palace  /  Marunouchi Square',true));
 slab(-13.61,-11.13,-3.86,3.86,0,0xcac5b6);
 slab(-18.7,-11.12,-3.88,3.88,4.27,ivory);
 for(const k of [-1,1]){
  for(let i=0;i<4;i++)box(-11.04,1.56,k*(2.2+.44*i),.28,3.11,.42,0x483a30);
  box(-11,1.54,k*2.27,.06,2.87,.06,steel);
  block(-11,2.89*k,.28,1.78);
  slab(-13.61,-13.16,2*k,3.69*k,.021,0xc49d46);
 }
 const outside=paint(768,384,(g,r,c)=>{
  const grad=g.createLinearGradient(0,0,0,384);
  grad.addColorStop(0,'#ade1ff');grad.addColorStop(.6,'#f1fbff');grad.addColorStop(.61,'#d5d1c5');grad.addColorStop(1,'#afa99c');
  r(0,0,768,384,grad);
  for(let i=0;i<10;i++){
   const y=107+67*cos(i*8.67);
   r(i*85,y,83,198-y,'#879cac');
   for(let j=0;j<6;j++)r(i*85+14*j,y,3,198-y,'#bfccc8');
   for(let j=y;j<198;j+=8)r(i*85,j,83,1.6,'#d3ded9')
  }
  let seed=313;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  r(0,188,768,47,'#a7bba8');
  for(let i=0;i<8;i++){
   const x=i*113+17;
   r(x-4,145,8,100,'#635c45');r(x-4,145,2.5,100,'#a99b78');
   for(let b=-1;b<=1;b++){
    g.fillStyle='#5d5846';g.beginPath();g.moveTo(x-2,206);g.lineTo(x+28*b,151);g.lineTo(x+3,200);g.fill();
    for(let k=0;k<10;k++){
     const u=x+b*27+rand()*24-12,v=121+18*abs(b)+rand()*27;
     for(let j=0;j<93;j++){
      const theta=2*PI*rand(),d=rand()*24;
      c(u+d*cos(theta),v+d*sin(theta),1+rand()*4,['#659049','#7ea04f','#50763f','#90a95c','#a9c473','#6d944b'][j%6])
     }
    }
   }
   r(x-38,236,76,8,'#918675');r(x-38,233,76,3,'#ded4bd');
   for(let j=0;j<99;j++)c(x-35+rand()*70,231-6*rand(),3,rand()>.4?'#809458':'#56673f');
   r(x-52,224,5,30,'#767976');r(x-51,224,1,30,'#d6d8ce');
  }
  for(const y of [252,263,278,299,334])r(0,y,768,1,'#77716144');
  for(let i=-12;i<=12;i++){
   g.strokeStyle='#66564433';g.beginPath();g.moveTo(384+i*35,246);g.lineTo(384+i*128,384);g.stroke()
  }
 });
 west(-18.42,2,0,8.1,4.66,outside);
 for(const z of [-2.02,2.02])slab(-18.45,-13.59,z<0?-3.88:z,z<0?z:3.88,-.002,0xcac5b6);
 for(const k of [-1,1]){
  box(-12.38,3.76,k*3.54,.045,1.15,.043,bronze);
  box(-12.42,2.94,k*3.5,2.36,.43,.14,dark)
 }
 const plaza=sign('丸の内駅前広場','Marunouchi Square',true);
 for(const k of [-1,1]){
  panel(-14.8,2,3.8*k,7.45,4.66,k<0?0:PI,white,outside);
  panel(-12.42,2.94,3.42*k,2.34,.39,k<0?0:PI,white,plaza);
  box(-16.05,-.91,2.12*k,5.11,3.84,.27,0x504945);
  for(let i=0;i<7;i++)box(-13.62-.76*i,2.4,2.12*k,.067,3,.067,steel);
  beam([-13.55,.91,1.79*k],[-18.09,-1.36,1.79*k],.07,steel)
 }
 for(let i=0;i<16;i++){
  const x=-13.745-i*.29,y=-.145*i;
  box(x,y-.11,0,.29,.22,3.99,0x9c9790);
  box(x-.124,y+.007,0,.04,.014,3.98,0x514b43)
 }
 for(let i=0;i<3;i++)for(let j=-19;j<=19;j++)box(-13.14-.12*i,.007,j*.095,.06,.014,.06,0xe1c16e);
 // The landing continues beyond the transfer plane. From the top,
 // the last risers and the far concourse are visible under the sign.
 slab(-24,-18.19,-2.01,2.01,-2.32,0x9c948b);
 slab(-24,-18.2,-2.01,2.01,.29,0xe5d4b8);
 for(const k of [-1,1])box(-21,-1.13,2.03*k,6,3,.1,0x81786e);
 for(let j=0;j<5;j++){
  const x=-18.63-j*1.16;
  slab(x-.12,x+.15,-2,2,.28,0xfffeed)
 }
 west(-23.88,-.99,0,4.05,2.73,rear);
 box(-18.29,.72,0,.21,.86,4.13,dark);
 west(-18.18,.71,0,4,.61,sign('↓ 丸の内地下通路　丸ノ内線','Underground Passage   /   Marunouchi Line'));
 box(-18.05,.31,0,.76,.048,3.85,ivory,lit);
 finish()
}
