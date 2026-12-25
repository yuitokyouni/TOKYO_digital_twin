// South wall on Babasaki-dori and east wall along JR. Dimensions in metres.
// Retain PLATEAU bldg_5d5dd52d-bfdd-4bb6-9cbf-f865fb6946fb and its setbacks.
// https://www.jpmorgan.co.jp/content/dam/jpm/global/documents/japan-office-map.pdf
// https://commons.wikimedia.org/wiki/File:Nameboards_of_J._P._Morgan_and_Mitsubishi_Electric,_at_Tokyo_Building_(2014.05.03).jpg
// The 2014 photograph establishes the paired signs and their low placement
// in front of parking. The exact distance from the corner is an estimate.
import * as T from '../lib/three.js';
import {surface,facadeTools} from './marunouchi.js';

const white=0xffffff,steel=0x8d989d,edge=0x343f44;
function lettering(g,s,x,y,size,color,width,font='sans-serif'){
 g.font=size+'px '+font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width)
}

// Exit 11 is opposite the Forum's 4, on the Tokyo Building side.
// https://www.ekimeguri.com/lines/jr-e/sobu/3.html (photograph 15)
// An open stair and a freestanding directory on the right, no headhouse.
// The street mesh is continuous. Compress only the visible stair nosings
// above it; the underground scene takes over at the existing z=359.6.
function exitEleven(scene,block){
 const {box,panel,beam,solid,finish}=facadeTools(scene,block,'京葉線 東京駅 11番出入口',103,358.75,-.014);
 const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false});
 const label=surface('tokia-exit-11',384,800,(g,w,h,r)=>{
  const face=g.createLinearGradient(0,0,w,h);
  face.addColorStop(0,'#eeeeeb');face.addColorStop(1,'#adb5b3');
  r(0,0,w,h,face);r(0,0,w,193,'#17222a');
  r(14,16,162,154,'#ffda47');lettering(g,'11',95,98,127,'#151919',156);
  lettering(g,'JR',275,94,102,'#88d385',162);
  lettering(g,'東京駅',192,262,79,'#19252d',336);
  lettering(g,'Tokyo Station',192,340,43,'#293338',345);
  r(26,403,10,84,'#ce2449');lettering(g,'京葉線',199,423,52,'#202828',295);
  lettering(g,'Keiyo Line',199,474,29,'#384544',286);
  r(26,529,332,2,'#7e8a89');lettering(g,'↙  地下へ',192,600,59,'#222b30',316);
  lettering(g,'Underground',192,664,31,'#303b42',310);
  r(0,735,w,65,'#566065')
 });
 const back=surface('tokia-stair-depth',768,96,(g,w,h,r)=>{
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#080d11');shade.addColorStop(.61,'#192024');shade.addColorStop(1,'#3b4043');
  r(0,0,w,h,shade);r(0,0,768,8,'#4d5256');
  for(const i of [0,1])r(i*728,8,40,88,'#555e62');
  r(625,10,14,86,'#737773');r(639,15,7,81,'#252a2b')
 });
 const light=0xd5d9d7,tint=0x70b9b6,a=2.17,front=2.86,rear=.24;
 // Broad lower shadow bounded by a granite lintel and the rear balustrade.
 box(0,.31,rear,4.48,.67,.23,edge);
 panel(0,.242,rear+.121,4.21,.47,0,white,back);
 box(0,.552,rear+.053,4.43,.166,.19,0x777e80);
 box(0,.641,rear+.063,4.47,.035,.22,light);
 solid(0,rear,4.49,.23);
 box(0,1.357,rear,4.435,.054,.066,steel);
 box(0,1.384,rear,4.44,.014,.044,light);
 for(let i=0;i<=4;i++){
  const x=(i-2)*a/2;
  box(x,.996,rear,.04,.74,.048,steel);
  if(i<4)panel(x+a/4,.971,rear,a/2-.021,.644,0,tint,glass)
 }
 const steps=9,begin=.361;
 for(let i=0;i<steps;i++){
  const t=i/steps,u=(i+1)/steps;
  const start=begin+(front-begin)*t*t,end=begin+(front-begin)*u*u;
  const y=.009+.128*u;
  // Compressed profiles retain an unbroken walking surface at the threshold.
  const k=Math.round(44+116*u),col=k*0x10101;
  box(0,y-.021,(start+end)/2,4.225,.042,end-start,col);
  box(0,y+.002,start+.009,4.207,.004,.015,i===0?edge:0x363e41);
  if(i>2)box(0,y+.003,start+.036,4.20,.005,.016,0xbdbeb9)
 }
 for(const s of [-1,1]){
  const x=s*a,mid=(rear+front)/2,len=front-rear;
  box(x,.108,mid,.153,.239,len+.12,0x747f81);
  box(x,.228,mid,.18,.044,len+.16,light);
  solid(x,mid,.156,len+.12);
  for(let i=0;i<=3;i++){
   const z=rear+i*len/3;
   box(x,.793,z,.061,1.125,.062,steel);
   box(x,.285,z,.092,.126,.089,edge);
   if(i<3)panel(x,.772,z+len/6,len/3-.017,1.009,s*Math.PI/2,tint,glass);
   for(const y of [.36,1.16])box(x,y,z,.105,.028,.03,light)
  }
  box(x,1.351,mid,.071,.067,len+.15,steel);
  box(x,1.386,mid,.054,.012,len+.16,light);
  for(const h of [.68,.936]){
   beam([s*2.025,h+.11,front+.06],[s*2.025,h+.11,front-.49],.047,light);
   beam([s*2.025,h+.11,front-.49],[s*2.025,h-.589,.43],.047,steel)
  }
  for(const v of [0,.87,1.72])beam([s*2.025,1.04-v*.34,front-.49-v],[x,1.04-v*.34,front-.49-v],.032,steel);
  beam([s*2.025,.793,front+.06],[s*2.025,1.046,front+.06],.047,steel)
 }
 // Slim directory stands clear of the 3.5 m transfer lane.
 box(2.873,1.05,front-.29,.889,2.13,.177,edge);
 panel(2.873,1.077,front-.193,.854,2.044,0,white,label);
 box(2.873,.055,front-.29,1,.14,.468,steel);
 solid(2.873,front-.29,1,.468);
 finish()
}

