// Room 603 descends from OAZO towards T09. Room 288 rises west from
// C2b. Both landings have stairs on the left and twin belts on the right.
import {jaFloor,jaPath,jaOutline,oazoDoorway,oazoFloor} from '../sim/northPassages.js';
import {arcade,bay,displayWindows,stoneFinish} from './arcade.js';
import {lettering} from './oazoCourt.js';
const {PI,abs,min,max,hypot,atan2}=Math,H=PI/2,W=0xffffff;
const exit=(s,en)=>lettering(s,en,'#ffdb38','#211c19');
function landing(k,flat,yellow,start,end,low,high,edges,west){
 const {quad,solid,beam}=k,point=(d,y,s)=>west?[d,y,s]:[s,y,d];
 const face=(a,b,c,d,color,m=flat,u=1)=>quad(...[a,b,c,d].map(p=>point(...p)),color,m,u);
 const t=(end-start)/16,h=(high-low)/16;
 for(let i=0;i<3;i++){
  const a=edges[i],b=edges[i+1],lift=i>0;
  for(let j=0;j<16;j++){
   const p=start+j*t,r=low+h*j,y=max(r,r+h),e=h>0?p:p+t,f=e+(h>0?-.05:.05);
   face([p,y,a],[p,y,b],[p+t,y,b],[p+t,y,a],lift?0x38393b:0xc5bfb2);
   face([e,y,a],[e,y,b],[e,y-abs(h),b],[e,y-abs(h),a],lift?0x222222:0x83786c);
   face([e,y+.005,a],[e,y+.005,b],[f,y+.005,b],[f,y+.005,a],lift?0xf2c849:0x544f4a)
  }
 }
 for(const [j,s] of edges.entries()){
  const width=j?.17:.075;
  if(west)solid((start+end)/2,s,abs(start-end)+1.04,width);
  else solid(s,(start+end)/2,width,abs(start-end)+1.04);
  const rail=(d,y,u,v)=>beam(point(d,y,s),point(u,v,s),width*.69,j?0x242329:0x878780);
  if(j)for(const a of [s-width/2,s+width/2]){
   face([start,low,a],[end,high,a],[end,high+.91,a],[start,low+.91,a],0x829a99);
   face([start,low,a],[end,high,a],[end,high+.23,a],[start,low+.23,a],0x525558)
  }
  rail(start,low+.92,end,high+.92);
  for(const [p,y,d] of [[start,low,1],[end,high,-1]]){
   rail(p,y+.92,p+d*.34,y+.92);rail(p+d*.34,y+.92,p+d*.55,y+.73);rail(p+d*.55,y+.73,p+d*.55,y+.04);
   if(j)face([p,y,s],[p+d*.51,y,s],[p+d*.51,y+.79,s],[p,y+.9,s],0x829a99)
  }
 }
 for(const [p,y] of [[start+.95,low+.018],[end-.95,high+.018]]){
  const a=edges[0],b=edges.at(-1);
  face([p,y,a],[p,y,b],[p-.34,y,b],[p-.34,y,a],W,yellow,19)
 }
}
function metro({tools,flat,ink,yellow}){
 const k=tools('オアゾ 地下店舗街・東西線連絡階段'),{quad,box,panel,solid}=k;
 const {west:a,east:b,north:n}=oazoDoorway,top=oazoFloor(-359),base=oazoFloor(n);
 const granite=stoneFinish(),ceiling=stoneFinish(true);
 arcade(k,flat,top);
 const mark=ink(768,160,(g,r,t,grad)=>{
  r(0,0,768,160,grad(0,0,0,160,['#dce2cf','#ffffef','#dddccc']));
  t('大手町駅',209,46,48,314,'#232826');t('Otemachi Station',563,49,29,340,'#283236');
  for(const [i,col] of ['#079dcc','#de343c','#37a676','#9879b9','#23528e'].entries()){
   const x=197+94*i;
   g.beginPath();g.arc(x,111,31,0,2*PI);g.lineWidth=10;g.strokeStyle=col;g.stroke();
   t('TMCZI'[i],x,111,34,43,'#232322')
  }
 });
 for(const roof of [0,1]){
  const y=base+roof*3.28;
  quad([114.84,y,n],[124.57,y,n],[124.57,y,-387.93],[114.25,y,-378.58],W,roof?ceiling:granite,3,3);
  for(const [p,q] of [[-359,-365.6],[-365.6,-370.3],[-370.3,n]]){
   const u=oazoFloor(p),v=oazoFloor(q);
   if(roof||u===v)quad([a,u+3.37*roof,p],[b,u+3.37*roof,p],[b,v+3.37*roof,q],[a,v+3.37*roof,q],W,roof?ceiling:granite,3,(p-q)/3);
   if(!roof)for(const x of [a,b])
    quad([x,u-.24,p],[x,v-.24,q],[x,v+3.43,q],[x,u+3.43,p],0xf9f2e6,granite,(p-q)/3);
  }
 }
 panel(b,base+1.65,(n-387.93)/2,11.14,3.33,-H,W,granite,3);
 // Granite pier between the stair and escalators. The station on the
 // other side of the large service return isn't public floor here.
 for(const [x,w] of [[117.55,1.08],[123.18,2.79]]){
  box(x,(top+base)/2+1.61,-367.91,w,6.47,5.28,0xe6e0d7,granite,3,3);
  solid(x,-367.91,w,5.28)
 }
 landing(k,flat,yellow,-365.6,-370.3,top,base,[115.02,118.16,119.95,121.74],false);

 const bar=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,flat);
 bar(119.95,top+2.82,-365.39,3.69,1.05,.22,0x8f9090);
 panel(119.95,top+2.82,-365.255,3.54,.88,0,W,mark);
 panel(119.95,base+2.71,-370.84,3.62,.67,PI,W,lettering('丸の内オアゾ　JR 東京駅','Marunouchi oazo    /    Tokyo Station'));
 for(const z of [-360,-362,-364,-371.6,-373.7,-375.8,-379.6,-383.3]){
  const y=oazoFloor(z);
  bar(119.55,y+3.24,z,9.36,.04,.076,0x514e46);
  for(const x of [116.3,119.7,122.97])bar(x,y+3.19,z,.62,.066,.27,0xfffce4)
 }
 for(const z of [-366.4,-368,-369.6])bar(119.8,oazoFloor(z)+3.245,z,3.6,.044,.17,0xfffbe9);
 for(const [z,y,w,jp,en] of [
  [-360,top,5.27,'← 新丸の内センタービル　丸の内北口ビル →','Shin-Marunouchi Center     /     Marunouchi Kitaguchi'],
  [-384,base,4.88,'← 東西線 中央改札　　東改札 →','Tozai Line    Central Gate      /      East Gate']
 ]){
  bar(119.1,y+2.812,z,w,.68,.19,0x49463d);
  panel(119.1,y+2.812,z+.107,w-.04,.644,0,W,lettering(jp,en,'#f8f3df','#292b2b'));
  panel(119.1,y+2.812,z-.107,w-.04,.644,PI,W,lettering('↑　丸の内オアゾ　JR 東京駅','Marunouchi oazo    /    Tokyo Station'))
 }
 k.finish()
}
function ja({tools,flat,ink,yellow,chart,steel}){
 const k=tools('千代田線から C2b・経団連会館・JAビル'),{box,panel,quad,solid}=k;
 const floor=stoneFinish(),roof=stoneFinish(true),glass=displayWindows();
 const base=jaFloor(-214,-580),tunnel=jaFloor(-229,-676),mall=jaFloor(-260,-738);
 const bar=(x,y,z,w,h,d,c,m=flat)=>box(x,y,z,w,h,d,c,m);
 const slab=(a,b,n,s,h,col,m,u=1,v=1)=>quad([a,h,s],[b,h,s],[b,h,n],[a,h,n],col,m,u,v);
 const wall=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,0,384,['#776e60','#b8afa2','#c4bdb2','#979184','#736c5d']));
  for(let j=0;j<3;j++){
   r(0,129*j,384,1.6,'#5d5852');r(128*j,0,1.6,384,'#797267')
  }
  for(let i=0;i<6400;i++)r((i*135.91)%384,(i*i*4.73)%384,1.5,1.7,i%2?'#14141224':'#fffbf33d');
  const m=g.createRadialGradient(192,56,4,192,120,211);
  m.addColorStop(0,'#fffce6ad');m.addColorStop(1,'#fff1d800');r(0,0,384,384,m);
  r(0,367,384,17,'#484643');r(0,368,384,2,'#87837d')
 });
 const lightbox=ink(384,512,(g,r,t,grad)=>{
  r(0,0,384,512,grad(0,0,384,0,['#bbbfc2','#fafbf2','#fffef4','#d9dde5']));
  t('大手町',192,67,46,320,'#344344');t('OTEMACHI',192,115,21,260,'#344344');
  r(65,163,254,1,'#414946');
  for(let j=0;j<6;j++){
   r(94,191+42*j,17,17,['#048678','#71968f','#7c92ad'][j%3]);
   r(135,194+42*j,134-j%3*22,4,'#596464');r(135,203+42*j,131,2,'#777f80')
  }
 });
 // Decompose the outline at grade breaks. The narrow east end of the
 // stair bay has a 40 cm return. No level floor is put across the treads.
 const sections=[
  [-220.2,-211,-610,-575.55],[-222,-211,-616,-610],[-222,-216,-656.4,-616],
  [-233,-222.8,-656.4,-650],[-233,-227,-735.4,-656.4],[-246.2,-227,-743,-735.4],
  [-246.2,-233,-735.4,-735],[-324,-250.8,-742,-733],[-324,-316,-726,-719],
  [-324,-316,-733,-726],[-331,-324,-726,-719],[-331,-316,-719,-718]
 ];
 for(const [a,b,n,s] of sections){
  const y=jaFloor((a+b)/2,n),w=b-a,d=s-n;
  const station=n>=-650,food=a< -250;
  slab(a,b,n,s,y,food?0xffedcf:station?0xc4bcba:0xf9eee2,floor,w/3.7,d/3.7);
  slab(a,b,n,s,y+3.28,food?0xfff1dc:station?0xf7f1ed:0x959699,roof,w/3.7,d/3.7)
 }
 for(let j=1;j<jaOutline.length;j++){
  const [x,z]=jaOutline[j-1],[u,v]=jaOutline[j],l=hypot(u-x,v-z);
  const y=jaFloor(x,z),h=jaFloor(u,v),a=atan2(z-v,u-x);
  if(y===h)panel((x+u)/2,y+1.645,(z+v)/2,l,3.33,a,W,wall,l/3.72);
  else quad([x,y-.32,z],[u,h-.32,v],[u,h+3.36,v],[x,y+3.36,z],W,wall,l/3.72)
 }
 // Two shallow steps, then a right turn into the long stone passage.
 for(let i=0;i<2;i++){
  bar(-222.2-.4*i,base+.075+i*.15,-653.2,.4,.15,6.4,0xbdb7ae);
  bar(-222.02-.4*i,base+.152+i*.15,-653.2,.04,.007,6.4,0x645c51)
 }
 quad([-222,base+3.28,-650],[-222,base+3.28,-656.4],[-222.8,tunnel+3.28,-656.4],[-222.8,tunnel+3.28,-650],0x959699,roof,1.5,2);
 quad([-246.2,tunnel+3.28,-735],[-246.2,tunnel+3.28,-740.2],[-250.8,mall+3.28,-740.2],[-250.8,mall+3.28,-735],0xb3aea4,roof,1.5,2);
 landing(k,flat,yellow,-246.2,-250.8,tunnel,mall,[-735.15,-737,-738.54,-740.08],true);
 // Keep the public sightlines open. Each sign faces the approach, with a
 // separate return legend on its reverse side.
 const back=lettering('↑　大手町駅　東京メトロ','Otemachi Station    /    Tokyo Metro');
 function guide(x,z,yaw,w,m,opposite=back){
  const y=jaFloor(x,z)+2.735,c=Math.cos(yaw),s=Math.sin(yaw);
  bar(x,y,z,abs(c)*w+.145,.669,abs(s)*w+.145,0x252728);
  panel(x+s*.079,y,z+c*.079,w,.606,yaw,W,m);
  panel(x-s*.079,y,z-c*.079,w,.606,yaw+PI,W,opposite);
  for(const d of [-.37,.37])bar(x+c*d*w,y+.42,z-s*d*w,.035,.35,.035,0x3b3933)
 }
 guide(-214.98,-579,0,4.87,exit('↑　C1・C2　　千代田線','Chiyoda Line    /    Exits C1, C2'),lettering('← 半蔵門線　　都営三田線 ↑','Hanzomon Line     /     Toei Mita Line'));
 guide(-218.8,-622,0,4.45,exit('↑　C2b・C2c　経団連会館','Keidanren Kaikan   /   JA Bldg.'));
 guide(-218.93,-648.5,0,4.72,exit('←　C2b・C2c　JAビル','JA Bldg.    /    Nikkei Bldg.'));
 guide(-229.92,-661,0,3.92,exit('↑　C2b・C2c','Otemachi Conference Center'),exit('←　大手町駅','Otemachi Station'));
 guide(-230,-731.6,0,4,exit('←　C2b　経団連会館','Keidanren Kaikan    /    JA Bldg.'));
 guide(-252.4,-737.46,H,5.6,exit('↑　経団連会館　JAビル　日経ビル　　C2b →','Keidanren Kaikan      /      JA Bldg.      /      Nikkei Bldg.'));
 guide(-313,-737.4,H,5.5,lettering('←　JAビル　日経ビル','JA Bldg.   /   Nikkei Bldg.'));
 guide(-320,-729,PI,4.25,lettering('JAビル　1階方面 →','JA Bldg.    /    Main Lobby'),lettering('→　大手町駅','Otemachi Station'));
 for(const [x,z,s] of [[-220.2,-591,1],[-220.2,-604,1],[-222,-630,1],[-216,-639,-1],[-227,-678,-1],[-227,-704,-1],[-227,-727,-1],[-233,-694,1]]){
  bar(x+s*.066,base+1.63+(z< -656?.3:0),z,.152,1.83,3.38,0x3f4342);
  panel(x+s*.154,jaFloor(x,z)+1.63,z,3.28,1.73,s*H,W,z< -656?lightbox:chart,z< -656?3:1)
 }
 for(let i=0;i<3;i++)panel(-237.5-i*1.3,tunnel+1.6,-742.964,1.26,3.03,0,W,lightbox);
 for(let j=0;j<5;j++){
  const z=-584-5.78*j;
  bar(-217.2,base+1.64,z,.98,3.28,.98,0xd6d6cf,steel);
  bar(-217.2,base+.094,z,1,.186,1,0x414244);
  solid(-217.2,z,1,1)
 }
 for(let z=-578;z>=-649;z-=3.7){
  for(const s of [-1,1]){
   const a=(z< -612?-219:-215.28)+s*1.56;
   slab(a-.18,a+.18,z-1.55,z+1.55,base+3.238,0x3b3936,flat);
   slab(a-.103,a+.103,z-1.34,z+1.34,base+3.226,0xfffce6,flat)
  }
 }
 for(const x of [-232.74,-227.26]){
  for(const y of [.68,.924])bar(x,tunnel+y,-695.96,.062,.055,78.94,0xbfbcb1,steel);
  for(let i=0;i<=25;i++)bar(x,tunnel+.48,-657-3.11*i,.046,.96,.044,0x7e7e7a);
 }
 for(let i=0;i<=23;i++){
  const z=-653.45-i*3.64;
  slab(-232.99,-227.01,z-.061,z+.061,tunnel+3.247,0xfffeed,flat);
  for(const x of [-232.65,-227.35])slab(x-.11,x+.11,z-.88,z-.68,tunnel+3.258,0xfff5db,flat)
 }
 for(const x of [-235,-238.5,-242,-245.5])slab(x-.061,x+.061,-742.95,-735.44,tunnel+3.24,0xfffce4,flat);
 for(let i=1;i<jaPath.length;i++){
  const [a,b]=jaPath[i-1],[x,z]=jaPath[i],l=hypot(x-a,z-b),dx=.153*(b-z)/l,dz=.153*(x-a)/l,y=jaFloor(a,b)+.021;
  if(y!==jaFloor(x,z)+.021)continue;
  quad([a-dx,y,b-dz],[a+dx,y,b+dz],[x+dx,y,z+dz],[x-dx,y,z-dz],0xf0d28f,yellow,1,l/.305)
 }
 // Public retail route runs west first. Individual tenant bays are illustrative.
 const names=['おむすび権米衛','Délifrance','野らぼー','とんかつ和幸','TOKYO MIX CURRY','稲田屋','TOMOD’S','永楽'];
 for(let j=0;j<8;j++){
  const x=-258.4-j*7.12;
  for(const s of [-1,1]){
   const z=s<0?-733:-742,i=j+(s>0?1:0);
   bay(k,x,mall,z+s*.04,s<0?PI:0,7.04,flat,glass,i,i%2?null:lettering(names[j],'','#302724','#fff5cb'));
   solid(x,z+s*.35,7.1,.72);
   for(const d of [-2.7,0,2.7])slab(x+d-.19,x+d+.19,-737.5+s*2.8-.14,-737.5+s*2.8+.14,mall+3.247,0xfffae2,flat)
  }
  slab(x-3.49,x+3.49,-738.39,-736.61,mall+3.232,0x775b44,flat);
  slab(x-3.43,x+3.43,-738.32,-736.68,mall+3.207,0xffeec6,flat)
 }
 for(const z of [-737,-732,-728,-724,-720]){
  slab(-322,-318,z-.29,z+.29,mall+3.24,0xfff8dc,flat);
  bar(-323.81,mall+1.65,z,.34,3.3,.38,0xad9271);
  bar(-323.81,mall+.087,z,.38,.174,.43,0x51453f);
  solid(-323.81,z,.38,.43)
 }
 panel(-323.96,mall+1.57,-730.3,3.51,1.32,H,W,lettering('JAビル','JA BUILDING','#386450'));
 // Side-lit wayfinding on the return and paired bronze jambs frame
 // the final turn to the JA lobby escalator.
 for(const z of [-725.4,-718.62]){
  bar(-326,mall+1.63,z,1.27,3.26,.48,0x554739);
  bar(-325.34,mall+1.57,z,.056,2.71,.136,0xffeab0);
  solid(-326,z,1.32,.5)
 }
 for(let i=0;i<7;i++){
  const x=-327-i*.56;
  bar(x,mall+3.18,-722,.104,.18,7.93,0x644c38);
  slab(x+.074,x+.13,-725.91,-718.1,mall+3.233,0xffe6ab,flat)
 }
 const lobby=ink(576,224,(g,r,t,grad)=>{
  r(0,0,576,224,grad(0,0,0,224,['#29271f','#454033','#28281e']));
  t('JAビル',245,87,94,361,'#ffffee');t('JA  BUILDING',246,169,34,302,'#efe4cd');
  t('→',480,104,88,108,'#f7e6bf')
 });
 bar(-322.53,mall+1.59,-718.18,5.68,3.18,.28,0x926c46);
 for(let i=0;i<56;i++)bar(-325.28+i*.1,mall+1.59,-718.36,.058,3.18,.09,0xc39867);
 panel(-322.53,mall+1.69,-718.43,3.93,1.34,PI,W,lobby);
 solid(-322.53,-718.2,5.7,.47);
 for(const x of [-318.98,-317.8,-316.62]){
  bar(x,mall+1.53,-718.12,1.14,3.05,.14,0x3c4341);
  panel(x,mall+1.57,-718.2,1.02,2.83,PI,W,lightbox)
 }
 for(let j=0;j<5;j++){
  const z=-731.34+j*2.86;
  bar(-316.18,mall+1.64,z,.29,3.28,2.76,0x3e4843);
  for(const s of [-1,1])bar(-316.36,mall+1.64,z+1.33*s,.051,3.28,.061,0xb0a287);
  bar(-316.381,mall+1.4,z,.08,.12,2.71,0xc3c0ab)
 }
 solid(-316.2,-725.8,.42,14);
 // Model ends at the foot of the 1F escalator, past the right turn.
 for(const z of [-723.57,-722,-720.43]){
  k.beam([-326.8,mall+.84,z],[-330.98,mall+3.23,z],.11,0x292d2e);
  k.beam([-326.8,mall+.01,z],[-330.98,mall+2.4,z],.21,0x9b9d94)
 }
 for(let i=0;i<14;i++){
  const x=-326.8-i*.3;
  bar(x,mall+.082+.173*i,-722,.308,.17,3.14,0x2b3030);
  bar(x+.137,mall+.171+.173*i,-722,.037,.016,3.14,0xc7ae67)
 }
 solid(-328.89,-722,4.22,3.41);

 k.finish()
}
export function drawNorth(options){metro(options);ja(options)}
