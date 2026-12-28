// C5 / C6 passage, C6a lobby and the Tully's bay in Yoimachi.
// Each set of tools faces along the next leg of the walk (local +x).
import {yoiBase,yoiRise,yoiGate,yoiAngle,lobbyWidth,escalatorEdge,escalatorStart,shopEnd} from '../sim/yoimachi.js';
const {PI}=Math,H=PI/2,W=0xffffff,black=0x202123,light=0xfff8df;
function finishes(ink,flat,steel){
 function stone(kind){
  const wall=kind!=='floor',dark=kind==='polished';
  return ink(384,384,(g,r,t,grad)=>{
   const shades=dark?['#171619','#302925','#534842','#292528','#18191c']:
    wall?['#665e56','#978d87','#b7aca8','#9f968e','#645f5b']:
    ['#6e6a65','#a7a19d','#92938d','#9d9992','#6e6a65'];
   r(0,0,384,384,grad(0,0,0,384,shades));
   let seed=1799;
   const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<16000;i++)r(random()*384,random()*384,1.35,1.2,i%3?'#23171020':'#fffbf530');
   for(let i=0;i<384;i+=96){
    r(i,0,1.1,384,'#1a191987');r(0,i,384,1.1,'#1a191978');
    r(i+1,0,1,384,'#fffffe36');r(0,i+1,384,1,'#fffffe36')
   }
   if(wall){
    r(0,0,384,384,grad(0,0,384,0,['#24160d2f','#fff5da10','#fffde934','#fff5da10','#24160d2f']));
    r(0,370,384,14,dark?'#131112':'#696763')
   }else for(const y of [32,352]){
    const pool=g.createRadialGradient(192,y,0,192,y,103);
    pool.addColorStop(0,'#ffefd5a0');pool.addColorStop(1,'#ffeac400');r(0,y-110,384,220,pool)
   }
  })
 }
 const roof=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#776f62','#bab3a7','#9a968d','#bab3a7','#776f62']));
  for(let i=0;i<256;i+=64){r(i,0,1,256,'#5f5950');r(0,i,256,1,'#5f5950')}
 });
 const glassPane=ink(128,128,(g,r,t,grad)=>{
  r(0,0,128,128,grad(0,0,110,128,['#749cab','#f0faff','#7b9b96','#42606b','#c1d9e1']))
 });
 glassPane.transparent=true;glassPane.opacity=.17;glassPane.depthWrite=false;
 const art=ink(1024,256,(g,r,t,grad)=>{
  r(0,0,512,256,grad(0,0,512,255,['#ebfffc','#f6ffdb','#91ded0']));
  for(let i=0;i<24;i++){
   const y=124+i*177%102;r(22+20*i,y,17,235-y,i%3?'#4b9989':'#84bcb5');
   for(let j=y+5;j<231;j+=5)r(24+20*i,j,12,2,'#d6efde')
  }
  t('O T E M A C H I',251,56,38,384,'#296764');t('大手町の街を歩く',251,98,22,300,'#376955');
  r(512,0,512,256,grad(512,0,1024,140,['#d2efed','#b5dddf','#f6f6df']));
  for(let j=0;j<5;j++)for(let i=0;i<9;i++)r(519+i*57,8+j*50,50,42,i<3?'#88bea4':'#faf9ec');
  for(const [x,y,w,l] of [[688,0,9,256],[512,100,512,8],[796,0,8,256],[512,199,512,7]])r(x,y,w,l,'#58988f');
  r(761,42,221,90,'#1f6a71');t('大手町',871,72,37,171);t('OTEMACHI',871,112,20,143)
 });
 const tactile=ink(96,96,(g,r)=>{
  r(0,0,96,96,'#d9b66d');
  for(let i=0;i<96;i+=24){r(3,i+6,90,12,'#af8847');r(3,i+5,90,9,'#f8da86')}
 });
 const studs=ink(96,96,(g,r)=>{
  r(0,0,96,96,'#e4ba65');
  for(let j=5;j<96;j+=19)for(let i=5;i<96;i+=19){
   r(i,j,11,11,'#ad813d');r(i,j-2,10,10,'#ffda8c')
  }
 });
 return {ink,flat,steel,roof,glassPane,art,tactile,studs,wall:stone('wall'),dark:stone('polished'),floor:stone('floor')}
}
function slab(k,x,u,a,b,y,c,m,repeats=1){
 k.quad([x,y,b],[u,y,b],[u,y,a],[x,y,a],c,m,repeats)
}
function tunnel(k,m,x,u,a,b,y,v,wall,ceiling=3.28){
 const n=(u-x)/3.6;
 if(y===v)slab(k,x,u,a,b,y,W,m.floor,n);
 for(const z of [a,b])k.quad([x,y-.04,z],[u,v-.04,z],[u,v+ceiling,z],[x,y+ceiling,z],W,wall,n);
 k.quad([x,y+ceiling,b],[u,v+ceiling,b],[u,v+ceiling,a],[x,y+ceiling,a],W,m.roof,n);
 for(let i=x+1;i<u;i+=2.35)for(const z of [a+.41,b-.41]){
  const h=y+(i-x)*(v-y)/(u-x)+ceiling;
  k.box(i,h-.075,z,.17,.055,.17,black);k.box(i,h-.11,z,.121,.025,.121,light)
 }
}
function flight(k,m,x,start,rise,left,right,stairs=false,walkable=true){
 const n=18,run=5.2,step=run/n;
 for(let j=0;j<n;j++){
  const a=x+j*step,b=a+step,y=start+rise*(j+1)/n;
  slab(k,a,b,left,right,y,stairs?0xb9b2a8:0x484b4c,m.flat);
  slab(k,a,a+.033,left,right,y+.004,stairs?0x625f59:0xf1d463,m.flat);
  k.quad([a,y-rise/n,left],[a,y-rise/n,right],[a,y,right],[a,y,left],stairs?0x797671:0x292b2e,m.flat);
  const edge=y-(stairs?.032:.019);
  k.quad([a-.002,edge,left],[a-.002,edge,right],[a-.002,y,right],[a-.002,y,left],stairs?0xa29f99:0xe8ca62,m.flat)
 }
 for(const z of [left+.08,right-.08]){
  const p=(s,h)=>[x+s,start+h+Math.max(0,Math.min(1,s/run))*rise,z];
  if(stairs){
   k.beam(p(0,.87),p(run,.87),.056,0xc3c1b9);
   for(let j=0;j<=4;j++)k.beam(p(j*1.3,0),p(j*1.3,.87),.042,0x979794)
  }else{
   for(const [s,t] of [[-.45,0],[0,run],[run,run+.45]]){
    k.quad(p(s,0),p(t,0),p(t,.88),p(s,.88),0x93aeb3,m.steel,2);
    k.beam(p(s,.28),p(t,.28),.125,0x777f81);
    k.beam(p(s,.86),p(t,.86),.114,0xcbcec9);
    k.beam(p(s,.953),p(t,.953),.096,black)
   }
   for(const [s,dir] of [[-.45,-1],[run+.45,1]]){
    k.beam(p(s,.95),p(s+dir*.14,.79),.098,black);
    k.box(x+s+dir*.068,p(s,.4)[1],z,.23,.804,.16,0x555960,m.steel)
   }
  }
  if(walkable)k.solid(x+2.6,z,stairs?5.2:6.46,.13)
 }
}
function glass(k,m,x,y,width,opening,height){
 // The clear centre stays open on both sides of the automatic doors.
 const leaf=(width-opening)/2;
 for(const [a,b] of [[0,leaf],[width-leaf,width]]){
  k.panel(x,y+height/2,(a+b)/2,leaf,height,-H,W,m.glassPane);
  k.panel(x,y+1.11,(a+b)/2,leaf,.105,-H,0xb6c7c6);
  for(const z of [a,b])k.box(x,y+height/2,z,.078,height,.042,0xbfc0b8,m.steel);
  k.box(x,y+.065,(a+b)/2,.058,.13,leaf,0x989795,m.steel);
  // Keep the rotated panels close to their footprints with small collision boxes.
  for(let i=0;i<6;i++)k.solid(x,a+(i+.5)*leaf/6,.08,leaf/6)
 }
 k.box(x,y+height-.095,width/2,.14,.19,width,0x797873,m.steel)
}
function sign(k,m,x,y,z,w,message,reverse){
 const h=.41;
 k.box(x,y,z,.105,h+.054,w+.065,black);
 for(const side of [-1,1])k.box(x,y+.31,z+side*w*.41,.034,.38,.034,black);
 for(const [s,text] of [[-1,message],[1,reverse]]){
  const mat=m.ink(768,96,(g,r,t,grad)=>{
   r(0,0,768,96,grad(0,0,0,96,s<0?['#ffc828','#fff589','#ffd644']:['#161e24','#374751','#161e24']));
   t(text,384,49,54,708,s<0?'#25200c':'#f4f4f2')
  });
  k.panel(x+s*.059,y,z,w,h,s*H,W,mat)
 }
}
// The lower station stair has a parallel escalator on the right. The
// stone-faced C6a entrance is on the left of the upper passage.
function passage(tools,m,h){
 const k=tools('大手町 C5・C6 連絡通路',-232.8,-560.7,PI),y=h+yoiRise;
 tunnel(k,m,0,6.55,0,5.4,h,h,m.wall);
 tunnel(k,m,6.55,11.75,0,5.4,h,y,m.wall);
 flight(k,m,6.55,h,yoiRise,0,3.32,true);flight(k,m,6.55,h,yoiRise,3.32,5.4);
 for(const [x,u] of [[11.75,14.27],[16.33,18.7]])tunnel(k,m,x,u,0,5.4,y,y,m.dark);
 slab(k,14.27,16.33,0,5.4,y,W,m.floor,.57);slab(k,14.27,16.33,0,5.4,y+3.28,W,m.roof,.57);
 k.panel(15.3,y+1.64,5.4,2.06,3.28,PI,W,m.dark);
 // A short sightline beyond our last walkable bay, towards C5 and C6b.
 tunnel(k,m,18.7,29,0,5.4,y,y,m.wall);
 k.panel(29,y+1.64,2.7,5.4,3.28,-H,0x787878,m.dark);
 for(const [i,x] of [2.12,5.05,21,25.4].entries())for(const s of [-1,1]){
  const z=s===1?0:5.4,v=(x<6?h:y)+1.46;
  k.box(x,v,z,.112+1.78,1.01,.13,0x514f4a);
  k.panel(x,v,z+s*.072,1.78,.9,s===1?0:PI,W,m.art,.5,1,(i%2===(s+1)/2)?.5:0)
 }
 for(const [a,b,t] of [[0,6.25,h],[12.05,29,y]])slab(k,a,b,1.01,1.31,t+.012,W,m.tactile,(b-a)/.3);
 for(const [x,t] of [[6.1,h],[12.2,y]])
  k.quad([x-.22,t+.017,3],[x+.22,t+.017,3],[x+.22,t+.017,.32],[x-.22,t+.017,.32],W,m.studs,1.5,9);
 k.quad([15.45,y+.016,1.01],[15.45,y+.016,0],[15.15,y+.016,0],[15.15,y+.016,1.01],W,m.tactile,3.4);
 slab(k,15.075,15.525,.935,1.385,y+.019,W,m.studs);
 sign(k,m,3.27,h+2.87,2.7,5.27,'↑  出口  C5・C6','大手町駅　千代田線・半蔵門線  ↑');
 sign(k,m,12.55,y+2.87,2.7,5.27,'← C6a　大手町パークビル　　↑ C5・C6b','大手町駅　千代田線・半蔵門線  ↑');
 const mark=m.ink(640,128,(g,r,t,grad)=>{
  r(0,0,640,128,grad(0,0,640,0,['#242224','#413433','#272326']));
  t('大手町パークビルディング',320,36,41,580,'#fffce7');r(30,65,580,2,'#b7ab92');
  t('OTEMACHI PARK BUILDING',320,93,29,541,'#f3efde')
 });
 k.panel(13.03,y+1.56,.014,2.29,.46,0,W,mark);
 const c6a=m.ink(128,384,(g,r,t)=>{
  r(0,0,128,384,'#ffdf69');t('←',64,61,74,94,'#292524');t('C6a',64,138,54,110,'#292524');
  t('出口',64,205,32,110,'#292524');t('Exit',64,246,25,103,'#292524')
 });
 k.panel(16.95,y+1.42,.014,.46,1.38,0,W,c6a);
 k.finish()
}
function park(tools,m,y){
 const k=tools('C6a　大手町パークビルディング 地下連絡口',-246.2,-560.7,-H),upper=y+yoiRise;
 for(const dy of [0,3.28])k.quad([0,y+dy,2.93],[1.2,y+dy,4.4],[1.2,y+dy,0],[0,y+dy,.87],W,dy?m.roof:m.floor,.4);
 for(const [a,b] of [[2.93,4.4],[.87,0]])k.quad([0,y,a],[1.2,y,b],[1.2,y+3.28,b],[0,y+3.28,a],W,m.dark,.5);
 tunnel(k,m,1.2,3.1,0,4.4,y,y,m.dark);
 glass(k,m,1.51,y,4.4,3.02,3.28);
 tunnel(k,m,3.1,8.3,0,4.4,y,upper,m.dark);
 flight(k,m,3.1,y,yoiRise,0,2.2);flight(k,m,3.1,y,yoiRise,2.2,4.4);
 tunnel(k,m,8.3,10.4,0,4.4,upper,upper,m.wall);
 for(const dy of [0,3.28])k.quad([10.4,upper+dy,4.4],[14.8,upper+dy,0],[14.8,upper+dy,0],[10.4,upper+dy,0],W,dy?m.roof:m.floor);
 k.panel(12.6,upper+1.64,0,4.4,3.28,0,W,m.wall);
 k.panel(12.6,upper+1.52,.025,2.13,1.05,0,W,m.art,.5);
 sign(k,m,10.25,upper+2.79,2.2,3.9,'よいまち　B1　　1F へ →','↑ 大手町駅　C6a 接続口');
 k.finish()
}
// Shop graphics are drawn locally. The coffee bar and shelving are behind
// the glazing, with poster stands and a row of high tables out in front.
function cafeMaterials(ink){
 const sign=ink(1024,154,(g,r,t,grad)=>{
  r(0,0,1024,154,grad(0,0,0,154,['#291e17','#51403a','#382c2b']));
  g.textAlign='center';g.textBaseline='middle';g.font='bold 102px Georgia,serif';
  g.shadowColor='#1b0a02';g.shadowBlur=5;g.shadowOffsetY=10;
  for(const [s,x,w,col,halo] of [["TULLY’S",267,429,'#ffd573','#ff5300'],['COFFEE',746,438,'#fff9c4','#ffd000']]){
   g.fillStyle='#2a1110';g.fillText(s,x+4,84,w);g.shadowOffsetY=0;g.shadowColor=halo;g.shadowBlur=14;
   g.fillStyle=col;g.fillText(s,x,79,w);g.fillText(s,x,79,w)
  }
 });
 sign.map.name='yoimachi-tullys';
 const stack=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,'#35231a');t('FRESH  ROASTED  BEANS',192,32,20,332,'#ffd89e');
  for(let i=0;i<4;i++){
   const y=i*79+54;
   for(let j=0;j<10;j++){
    const x=8+j*37;
    r(x,y,30,64,grad(x,0,x+30,0,['#38281d',['#b88642','#ccdac3','#98948a','#b8542c'][Math.floor(j/3+i)%4],'#593b2f']));
    r(x+5,y+16,21,22,'#ebe0b0');r(x+9,y+21,12,6,'#46251e')
   }
   r(0,y+64,384,9,'#835e3f');r(0,y+64,384,2,'#fff3c8')
  }
 });
 const poster=ink(384,256,(g,r,t,grad)=>{
  for(let i=0;i<2;i++){
   const x=192*i;r(x,0,192,256,grad(0,0,0,256,i?['#fff6e2','#f8d4ae']:['#bce3ef','#fffbd6']));
   t(i?'PASTA SET':'FROZEN',x+96,29,28,170,'#422823');t("TULLY’S COFFEE",x+96,54,11,144,'#8a4e37');
   for(const [j,y] of [[0,108],[1,202]]){
    const cx=x+70+(i===j?48:0),c=j?'#8b3d1b':'#d79437';
    if(i){
     for(const [size,col] of [[45,'#fffcec'],[34,c],[27,'#ffb54d']]){
      g.beginPath();g.ellipse(cx,y,size*1.4,size*.83,0,0,2*PI);g.fillStyle=col;g.fill()
     }
     for(let n=0;n<29;n++)r(cx-26+n*17%54,y-14+n*11%28,5,4,n%3?'#a8401e':'#596431')
    }else{
     r(cx-26,y-35,52,78,'#fff');r(cx-24,y-28,48,67,grad(cx-24,0,cx+24,0,[c,'#f4cc90',c]));
     r(cx-30,y-32,60,7,'#f9f9f6');r(cx-19,y-6,38,25,'#2f3320');t("TULLY’S",cx,y+6,8,33)
    }
   }
  }
 });
 const wood=ink(256,256,(g,r,t,grad)=>{
  for(let i=0;i<256;i+=32){
   r(0,i,256,32,grad(0,i,0,i+32,['#54331b','#a2774c','#ae8562','#886043']));
   for(let j=0;j<32;j++)r((j*j*71)%256,i+j,126,1,'#e7b47845')
  }
 });
 return {sign,stack,poster,wood}
}
function cafe(k,m,h){
 const {sign,stack,poster,wood}=cafeMaterials(m.ink);
 const box=(x,y,z,w,l,d,c,mat)=>k.box(x,h+y,z,w,l,d,c,mat);
 const panel=(x,y,z,w,l,mat)=>k.panel(x,h+y,z,w,l,0,W,mat);
 slab(k,0,shopEnd,-4.84,0,h,W,wood,2);
 slab(k,0,shopEnd,-4.84,0,h+3.28,0x524237,m.flat);
 for(const x of [0,shopEnd])k.panel(x,h+1.64,-2.42,4.84,3.28,H,0x573c2d,m.flat);
 k.panel(shopEnd/2,h+1.64,-4.84,shopEnd,3.28,0,0x604634);
 for(const [x,w] of [[1.65,3.3],[10.36,2.88]])box(x,1.64,-1.08,w,3.28,.14,0xc2b3a9,m.dark);
 for(const x of [.03,shopEnd-.03])box(x,1.64,-.51,.06,3.28,1.04,0x9d9e9d,m.dark);
 for(const x of [3.13,6.14,9.15])box(x,3.201,-.51,.091,.108,1.04,0x695849);
 for(const z of [-.94,-.76,-.58,-.4,-.22,-.04])box(shopEnd/2,3.225,z,shopEnd,.085,.119,0x87664d);
 box(6.11,2.89,-1.08,5.64,.78,.16,0x41322e);
 panel(6.11,2.88,-.98,4.52,.68,sign);
 for(const x of [3.3,4.29,5.03,6.53,7.19,8.93])box(x,1.27,-1.08,.064,2.56,.102,0x231e1b);
 for(const [x,w] of [[4.16,1.72],[7.73,2.4]]){
  panel(x,1.24,-1.075,w,2.44,m.glassPane);
  box(x,.099,-1.069,w,.18,.048,0x211e1a);
  box(x,2.41,-1.066,w,.057,.048,0x3a3533)
 }
 for(const x of [4.98,6.59])box(x,1.067,-.998,.028,.421,.038,0xb9a27e);
 for(const x of [2.45,5.45,8.45])panel(x,1.49,-4.81,2.95,2.7,stack);
 panel(8.16,1.24,-1.97,1.88,2.4,stack);
 box(9.1,1.42,-2.95,.17,2.84,3.62,0x402c21);
 box(5.13,.52,-3.13,4.3,1.04,.77,0x633a26,wood);box(5.13,1.06,-3.13,4.42,.08,.82,0xd8b88f);
 for(const [i,x] of [4.26,5.57,6.88].entries()){
  box(x,2.37,-3.02,1.21,.72,.11,black);
  k.panel(x+.33,h+2.37,-2.955,.43,.55,0,W,poster,.5,1,(i%2)*.5);
  for(let j=0;j<6;j++)box(x-.22,2.58-j*.079,-2.953,.59-(j%3)*.043,.021,.009,j?0xd3c3ad:0xffe4ad);
  box(x,2.96,-3.02,.038,.48,.038,black)
 }
 for(let i=0;i<9;i++){
  const x=3.23+i*.184;
  box(x,1.245,-2.98,.147,.28,.16,i%2?0xae9054:0x584624);
  box(x,1.231,-2.88,.089,.085,.023,0xfff7c7)
 }
 box(5.69,1.33,-3.03,.54,.43,.29,0x424b48,m.steel);
 box(5.69,1.39,-2.872,.41,.198,.03,0x111e21);
 for(const z of [-1.25,-1.97,-2.51])box(5.88,3.18,z,2.87,.047,.084,light);
 for(const x of [3.52,4.01,4.54]){
  box(x,1.57,-1.015,.33,.486,.022,0xf5e5c7);
  box(x,1.623,-1.001,.28,.093,.021,0x294637);
  for(let j=0;j<4;j++)box(x,1.541-j*.034,-1,.22,.013,.021,0x856145)
 }
 for(const x of [4.3,6.14,8.2])box(x,3.233,-2.62,.82,.046,.12,light);
 for(const x of [6.48,6.71,6.94]){
  box(x,1.253,-2.96,.183,.307,.19,0xc3b3a1,m.steel);
  box(x,1.43,-2.96,.207,.054,.218,black)
 }
 for(const [i,x] of [3.72,4.4].entries()){
  box(x,.59,-.43,.615,1.01,.081,black);
  k.panel(x,h+.59,-.385,.565,.924,0,W,poster,.5,1,i/2);
  for(const dx of [-.26,.26])box(x+dx,.056,-.445,.05,.112,.42,black)
 }
 for(const x of [7.49,8.97]){
  box(x,.479,-.29,.064,.944,.064,black);box(x,.041,-.29,.443,.077,.35,black);
  for(let n=0;n<16;n++){
   const rim=(j,v)=>[x+Math.cos(j*PI/8)*.29,h+v,-.302+Math.sin(j*PI/8)*.29];
   k.quad(rim(n,.94),rim(n+1,.94),rim(n+1,.976),rim(n,.976),0x815231,m.flat);
   if(n<8)k.quad(rim(n,.976),rim(n+1,.976),rim(15-n,.976),rim(16-n,.976),0xbf8352,m.flat)
  }
  for(const a of [x-.265,x+.265]){
   box(a,.62,-.734,.424,.064,.415,0xaa693f);
   box(a,.812,-.953,.423,.41,.047,0x80512e);
   for(const i of [-1,1])for(const j of [-1,1])box(a+.17*i,.31,-.731+.17*j,.033,.62,.033,0x392d22)
  }
 }
}
function lobby(tools,m,h){
 const k=tools('よいまち B1　タリーズコーヒー 大手町パークビルディング店',...yoiGate,yoiAngle);
 const w=lobbyWidth,d=escalatorEdge,s=escalatorStart;
 slab(k,0,shopEnd,0,d,h,W,m.floor,3.5);slab(k,0,s,d,w,h,W,m.floor);
 slab(k,0,shopEnd,0,d,h+3.28,W,m.roof,3.5);slab(k,0,s,d,w,h+3.28,W,m.roof);
 glass(k,m,0,h,w,2.28,3.28);
 for(const x of [.89,2.7,4.52,6.34,8.16,9.98,11.2]){
  k.box(x,h+3.221,.39,.158,.052,.158,black);k.box(x,h+3.18,.39,.108,.035,.108,light)
 }
 k.box(shopEnd/2,h+3.17,d-.21,shopEnd,.12,.17,0x594c3f);
 k.box(shopEnd/2,h+3.1,d-.21,shopEnd,.04,.08,light);
 // A view of the next bank only. No walk-through to 1F.
 k.panel(s/2,h+1.64,w,s,3.28,PI,W,m.dark);
 const edge=s+.64,top=edge+5.2;
 slab(k,s,edge,d,w,h,0x676963,m.steel);
 for(const a of [d,(d+w)/2])flight(k,m,edge,h,3.48,a,a+(w-d)/2,false,false);
 slab(k,top,shopEnd,d,w,h+3.48,0x868686,m.flat);
 slab(k,s,shopEnd,d,w,h+6.6,0xefeee3,m.flat);
 k.panel(shopEnd,h+3.3,(w+d)/2,w-d,6.6,-H,0xb0cee0,m.steel);
 k.panel((shopEnd+s)/2,h+3.3,w,shopEnd-s,6.6,PI,W,m.wall,3);
 k.panel(s,h+4.94,(w+d)/2,w-d,3.33,H,0xe9e7dd);
 k.panel((shopEnd+s)/2,h+4.94,d,shopEnd-s,3.33,0,0x70777b,m.steel,3);
 k.panel((shopEnd+s)/2,h+1.64,d,shopEnd-s,3.28,0,W,m.glassPane);
 for(let x=s;x<shopEnd;x+=1.36)k.box(x,h+1.64,d,.05,3.28,.066,0xb6b9b7,m.steel);
 k.quad([edge,h,d],[shopEnd,h,d],[shopEnd,h+3.48,d],[top,h+3.48,d],0x464443,m.dark,2);
 const guide=m.ink(448,384,(g,r,t,grad)=>{
  r(0,0,448,384,grad(0,0,448,0,['#252322','#5c5349','#292422']));
  t('よ い ま ち',224,83,60,375,'#fff0c3');t('Y O I M A C H I',224,136,20,217);
  r(33,175,382,2,'#cc975c');t('大手町パークビルディング',224,227,28,365);
  t('OTEMACHI PARK BUILDING',224,265,16,279,'#e5d1bb');t('B1',224,325,38,94)
 });
 k.panel(shopEnd,h+1.64,d/2,d,3.28,-H,W,m.dark);
 k.panel(shopEnd-.025,h+1.57,d/2,1.98,1.7,-H,W,guide);
 cafe(k,m,h);k.finish()
}
export function drawYoi({tools,ink,flat,steel,h=yoiBase}){
 const m=finishes(ink,flat,steel);
 passage(tools,m,h);park(tools,m,h+yoiRise);lobby(tools,m,h+2*yoiRise)
}
