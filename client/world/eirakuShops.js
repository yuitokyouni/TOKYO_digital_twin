// Marunouchi Eiraku Building, 1F. West faces Nakadori, the tables occupy
// only the north edge of the passage between Eiraku and the trust bank.
// https://www.marunouchi.com/tenants/9728/ and /tenants/102/
import * as T from '../lib/three.js';
import {surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {shadows} from './museumGarden.js';

const {PI,sin,cos}=Math,white=0xffffff,frame=0x24201e,brass=0xc6a264;
function shopArt(){
 // Keep the same lighting across the two returns of the display window.
 const interior=surface('eiraku-display',1024,512,(g,w,h,r,R)=>{
  for(const x of [0,512]){
   const grad=g.createLinearGradient(0,0,0,h);
   const colors=x?['#171315','#73422e','#48251c','#161619']:['#32251d','#805130','#bb8447','#35221a'];
   colors.forEach((c,i)=>grad.addColorStop(i/3,c));r(x,0,512,h,grad);
   for(let j=0;j<4;j++){
    const a=x+128*j;
    r(a,0,10,h,'#211615');r(a+10,0,2,h,'#d7a465');
    if(x){
     r(a+67,0,3,106,'#1e1a15');
     g.fillStyle='#ffeac2';g.beginPath();g.arc(a+69,106,18,PI,2*PI);g.fill();
     for(let k=0;k<3;k++){
      const y=194+k*55;
      for(let i=0;i<7;i++){
       const u=a+20+i*15,c=['#232919','#37191a','#32372b'][Math.floor(R()*3)];
       r(u+3,y-45,4,16,c);r(u,y-32,10,32,c);r(u+1,y-23,8,13,'#dfc194')
      }
      r(a+12,y,116,6,'#1c1212');r(a+12,y+6,116,2,'#b79158')
     }
     r(a+12,327,115,89,'#641e1d');r(a+13,348,113,2,'#9d5450');
     r(a+2,366,126,8,'#d7c9a9');r(a+60,374,12,120,'#18191a')
    }else{
     for(let k=0;k<4;k++){
      const y=138+k*65;
      r(a+13,y-55,112,55,'#a86f3e');r(a+13,y-55,112,4,'#ffe5a2');
      for(let i=0;i<4;i++){
       const u=a+18+i*26,col=['#f9dfae','#cb9068','#813d2f','#e3ccab'][(i+j+k)%4];
       r(u,y-29,22,29,col);r(u+9,y-29,3,29,'#b58040');r(u,y-18,22,2,'#fff7cd')
      }
      r(a+12,y,116,6,'#4b2c1c')
     }
    }
   }
  }
 });
 const pane=surface('eiraku-shop-glass',256,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,76,h);
  ['#162328','#689097','#21272b','#84a7b3'].forEach((c,i)=>t.addColorStop(i/3,c));r(0,0,w,h,t);
  for(let x=0;x<w;x+=64){r(x,0,3,h,'#cbedea5c');r(x+4,0,9,h,'#97bfcc36')}
 });
 pane.transparent=true;pane.opacity=.26;pane.depthWrite=false;
 const sign=surface('eiraku-signs',768,384,(g,w,h,r,R)=>{
  r(0,0,w,256,'#ede3c9');
  for(let i=0;i<550;i++){
   g.beginPath();g.ellipse(R()*w,R()*256,3,11,R()*PI,0,2*PI);
   g.fillStyle='#ad8a441d';g.fill()
  }
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#685132';
  g.font='italic 110px Georgia,serif';g.fillText('Cadeau',384,80);
  g.font='21px Georgia,serif';g.fillText('M A R U N O U C H I',384,151);
  r(0,256,w,128,'#801b22');r(9,263,750,2,'#c79458');r(9,375,750,2,'#c79458');
  for(const x of [63,705])for(let i=-1;i<=1;i++){
   const a=x+23*i,b=322+(i?14:-19);
   for(let j=0;j<6;j++){
    const t=j*PI/3;
    g.fillStyle=i?'#ebaf81':'#fff0c4';g.beginPath();g.ellipse(a+11*sin(t),b+11*cos(t),5,9,-t,0,PI*2);g.fill()
   }
   g.fillStyle='#d57941';g.beginPath();g.arc(a,b,8,0,PI*2);g.fill()
  }
  g.fillStyle='#ffda8c';g.font='62px Georgia,serif';g.fillText('BISTRO DOUBLE',384,325,527)
 });
 return {interior,pane,sign}
}
function storefront({box,panel}){
 const {interior,pane,sign}=shopArt();
 // Negative d is the interior. A continuous L-shaped backing closes the
 // corner without putting a solid wall immediately behind either window.
 function side(west){
  const at=(u,y,d)=>west?[-d,y,u]:[u,y,d];
  const bar=(u,y,d,w,h,b,c)=>box(...at(u,y,d),west?b:w,h,west?w:b,c);
  const face=(u,y,d,w,h,m,...uv)=>panel(...at(u,y,d),w,h,west?-PI/2:0,white,m,...uv);
  const pier=(u,width)=>{
   bar(u,2.45,-.59,width,4.9,1.2,0xb8ab94);
   bar(u,.125,.016,width,.25,.045,0x504a42);
   for(let k=1;k<=5;k++)bar(u,.25+k*.78,.014,width,.01,.012,0x817869)
  };
  const lo=west?-3.32:0,hi=west?0:3.69,L=hi-lo,u=(hi+lo)/2;
  pier(west?lo-.51:hi+.405,west?1.02:.81);
  bar(u,2.45,-1.16,L,4.9,.08,frame);
  bar(u,.036,-.612,L,.072,1.05,0x49382a);
  face(u,1.78,-1.115,L,3.55,interior,.497,1,.001);
  bar(u,4.17,-.54,L,1.46,1.08,frame);
  face(u,4.07,.006,L-.15,1.02,sign,1,.14,0,.347);
  bar(u,3.31,-.03,L,.23,.13,frame);
  face(u,1.65,-.047,L,3.1,pane);
  for(let j=0;j<=3;j++)bar(lo+j*L/3,1.66,-.005,.077,3.32,.134,frame);
  bar(u,.063,-.038,L,.126,.111,frame);
  bar(u,2.84,.02,2.51,.704,.166,frame);
  face(u,2.84,.108,2.365,.595,sign,1,.49,0,.505);
  if(west){
   for(const s of [-1,1]){
    bar(u+s*.474,1.18,.098,.028,.69,.039,brass);
    for(const y of [.92,1.44])bar(u+s*.474,y,.023,.028,.028,.16,brass)
   }
   bar(-6.17,2.45,-.42,3.66,4.9,.79,0x282426);
   for(let j=0;j<7;j++)bar(-7.965+j*.597,2.46,-.008,.031,4.85,.058,0x3c3837);
   const poster=surface('eiraku-patisserie',256,256,(g,w,h,r,R)=>{
    r(0,0,w,h,'#b04858');
    for(let j=0;j<18;j++){
     const x=R()*w,y=R()*h;
     for(let k=0;k<6;k++){
      const a=k*PI/3;
      g.fillStyle=['#6c2235','#db8a7f','#edb18c'][j%3];
      g.beginPath();g.ellipse(x+14*sin(a),y+14*cos(a),9,18,-a,0,PI*2);g.fill()
     }
     r(x-4,y-4,8,8,'#f7d899')
    }
    r(0,223,w,33,'#eee1d2')
   });
   for(let j=0;j<2;j++)face(-6.24+j*1.018,1.72,.031,.949,1.49,poster,.499,1,.5*j)
  }else{
   // Two brass-edged trays of boxed short galettes inside the south window.
   bar(1.88,.39,-.625,3.26,.78,.7,0x563523);
   for(let j=0;j<2;j++){
    const y=.78+j*.326;
    bar(1.88,y,-.62,3.32,.045,.772,brass);
    for(let i=0;i<9;i++)bar(.482+i*.35,y+.108,-.513,.302,.171,.374,[0xe1bb85,0xe7d9c3,0x934632][(i+j)%3])
   }
   for(const x of [.245,1.88,3.515])bar(x,1.105,-.249,.025,.642,.028,brass);
   bar(1.88,1.439,-.603,3.32,.042,.744,brass)
  }
  return pier
 }
 side(true);
 // Walnut reveals turn inside the two outer window jambs.
 box(.608,1.736,-3.286,1.09,3.46,.061,0x4d3524);
 box(3.65,1.736,-.608,.071,3.46,1.09,0x4d3524);
 const pier=side(false);
 for(let j=0;j<3;j++){
  const x=7.4+6.5*j;
  pier(x+3.25,.7);
  box(x,2.45,-1.16,5.8,4.9,.08,frame);
  panel(x,1.76,-1.113,5.8,3.52,0,white,interior,.497,1,.501);
  panel(x,1.7,-.099,5.8,3.4,0,white,pane,3);
  for(let k=-3;k<=3;k++)box(x+k*.953,1.69,-.085,.071,3.38,.147,0x392522);
  box(x,.26,-.311,5.8,.52,.59,0x351d1b);
  box(x,2.64,-.087,5.8,.106,.134,frame);
  box(x,4.134,-.534,5.8,1.532,1.073,0x29211e);
  for(let k=0;k<6;k++)box(x,4.185+.118*k,.044,5.8,.048,.126,0x423732);
  if(j===1){
   box(x,3.751,.18,4.53,.786,.379,0x261c19);
   panel(x,3.751,.374,4.416,.737,0,white,sign,1,.322,0,.005)
  }
  box(x,3.316,.321,5.825,.077,.74,0x1a1919);
  box(x,3.26,.667,5.827,.12,.067,0x2b2623)
 }
}
function terrace(kit){
 const {quad,box,beam,solid}=kit,{lathe}=frontage(kit,surface);
 const shade=shadows(surface);
 const shadow=(x,z,w,d)=>quad([x-w,.014,z+d],[x+w,.014,z+d],[x+w,.014,z-d],[x-w,.014,z-d],white,shade);
 const cane=surface('eiraku-cane',160,160,(g,w,h,r)=>{
  g.beginPath();g.arc(80,80,78,PI,2*PI);g.lineTo(158,h);g.lineTo(2,h);g.closePath();
  g.save();g.clip();r(0,0,w,h,'#faf2d9');
  for(let i=0;i<26;i++)for(let j=0;j<26;j++){
   const k=Math.abs(i-13)%8;
   r(i*6,j*6,6,5.5,(k+j)%8<3?'#a16a36':'#e6d1a1')
  }
  g.restore();g.strokeStyle='#8f5421';g.lineWidth=10;g.stroke();
  g.strokeStyle='#edbd76';g.lineWidth=6;g.stroke()
 },true);
 cane.side=T.DoubleSide;cane.alphaTest=.45;
 function chair(x,z,angle){
  const at=(u,y,v)=>[x+u*cos(angle)+v*sin(angle),y,z+v*cos(angle)-u*sin(angle)];
  const caneColor=0xd3a266;
  for(const i of [-1,1])for(const j of [-1,1]){
   beam(at(i*.189,0,j*.193),at(i*.145,.447,j*.144),.03,caneColor)
  }
  lathe(x,z,[[.42,.211],[.463,.221,caneColor],[.47,0,0xf0e2bc]],8);
  // Wrap the woven inset around the seat, lifting the arch above the rim.
  const back=(i,y)=>at(.224*sin(i*.59),y,(.214+(y-.45)*.146)*cos(i*.59));
  for(let j=-2;j<2;j++)quad(back(j,.439),back(j+1,.439),back(j+1,.958),back(j,.958),white,cane,.25,1,.5+j*.25)
 }
 function umbrella(x,z,folded){
  box(x,1.661,z,.057,1.902,.057,0x70513f);
  if(folded){
   // The folded fabric gathers at the tie and flares again at its hem.
   const point=(i,y,r)=>[x+r*sin(i*PI/8),y,z+r*cos(i*PI/8)];
   for(let i=0;i<16;i++){
    const end=k=>point(k,k%2?1.14:1.21,k%2?.164:.098);
    const trim=k=>point(k,k%2?1.172:1.242,k%2?.156:.095);
    const tie=k=>point(k,1.65,.082);
    const top=k=>point(k,2.54,.039);
    quad(end(i),end(i+1),trim(i+1),trim(i),0xfff4df);
    quad(trim(i),trim(i+1),tie(i+1),tie(i),i%2?0xb9192d:0xe83945);
    quad(tie(i),tie(i+1),top(i+1),top(i),i%2?0xcc1b2d:0xf13c48)
   }
   lathe(x,z,[[1.642,.093],[1.692,.093,0xa81524],[1.708,.085,white]]);
   return
  }
  const cloth=surface('eiraku-parasol',128,128,(g,w,h,r)=>{
   const grad=g.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#ff8580');grad.addColorStop(1,'#be1d2f');r(0,0,w,h,grad);
   r(0,0,2,h,'#760c17')
  },true);
  cloth.side=T.DoubleSide;
  for(let i=0;i<8;i++){
   const point=(j,y,r)=>[x+r*sin(j*PI/4),y,z+r*cos(j*PI/4)];
   const a=point(i,2.15,1.4),b=point(i+1,2.15,1.4);
   quad(a,b,point(i+1,2.54,.032),point(i,2.54,.032),i%2?0xffdecf:white,cloth);
   quad(point(i,2.01,1.4),point(i+1,2.01,1.4),b,a,0xd33c48);
   quad(point(i,1.99,1.4),point(i+1,1.99,1.4),point(i+1,2.01,1.4),point(i,2.01,1.4),0xfff4df);
   beam([x,2.493,z],point(i,2.12,1.37),.018,0x634538)
  }
  shadow(x,z,1.91,1.89)
 }
 // Pair the chairs across each marble table. Leave a walkable gap at
 // each doorway and keep all the collision bounds north of the bollards.
 for(const [i,x] of [5.94,8.31,11.92,14.33,18.15,20.71].entries()){
  const z=i<2?1.2:2.04,a=i%2?.24:-.17;
  shadow(x,z,1.23,1.32);
  lathe(x,z,[[0,.239],[.05,.212,frame],[.114,.054,frame],[.705,.045,frame]],10);
  box(x,.707,z,.653,.024,.653,brass);
  box(x,.735,z,.674,.036,.674,0xfff8e9);
  for(const s of [-1,1]){
   const t=a+(s===1?.5:-.5)*PI;
   chair(x+.515*sin(t),z+.515*cos(t),t)
  }
  if(i===1||i===2||i===4)umbrella(x,z,i!==4);
  solid(x,z,1.56,.78)
 }
 // Stainless patio heaters with narrow stems and domed reflectors.
 for(const [x,z] of [[7.14,2.18],[15.69,2.72]]){
  lathe(x,z,[[0,.211],[.063,.211,0x57575a],[.084,.194,0xb0aea9],[.744,.167,0xc8cac9],
   [.794,.097,0xe5e6de],[.826,.045,0x979da0],[1.729,.045,0xd4d8da],[1.762,.143,0x454443],
   [1.96,.149,0x8f857d],[1.995,.396,0xafb1af],[2.032,.396,0x777875],[2.111,.228,0xc4c7cb],
   [2.146,.118,0xe0e2e3],[2.151,0,0xf6f4ec]],12);
  shadow(x,z,.58,.58);
  solid(x,z,.46,.46)
 }
 const menu=surface('eiraku-menu',256,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#252224');g.fillStyle='#fae3a3';g.font='24px Georgia,serif';g.textAlign='center';g.fillText('BISTRO DOUBLE',128,36);
  for(let i=0;i<100;i++){
   const a=R()*2*PI,d=R()*72;
   g.fillStyle=i?['#bc6b32','#804529','#9bb035','#f6cb68'][i%4]:'#ede3ce';
   g.beginPath();g.arc(i?128+d*sin(a):128,i?151+d*cos(a):151,i?R()*12:98,0,PI*2);g.fill()
  }
  r(22,264,212,96,'#eee6d8');g.fillStyle='#80211c';g.font='italic 28px Georgia,serif';g.fillText('Menu',128,297);
  for(let j=0;j<3;j++)r(50,310+14*j,156,4,'#764735')
 });
 // Cant the board towards walkers arriving from Nakadori.
 const x=9.35,z=2.7;
 const at=(u,y,v)=>[x+.6*u-.8*v,y,z+.8*u+.6*v];
 for(const s of [-1,1]){
  for(const j of [-1,1])beam(at(s*.28,0,j*.246),at(s*.28,1.149,0),.044,frame);
  quad(at(-s*.28,.245,s*.214),at(s*.28,.245,s*.214),at(s*.28,1.145,s*.02),at(-s*.28,1.145,s*.02),white,menu)
 }
 solid(x,z,.74,.76)
}
export function eirakuShops(kit){
 storefront(kit);
 terrace(kit)
}
