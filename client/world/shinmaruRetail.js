// 1F tenant order from the supplied Shin-Marunouchi floor guide (west up,
// north right). Bay widths, colours, lighting and displays are interpretations.
// The side aisle starts between Porter Classic and Bacha Coffee. A break at
// the lift/stair core separates ARTS & SCIENCE and MONOLITH on its east side.
import {shinCenterZ,shinGallery,upperFlight,shinGroundY} from './shinmaruLayout.js';
const {PI,sin,cos}=Math,H=PI/2,white=0xffffff;
const brands=[
 ['les mille feuilles de liberté','flowers','#28382e'],
 ['CHOCOLATIER PALET D’OR','chocolate','#432d24'],
 ['Péché Mignon','chocolate','#723a38'],
 ['ルノートル 東京','chocolate','#444238'],
 ['GIGI MARUNOUCHI','jewels','#494233'],
 ['Santa Maria Novella','bottles','#243850'],
 ['PORTER CLASSIC','clothes','#23272b'],
 ['UNITED ARROWS','clothes','#332f2d'],
 ['STAND T','bar','#4e3022'],
 ['フォーナインズ','eyewear','#34322e'],
 ['noguchi','jewels','#524637'],
 ['MONOLITH','bags','#222626'],
 ['ARTS & SCIENCE','clothes','#413d33'],
 ['ARTS & SCIENCE MARUNOUCHI U','clothes','#493f39'],
 ['Bacha Coffee','coffee','#9a4724']
];

