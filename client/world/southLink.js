// Babasaki-dori junction and the crossing under Naka-dori.
// South is +z, west is -x. Shortened spans retain both changes of level.
import {nijuSquare} from './nijuSquare.js';
import {b5} from '../sim/links.js';
const {PI,abs}=Math,H=PI/2,W=0xffffff;
export const southLink={
 inside(x,z){
  return (abs(x+90)<=3&&z<=28&&z>=3)||
   (x<=-93&&x>=-126&&abs(z-26)<=2)||nijuSquare.inside(x,z)
 },
 floor(x,z,top,rise){
  if(x<b5.head)return top-rise(b5.head-x);
  return x>=-93?rise(z-7):top-rise(-x-103)+rise(-x-116)
 },
 build
};
function build(scene,block,{panel,box,quad,beam,solid,lit,stone,ceiling,wood,lift,paint,plane,span,wall,board,flight,doors,top,tall}){
 const dark=0x323232;
 // The east arm alone leads to JR. The other two arms rise to different buildings.
 span(-90,5,6,4);
 for(const s of [-1,1])wall(-90+3*s,5,4,-H*s,0,stone,true);
 const post=paint(768,512,(g,r,t,l)=>{
  r(0,0,768,512,l(0,0,0,512,'#252526','#454344','#282827'));
  for(const [i,a,name,en] of [[0,'→','丸の内パークビル','Marunouchi Park Bldg.'],[1,'←','新東京・丸の内二重橋ビル','Shin-Tokyo  /  Nijubashi Bldg.']]){
   const y=i*256;
   t(a,76,y+122,114,124,'#ffdc8e');t(name,447,y+97,67,597,'#fffcf3');t(en,447,y+175,36,590,'#d3e6e2','400')
  }
  r(27,254,714,2,'#f0e6cd')
 });
 box(-92.48,1.635,0,.94,3.27,1.53,dark,lit);solid(-92.48,0,.94,1.53);
 panel(-92,1.71,0,1.525,1.11,H,W,post);
 for(const s of [-1,1]){
  const face=paint(480,640,(g,r,t,l)=>{
   r(0,0,480,640,l(0,0,0,640,'#242524','#413d39','#282827'));
   t('↑',240,81,112,155,'#ffd67a');
   t(s<0?'新東京ビル経由':'丸の内',240,173,43,435,'#fbf6e6');
   t(s<0?'丸の内二重橋ビル':'パークビル',240,238,51,441,'#fbf6e6');
   t(s<0?'Nijubashi Bldg.':'Marunouchi Park Bldg.',240,298,33,428,'#d6e6e4');
   r(21,357,438,227,'#ffd550');
   t(s<0?'←':'→',96,466,90,117,'#241f1b');t('東京駅',296,413,48,285,'#241f1b');
   t('京葉線',296,485,63,285,'#241f1b');t('Keiyo Line',296,549,33,285,'#241f1b')
  });
  panel(-92.48,1.65,.77*s,.933,1.245,s<0?PI:0,W,face);
  box(-92.48,2.49,.77*s,.87,.027,.02,0xffe2ac,lit)
 }
 board(-82.8,0,H,0,'新東京ビル・二重橋ビル　　パークビル →','Shin-Tokyo  /  Nijubashi                 Park Bldg.','←',true,4.75);
 board(-90,5.62,PI,0,'新東京ビル・丸の内二重橋ビル','Shin-Tokyo Bldg.  /  Nijubashi Bldg.','↑',false,4.4);
 board(-90,5.74,0,0,'丸の内パークビル　　東京駅 京葉線 →','Marunouchi Park Bldg.               Keiyo Line','↑',true,4.5);
 flight(-90,14,false,true);

 // Shin-Tokyo B1. Turn right around the dark pier, passing the lifts.
 span(-90,21,6,14,top);
 wall(-87,21,14,-H,top);wall(-93,19,10,H,top);wall(-90,28,6,PI,top);
 board(-90,26.77,PI,top,'丸の内二重橋ビル','Marunouchi Nijubashi Building','→',false,4.1);
 board(-90,15.64,0,top,'丸の内パークビル・東京駅 京葉線','Marunouchi Park Bldg.  /  Keiyo Line','↑',false,4.35);
 const fascia=(jp,en,bg='#363330',fg='#fff7db')=>paint(896,164,(g,r,t)=>{
  r(0,0,896,164,bg);t(jp,448,57,64,836,fg);t(en,448,122,36,844,fg,'400')
 });
 const building=fascia('新 東 京 ビ ル','SHIN-TOKYO BLDG.    /    B1','#faf6eb','#312b24');
 panel(-90,top+1.68,27.84,2.79,.51,PI,W,building);
 panel(-90,top+1.65,27.91,5.96,3.19,PI,W,wood,4);
 for(const x of [-92.15,-87.85])box(x,top+1.69,27.83,.05,1.45,.055,0xffefbf,lit);
 for(let i=0;i<45;i++)box(-92.96+i*.134,top+3.204,22,.074,.116,11.98,i%3===0?0x735036:0x926844,lit);
 for(const x of [-91.81,-88.19])box(x,top+3.13,22,.064,.025,11.83,0xfff2cd,lit);
 box(-92.97,top+1.62,23.52,.6,3.24,.92,0x29282a,lit);
 solid(-92.97,23.52,.6,.92);
 // Backlit floor guide marks the corner. Only the modelled paths are labelled.
 const guide=paint(384,660,(g,r,t)=>{
  r(0,0,384,660,'#fdf9ef');r(0,0,384,91,'#2d2824');t('新東京ビル   B1',192,47,39,340,'#fffbdc');
  for(const [x,y,w,h] of [[38,132,196,146],[288,132,57,258],[36,342,90,48],[142,342,92,48]])r(x,y,w,h,'#ddd8cf');
  r(31,302,241,16,'#9b593f');r(253,130,19,186,'#9b593f');r(245,289,35,36,'#322d23');
  t('EV',162,243,28,72,'#605446');t('現在地',207,359,23,105,'#312920');
  t('丸の内二重橋ビル　→',192,470,31,343,'#352f29');t('Nijubashi Bldg.',193,510,24,343,'#74695b','400');
  r(32,549,320,2,'#ccbda6');t('エレベーター　→',192,599,29,337,'#352f29')
 });
 panel(-92.64,top+1.5,23.52,.84,1.443,H,W,guide);
 const wallLight=paint(768,512,(g,r,t,l)=>{
  r(0,0,768,512,l(0,0,0,512,'#201f20','#493b2f','#2f2924','#1f2222'));
  for(let i=0;i<32;i++)r(i*24,95,6,417,'#957453');
  for(let i=0;i<6;i++){
   r(33+i*118,148,112,203,i%2?'#e6d4af':'#f3e5ca');r(81+i*118,169,5,132,'#d4c5aa')
  }
  for(const [k,c] of [[73,'#181d1e'],[104,'#ffe6bb'],[351,'#836349'],[370,'#302921'],[474,'#161817']])r(0,k,768,6,c);
  r(0,0,768,512,l(0,0,750,301,'#bad7e11e','#e9f9ff04','#ffffff1f','#ffffff00'))
 });
 for(const z of [19.1,24.52]){
  panel(-87.08,top+1.53,z,5.35,3.05,-H,W,wallLight);
  for(const d of [-2.65,-.93,.93,2.65])box(-87.13,top+1.51,z+d,.11,3.03,.075,dark,lit)
 }
 span(-98,26,10,4,top);
 for(const z of [24,28])wall(-98,z,10,z===24?0:PI,top);
 for(const x of [-95.87,-98.44]){
  box(x,top+1.36,24.05,2.04,2.72,.105,dark,lit);
  panel(x,top+1.281,24.11,1.73,2.562,0,W,lift);
  box(x-.96,top+1.24,24.13,.103,.26,.04,0x92887a,lit);
  box(x-.96,top+1.25,24.16,.037,.042,.025,0xffcc76,lit);
  box(x,top+2.63,24.12,.29,.047,.02,0xffde99,lit)
 }
 board(-94.4,26,-H,top,'丸の内パークビル・東京駅 京葉線','Marunouchi Park Bldg.  /  Keiyo Line','←',false,3.49);
 board(-94.27,26,H,top,'丸の内二重橋ビル','Marunouchi Nijubashi Building','↑',false,3.49);
 doors(-101,26,4,H);
 panel(-100.884,top+2.902,26,3.42,.626,H,W,fascia('丸の内二重橋ビル　↑','Nijubashi Bldg.  /  via Naka-dori Underpass'));
 panel(-101.116,top+2.902,26,3.42,.626,-H,W,fascia('新東京ビル','SHIN-TOKYO BLDG.    /    B1'));
 // Descend below the street, cross, then climb to the opposite B1 entrance.
 for(const [start,direction] of [[-103,-1],[-116,1]]){
  const height=i=>(direction===1?0:top)+i*direction*top/21;
  for(let i=0;i<21;i++){
   const x=start-(i+.5)/3,y=height(i+.5);
   box(x,y-.108,26,.334,.216,4,0x887f74,lit);
   plane(x,y+.003,26,.334,4,i%2===0?0xc6bfb1:0xd0cabc);
   plane(x+direction*.147,y+.006,26,.028,4,0x544f49)
  }
  for(const t of [-.45,7.45])plane(start-t,(t<0?height(0):height(21))+.014,26,.32,3.78,0xe9b740);
  for(const s of [-1,1]){
   const z=26+2*s;
   quad([start,height(0)-.15,z],[start-7,height(21)-.15,z],[start-7,height(21)+tall,z],[start,height(0)+tall,z],W,stone,2,1);
   for(const y of [.72,.94])beam([start,height(0)+y,z-s*.147],[start-7,height(21)+y,z-s*.147],.057,0xd9d5ca);
   for(let j=1;j<21;j+=4)beam([start-j/3,height(j)+.85,z],[start-j/3,height(j)+.85,z-s*.147],.037,0x81796e);
   beam([start,height(0)+3.20,26+s*1.41],[start-7,height(21)+3.20,26+s*1.41],.085,0xfff4db)
  }
  quad([start,height(0)+tall,24],[start-7,height(21)+tall,24],[start-7,height(21)+tall,28],[start,height(0)+tall,28],W,ceiling,1,1.5)
 }
 for(const [x,w,h] of [[-113,6,0],[-124.5,3,top]]){
  span(x,26,w,4,h);
  for(const z of [24,28])wall(x,z,w,z===24?0:PI,h,stone,true)
 }
 board(-113,26,H,0,'丸の内二重橋ビル　B1','Marunouchi Nijubashi Building','↑',false,3.4);
 board(-113.12,26,-H,0,'新東京ビル　B1','Shin-Tokyo Building','↑',false,3.4);
 box(-126,top+tall,26,.1,.12,4,0x554d43,lit);
 nijuSquare.build(scene,block)
}
