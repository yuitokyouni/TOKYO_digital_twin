// The view from the eastbound escalators. North to south: the open
// pharmacy, blue shutter and ticket machines. All artwork is drawn locally.
import {shops} from './keiyoLayout.js';
const white=0xffffff,steel=0xbcc0bc;

function fantasyShop(texture){
 return texture(1280,768,(r,t,grad,d,g)=>{
  // Left 256 px: the side door and its enamel surround.
  r(0,0,256,768,grad(0,0,256,10,'#081539','#003ca5','#0047b6','#021553'));
  r(0,85,256,678,grad(0,85,0,763,'#010a2600','#040f49cf'));
  r(43,266,161,502,'#05071d');
  r(51,274,147,486,grad(54,260,192,750,'#030b29','#03104b','#02082a'));
  r(57,276,66,7,'#8398b6');r(58,283,9,18,'#768299');
  r(208,277,40,71,'#b9c7c6');r(210,279,36,54,'#f4f8e6');
  d(228,298,11,'#147bb2');d(228,298,7,'#f4f8e6');r(211,336,34,8,'#274067');
  d(125,175,47,'#041645');d(125,175,43,'#eef7ff');
  t('Fantasy Shop',125,172,14,73,'#11244f');t('by Belle Maison',125,186,8,62,'#11244f');
  // Light across the shutter falls away towards each guide rail. Bake
  // the narrow rolled seams into the material so they filter at a distance.
  r(256,0,1024,768,grad(256,0,1280,0,'#010723','#072464','#092779','#03165c','#010524'));
  r(256,0,1024,768,grad(0,0,0,768,'#030517ad','#00134b00','#1938a12e','#0104115e'));
  for(let y=0;y<768;y+=16){
   r(256,y,1024,16,grad(0,y,0,y+16,'#02061bc7','#496aca66','#22399610','#10226300','#0004164b'));
   r(256,y+3,1024,1,'#779bef44')
  }
  for(const x of [275,1190])r(x,0,76,768,grad(x,0,x+76,0,'#94baff00','#86aaff20','#94baff00'));
  const ink='#ecfbff';
  for(const y of [378,462])r(642,y,252,2,ink);
  for(const side of [-1,1])for(const [dx,y,n] of [[148,404,10],[128,384,8],[122,455,8],[138,443,5]]){
   g.save();g.translate(768+side*dx,y);
   for(let i=0;i<4;i++){
    g.rotate(Math.PI/2);g.fillStyle=ink;g.beginPath();g.moveTo(-n*.25,0);
    g.lineTo(0,-n);g.lineTo(n*.25,0);g.fill()
   }
   g.restore()
  }
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
  g.font='italic bold 32px Georgia,serif';g.fillText('Disney',768,349,105);
  g.font='bold 43px Georgia,serif';g.fillText('Fantasy Shop',768,420,235);
  g.font='italic bold 23px Georgia,serif';g.fillText('by Belle Maison',768,496,180);
  t('©Disney',871,541,11,54,ink)
 })
}