export function shinRetail({box,panel,beam,quad,texture,hang,lit,glass,light,bronze,brass}){
 const y=shinGroundY,{west,east}=shinGallery;
 const labels=texture(1024,15*100,(g,r,t)=>{
  brands.forEach(([name,,base],i)=>{
   r(0,i*100,1024,100,base);r(0,i*100+95,1024,2,'#cfba8d');
   t(name,512,i*100+52,57,'#ffedd0',925,'500')
  })
 });
 const windows=new Map();
 function display(type){
  if(windows.has(type))return windows.get(type);
  const m=texture(512,320,(g,r,t)=>{
   const shade=g.createLinearGradient(0,0,0,320);
   const wear=type==='clothes',coffee=type==='coffee',bar=type==='bar',flowers=type==='flowers';
   const dark=coffee||bar||type==='bags';
   [dark?'#231b14':'#695c4a',dark?'#9d7045':'#f3dfbf',dark?'#64432f':'#ccb794','#493728'].forEach((c,i)=>shade.addColorStop(i/3,c));
   r(0,0,512,320,shade);
   const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()};
   const colors=['#383936','#706251','#ebe0ce','#82614a','#35363d','#b5a895'];
   for(let i=0;i<5;i++){
    const x=i*102+53;
    r(x-35,19,70,2,'#ffefd6');r(x-42,32,84,201,dark?'#2f251f':'#ebd5b6');
    const glow=g.createRadialGradient(x,42,1,x,42,109);
    glow.addColorStop(0,'#fffbd4bf');glow.addColorStop(1,'#f2ad6000');r(x-47,33,94,190,glow);
    if(wear){
     r(x-48,75,96,3,'#69503a');
     for(let j=-1;j<=1;j++){
      const u=x+24*j;r(u-1,75,2,14,'#62452e');
      g.fillStyle=colors[(i+j+2)%6];g.beginPath();
      for(const [a,b] of [[-19,9],[-6,0],[7,0],[19,9],[21,54],[13,57],[11,96],[-12,96],[-13,55],[-21,54]])g.lineTo(u+a,89+b);
      g.fill();r(u,92,1,89,'#f8e0a944')
     }
    }else if(type==='eyewear'){
     for(let j=0;j<4;j++){
      const Y=85+40*j;
      r(x-42,Y+9,84,3,'#85765e');r(x-5,Y-3,10,2,'#38342d');
      for(const f of [-1,1]){
       dot(x+19*f,Y,16,10,'#423c30');dot(x+19*f,Y,14,8,'#edddc5')
      }
     }
    }else if(flowers){
     for(let j=0;j<32;j++)dot(x+35*sin(j*8),179+34*cos(16*j+i),7,13,['#425c36','#7d8e4c','#f3e6c3','#a76561','#324c2d'][j%5]);
     r(x-18,194,36,30,'#766151')
    }else if(type==='jewels'){
     dot(x,147,32,48,'#bba58d');dot(x,135,26,32,'#8f7450');dot(x,134,25,31,'#bba58d');
     dot(x,167,4,6,'#fff3c0');r(x-33,190,66,14,'#584437')
    }else for(let j=0;j<4;j++){
     const b=82+46*j;
     r(x-43,b,86,4,dark?'#181715':'#866346');r(x-42,b+4,84,2,'#fbe3a4');
     if(type==='bags'){r(x-22,b-32,44,32,'#202329');r(x-15,b-22,30,1,'#6c6c69');continue}
     for(let l=0;l<5;l++){
      const u=x-37+15*l;
      const c=coffee?['#cb6526','#c09558','#d37837'][j%3]:colors[(i+l+j)%6];
      if(type==='chocolate'){r(u,b-10,13,9,'#66472b');r(u,b-11,12,2,'#e0ad63');continue}
      r(u,b-26,12,26,c);r(u+2,b-19,8,10,'#ffe1a1');r(u+3,b-30,5,4,'#a98c57')
     }
    }
   }
   r(0,231,512,45,dark?'#35291e':'#857059');r(0,235,512,3,'#e0bc81');
   for(let j=0;j<79;j++)r(j*6.5,241,2,35,'#1009003a');
   if(coffee)t('BACHA COFFEE',256,254,17,'#fada9a');
   if(bar)for(let j=0;j<5;j++){
    const x=51+j*103;
    r(x-5,232,10,73,'#292626');dot(x,308,24,5,'#262427');dot(x,230,26,7,'#bd8e64');
    r(x,0,2,71,'#443222');dot(x,75,15,20,'#fff6cb')
   }
  });
  windows.set(type,m);return m
 }
 function bay(num,x,z,w,a){
  const [,type]=brands[num-1],side=Math.abs(sin(a))>.5;
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
  function bar(u,v,h,b,t,d,c){
   const [X,Z]=at(u,v);box(X,y+h,Z,side?d:b,t,side?b:d,c,lit)
  }
  const span=w-.07,panes=Math.max(1,Math.round(w/5.5));
  bar(0,.077,1.86,span,3.7,.056,bronze);
  for(let j=0;j<panes;j++){
   const [X,Z]=at((j+.5-panes/2)*span/panes,.118);
   panel(X,y+1.66,Z,span/panes-.105,2.86,a,white,display(type));
   const [G,F]=at((j+.5-panes/2)*span/panes,.168);
   panel(G,y+1.66,F,span/panes-.08,2.84,a,0xbcd6dd,glass)
  }
  for(let i=0;i<=panes*2;i++)bar((i/(panes*2)-.5)*span,.158,1.65,.062,3,.085,bronze);
  for(const h of [.21,2.79,3.12,3.69])bar(0,.145,h,span,.084,.14,bronze);
  const [A,B]=at(0,.17);
  panel(A,y+3.4,B,Math.min(span-.06,6.1),.49,a,white,labels,1,1/15,0,(15-num)/15);
  for(const s of [-1,1])bar(s*.11,.217,1.29,.027,.8,.035,brass)
 }
 const start=shinCenterZ-3.75;
 function row(x,angle,items){
  let z=start;for(const [id,next] of items){
   if(id)bay(id,x,(z+next)/2,z-next,angle);
   z=next
  }
 }
 row(west,H,[[7,-111.2],[6,-116.2],[5,-120.4],[4,-124.8],[3,-128.7],[2,-137.2],[1,-146.6]]);
 row(east,-H,[[15,-111.2],[14,-115.6],[13,-120],[0,-128.4],[12,-132.5],[11,-136.8],[10,-145.1]]);
 bay(8,-63.75,shinCenterZ+3.75,24.48,PI);
 bay(9,-13.19,shinCenterZ+3.75,6.35,PI);
 // Small stair recess and shared elevator lobby. Upper floors are outside
 // the public walk mesh; these are visible landings only.
 for(let i=0;i<14;i++){
  const X=east+.16+i*.26,Y=y+(i+1)*.165;
  box(X,Y-.093,-124.14,.265,.19,3.08,0x998c7a,lit);
  box(X-.113,Y,-124.14,.027,.018,3.05,0xf1e1bc,lit)
 }
 for(const z of [-125.57,-122.71]){
  beam([east+.02,y+.86,z],[east+3.66,y+3.17,z],.065,bronze);
  for(let j=0;j<4;j++)beam([east+.13+1.04*j,y+.15+.66*j,z],[east+.13+1.04*j,y+.92+.66*j,z],.04,brass)
 }
 for(let j=0;j<3;j++){
  const z=-151.7+j*2.37;
  box(-64.01,y+1.51,z,.11,3.02,2.11,bronze,lit);
  for(const s of [-1,1])box(-64.1,y+1.41,z+s*.461,.086,2.76,.907,0xa39c8d,lit);
  box(-64.17,y+2.91,z,.031,.087,.28,0xffdf92,light)
 }
 hang(-71.05,-146.6,y+3,0,3.76,['エレベーター　→','B2F – 5F・7F'],null,y+4);
 hang(-71.05,-109.2,y+3,PI,4.11,['← 東京駅　仲通り →','Tokyo Station    Naka-dori'],null,y+4);
 // Second pair along Gyoko-dori, beyond the B1 flight towards Naka-dori.
 const [l,r,a,b]=upperFlight,N=25,run=(r-l)/N;
 for(const z of [a,b]){
  for(let i=0;i<10;i++){
   const X=l+(i+.5)*(r-l)/10,h=y+4.55*(1-(i+.5)/10);
   box(X,h*.5,z,(r-l)/10-.02,h-.06,.065,0x7b766b,lit)
  }
  box(l+.37,y+4.93,z,.08,.87,.09,bronze,lit)
 }
 box(l+.47,y+4.39,(a+b)/2,.96,.29,b-a,0x887960,lit);
 box(l+.47,y+4.56,(a+b)/2,.96,.065,b-a,0x514637,lit);
 for(let j=0;j<2;j++){
  const z=a+(j+.5)*(b-a)/2;
  for(let i=0;i<N;i++){
   const x=r-(i+.5)*run,h=y+4.55*(i+1)/N;
   box(x,h-.11,z,run+.001,.22,2.04,0x484d51,lit);
   box(x+run*.45,h+.004,z,.047,.012,2.03,0xe1b349,lit)
  }
  for(const s of [-1,1]){
   const Z=z+s*1.055;
   quad([l,y,Z],[r,y,Z],[r,y+.85,Z],[l,y+5.37,Z],0x918b7e,lit);
   beam([l,y+5.44,Z],[r,y+.91,Z],.118,bronze);
   beam([r,y+.91,Z],[r+.25,y+.91,Z],.118,bronze)
  }
 }
 // Directional cues between the two landings, clear of the walking route.
 const info=texture(256,256,(g,d,t)=>{
  d(0,0,256,256,'#2c2824');t('?',128,101,154);t('INFORMATION',128,212,23)
 });
 const aed=texture(256,256,(g,d,t)=>{
  d(0,0,256,256,'#a32d2b');t('AED',128,90,71);t('自動体外式除細動器',128,181,24)
 });
 panel(-43.2,y+2.7,a-.103,.68,.68,PI,white,info);
 box(-43.2,y+2.7,a-.052,.72,.72,.076,bronze,lit);
 panel(-33.96,y+1.64,-107.91,.49,.51,0,white,aed);
 hang(r+.57,(a+b)/2,y+2.87,H,4.05,['上りエスカレーター','Upper floors'],null,y+4);
}