function nameplates(scene,block){
 const {box,panel,quad,solid,finish}=facadeTools(scene,block,'東京ビル 線路側銘板',141,257,Math.PI/2-.0539);
 const park=surface('tokia-park',1024,96,(g,w,h,r)=>{
  r(0,0,w,h,'#322f33');r(0,0,w,13,'#8e2834');r(5,6,78,84,'#982835');
  lettering(g,'P',44,52,69,'white',60);lettering(g,'PARK-IN',188,49,42,'white',190,'serif');
  lettering(g,'入口  In    高さ制限   3.0m',569,55,40,'white',466);lettering(g,'TOKIA',940,56,35,'white',143,'serif')
 });
 const louvers=surface('tokia-park-recess',384,256,(g,w,h,r)=>{
  r(0,0,w,h,'#14202a');
  for(let i=0;i<20;i++)r(0,i*13,w,4,'#3c4749');
  r(0,194,w,62,'#212529');r(0,196,w,4,'#8b9393')
 });
 panel(0,2.54,.32,8.3,5.06,0,white,louvers);
 for(let i of [-1,1]){
  box(i*4,2.58,.43,.66,5.11,.8,0x999894);
  for(let j=0;j<7;j++)box(i*4,.77*j+.2,.841,.66,.027,.015,edge)
 }
 box(0,3.82,.63,7.51,.58,.25,edge);panel(0,3.82,.77,7.45,.56,0,white,park);
 box(0,3.28,.68,7.14,.045,.04,0xe6ad46);
 for(let i of [-1,1]){
  const plaque=surface('tokia-plaque'+i,768,256,(g,w,h,r)=>{
   const glass=g.createLinearGradient(0,0,28,h);glass.addColorStop(0,'#f7fffd');glass.addColorStop(1,'#bccdc8');
   r(0,0,w,h,'#6b7776');r(4,4,w-8,h-8,glass);
   if(i<0)lettering(g,'J.P.Morgan',384,128,103,'#492b21',646,'serif');
   else{
    lettering(g,'三菱電機株式会社',438,103,64,'#0a1314',501);
    lettering(g,'MITSUBISHI ELECTRIC CORPORATION',393,184,30,'#081012',624);
    g.fillStyle='#de302e';
    for(let j=0;j<3;j++){
     g.save();g.translate(137,110);g.rotate(j*2*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(-15,-26);g.lineTo(0,-52);g.lineTo(15,-26);g.fill();g.restore()
    }
   }
  });
  const x=i*1.62;box(x,1.53,1.13,2.56,.87,.083,edge);panel(x,1.53,1.184,2.56,.87,0,white,plaque);
  for(const k of [-1,1])box(x+k*1.17,1.85,1.205,.053,.053,.04,steel)
 }
 solid(0,1.25,7.5,1.35);
 box(0,.405,1.25,7.5,.54,1.35,0xadaa9f);
 for(let i=-2;i<=2;i++){
  box(i*1.56,.334,1.935,.31,.136,.034,steel);
  for(let k=0;k<4;k++)box(i*1.56,.29+k*.03,1.956,.29,.013,.01,edge)
 }
 // Textured elliptic leaves along a rounded, clipped hedge.
 const leaves=surface('tokia-trimmed-hedge',640,160,(g,w,h,r,R)=>{
  r(0,0,w,h,'#29421c');
  for(let i=0;i<5200;i++){
   const x=R()*w,y=R()*h,a=R()*Math.PI;
   g.fillStyle=['#436022','#5a7734','#789734','#32481b','#96ad49'][i%5];
   g.beginPath();g.ellipse(x,y,1.8+4*R(),1+1.4*R(),a,0,Math.PI*2);g.fill()
  }
 });
 const profile=[[1.12,.68],[1.13,1.00],[1.21,1.14],[1.46,1.19],[1.75,1.16],[1.87,1.08],[1.91,.93],[1.91,.68]];
 for(let j=1;j<profile.length;j++){
  const [z,y]=profile[j],[a,b]=profile[j-1];
  quad([-3.63,y,z],[3.63,y,z],[3.63,b,a],[-3.63,b,a],j>5?0xbfcbbe:white,leaves,3.5,Math.hypot(z-a,y-b)*1.81,0,j*.19)
 }
 box(0,.84,1.49,7.23,.35,.7,0x465e29,leaves,1.6,.4);
 finish()
}

export function tokyoRail(scene,block){
 if(typeof document==='undefined')return;
 exitEleven(scene,block);nameplates(scene,block);
 viron(scene,block);renrenren(scene,block);byebye(scene,block);cardinal(scene,block);
 // https://www.asna.jp/blog/post-9301/ (2026-09-06).
 // Described as visible from across the tracks. The sign bay, type scale
 // and mounting height are estimates, not a surveyed location or entry.
 const {box,panel,finish}=facadeTools(scene,block,'東京ビル 東面',138.405,301.875,Math.PI/2-.0539);
 const name=surface('tokia-east-lettering',1280,256,(g,w,h,r)=>{
  const glazing=g.createLinearGradient(0,0,0,h);
  glazing.addColorStop(0,'#314859');glazing.addColorStop(.6,'#1b2e39');glazing.addColorStop(1,'#0d1d27');
  r(0,0,w,h,glazing);
  for(let i=0;i<=10;i++){r(i*w/10,0,2,h,'#0e1b23');r(i*w/10+2,0,1,h,'#738186')}
  lettering(g,'J.P.Morgan',645,128,198,'#081119',1140,'serif');
  lettering(g,'J.P.Morgan',640,123,198,'#fff9ed',1140,'serif')
 });
 box(1.75,16.76,.42,18.48,3.8,.39,edge);
 panel(1.75,16.76,.64,18.36,3.68,0,white,name);
 for(let y of [14.86,18.66])box(1.75,y,.56,18.52,.095,.28,steel);
 finish()
}

// 1F, 04 and 01 on the Cotton Club plan (west at the top, KITTE at right).
// https://www.cottonclubjapan.co.jp/img/Tokyo_Building_TOKIA_Renovation_Notice.pdf
// Match existing PLATEAU frontage bays. Widths, heights, window displays and
// furniture are approximations. Both shops are viewed only from the street.
function tokiaWindow(pub){
 return surface(pub?'tokia-lounge':'tokia-boulangerie',1536,768,(g,w,h,r,R)=>{
  const fall=g.createLinearGradient(0,0,0,h);
  fall.addColorStop(0,'#202126');fall.addColorStop(.4,pub?'#59402c':'#ac8b62');
  fall.addColorStop(.77,'#35281f');fall.addColorStop(1,'#192026');
  r(0,0,w,h,fall);
  const oval=(x,y,a,b,c)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fill()
  };
  const halo=(x,y,a)=>{
   const t=g.createRadialGradient(x,y,0,x,y,a);
   t.addColorStop(0,'#ffdf8dd9');t.addColorStop(1,'#ffb54a00');r(x-a,y-a,2*a,2*a,t)
  };
  for(let i=0;i<8;i++){
   const x=i*205-18;
   r(x,100,200,362,'#261e1fc0');r(x+5,110,190,335,pub?'#63442e':'#f2cd93');
   r(x+12,116,175,146,'#24292a');r(x+15,122,169,131,pub?'#353438':'#695e4f');
   if(!pub){
    r(x+46,299,109,110,'#563329');r(x+52,305,97,99,'#e1cbac');
    r(x+59,310,83,78,'#554841');oval(x+83,348,18,28,'#947560')
   }
  }
  if(pub){
   for(let j=0;j<2;j++){
    const y=403+j*79;
    r(0,y-72,622,72,'#db9a50');r(0,y,631,14,'#301b10');r(0,y,628,3,'#fff3b9');
    for(let x=3;x<616;x+=19){
     const color=['#40201a','#324132','#674427'][Math.floor(R()*3)],height=28+R()*21;
     r(x,y-height,15,height,color);r(x+5,y-height-15,5,17,color);r(x+2,y-24,11,15,'#ead698')
    }
   }
   for(const x of [731,1025,1301]){
    r(x,0,4,301,'#1e1716');halo(x,337,175);
    for(let k=0;k<4;k++){
     const b=63-10*k,y=275+29*k;
     r(x-b,y,b*2,26,'#ffc965');r(x-b,y,b*2,3,'#86603c');
     for(let i=x-b;i<x+b;i+=6)r(i,y+3,4,11+12*R(),'#fffde0')
    }
   }
   r(0,485,w,73,'#32190e');r(0,478,w,9,'#e9bb77');r(0,559,w,7,'#ffe3a3')
  }else{
   for(let x=96;x<w;x+=224){
    r(x,0,3,283,'#372e27');halo(x,274,114);oval(x,274,22,22,'#fff5ce')
   }
   r(0,442,587,201,'#3b261c');
   for(let j=0;j<3;j++){
    const y=499+j*61;
    r(10,y-52,553,47,'#89613c');r(9,y-52,554,4,'#ffdf94');
    for(let x=24;x<550;x+=42){
     oval(x,y-19,21,10+R()*7,'#ca8136');oval(x-1,y-24,16,7,'#f2bd69')
    }
    r(8,y,564,6,'#d8bc89')
   }
   r(592,337,352,377,'#23191295');
   r(964,446,579,105,'#671b21');r(961,447,583,9,'#bb4544')
  }
  for(let x=pub?88:1063;x<w;x+=190){
   r(x-9,535,15,157,'#221b1b');r(x-82,536,167,11,pub?'#daab71':'#fff1d2');
   r(x-75,585,80,55,pub?'#503027':'#812425');
   for(let i of [-74,-3])r(x+i,578,7,124,'#241a19')
  }
  // Subtle cool reflections under the summer canopy.
  const sky=g.createLinearGradient(0,0,201,h);sky.addColorStop(0,'#688ca372');
  sky.addColorStop(.45,'#2a3a401f');sky.addColorStop(.75,'#81a4b448');sky.addColorStop(1,'#3f495262');
  r(0,0,w,h,sky);
  for(let x=0;x<w;x+=132)r(x,0,10+R()*30,h,'#c2e4ed12');
  if(!pub){
   const shadow=g.createLinearGradient(0,271,0,524);
   shadow.addColorStop(0,'#1317193a');shadow.addColorStop(.32,'#171614cc');shadow.addColorStop(1,'#1619194d');
   r(0,271,w,260,shadow);
   r(596,316,343,411,'#11171266');
   for(let i=0;i<3;i++){
    r(630,385+52*i,88,31,'#d5c8a1');r(634,390+52*i,78,4,'#845647');
    r(634,399+52*i,71,4,'#857d76');r(634,408+52*i,69,2,'#847c73')
   }
   lettering(g,'V I R O N',441,373,38,'#efce89',214,'serif');
   lettering(g,"Rétrodor",1085,374,43,'#f6ce7e',204,'serif')
  }
 })
}