function pharmacy(texture){
 return texture(1024,896,(r,t,grad,d,g)=>{
  // Back-lit letters over a pearl soffit with a burgundy lower band.
  const wine='#78172c';
  r(0,0,1024,144,grad(0,0,1024,0,'#725b54','#c6a993','#b49987','#866650'));
  for(let y=0;y<100;y+=8)r(0,y,1024,2,'#66484547');
  r(0,99,1024,45,grad(0,98,0,144,'#48071b',wine,'#5b0e23'));
  r(0,1,1024,6,wine);
  g.font='bold italic 86px Georgia,serif';g.textBaseline='middle';
  g.strokeStyle='#4e2730';g.lineWidth=7;g.strokeText('Keiyo Drug',198,54,643);
  g.fillStyle='#fffef6';g.fillText('Keiyo Drug',197,51,643);
  t('K O K U M I N',460,122,32,362,'#fffbdc');
  r(0,144,1024,112,'#fffbe3');r(8,151,1008,98,'#b02253');
  t('ポイントキャンペーン',514,184,44,930,'#fff');
  t('開 催 中',514,227,37,480,'#fff59b');
  // Four product rows, with a different package height, cap and price
  // strip per group. The same sheet is used for the aisle and rolling racks.
  const colors=['#3d85ab','#79b496','#eb9472','#cc5371','#454d85','#daa844','#537f84','#603944'];
  for(let j=0;j<4;j++){
   const y=256+j*160;
   r(0,y,1024,160,grad(0,y,0,y+160,'#747369','#faf5d9','#d6d5c9','#939387'));
   for(let i=0;i<32;i++){
    const id=Math.floor((i+j)/3)+j*13,x=32*i;
    const h=73+id*37%49,c=colors[id%8],Y=y+131-h;
    if(id%3===0){
     r(x+8,Y-9,16,12,c);r(x+5,Y-2,22,7,'#f8f6dc')
    }else if(id%3===1){
     r(x+1,Y+1,29,h,grad(x,Y,x+30,Y,c,'#fffefb',c));
     r(x+2,Y+2,26,h*.40,c);r(x+5,Y+11,19,3,'#fff');r(x+3,Y+17,24,4,'#fff');
     r(x+4,Y+h*.58,21,2,'#252226');r(x+5,Y+h*.62,20,2,'#252226');
     d(x+16,Y+h-15,10,c);d(x+16,Y+h-15,6,'#f7f4ca');
     continue
    }
    r(x+1,Y+2,31,h,'#33302a79');
    r(x+1,Y,30,h,grad(x,Y,x+31,Y,'#b9b8ac','#fffdec',id%4?'#fffadf':c,'#bbb29f'));
    r(x+2,Y+6,27,8,c);r(x+2,Y+h*.43,28,22,c);
    d(x+16,Y+h*.43+10,6,'#ffffe3');r(x+7,Y+21,18,3,'#53555e');
    r(x+8,Y+26,15,2,'#666267');r(x+4,Y+h-10,25,4,c);
    r(x+3,Y+1,4,h-5,'#fff6')
   }
   r(0,y+131,1024,29,'#fffdf5');r(0,y+152,1024,8,'#999787');
   for(let i=0;i<10;i++){
    r(13+i*102,y+132,70,19,i%3?'#f2f2dd':'#ffe66e');
    t('¥'+(198+((i*3+j)%9)*100),49+i*102,y+142,15,60,wine)
   }
  }
 })
}

function tickets(texture){
 return texture(640,640,(r,t,grad,d)=>{
  r(0,0,640,640,grad(0,0,640,0,'#b9b7aa','#f3f2dd','#c2c2ae'));
  // An overhead label, a pair of inclined controls, and a recessed outlet.
  r(6,4,628,104,'#f3f1df');r(7,103,626,6,'#5a813e');
  t('えきねっと',320,45,64,510,'#275139');
  t('予約したきっぷのお受取り',320,86,22,597,'#37372f');
  for(let i=0;i<2;i++){
   const x=i*320,green=i?'#327945':'#00583e';
   r(x,112,320,130,green);r(x+10,122,300,110,'#f0efdd');
   t(i?'IC カード':'指定席券売機',x+160,161,43,283,green);
   t(i?'Charge':'Reserved Seat Tickets',x+160,207,22,290,green);
   r(x,242,320,282,grad(x,242,x+315,490,'#a8b0a8','#eeede5','#7a898b'));
   r(x+23,253,211,155,'#21282a');r(x+34,262,189,134,i?'#18252d':'#bce3da');
   if(!i){
    r(x+34,262,189,25,'#1a6558');t('きっぷをお選びください',x+128,274,13,176,'white');
    for(let j=0;j<6;j++)r(x+42+j%2*89,294+Math.floor(j/2)*32,82,25,j<2?'#f1c28c':'#ebf2ee')
   }
   r(x+244,258,60,75,green);r(x+254,275,40,36,'#292d25');d(x+275,294,12,'#71cfdd');
   for(let j=0;j<12;j++)r(x+247+j%3*18,346+Math.floor(j/3)*14,14,11,'#454844');
   r(x+21,433,191,61,'#464647');r(x+33,449,166,18,'#171816');
   r(x+32,444,165,5,'#8cfd83');r(x+227,417,75,89,'#6c6961');d(x+264,453,23,'#343636');
   r(x+259,434,9,40,'#090a08');r(x+233,482,63,13,'#ffde6b');
   r(x,524,320,116,green);r(x+37,538,246,82,'#878885');r(x+44,549,232,61,'#242624');
   t('きっぷ',x+160,576,24,150,'#fef5c6')
  }
 })
}

