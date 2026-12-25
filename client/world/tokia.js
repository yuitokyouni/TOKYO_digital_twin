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