// https://www.marunouchi.com/tenants/3018/
// https://visit-chiyoda.tokyo/app/spot/detail/921 (exterior and dining room)
function viron(scene,block){
 const {box,beam,panel,quad,solid,finish}=facadeTools(scene,block,'東京ビル VIRON',139.08375,289.29375,Math.PI/2-.0539);
 const red=0x76202a,gold=0xc0894e,ivory=0xfff8e8;
 panel(0,2.55,.039,7.72,4.84,0,white,tokiaWindow(false));
 box(0,.207,.08,7.73,.154,.16,0x301d1e);
 for(const x of [-3.81,-2.35,-.97,.97,2.35,3.81])box(x,2.49,.104,.103,4.71,.12,red);
 for(const x of [-.9,-.072,.072,.9])box(x,1.5,.166,.134,2.75,.098,red);
 for(const y of [.256,2.81])box(0,y,.16,1.93,.174,.129,red);
 for(const s of [-1,1])for(const y of [1.12,1.223]){
  for(let j=0;j<6;j++){
   const pt=k=>[s*(.145+k*.121),y+.068*Math.cos(Math.PI*k/6),.31];
   beam(pt(j),pt(j+1),.029,gold);
   if(j===0||j===5){
    const [x,v]=pt(j===0?0:6);
    box(x,v,.257,.042,.04,.13,gold)
   }
  }
 }
 solid(0,.10,7.67,.202);
 const name=surface('tokia-viron-name',2048,100,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#bab6aa');t.addColorStop(.28,'#faf5e7');t.addColorStop(1,'#e7e1d6');
  r(0,0,w,h,t);r(0,95,w,2,'#b79972');lettering(g,'V I R O N',w/2,53,66,'#ba2720',420)
 });
 const a=3.81,b=1.42;
 const canopy=[[-a,2.89,b],[a,2.89,b],[a,3.37,.098],[-a,3.37,.098]];
 quad(...canopy,ivory);quad(...canopy.reverse(),0xb7aa97);
 box(0,2.714,b,7.62,.368,.045,ivory);
 panel(0,2.714,b+.029,7.62,.368,0,white,name);
 for(const x of [-3.79,3.79])beam([x,2.19,.147],[x,2.868,b-.09],.024,steel);
 const mat=surface('tokia-bakery-mat',384,160,(g,w,h,r)=>{
  r(0,0,w,h,'#9b2533');lettering(g,'V I R O N',w/2,82,71,'#ffefe5',314)
 });
 box(0,.15,.708,2.026,.018,.918,0x642431);
 quad([-.997,.161,1.155],[.997,.161,1.155],[.997,.161,.26],[-.997,.161,.26],white,mat);
 // A single bistro table and two woven chairs, south of the doorway.
 const cx=-2.37,d=1.02;
 for(const [y,r] of [[.177,.197],[.866,.333]]){
  for(let i=0;i<16;i++){
   const p=(k,h)=>[cx+r*Math.cos(k*Math.PI/8),h,d+r*Math.sin(k*Math.PI/8)];
   quad([cx,y,d],p(i+1,y),p(i,y),[cx,y,d],y>.5?ivory:edge);
   quad(p(i,y),p(i+1,y),p(i+1,y-.038),p(i,y-.038),gold)
  }
 }
 box(cx,.506,d,.065,.66,.065,edge);
 for(let k of [-1,1]){
  const x=cx+.652*k;
  box(x,.585,d,.416,.056,.417,0xb87d44);
  for(const s of [-1,1]){
   beam([x+.21,.144,d+.185*s],[x-.21,.584,d+.185*s],.027,gold);
   beam([x-.21,.144,d+.185*s],[x+.21,.584,d+.185*s],.027,gold);
   beam([x+.19*k,.545,d+.2*s],[x+.286*k,1.031,d+.2*s],.03,gold)
  }
  for(let j=0;j<6;j++)
   box(x+k*(.231+.009*j),.782+.045*j,d,.025,.042,.39,j%2?ivory:0x80352b)
 }
 solid(cx,d,1.903,.653);
 finish()
}