export function keiyoShops(k,texture,F,h){
 // Across the facade, height above floor, projection towards the viewer.
 // The station kit's local axes are world +z and -x, in that order.
 const wall=-shops.x;
 const box=(z,y,p,w,b,d,c)=>k.litBox(z,F+y,wall+p,w,b,d,c);
 const rack=(z,p,w,d)=>k.solid(z,wall+p,w,d);
 const top=Math.min(2.82,h-.10);
 // The access door is on the blue return, immediately beside the roller.
 const blue=fantasyShop(texture),left=-3.68,rail=-2.72,right=1.10;
 blue.name='keiyo-fantasy-shop';
 const door=(left+rail)/2,center=(rail+right)/2;
 box((left+right)/2,(h+top)/2,0,right-left,h-top,.19,0xd7d3c5);
 box(door,top/2,0,rail-left,top,.09,0x041334);
 k.panel(door,F+top/2,wall+.05,rail-left,top,0,white,blue,.198,.998,.001,.001);
 box(door-.25,.88,.081,.03,.25,.057,steel);
 box(door-.25,.88,.117,.022,.206,.024,0x54596f);
 k.panel(center,F+top/2,wall,right-rail,top,0,white,blue,.798,.998,.201,.001);
 for(const z of [rail,right-.018]){
  box(z,top/2,.029,.061,top,.137,0x070d23);
  box(z-.019,top/2,.102,.009,top,.009,0x495478)
 }
 for(const [y,b,c] of [[.026,.052,0x757875],[.049,.009,0xe1dfd5],[top-.018,.036,0x080d22]])
  box(center,y,.018,right-rail-.058,b,.069,c);
 for(let z=left+.56;z<right;z+=1.09)box(z,(h+top)/2,.097,.007,h-top,.008,0xa6a196);

 const drug=pharmacy(texture);
 drug.name='keiyo-drug';
 const shelf=(z,y,p,w,b,v,n,tint=white)=>k.panel(z,F+y,wall+p,w,b,0,tint,drug,.998,(n-2)/896,.001,1-(v+n-1)/896);
 const mid=-6.06;
 // Recessed shop window. Background stock sits behind the aisle so
 // oblique views still show shelf ends and the gap between the carts.
 box(mid,top/2,-1.28,3.8,top,.09,0x998e77);
 box(mid,.015,-.64,3.8,.03,1.28,0xece7d8);
 for(const s of [-1,1])box(mid+s*1.876,top/2,-.64,.048,top,1.28,0xd9d2c9);
 for(const s of [-1,1]){
  const z=mid+s*.91;
  shelf(z,1.06,-1.215,1.8,1.95,256,640,0xece6d8);
  box(z,2.22,-1.15,1.74,.09,.14,0xfffbe6);
  k.panel(mid+s*1.84,F+1.13,wall-.65,1.13,1.76,-s*Math.PI/2,0xe4decf,drug,.78,638/896,.05,.001)
 }
 // A single shallow bow runs from the end of the passage to the
 // mosaic pier. Sweep the lit fascia, the cove and the floor inlay
 // along that same curve. The pharmacy projects into neither aisle.
 const start=-8,finish=-4.16,steps=20,lip=2.38;
 const curve=t=>shops.jamb+1.62*t*(1-t);
 const point=(t,y,p=0)=>[start+t*(finish-start),F+y,wall+curve(t)+p];
 for(let i=0;i<steps;i++){
  const a=i/steps,b=(i+1)/steps;
  const face=(lo,hi,p,col,mat=k.unlit)=>k.quad(point(a,lo,p),point(b,lo,p),point(b,hi,p),point(a,hi,p),
   col,mat,.998/steps,142/896,.001+a*.998,753/896);
  face(lip,3.05,0,white,drug);
  face(3.05,h,0,0x8c7267);
  face(lip-.042,lip,.006,0x5a0a20);
  const ribbon=(y,front,rear,col)=>k.quad(point(a,y,front),point(b,y,front),
   point(b,y,rear),point(a,y,rear),col,k.unlit);
  ribbon(lip-.041,-.24,.007,0x630d22);
  ribbon(lip-.03,-.274,-.24,0xfff9da);
  ribbon(lip-.024,-.54,-.274,0xfcf4e9);
  ribbon(lip-.033,-.568,-.54,0xa9333b);
  ribbon(.039,.115,.058,0x575050);
  ribbon(.038,.058,-.51,0xe9e3d6)
 }
 for(const z of [-7.93,-4.23]){
  box(z,lip/2,shops.jamb-.10,.146,lip,.20,0x660a20);
  box(z,1.13,.121,.12,.63,.023,0xf6e8d4);
  box(z,1.31,.135,.098,.18,.012,0xb12639);
  rack(z,shops.jamb-.10,.146,.20)
 }
 for(let i=1;i<=5;i++){
  const t=i/6;
  k.slab(start+t*(finish-start),F+lip-.046,wall+curve(t)-.115,.105,.10,k.unlit,1,1,0xfffce5,true)
 }
 box(mid,lip-.001,-.96,3.8,.04,1.82,0xf1ecdf);
 box(mid,(h+lip)/2,-.86,3.8,h-lip,1.66,0xcdbfb0);
 shelf(-5.1,2.095,-.35,1.30,.193,144,112);
 // Leave more than a player's radius plus one sprint step between
 // the first cart and the scene transition at z=-8.
 for(const [z,w,b,p] of [[-7.04,.92,1.23,.19],[-5.12,1.34,1.38,.26]]){
  rack(z,p-.014,w,.59);
  k.shadow(z,F,wall+p-.014,w+.12,.72);
  box(z,.151+b/2,p-.157,w,b,.266,0xb4aea4);
  const u=z<mid?.05:.39;
  k.panel(z,F+.151+b/2,wall+p-.017,w,b,0,white,drug,.56,638/896,u,.001);
  for(let j=0;j<=4;j++){
   const y=.15+b*j/4;
   box(z,y,p-.05,w+.018,.026,.432,0xc1c2bd);
   box(z,y+.008,p+.17,w+.022,.031,.024,white)
  }
  for(const s of [-1,1]){
   const side=z+s*(w/2-.023);
   box(side,.111+b/2,p+.125,.023,b+.116,.029,steel);
   box(side,.057,p+.1,.044,.107,.103,0x383537);
   k.panel(side+s*.03,F+.151+b/2,wall+p-.159,.272,b,s*Math.PI/2,0xe9e6d8,drug,.121,638/896,u,.001)
  }
 }
 // A shallow wire display of hanging blister packs on the right cart.
 for(let j=0;j<2;j++){
  const y=.82+.34*j;
  box(-4.58,y,.432,.427,.014,.013,steel);
  for(let i=0;i<4;i++){
   const z=-4.73+i*.101;
   box(z,y-.109,.463,.093,.225,.044,[0x477ba1,0xf7cbd5,0xefe4b1,0x325981][(i+j*2)%4]);
   box(z,y-.121,.488,.081,.135,.015,0xe9edea);
   box(z,y-.143,.498,.052,.029,.014,0x86c7d0);
   box(z,y+.005,.464,.009,.013,.091,steel)
  }
 }
 // White mosaic pier with two inset horizontal joints.
 box(-3.92,h/2,-.03,.48,h,.30,0xa5a199);
 k.panel(-3.92,F+h/2,wall+.126,.474,h,0,white,texture(96,576,(r,t,g)=>{
  r(0,0,96,576,g(0,0,96,0,'#a8a297','#e7e6d8','#c3c2bd'));
  for(let i=0;i<96;i+=12)r(i,0,1,576,'#817b73');
  for(let j=0;j<576;j+=12)r(0,j,96,1,'#7b7d76');
  for(let j=144;j<576;j+=144)r(0,j,96,4,'#767471')
 }));

 const ticket=tickets(texture),bank=2.175;
 box(bank,h/2,-.244,2.15,h,.45,0xd7d3c4);
 for(const z of [1.216,3.134])box(z,h/2,.046,.232,h,.18,0xe0dccc);
 box(bank,(h+1.90)/2,.041,1.69,h-1.90,.18,0xe6e3d8);
 box(bank,.336,.183,1.69,.672,.416,0xc3beb0);
 box(bank,.061,.201,1.70,.122,.43,0x817f77);
 rack(bank,.228,1.706,.548);
 k.shadow(bank,F,wall+.246,1.91,.752);
 box(bank,.698,.21,1.706,.052,.565,0x787876);
 box(bank,.724,.227,1.706,.022,.551,0xdbdcd9);
 for(const y of [.39,1.796])k.panel(bank,F+y,wall+(y<1?.398:.141),.94,.177,0,white,ticket,.997,.16,.001,.832);
 for(const side of [-1,1]){
  const z=bank+side*.397,w=.779,u=side===-1?.002:.502;
  box(z,1.207,.019,w,.942,.169,side===-1?0x055f41:0x377857);
  k.panel(z,F+1.51,wall+.112,w-.014,.319,0,white,ticket,.495,.198,u,.625);
  // Sloped controls and side cheeks meet the bank's projecting ledge.
  const at=(a,y,p)=>[z+a*w/2,F+y,wall+p];
  const front=a=>at(a,.736,.458),lip=a=>at(a,.921,.458),rear=a=>at(a,1.341,.102);
  k.quad(front(-1),front(1),lip(1),lip(-1),white,ticket,.495,.175,u,.003);
  k.quad(lip(-1),lip(1),rear(1),rear(-1),white,ticket,.495,.43,u,.187);
  for(const a of [-1,1]){
   const pts=[front(a),at(a,.736,.099),rear(a),lip(a)];
   k.quad(...(a===1?pts:pts.reverse()),0x9ca19b,k.unlit)
  }
 }
}
