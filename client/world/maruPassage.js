// The two staircases meet at one higher B1 landing. This is an interpretation
// of the publicly accessible passage, not an office floor or a surveyed plan.
import {forks,stairsRise as rise} from '../sim/access.js';
import {maruLinks,naka,nakaRise,step} from '../sim/maruLinks.js';
const {PI}=Math,H=PI/2,white=0xffffff,dark=0x313234;
// Opening centres follow the same B1 thresholds used by the walker.
const doors=Object.fromEntries(maruLinks('maruB1').map(({joint,x})=>[joint,x]));
const escalator=(doors['eastEsc-0']+doors['eastEsc-1'])/2;
const eastLeft=doors.east-.91,eastRight=escalator+1.66;
// Keep north at the street, south at the concourse. The upper and lower
// comb plates are flat. Tread heights sample the same run as b1Floor.
function nakaFlight({box,panel,beam,quad,horizontal,inked,light,direction},y,bottom){
 const {u:x,v:a,half,flat,length}=naka,start=a+flat,end=a+length-flat;
 const left=x-half,right=x+half,top=y+step;
 const sky=inked(512,512,(g,r)=>{
  const c=g.createLinearGradient(0,0,0,512);
  c.addColorStop(0,'#b8d7f1');c.addColorStop(.56,'#ecf6f8');c.addColorStop(1,'#9ebbb8');
  r(0,0,512,512,c);
  for(let i=0;i<12;i++){
   r(i*43,64,42,276,'#78939954');
   for(let j=0;j<6;j++)r(i*43,65+j*46,41,4,'#ffffff90')
  }
  let seed=310;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<1350;i++){
   const d=random()**.6,s=random()*PI*2;
   r((i%2?15:424)+107*d*Math.cos(s),220+150*d*Math.sin(s),10,9,['#77a550','#aec490','#4b783d','#718c59'][i%4])
  }
  for(const t of [35,433])r(t,260,9,123,'#5a5345');
  r(0,377,512,135,'#b5b9b2');
  for(let j=0;j<5;j++)r(0,385+j*j*7,512,1,'#899999')
 });
 const tread=inked(256,64,(g,r)=>{
  r(0,0,256,64,'#586466');
  for(let i=0;i<64;i++)r(i*4,0,1.2,64,'#a9b1b1');
  for(let i of [8,244])r(i,0,4,64,'#dfb24c');
  r(0,58,256,6,'#e6bd5b')
 });
 const corners=[a-.46,start,end,bottom],t=top+3.36,b=y+3.13;
 const roof=v=>t+(b-t)*(v-a+.46)/(bottom-a+.46);
 panel(x,top+1.68,a-.46,half*2,3.36,0,white,sky);
 horizontal(x,top,a+.29,half*2,1.52,0x959e9e,light);
 for(let j=0;j<5;j++)box(x,top+.007,a+.12+j*.037,half*2,.013,.024,0xddb455,light);
 // Top approaches the street canopy. Below grade the walls turn to stone.
 for(const k of [-1,1]){
  const u=x+k*half;
  panel(u,y+1.5,(a+bottom)/2,bottom-a,3,-k*H,0xb6b7ad,light);
  const pts=[[u,y+3,a-.46],[u,y+3,bottom],[u,b,bottom],[u,t,a-.46]];
  if(k<0)pts.reverse();
  quad(...pts,0xe2f1f5,sky);
  for(let j=0;j<6;j++){
   const v=a+j*(bottom-a)/5,h=roof(v);
   box(u-.025*k,(y+h)/2,v,.07,h-y,.079,0x768284);
   if(j<5)box(u-k*.045,y+.43,v,.023,.13,.24,0xfff4d7,light)
  }
  for(const h of [.23,1.71,2.99])box(u-.019*k,y+h,(a+bottom)/2,.041,.047,bottom-a,0x949e9e);
  const rail=u-k*.211;
  for(let i=0;i<3;i++){
   const p=corners[i],q=corners[i+1];
   const point=(v,off)=>[rail,y+nakaRise(v)+off,v];
   for(const [h,w,c] of [[.08,.144,0x485459],[.19,.09,0x909fa1],[.99,.105,0x252a2b]])beam(point(p,h),point(q,h),w,c);
   const glass=[point(p,.15),point(q,.15),point(q,.973),point(p,.973)];
   if(k<0)glass.reverse();
   quad(...glass,0x98b6bc,light)
  }
 }
 quad([left,t,a-.46],[right,t,a-.46],[right,b,bottom],[left,b,bottom],0xc3dbe0,light);
 for(let i=0;i<=6;i++){
  const v=a+i*(bottom-a)/6;
  box(x,roof(v)-.03,v,half*2,.075,.112,0x738181)
 }
 for(let j=0;j<26;j++){
  const d=(end-start)/26,v=start+(j+.5)*d,h=y+nakaRise(v);
  box(x,h-.105,v,half*2,.21,d+.002,0x435153,light);
  horizontal(x,h+.004,v,half*2-.38,d,white,tread,2,1);
  box(x,h-.02,v+d/2,half*2-.33,.031,.013,0xa2b0ae,light)
 }
 panel(x,y+2.73,bottom+.729,half*2-.19,.596,PI,white,
  direction('東京駅　　丸チカ　　二重橋前駅 →','Tokyo Station    Maruchika    Nijubashimae →','B1','←'))
}
export function buildingLink(kit){
 const {box,panel,beam,block,horizontal,inked,direction,hang,paving,light,dots,tactile,wall}=kit;
 const y=rise,z=-230;
 const stairSign=(n,back=false)=>direction(back?'千代田線　二重橋前駅':'三菱商事ビル・丸ビル',back?'Chiyoda Line  Nijubashimae':'Mitsubishi Corp. Bldg. / Marubiru',n,back?'↓':'↑');
 for(const {n,z:v} of forks){
  hang(3.21,v,-H,stairSign(n),3.57);
  horizontal(3.88,0,v,1.44,4.1,0xb6b8bb,paving,.26,.9);
  horizontal(3.95,3.12,v,1.54,4.1,0xd2d3d4,light,1,1,true);
  horizontal(2.48,.027,v,.62,.62,white,dots,2,2);
  horizontal(3.4,.018,v,1.84,.33,white,dots,6,1);
  horizontal(4.15,.025,v,.58,3.87,white,dots,2,12);
  for(let i=0;i<18;i++){
   const x=4.75+i*.3,h=(i+1)*.16;
   box(x,h-.107,v,.301,.214,4.1,0x797874,light);
   box(x-.125,h+.008,v,.047,.015,4.07,0xeee6c8,light);
   box(x,h+3.227,v,.302,.198,4.1,0xc8c8c8,light);
   if(i%6===3)box(x,h+3.01,v,.16,.075,3.64,0xfffffa,light)
  }
  horizontal(10.5,y,v,1,4.1,0xc8c8cb,paving,.2,.84);
  box(4.6,3.21,v,.09,.21,4.1,0xc8c8c8,light);
  horizontal(10.5,y+3.13,v,1,4.1,0xe5e2de,light,1,1,true);
  horizontal(10.58,y+.02,v,.56,3.6,white,dots,2,12);
  for(const k of [-1,1]){
   const side=v+k*2.05;
   panel(7.13,2.99,side,7.77,6.03,k>0?PI:0,white,wall,1.66,2);
   const rz=side-k*.139;
   beam([3.79,1,rz],[4.58,1,rz],.066,0xe5e2d8);
   beam([4.58,1,rz],[10,y+1,rz],.066,0xe5e2d8);
   beam([10,y+1,rz],[10.9,y+1,rz],.066,0xe5e2d8)
  }
  hang(11.24,v,H,stairSign(n,true),3.52,y+2.62)
 }
 horizontal(14.5,y,z,7,14.1,white,paving,1.4,2.82);
 horizontal(14.5,y+3.13,z,7,14.1,0xe8e7e5,light,1,1,true);
 panel(11,y+1.56,z,5.9,3.13,H,white,wall,1.23,1);
 for(const s of [-1,1]){
  panel(14.5,y+1.56,z+s*7.05,7,3.13,s>0?PI:0,white,wall,1.45,1);
  panel(18,y+1.56,z+s*4.85,4.4,3.13,-H,white,wall,1,1);
  box(14,y+3.09,z+4.9*s,5.46,.08,.24,white,light);
  horizontal(12.81,y+.016,z+s*2.56,.31,5.1,white,tactile,1,16);
  horizontal(11.78,y+.015,z+s*5,2.44,.32,white,dots,8,1);
  panel(17.964,y+1.75,z+s*4.85,3.62,.59,-H,white,direction('丸ビル　地下連絡通路','Marubiru / Tokyo Station','',s>0?'←':'→'))
 }
 // Fine stone joints, back-lit translucent wall panels and shadow at the skirting.
 const ash=inked(768,512,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,512);
  ['#826f60','#eee5d8','#d5cec4','#c2b8ab','#827769'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,768,512,t);
  for(let i=0;i<4;i++)r(192*i,0,1.63,512,'#645f58');
  for(let i=0;i<3;i++)r(0,170*i,768,1.3,'#776e63');
  for(let i=0;i<6400;i++)r((i*217.29)%768,(i*411.52)%512,2.2,1,'#57504915')
 });
 const tiles=inked(768,768,(g,r)=>{
  r(0,0,768,768,'#7c7772');
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   const c=174+(a*3+b*17+a*b)%12;
   r(a*96+1,b*96+1,95,95,'rgb('+c+','+(c-3)+','+(c-9)+')')
  }
  const t=g.createLinearGradient(0,0,0,768);
  for(let i=0;i<=8;i++)t.addColorStop(i/8,i%4===1?'#fffdf63e':'#ffffff00');
  r(0,0,768,768,t)
 });
 // Illustrated shelves, without taking texture data from photographs.
 function storefront(kind){
  return inked(1200,540,(g,r,t)=>{
   if(kind===1){
    // Jackpot faces the north wall across the passage.
    r(0,0,1200,540,'#211e1e');
    for(let x=0;x<1200;x+=17)r(x,80,13,433,'#44342d');
    r(6,12,1188,68,'#22272b');
    t('OYSTER BAR',320,48,29,250,'#e1cfaf','center');
    t('Jackpot',606,47,59,480,'#fffcf1','center');
    t('MARUNOUCHI',904,48,25,210,'#e1cfaf','center');
    r(121,103,948,397,'#151719');
    for(let i=0;i<11;i++){
     const x=126+i*86;
     r(x,184,84,187,i%2?'#b16a36':'#754231');r(x+3,220,83,4,'#e2ad72');
     r(x+27,107,2,65,'#8d8275');
     g.fillStyle='#fede9f';g.beginPath();g.ellipse(x+28,175,14,11,0,0,Math.PI*2);g.fill();
     for(let j=0;j<6;j++)r(x+10+j*12,275-j%3*7,8,28+j%3*7,j%2?'#412e1d':'#76613b');
     r(x,301,85,8,'#321f18');r(x,326,86,38,'#cf994e');r(x,351,85,106,'#583826')
    }
    for(let i=0;i<22;i++)r(129+i*42,91,40,37,i%2?'#efeada':'#2a4656');
    for(let x=120;x<1120;x+=158){r(x,132,9,355,'#12161a');r(x+11,138,16,350,'#c5f3fe21')}
    r(468,129,243,381,'#1b151399');r(488,159,203,55,'#54291a');
    t('OPEN',584,187,29,130,'#ffe0a0','center');
    for(const x of [872,980]){
     r(x,227,99,233,'#29201b');r(x+5,232,89,217,'#fff6da');
     for(let i=0;i<5;i++){r(x+12,245+i*39,33,28,i%2?'#b47138':'#654b2b');r(x+52,253+i*39,29,3,'#393331')}
    }
    r(0,505,1200,35,'#292321');return
   }
   const law=kind===0;
   r(0,0,1200,540,law?'#dfedf3':'#372a25');
   for(let i=0;i<6;i++){
    let a=200*i;r(a+10,111,179,386,law?'#bbcacb':'#765137');
    for(let j=0;j<4;j++){
     const v=162+j*74;
     r(a+12,v+44,177,11,law?'#e9e7dd':'#39261b');
     r(a+11,v-11,177,5,law?'#f0ffff':'#ffe2a5');
     for(let k=0;k<8;k++){
      const h=13+(j*31+i*8+k*7)%29;
      const color=(law?['#2980b5','#c5502d','#457868','#ffefbf','#e0a348']:['#a9854d','#daaf69','#5c402b','#373127'])[(j+k*i+k)% (law?5:4)];
      r(a+18+21*k,v+43-h,17,h,color);
      r(a+18+21*k,v+44-h*.67,17,5,'#faf6d475')
     }
    }
    r(a,88,6,448,'#201d1c');r(a+7,100,185,406,'#a1bec832');
    r(a+17,95,24,400,'#ffffff18')
   }
   r(0,0,1200,99,law?'#0077c4':'#5b3421');
   if(law){r(0,8,1200,10,'#fff');r(0,82,1200,11,'#fff');r(0,85,1200,5,'#c13837')}
   t(['L A W S O N','','M A R U C H I K A'][kind],600,49,53,990,'#fffef4','center');
   r(0,500,1200,40,'#302a25')
  })
 }
 const displays=[0,1,2].map(storefront);
 const glaze=inked(512,512,(g,r)=>{
  const tint=g.createLinearGradient(0,0,210,512);
  ['#242c30','#575e5d','#8b8172','#465050','#343c3b'].forEach((a,i)=>tint.addColorStop(i/4,a));
  r(0,0,512,512,tint);
  for(let i=0;i<5;i++){r(45+i*104,57,51,6,'#fff3c9');r(32+i*105,99,1,304,'#1e212290')}
  r(20,86,11,403,'#fff8d82e');r(74,355,377,26,'#d3c6b94f')
 });
 const nameplate=inked(1024,170,(g,r,t)=>{
  r(0,0,1024,170,'#484340');t('三 菱 商 事 ビ ル',510,53,67,920,'#fffefb','center');
  t('MITSUBISHI CORPORATION BUILDING',510,127,34,921,'#ece3cf','center')
 });
 // Match the brushed doors and amber jamb lights on the Marucube side.
 function elevator(x,depth,width){
  const steel=inked(320,512,(g,r)=>{
   const gradient=g.createLinearGradient(0,0,320,0);
   ['#74726e','#a4a29e','#c7c8c2','#888a85','#b1ada6'].forEach((c,i)=>gradient.addColorStop(i/4,c));
   r(0,0,320,512,gradient);
   for(let i=0;i<320;i++)r(i,0,.5,512,i%7<3?'#5d5d5d24':'#f7f7f71c');
   const shadow=g.createLinearGradient(0,0,0,512);
   ['#24231f67','#d2ae8440','#f0e7db17','#14120f3a'].forEach((c,i)=>shadow.addColorStop(i/3,c));
   r(0,0,320,512,shadow)
  });
  box(x,y+1.56,depth,width,3.13,.12,0x37414a);
  for(const k of [-1,1]){
   panel(x+k*.598,y+1.19,depth-.08,1.173,2.38,PI,white,steel);
   box(x+k*1.208,y+1.19,depth-.083,.04,2.38,.06,0xffe6b3,light);
   box(x+k*1.42,y+1.56,depth-.08,.06,3.13,.12,0x969994)
  }
  const button=inked(96,192,(g,r,t)=>{
   r(0,0,96,192,'#27272a');t('B1',48,51,47,76,'#ffd89b','center');
   t('▲',48,141,46,62,'#fff8db','center')
  });
  panel(x-1.31,y+1.28,depth-.11,.146,.292,PI,white,button);
  box(x,y+.015,depth-.135,2.4,.03,.14,0xbdbcb4)
 }
 function interiorWall(a,b,side,d,shop=-1){
  const len=b-a,c=(a+b)/2,sz=z+side*d,angle=side>0?PI:0;
  panel(c,y+1.56,sz,len,3.13,angle,white,ash,len/4.46,1);
  box(c,y+.103,sz-side*.047,len,.204,.1,0x403d3c,light);
  box(c,y+3.02,sz-side*.06,len,.22,.12,0x524d49,light);
  if(shop>=0){
   panel(c,y+1.56,sz-side*.127,len-.27,2.98,angle,white,displays[shop]);
   for(const k of [-1,1])box(c+k*(len/2-.077),y+1.56,sz-side*.081,.16,3.12,.28,0x403934)
  }
 }
 function passage(a,b,w,tint){
  const len=b-a,x=(a+b)/2;
  horizontal(x,y,z,len,w,tint,tiles,len/4.8,w/4.8);
  horizontal(x,y+3.13,z,len,w,0xe4e0d8,light,1,1,true);
  for(const s of [-1,1]){
   box(x,y+3.081,z+s*(w/2-.12),len,.069,.18,0xfff3cd,light);
   box(x,y+.015,z+s*(w/2-.38),len,.017,.275,0x6a625e,light);
   box(x,y+3.101,z+s*.96,len,.029,.037,0x5e5953,light)
  }
  for(let j=a+1;j<b;j+=2.77){
   box(j,y+3.05,z,.25,.057,.24,0x6a5f51,light);
   box(j,y+3.01,z,.18,.03,.18,0xfffbee,light)
  }
 }
 passage(18,106,5.3,white);passage(106,132,5.3,0xcfd1d5);passage(132,175,12,0xffead3);
 for(const s of [-1,1]){
  // Facing east after the 5a/5b stairs, the office vestibule is on
  // the LEFT. The full width of the through passage stays public.
  if(s<0){
   interiorWall(18,19,s,2.65);
   const x=23.35;
   horizontal(x,y,z-3.93,8.7,2.56,0xaea8a2,tiles,2,1);
   horizontal(x,y+3.13,z-3.93,8.7,2.56,0xeee9dc,light,1,1,true);
   box(x,y+2.764,z-2.71,8.7,.73,.47,0x45423e,light);
   panel(x,y+2.764,z-2.46,4.02,.625,0,white,nameplate);
   for(const dx of [-4.28,4.28])box(x+dx,y+1.45,z-3.92,.19,2.9,2.58,0x78726e);
   for(let i=-2;i<=2;i++){
    const u=x+i*1.61;
    box(u,y+2.96,z-3.7,1.1,.05,.24,0xfffee5,light);
    box(u,y+1.54,z-5.1,1.61,3.07,.11,0xb09a7c);
    box(u,y+1.07,z-4.94,1.56,2.14,.15,0x5d5449);
    box(u,y+1.23,z-3.41,1.56,2.42,.024,0x536263,glaze);
    for(const h of [.14,1,1.065,2.34])box(u,y+h,z-3.37,1.63,h===1.065?.013:.042,.053,0xc8cbbe);
    for(const k of [-1,1]){
     box(u+k*.788,y+1.23,z-3.38,.049,2.45,.09,0x4a4540);
     if(!i)box(u+k*.132,y+1.16,z-3.31,.046,.61,.041,0xf0ddb8)
    }
   }
   horizontal(x,y+.016,z-2.2,3.5,.825,0x373835,light);
   interiorWall(27.7,30,s,2.65)
  }else{
   interiorWall(18,21,s,2.65);interiorWall(21,30,s,2.65,0)
  }
  interiorWall(30,95,s,2.65);interiorWall(95,105,s,2.65,s>0?1:-1);
  interiorWall(105,132,s,2.65);
  // Recessed landings. Open the actual wall bays instead of placing
  // destination buttons in front of a shop.
  const landings=s<0?[
   [doors.westB1,naka.half*2,'丸の内仲通り','Naka-dori Ave.','1F','naka'],
   [doors.beams,3.75,'マルキューブ ・ ビームス ハウス','Marucube / BEAMS HOUSE','1F'],
   [154,5.25,'東京駅 ・ 丸ノ内線','Tokyo Station / Marunouchi Line','M17']
  ]:[
   [doors.lift,2.9,'マルキューブ　EV','Marucube / Elevator','1F','lift'],
   [doors.southB1,3.76,'丸の内2nd','Marunouchi 2nd St.','1F'],
   [doors.lower,3.85,'階段ホール','Stairs','B2'],
   [(eastLeft+eastRight)/2,eastRight-eastLeft,'東京駅側　階段・エスカレーター','East stairs / escalator','1F','paired']
  ];
  let end=132;
  for(const [x,width,name,en,badge,kind] of landings){
   const l=x-width/2,r=x+width/2,angle=s>0?PI:0;
   // BEAMS and the station corridor meet at a shared jamb.
   const shared=l===end;
   if(!shared)interiorWall(end,l,s,6,l-end>6?2:-1);
   const depth=z+s*6;
   const station=badge==='M17',paired=kind==='paired';
   hang(x,depth-s*.81,angle,direction(name,en,badge,badge==='B2'?'↓':'↑'),width-.19,y+2.73);
   horizontal(x,y+.024,depth-s*1.5,.29,3.01,white,tactile,1,9);
   horizontal(x,y+.03,depth-s*1.28,width-.3,.36,white,dots,10,1);
   if(kind==='naka'){
    nakaFlight(kit,y,depth);
    end=r;
    continue
   }
   if(kind==='lift'){
    elevator(x,depth,width);
    end=r;
    continue
   }
   for(const u of shared?[r]:[l,r]){
    box(u,y+(badge==='B2'?.49:1.65),depth+s*3,.13,badge==='B2'?5.44:3.37,6.2,0x928d80,light);
    box(u,y+1.54,depth,.2,3.13,.33,0x4d4b44);
    box(u,y+1.54,depth-s*.166,.065,3.08,.04,0xfff5cf,light)
   }
   panel(x,y+1.69,depth+s*5.98,width,3.41,angle,0x647079,ash,1.1,1);
   if(station){
    horizontal(x,y,depth+s*3,width,6,white,paving,1,1);
    horizontal(x,y+3.12,depth+s*3,width,6,0xdeddd9,light,1,1,true);
    for(let i=0;i<5;i++){
     const v=depth+s*(i+.5);
     box(x,y+3.06,v,3.99,.03,.173,0xfffef2,light);
     for(const u of [l+.28,r-.28])box(u,y+1.53,v,.46,3.04,.12,0x40484b);
    }
    box(x,y+1.72,depth+s*5.8,width-.1,1.7,.1,0xb3bec1,light);
    panel(x,y+1.84,depth+s*5.717,width-.28,.69,angle,white,direction('JR線 ・ 東京駅','JR Lines  Tokyo Station','','→',true));
   }else if(badge==='B2'){
    // Lower landing of the BEAMS HOUSE stair. The continuing descent
    // is walkable on the other side of the B2 threshold.
    horizontal(x,y+.018,depth+s*.59,width,1.23,white,paving);
    horizontal(x,y+3.12,depth+s*3,width,6,0xdddcd2,light,1,1,true);
    for(let i=0;i<14;i++)box(x,y-.16*(i+1),depth+s*(1.34+i*.33),width,.31,.33,0xaaa292);
    for(const u of [l+.22,r-.22]){
     beam([u,y+.93,depth],[u,y+.93,depth+s*1.15],.073,0xbab4a4);
     beam([u,y+.93,depth+s*1.15],[u,y-1.31,depth+s*5.76],.073,0xbab4a4)
    }
    box(x,y+.75,depth+s*5.8,width,5.45,.12,0xada292);
    panel(x,y+.93,depth+s*5.72,3.42,.55,angle,white,direction('階段ホール','Stairs','B2','↓'))
   }else{
    if(paired)for(const u of [escalator-1.56,escalator,escalator+1.56]){
     beam([u,y+.92,depth],[u,y+3.21,depth+s*4.89],.104,0x353535);
     beam([u,y+.17,depth],[u,y+2.46,depth+s*4.89],.17,0xbcbab6)
    }
    for(let i=0;i<15;i++){
     box(x,y+i*.158+.08,depth+s*(i*.33+.17),width,.163,.342,0x7c7774);
     box(x,y+i*.158+.156,depth+s*(i*.33+.02),width,.023,.037,0xfbf0d6,light);
     if(paired)box(escalator,y+i*.158+.167,depth+s*(i*.33+.017),3.13,.026,.047,0xeabe43,light)
    }
    for(const u of paired?[l+.19]:[l+.19,r-.19])beam([u,y+.85,depth],[u,y+3.15,depth+s*4.89],.076,0xefeee7);
    horizontal(x,y+3.31,depth+s*2.73,width,5.54,0xfffbf3,light,1,1,true)
   }
   end=r
  }
  interiorWall(end,175,s,6);

  for(let x=36;x<92;x+=14){
   const v=z+s*2.5;
   box(x,y+1.365,v,2.23,2.73,.26,0x554f49);block(x,v,2.23,.26);
   for(const k of [-1,1]){
    box(x+.534*k,y+1.33,v-s*.141,1.035,2.61,.035,0x766c62);
    box(x+.115*k,y+1.123,v-s*.18,.037,.76,.088,0xc9c3b8)
   }
  }
  panel(132,y+1.56,z+s*4.325,3.35,3.13,H,white,ash);
  for(const x of [135,s<0?146:154,159,171]){
   const v=z+s*3.33;
   box(x,y+1.57,v,.76,3.14,.76,0x856d5b);block(x,v,.76,.76);
   box(x,y+2.92,v,.95,.48,.95,0x674333);
   box(x,y+2.61,v,.92,.12,.92,0xffda98,light)
  }
 }
 for(const x of [105.5,132.2]){
  for(const s of [-1,1]){
   const v=z+s*1.98;
   box(x,y+1.44,v,.16,2.88,1.29,0x566063);
   box(x,y+1.43,v,.18,2.69,1.16,0x89a0a5);
   box(x,y+1.01,v,.24,.065,1.2,0xd6dcda);
   block(x,v,.24,1.29)
  }
  box(x,y+2.77,z,.23,.704,5.32,dark);
  panel(x-.121,y+2.77,z,4.22,.644,-H,white,direction('丸ビル　地下連絡通路','Marubiru','B1'));
  panel(x+.121,y+2.77,z,4.22,.644,H,white,direction('二重橋前駅','Nijubashimae Station','C10','↑',true))
 }
 hang(31,z,-H,direction('丸ビル ・ 東京駅','Marubiru / Tokyo Station'),3.98,y+2.65);
 panel(31.084,y+2.65,z,3.98,.64,H,white,direction('二重橋前駅','Nijubashimae','C10','↑',true));
 hang(58,z,-H,direction('丸ビル','Marubiru','B1'),3.51,y+2.59);
 panel(58.085,y+2.59,z,3.51,.56,H,white,direction('二重橋前駅','Nijubashimae','C10','↑',true));
 panel(175,y+1.56,z,12,3.13,-H,white,ash,2.8,1);
 hang(135.8,z,-H,direction('東京駅・丸ノ内線','Tokyo Station / Marunouchi Line','M17','↑'),3.88,y+2.67);
 panel(135.89,y+2.67,z,3.88,.62,H,white,direction('二重橋前駅','Nijubashimae','C10','↑',true));
 hang(150.9,z,-H,direction('東京駅・丸ノ内線','Tokyo Station / Marunouchi Line','M17','←'),3.94,y+2.67);
 panel(150.99,y+2.67,z,3.94,.62,H,white,direction('仲通り ・ 二重橋前駅','Naka-dori / Nijubashimae','C10','↑',true));
 hang(160.6,z,-H,direction('東京駅側　階段・エスカレーター','East stairs / escalator','1F','→'),4.12,y+2.67);
 panel(160.69,y+2.67,z,4.12,.66,H,white,direction('マルキューブ ・ ビームス ハウス','Marucube / BEAMS HOUSE','1F','↑'));

 // The east wall is the end of the gallery. Show the two rows of doors
 // on a north-up diagram with the viewer at the east end.
 const directory=inked(1536,600,(g,r,t)=>{
  const ink='#3e342f',gold='#d2b587',red='#a42a40',paper='#fff9ed';
  r(0,0,1536,600,paper);r(0,0,1536,112,ink);
  t('B1',48,58,71,120,gold);t('丸 チ カ',206,57,54,242,paper);
  t('M A R U C H I K A',482,61,32,365,gold);
  t('地下連絡通路　案内図',1488,57,38,525,paper,'right');
  r(274,324,1130,54,'#e7d8be');r(274,348,1130,6,'#ae9266');
  t('←',31,349,66,64,ink);
  t('二重橋前駅',97,353,31,164,ink);
  const stop=(x,s,ja,en)=>{
   r(x-3,s<0?269:351,6,82,'#ae9266');
   r(x-11,340,22,22,ink);r(x-5,346,10,10,paper);
   t(ja,x,351+154*s,39,270,ink,'center');
   t(en,x,351+154*s+40,24,270,'#74604d','center')
  };
  stop(340,-1,'丸の内仲通り','1F · Naka-dori');
  stop(835,-1,'ビームス ハウス','1F · BEAMS HOUSE');
  stop(1124,-1,'東京駅・丸ノ内線','Tokyo Station');
  stop(365,1,'マルキューブ','1F · Elevator');
  stop(610,1,'丸の内2nd','1F · 2nd St.');
  stop(835,1,'階段ホール','B2 · Stairs');
  stop(1240,1,'東京駅側','1F · Stairs / Escalator');
  r(1385,330,42,42,red);r(1396,341,20,20,paper);
  t('現在地',1406,266,38,193,red,'center');
  t('You are here',1406,303,24,202,red,'center');
  r(0,590,1536,10,red)
 });
 box(174.94,y+1.56,z,.12,3.13,12,0x463932);
 for(const s of [-1,1]){
  for(let i=0;i<15;i++)box(174.84,y+1.55,z+s*(3.18+i*.19),.13,3.1,.115,0x785841);
  box(174.79,y+1.56,z+s*2.99,.06,3.1,.045,0xffe4ae,light);
  box(174.78,y+1.56+s*1.1,z,.13,.046,5.62,0xbf9c6c)
 }
 panel(174.79,y+1.56,z,5.5,2.15,-H,white,directory);
 block(174.86,z,.28,12)
}