// https://pcm-marunouchi.com/space/ (店舗情報)
// https://www.marunouchi.com/tenants/3019/
// The actual plaza is substantially deeper. Keep the existing Exit 11
// clearance and represent the lounge behind it, without a false passage.
function cardinal(scene,block){
 const {box,panel,finish}=facadeTools(scene,block,'東京ビル P.C.M.',102.81,358.744,-.01407);
 const gold=0xb19a74,bronze=0x514534;
 const plaque=surface('tokia-cardinal-name',1536,160,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#27282a');t.addColorStop(.7,'#4c4135');t.addColorStop(1,'#352620');
  r(0,0,w,h,t);r(0,154,w,6,'#b79865');
  lettering(g,'P.C.M.',283,86,143,'#ffedc9',494,'serif');
  lettering(g,'PUB CARDINAL MARUNOUCHI',1010,114,58,'#ebc894',940)
 });
 panel(0,2.55,.05,8.27,4.84,0,white,tokiaWindow(true));
 for(const s of [-1,1])box(s*4.07,2.54,.08,.085,4.85,.134,bronze);
 for(let i=0;i<=8;i++){
  const x=(i-4)*.997;
  box(x,1.74,.096,.058,3.21,.076,bronze);
  box(x+.029,1.74,.142,.015,3.21,.025,gold);
  for(const y of [.29,1.08,3.12])box(x,y,.152,.041,.049,.018,gold)
 }
 for(const y of [.23,1.16,3.24]){
  box(0,y,.092,8.08,.082,.095,bronze);
  box(0,y+.041,.135,8.09,.019,.02,gold)
 }
 box(0,3.59,.114,8.11,.676,.147,bronze);
 for(let i=0;i<11;i++)box(0,3.291+i*.055,.188,8.08,.014,.016,gold);
 panel(0,3.586,.208,6.186,.645,0,white,plaque);
 finish()
}

// TOKIA 02 and 03: the December 2026 COTTON CLUB access plan places both
// on the JR/east side, successively north of PCM and south of VIRON.
// https://www.cottonclubjapan.co.jp/img/Tokyo_Building_TOKIA_Renovation_Notice.pdf
// Use the measured long east wall from (141.12,251.55) to (135.69,352.2).
// Its existing pier rhythm subdivides the lease bays; door positions within
// the bays and their proportions are indicative, not survey measurements.
// No indoor walkable area, invented public passage, or relocated stairs.
const eastTokia=(scene,block,name,z)=>facadeTools(scene,block,name,
 141.12+(z-251.55)*(135.69-141.12)/(352.2-251.55),z,Math.PI/2-.0539);

function diningGlass(name,italian){
 return surface('tokia-'+name+'-glass',1024,650,(g,w,h,r,R)=>{
  // Painted indications of a dining room seen in reflective glass.
  const t=g.createLinearGradient(0,0,w,h);
  t.addColorStop(0,italian?'#abb8b8':'#232e31');t.addColorStop(.5,italian?'#dfd5bc':'#a47b42');
  t.addColorStop(1,italian?'#a29b8c':'#484035');r(0,0,w,h,t);
  const oval=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()};
  const ceiling=g.createLinearGradient(0,0,0,215);
  ceiling.addColorStop(0,italian?'#9a9a8f':'#251e19');ceiling.addColorStop(1,italian?'#e5dfcb':'#a27c44');
  r(0,0,w,197,ceiling);r(0,187,w,7,italian?'#eee5cc':'#b49a6e');
  // Recessed ceiling and vertical panels establish some depth behind glass.
  for(let x=5;x<w;x+=180){
   r(x,198,7,230,italian?'#aca599':'#4c3727');r(x+7,198,3,230,italian?'#f2e8cb':'#c8af7e');
   if(!italian){
    r(x+16,212,157,204,'#73603c');r(x+21,218,147,192,'#aa8352');
    r(x+22,220,3,189,'#e9c998');r(x+22,220,143,3,'#e9c998')
   }
  }
  const floor=g.createLinearGradient(0,414,0,h);
  floor.addColorStop(0,italian?'#c3b8a2':'#74604b');floor.addColorStop(1,italian?'#7b786f':'#493b2b');
  r(0,414,w,h-414,floor);
  for(let i=1;i<6;i++)r(0,414+7*i*i,w,2,'#322a222d');
  for(let i=-4;i<10;i++){
   g.strokeStyle='#261e1838';g.lineWidth=2;g.beginPath();g.moveTo(512+i*58,414);g.lineTo(512+i*214,h);g.stroke()
  }
  // Distant set tables, dark chair frames and pendant lamps. The painted
  // furnishing is only an impression, not an indoor floor-plan recreation.
  for(const [x,y,k] of [[136,385,.54],[397,385,.54],[675,385,.54],[911,385,.54],[98,484,1],[337,530,1.1],[655,496,1],[911,520,1.03]]){
   g.save();g.translate(x,y);g.scale(k,k);
   oval(0,129,115,22,'#271e1929');
   for(const s of [-1,1]){
    const ch=italian?'#8f8780':'#74573d';
    r(s*76-4,17,8,114,'#342a21');r(s*76+40-4,17,8,114,'#342a21');
    r(s*76-7,-35,54,61,ch);r(s*76-4,-31,48,48,italian?'#bcb5a5':'#b49a6c');
    oval(s*76+18,26,31,11,ch)
   }
   r(-49,9,10,104,'#332c24');r(41,9,10,104,'#332c24');oval(0,3,82,23,italian?'#f9f2dd':'#76522d');
   oval(0,-3,78,18,italian?'#eee7d0':'#bf9259');
   for(let s of [-1,1]){oval(s*33,-4,21,7,'#e5dbc0');oval(s*33,-5,15,5,'#fbf5e0')}
   r(-4,-18,8,19,'#e7e9dd');oval(0,-19,4,2,'#fff7d2');
   g.restore()
  }
  if(!italian)for(let x=80;x<w;x+=280){
   r(x,65,4,171,'#44362a');
   const halo=g.createRadialGradient(x,237,5,x,237,102);
   halo.addColorStop(0,'#ffedba9d');halo.addColorStop(1,'#ffdda600');r(x-102,135,204,204,halo);
   oval(x,228,26,7,'#9a6e35');oval(x,235,21,11,'#e8c987');
   for(let j=-3;j<=3;j++)oval(x+j*7,241,4,6,'#fff4ca')
  }
  const reflect=g.createLinearGradient(0,0,w,h);
  reflect.addColorStop(0,'#9cbac19a');reflect.addColorStop(.34,'#54728a29');
  reflect.addColorStop(.62,'#b3c4c941');reflect.addColorStop(1,'#516a7769');
  r(0,0,w,h,reflect);
  for(let x=19;x<w;x+=197)r(x,0,20+R()*20,h,'#bad8e012');
 });
}

// Official operator photograph shows the dark carved fascia, narrowed entrance,
// tall windows, stone pier and red rectangular lanterns. No seasonal lights.
// https://kiwa-group.co.jp/renrenren_tokyo/
// https://www.marunouchi.com/tenants/3020/
function renrenren(scene,block){
 const {box,panel,finish}=eastTokia(scene,block,'東京ビル 人人人',331.23125);
 const c=0x493b2c,brass=0xa38255;
 const name=surface('tokia-renrenren-name',1024,224,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);t.addColorStop(0,'#594533');t.addColorStop(.48,'#856232');t.addColorStop(1,'#493525');r(0,0,w,h,t);
  r(5,5,w-10,3,'#a89365');r(5,h-8,w-10,3,'#bda36a');
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='600 115px "Noto Serif CJK JP",serif';g.fillStyle='#d1b784';
  g.fillText('人 人 人',w/2,93,690);g.restore();
  lettering(g,'Chinese Restaurant',w/2,182,34,'#e8c681',650,'serif');
 });
 const glass=diningGlass('renrenren',false);
 for(let u of [0,8.3997]){
  panel(u,2.57,.033,7.76,4.64,0,white,glass);
  box(u,.23,.064,7.75,.15,.12,c);
  for(const a of [-3.8,-2.05,-.1,1.76,3.8]){
   box(u+a,2.55,.073,.084,4.61,.081,c);
   box(u+a+.041,2.55,.128,.016,4.61,.018,brass)
  }
  box(u,4.86,.075,7.76,.095,.106,c)
 }
 // Photo shows a distinct sign over the narrow glazed entrance and tall
 // windows alongside. Leave a gap at the PLATEAU pier between both bays.
 const door=-1.49;
 box(door,3.04,.139,4.25,.275,.22,c);
 for(let y of [2.925,3.12])box(door,y,.26,4.28,.028,.03,brass);
 box(door,3.99,.113,3.89,.96,.142,c);
 panel(door,3.99,.191,3.87,.94,0,white,name);
 for(let x of [-3.48,-2.49,-1.49,-.49,.49])box(x,1.56,.106,.106,2.76,.127,c);
 for(let x of [door-.135,door+.135])box(x,1.5,.213,.038,.71,.08,brass);
 box(1.04,2.55,.12,.58,4.63,.235,0xcbc4b7);
 for(let i=1;i<8;i++)box(1.04,.24+i*.578,.243,.55,.022,.015,0x8f8b80);
 for(const x of [2.47,5.38,8.45,11.02]){
  box(x,3.38,.18,.34,.61,.24,0x8d2535);
  box(x,3.38,.307,.29,.48,.015,0xc94451);
  for(const y of [3.14,3.38,3.62])box(x,y,.319,.33,.019,.012,c)
 }
 finish()
}

// The current building operator's exterior photograph provides the white
// lintel and backlit gray lettering; the restaurant magazine photo establishes
// the dark door with diagonal bands and flanking shades.
// https://www.marunouchi.com/lp/finediningrestaurant/r22.html
// https://magazine.hitosara.com/article/537/
function byebye(scene,block){
 const {box,panel,beam,finish}=eastTokia(scene,block,'東京ビル byebyeblues TOKYO',314.45625);
 const c=0x373b3d,cream=0xe1e1dc,glass=diningGlass('byebye',true);
 const blinds=surface('tokia-byebye-shades',384,640,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);t.addColorStop(0,'#5d717a');t.addColorStop(1,'#555b57');r(0,0,w,h,t);
  for(let j=0;j<h;j+=8){r(0,j,w,3,'#81918e');r(0,j+4,w,3,'#343d3d')}
  r(0,0,w,h,'#8aadb02c');
 });
 const name=surface('tokia-byebye-name',1024,435,(g,w,h,r)=>{
  r(0,0,w,h,'#edeeeb');r(0,240,w,2,'#c8c9c6');
  // Ground-level letters are deliberately not enlarged to fill the lintel.
  g.textAlign='center';g.textBaseline='middle';
  g.font='700 79px Arial,"DejaVu Sans",sans-serif';g.fillStyle='#ffffff';g.fillText('byebyeblues',734,315,540);
  g.fillStyle='#6f7881';g.fillText('byebyeblues',730,310,540);
  g.font='600 43px Arial,"DejaVu Sans",sans-serif';g.fillStyle='#ffffff';g.fillText('T O K Y O',816,384,363);
  g.fillStyle='#68717a';g.fillText('T O K Y O',813,381,363);
 });
 for(const s of [-1,1]){
  panel(s*2.9625,2.55,.04,1.835,4.66,0,white,blinds);
  box(s*3.82,2.55,.083,.095,4.66,.10,c);
 }
 panel(0,1.67,.045,4.12,2.96,0,white,glass);
 box(0,4.012,.14,4.15,1.906,.20,cream);
 panel(0,4.012,.252,4.11,1.866,0,white,name);
 for(const x of [-2.06,-.98,0,.98,2.06])box(x,1.67,.092,.089,2.94,.115,c);
 for(let s of [-1,1]){
  box(.07*s,1.65,.215,.043,.82,.11,0x9a9690);
  for(let i=0;i<4;i++){
   const y=.60+i*.66;
   beam([s*.05,y+.115,.185],[s*.96,y-.095,.185],.046,c);
   beam([s*1.04,y-.095,.185],[s*2.01,y+.105,.185],.046,c)
  }
 }
 box(0,.21,.078,7.8,.14,.13,c);
 box(0,3.035,.13,4.17,.12,.20,c);
 finish()
}
