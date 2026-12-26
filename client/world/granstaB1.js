// Gransta Tokyo B1: the paid concourse under the 1F passages. Halls, gate
// lines and the two escalator wells come from granstaLayout.js; the shops,
// the Silver Bell and Square Zero are drawn in the sections below. Finishes
// come from the shared station kit. Everything is drawn in code; shop
// names follow the Gransta deli-zone directory, their positions are estimates.
import * as T from '../lib/three.js';
import {canvasTexture} from '../render/texture.js';
import {facadeTools,surface} from './marunouchi.js';
import {finishKit,tone} from './stationFinish.js';
import {escalatorFlight,treads,clearGlass} from './villageStairs.js';
import * as G from './granstaLayout.js';
const {PI,abs,min,max}=Math,H=PI/2,white=0xffffff;
const {yB1,rise,ceiling:CH,halls,rects,gates,wells}=G;
const top=yB1+CH;

function ink(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const t=(s,x,y,n,v,c='#16202d')=>{g.fillStyle=c;g.font='bold '+n+'px "Noto Sans CJK JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,v)};
 let seed=7331;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(g,r,t,R);
 const map=canvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
const area=(x,z)=>rects.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);

export function granstaBuild(scene,record){
 const tools=facadeTools(scene,record,'グランスタ東京 B1',0,0,0),{box,quad,beam,panel,finish}=tools;
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const F=finishKit({box,panel,quad,beam,ink,block:record,lit});
 const tiles=ink(768,768,(g,r,t,R)=>{
  r(0,0,768,768,'#a9a79f');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=196+R()*14|0;r(i*96+.8,j*96+.8,94.5,94.5,'rgb('+k+','+(k-2)+','+(k-7)+')')}
  for(let i=0;i<40000;i++)r(768*R(),768*R(),1.6,1.2,i%2?'#474b471b':'#fff4')
 });
 const stone=ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#cfc8bb');
  for(let i=0;i<16000;i++)r(R()*512,R()*512,1+R()*2,1+R()*2,i%3?'#9b937f44':'#f5f1e866');
  for(const x of [0,256])r(x,0,1,512,'#aaa394');for(const y of [0,256])r(0,y,512,1,'#aaa394')
 });
 const k={...tools,lit,ink,F,tiles,stone,wall:(x,z,X,Z,h=CH,y0=yB1)=>{
  const w=Math.hypot(X-x,Z-z),ang=Math.atan2(z-Z,X-x);
  panel((x+X)/2,y0+h/2,(z+Z)/2,w,h,ang,white,tiles,w/3.6,h/3.4);
  box((x+X)/2,y0+.085,(z+Z)/2,abs(X-x)||.12,.17,abs(Z-z)||.12,0x545954,lit);
  box((x+X)/2,y0+h-.05,(z+Z)/2,abs(X-x)||.12,.1,abs(Z-z)||.12,0x8a8e8a,lit)
 }};
 shell(k);
 for(const w of [wells.central,wells.south])well(k,w);
 for(const g of Object.values(gates))gateLine(k,g);
 stub(k,halls.gate[0]-6,halls.gate[0],76.5-2.45,76.5+2.45,k.stone,
  k.F.bandTex('丸の内地下中央口　改札','Marunouchi Underground Central Gate','丸ノ内線','Marunouchi Line','↑','↑'),
  k.F.bandTex('グランスタ東京 B1','Gransta Tokyo B1','デリゾーン・銀の鈴','Deli Zone / Silver Bell','↑','↑'));
 stub(k,halls.nwHall[0]-6.6,halls.nwHall[0],G.north-4.6,G.north+4.6,k.tiles,
  k.F.bandTex('丸の内北口・東西線 大手町駅','Marunouchi North Exit / Tozai Line Otemachi','新丸ビル・オアゾ','Shin-Marunouchi Bldg. / OAZO','↑','↑'),
  k.F.bandTex('JR線 丸の内地下北口','JR Lines  Marunouchi Underground North Gate','グランスタ東京 B1','Gransta Tokyo B1','↑','↑'));
 // West end: the seam into the Marunouchi Underground Central Gate hall.
 k.F.band(halls.gate[0]+2.2,76.5,H,6,yB1+2.6,top,k.F.bandTex('丸の内地下中央口','Marunouchi Underground Central Gate','丸ノ内線','Marunouchi Line','↑','↑'),k.F.bandTex('デリゾーン・銀の鈴','Deli Zone / Silver Bell','','','↑',''));
 lighting(k);
 deliZone(k);silverBell(k);sweetsLink(k);squareZero(k);northWest(k);
 finish()
}

// Floors and ceilings per cell of the hall union; walls where the next
// cell is outside. The ceiling leaves the two wells open.
function shell(k){
 const {quad,wall,stone,F}=k;
 const X=[...new Set(rects.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b),Z=[...new Set(rects.flatMap(r=>r.slice(2,4)))].sort((a,b)=>a-b);
 const open=(x,z)=>[wells.central,wells.south].some(w=>x>w.top-.9&&x<w.bottom+.9&&abs(z-w.c)<1.5);
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
  const a=X[i],b=X[i+1],c=Z[j],d=Z[j+1],x=(a+b)/2,z=(c+d)/2;
  if(!area(x,z))continue;
  quad([a,yB1,d],[b,yB1,d],[b,yB1,c],[a,yB1,c],white,stone,(b-a)/3.2,(d-c)/3.2);
  // Ceiling in strips around the wells.
  const strips=[[a,b,c,d]];
  for(const w of [wells.central,wells.south]){
   const [u0,u1,v0,v1]=[w.top-.9,w.bottom+.9,w.c-1.5,w.c+1.5];
   for(let s=strips.length-1;s>=0;s--){
    const [p,q,r,t]=strips[s];
    if(q<=u0||p>=u1||t<=v0||r>=v1)continue;
    strips.splice(s,1);
    if(p<u0)strips.push([p,u0,r,t]);if(q>u1)strips.push([u1,q,r,t]);
    const m=max(p,u0),n=min(q,u1);
    if(r<v0)strips.push([m,n,r,v0]);if(t>v1)strips.push([m,n,v1,t])
   }
  }
  for(const [p,q,r,t] of strips)quad([p,top,r],[q,top,r],[q,top,t],[p,top,t],white,k.F.panelTex('white'),(q-p)/2.4,(t-r)/2.4);
  if(!area(x,c-.001))wall(a,c,b,c);
  if(!area(x,d+.001))wall(b,d,a,d);
  if(!area(a-.001,z))vwall(k,a,d,c);
  if(!area(b+.001,z))vwall(k,b,c,d)
 }
}
// Openings in the halls' end walls: the seam into the Marunouchi Underground
// Central Gate hall (tokyoMetro.js) and the Marunouchi Underground North Gate
// line shared with the north B1 hub. A wall along x is split around them and
// a lintel spans the gap.
export const openings=[{x:halls.gate[0],z:76.5,half:2.45},{x:halls.nwHall[0],z:G.north,half:4.6}];
function vwall(k,x,z0,z1){
 const dir=Math.sign(z1-z0),lo=min(z0,z1),hi=max(z0,z1);
 const gap=openings.find(o=>abs(o.x-x)<1e-9&&o.z-o.half<hi&&o.z+o.half>lo);
 if(!gap){k.wall(x,z0,x,z1);return}
 const parts=[[lo,gap.z-gap.half],[gap.z+gap.half,hi]].filter(([p,q])=>q-p>.05);
 for(const [p,q] of parts){const [u,v]=dir>0?[p,q]:[q,p];k.wall(x,u,x,v)}
 k.panel(x,top-.3,gap.z,gap.half*2,.6,dir>0?-H:H,white,k.tiles,gap.half*2/3.6,.2);
 k.box(x,top-.62,gap.z,.14,.06,gap.half*2,0x8a8e8a,k.lit)
}
// A short preview of the room beyond an opening, drawn in this scene so the
// gap never shows the void: floor, ceiling, side walls and an end wall with
// a direction band. Nothing here collides; the walker changes scene first.
function stub(k,x0,x1,z0,z1,floorTex,bandFront,bandBack){
 const {quad,panel,box,F,lit}=k,cz=(z0+z1)/2;
 quad([x0,yB1,z1],[x1,yB1,z1],[x1,yB1,z0],[x0,yB1,z0],white,floorTex,(x1-x0)/3.2,(z1-z0)/3.2);
 quad([x0,top,z0],[x1,top,z0],[x1,top,z1],[x0,top,z1],white,F.panelTex('white'),(x1-x0)/2.4,(z1-z0)/2.4);
 panel((x0+x1)/2,yB1+CH/2,z0+.01,x1-x0,CH,0,white,k.tiles,(x1-x0)/3.6,CH/3.4);
 panel((x0+x1)/2,yB1+CH/2,z1-.01,x1-x0,CH,PI,white,k.tiles,(x1-x0)/3.6,CH/3.4);
 panel(x0+.01,yB1+CH/2,cz,z1-z0,CH,H,white,k.tiles,(z1-z0)/3.6,CH/3.4);
 for(const z of [z0,z1])box((x0+x1)/2,yB1+.085,z,x1-x0,.17,.12,0x545954,lit);
 F.troughs(x0+.6,cz,x1-.6,cz,top,{len:2.4,pitch:4.8,start:.4});
 F.band(x0+1.6,cz,H,min(6,z1-z0-1),yB1+2.6,top,bandFront,bandBack)
}

// One escalator pair. The bottom comb is at the east end on the B1 floor;
// the flight rises westward through an opening in the B1 ceiling into a
// pale shaft that stands in for the 1F room above.
function well(k,w){
 const {box,panel,quad,beam,lit,stone}=k;
 const dy=yB1-.215+.008;
 const config={start:w.bottom,end:w.top,lip:w.bottom+1.25,top:w.top-.87,base:.215,high:.215+rise,glass:clearGlass(surface),step:treads(surface),C:w.c,alloy:0xa2abb9,edge:0x414855};
 const tools={box,panel,beam,quad,shade(){}};
 escalatorFlight(tools,config,w.laneDown,false,dy,-1);
 escalatorFlight(tools,config,w.laneUp,false,dy,1);
 quad([w.top,yB1+.006,w.laneUp+.6],[w.bottom,yB1+.006,w.laneUp+.6],[w.bottom,yB1+.006,w.laneDown-.6],[w.top,yB1+.006,w.laneDown-.6],0xd7cfc2,lit);
 // Shaft above the opening up to the 1F ceiling, with the 1F landing stub.
 const [u0,u1,v0,v1]=[w.top-.9,w.bottom+.9,w.c-1.5,w.c+1.5],hi=3.5;
 for(const [z,a] of [[v0+.012,0],[v1-.012,PI]])panel((u0+u1)/2,(top+hi)/2,z,u1-u0,hi-top,a,white,stone,(u1-u0)/3.2,1.4);
 panel(u1-.012,(top+hi)/2,(v0+v1)/2,v1-v0,hi-top,-H,white,stone,1,1.4);
 panel(u0+.012,hi/2,(v0+v1)/2,v1-v0,hi,H,white,stone,1,1);
 quad([u0,0,v1],[w.top+.3,0,v1],[w.top+.3,0,v0],[u0,0,v0],white,stone,.4,1);
 quad([u0,hi,v0],[u1,hi,v0],[u1,hi,v1],[u0,hi,v1],0xece7dc,lit);
 for(const x of [w.top+1.5,w.bottom-1.5])box(x,hi-.03,w.c,1.4,.05,.9,0xfff6dc,lit);
 // Dark rim of the opening and a plate for riders arriving from 1F.
 const rim=(x1,x2,z1,z2)=>box((x1+x2)/2,top-.12,(z1+z2)/2,x2-x1,.24,z2-z1,0x4a4d50,lit);
 rim(u0-.12,u0,v0-.12,v1+.12);rim(u1,u1+.12,v0-.12,v1+.12);rim(u0,u1,v0-.12,v0);rim(u0,u1,v1,v1+.12);
 for(const s of [-1,1])box(w.bottom+.1,yB1+.52,w.c+s*(.73+.72),1.3,1.02,.06,0xbfc7cc,lit);
 const F=k.F;
 F.band(w.bottom+2.6,w.c,H,4.4,yB1+2.6,top,F.bandTex('1F '+(w===wells.central?'中央通路':'南通路'),'1F '+(w===wells.central?'Central':'South')+' Passage','','','↑',''),F.bandTex(w===wells.central?'銀の鈴・デリゾーン':'デリゾーン・丸の内地下中央口',w===wells.central?'Silver Bell / Deli Zone':'Deli Zone / Marunouchi Underground Central Gate','','','↑',''))
}

// A line of fare gates across a hall. Open gates stop the walker at the
// machines (the room's plan) and the manual link carries them through;
// closed gates are scenery with a closed shutter behind them.
function gateLine(k,g){
 const {box,panel,lit,F}=k;
 const x=g.x,colour=0x1f8a4c;
 // Open gates keep the through lane on the axis clear (the walk mask in
 // granstaLevels.js); closed gates fill the line.
 const offsets=g.open?[-1,1].flatMap(s=>[0,1,2].map(k=>s*(G.gateAisle+.2+k*1.22))):Array.from({length:min(8,Math.floor(g.half*2/1.22))},(_,i)=>(i-(min(8,Math.floor(g.half*2/1.22))-1)/2)*1.22);
 const n=offsets.length;
 for(let i=0;i<n;i++){
  const z=g.z+offsets[i];
  box(x,yB1+.5,z,2.0,1.0,.36,0xc9cdcf,lit);box(x,yB1+1.03,z,2.02,.06,.38,0xd9dcdd,lit);
  for(const s of [-1,1]){
   box(x+s*.78,yB1+1.09,z,.44,.1,.4,colour,lit);
   box(x+s*.55,yB1+1.13,z,.26,.012,.3,0x9fdcff,lit);
   box(x,yB1+.6,z+s*.19,1.9,.5,.014,colour,lit)
  }
  if(i<n-1){box(x,yB1+.55,z+.61,.9,.46,.03,g.open?colour:0x9aa0a4,lit)}
 }
 const first=g.z+Math.min(...offsets)-.18,last=g.z+Math.max(...offsets)+.18;
 if(g.open)for(const s of [-1,1]){box(x+.55,yB1+.62,g.z+s*(G.gateAisle-.08),.5,.84,.03,0xa9efd2,lit);box(x+.55,yB1+1.06,g.z+s*(G.gateAisle-.08),.5,.04,.05,colour,lit)}
 for(const [p,q] of [[g.z-g.half,first-.05],[last+.05,g.z+g.half]])if(q-p>.2){
  box(x,yB1+.6,(p+q)/2,.05,1.1,q-p,0xd3e1e6,lit);box(x,yB1+1.14,(p+q)/2,.07,.05,q-p,tone.steel,lit)
 }
 // Header above the machines, readable from the paid side.
 const face=g.facing<0?H:-H;
 box(x,top-.42,g.z,.22,.72,g.half*2+.4,g.open?tone.ink:0x3b3f43,lit);
 panel(x+g.facing*-1*.12,top-.42,g.z,g.half*2+.3,.66,face,white,F.bandTex(g.name+(g.open?'':'　閉鎖中'),g.en+(g.open?'':'   Closed'),'','','↑',''));
 if(!g.open){
  // Shutter and a grey wall behind closed gates: nothing to walk to.
  const bx=x+g.facing*1.6;
  box(bx,yB1+CH/2,g.z,.14,CH,g.half*2+.6,0x9ea3a6,lit);
  for(let y=yB1+.3;y<top;y+=.3)box(bx-g.facing*.08,y,g.z,.02,.04,g.half*2+.5,0x7c8285,lit)
 }
}

function lighting(k){
 const {F}=k;
 for(const [id,[a,b,c,d]] of Object.entries(halls)){
  const along=(b-a)>=(d-c);
  if(along){for(const s of [-1,1])F.troughs(a+.5,(c+d)/2+s*min(2.1,(d-c)/4),b-.5,(c+d)/2+s*min(2.1,(d-c)/4),top,{len:2.4,pitch:4.8,start:.4})}
  else{for(const s of [-1,1])F.troughs((a+b)/2+s*min(2.1,(b-a)/4),c+.5,(a+b)/2+s*min(2.1,(b-a)/4),d-.5,top,{len:2.4,pitch:4.8,start:.4})}
  F.downlights(a+.6,b-.6,c+.6,d-.6,top,3.2)
 }
}

// ------------------------------------------------------------------ interiors
// All Y values below are absolute: the B1 floor is yB1, the ceiling is top.
// Shop names follow the deli-zone directory board (owner's frame); every
// position, width and finish is an estimate.
const glassOf=k=>k.glass??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.3,depthWrite:false});
const deliShops=[
 ['築地カイセンノドン','Tsukiji Kaisen-no-Don','海鮮丼','sushi','#1d3a63','#ffffff','#9fd3ff'],
 ['RF1','RF1','サラダ・惣菜','deli','#ffffff','#1f7a3a','#1f7a3a'],
 ['駅弁 つばめグリル','Ekiben Tsubame Grill','洋食・洋惣菜','kitchen','#1a1a1a','#ffffff','#d9c48a'],
 ['浅草今半','Asakusa Imahan','すき焼弁当','grill','#f6f1e6','#1a1a1a','#8a1b1b'],
 ['つきじ喜代村','Tsukiji Kiyomura','寿司・和弁当','sushi','#e9b63a','#1a1a1a','#5a3a00'],
 ['刷毛じょうゆ 海苔弁山登り','Hakejoyu Noriben Yamanobori','海苔弁','bento','#2d4a2a','#ffffff','#cfe3b0'],
 ['焼き鳥 串くら 京都・御池','Yakitori Kushikura Kyoto Oike','焼き鳥・鶏弁当','grill','#5a1f1f','#ffffff','#f1c27d'],
 ['とんかつ まい泉','Tonkatsu Maisen','とんかつ','kitchen','#8b2c2c','#ffffff','#f3d9a0'],
 ['和牛の壱丁田','Wagyu no Icchoda','肉寿司・ステーキ','grill','#1a1a1a','#e8c56a','#ffffff'],
 ['台湾料理専門店 台湾101','Taiwan 101','台湾料理・惣菜','kitchen','#c8362c','#ffffff','#ffe8a8'],
 ['てとて','Tetote','和弁当・練り物','bento','#f2e8d2','#4a2f1a','#8a6a48'],
 ['ONI&Co.','ONI & Co.','おにぎり・弁当','bento','#2a2a2a','#ffffff','#9ad0ff'],
 ['えさきのおべんとう','Esaki no Obento','新和食','bento','#ffffff','#2b2b2b','#a0603a'],
 ['サンドイッチハウス メルヘン','Sandwich House Märchen','サンドイッチ','deli','#f4b4c8','#5a2a3a','#ffffff'],
 ['eashion','eashion','洋風弁当','deli','#ffffff','#3a7a3a','#7aa87a'],
 ['期間限定ショップ','Limited-time Shop','POP UP','popup','#dcdcdc','#333333','#777777'],
 ['伊達の牛たん本舗','Date no Gyutan Honpo','牛たん','grill','#2b1b14','#f3e2c4','#d9a060'],
 ['POP UP GRANSTA Deli','Pop Up Gransta Deli','期間限定ショップ','popup','#2d9d8f','#ffffff','#e0fff8'],
 ['Mr.Chicken 鶏飯店','Mr. Chicken','アジアン弁当・惣菜','kitchen','#f2c41e','#2a2a2a','#7a5a00'],
 ['名古屋名物 みそかつ 矢場とん','Misokatsu Yabaton','みそかつ','kitchen','#c8161b','#ffffff','#ffe3a8'],
 ['崎陽軒','Kiyoken','シウマイ弁当','bento','#f7e3a0','#a51c1c','#5a3a00'],
 ['オーベルジーヌ','Aubergine','欧風カレー','kitchen','#3b2a5a','#ffffff','#d9c8ff'],
 ['ゐざさ茶屋','Izasa Chaya','柿の葉寿司','sushi','#3a5a2a','#ffffff','#cfe0a0'],
 ['若廣','Wakahiro','焼き鯖寿司','sushi','#1c3f6e','#ffffff','#bcd8ff']
];
// Textures shared by the shop fronts: kitchen back walls by kind, counter
// fronts, name signs, floor stickers, the entrance finishes.
function shopTextures(k){
 if(k.shopTex)return k.shopTex;
 const {ink}=k,backs={},signs={},pick=(R,n)=>Math.floor(R()*n);
 const back=kind=>backs[kind]??=ink(768,384,(g,r,t,R)=>{
  if(kind==='kitchen'){
   r(0,0,768,384,'#e9e7e0');
   for(let i=0;i<768;i+=48)r(i,0,1,384,'#cdcbc3');for(let j=0;j<384;j+=48)r(0,j,768,1,'#cdcbc3');
   r(0,0,768,104,'#8d9398');r(0,96,768,12,'#5e6468');r(0,108,768,5,'#fff1c4');
   for(let i=40;i<740;i+=150){r(i,200,80,50,'#6a6f73');r(i+6,190,68,10,'#c9ccce')}
   r(0,250,768,134,'#9aa0a4');r(0,250,768,8,'#d5d9db');r(0,330,768,54,'#6f7579')
  }else if(kind==='sushi'){
   r(0,0,768,384,'#4a3626');for(let j=0;j<384;j+=40)r(0,j,768,2,'#2e2015');
   r(0,150,768,100,'#efece4');for(let i=0;i<768;i+=36)r(i,150,1,100,'#d4d0c6');
   r(40,60,688,60,'#f5efe0');t('旬の魚　にぎり・ちらし・海鮮丼',384,90,34,660,'#2b1d12');
   r(0,250,768,134,'#7b5b3e');r(0,250,768,10,'#a8865e');for(let i=30;i<740;i+=120)r(i,275,80,40,'#d9e8ee')
  }else if(kind==='bento'){
   r(0,0,768,384,'#f1e7d4');
   for(let j=0;j<3;j++){
    const y=60+j*105;r(0,y+70,768,10,'#b89a6e');
    for(let i=0;i<9;i++){const x=16+i*84,c=['#d9a46b','#b8c99a','#e5bcbc','#e9d7b8','#c9705a'][pick(R,5)];r(x,y+14,66,56,c);r(x+8,y+22,50,14,'#6a3f22');r(x+8,y+46,34,8,'#f6f0dc')}
   }
   r(0,0,768,44,'#2b2b2b');t('お弁当　おにぎり　お惣菜',384,22,26,600,'#fff3d6')
  }else if(kind==='grill'){
   r(0,0,768,384,'#2a2624');for(let j=0;j<384;j+=24)for(let i=(j/24%2)*40;i<768;i+=80)r(i,j,78,22,'#352f2c');
   r(0,0,768,96,'#5c6165');r(0,90,768,10,'#3a3d40');
   r(120,220,528,90,'#1a1613');r(130,230,508,70,'#c4521f');for(let i=140;i<630;i+=24)r(i,230,4,70,'#ffb347');
   r(0,310,768,74,'#6f6a66');r(0,310,768,8,'#9b9692')
  }else if(kind==='deli'){
   r(0,0,768,384,'#f6f4ef');for(let j=0;j<384;j+=32)for(let i=0;i<768;i+=64)r(i+2,j+2,60,28,'#ecebe6');
   r(60,30,648,110,'#2b2f33');t('SALAD　DELI　SANDWICH',384,70,34,600,'#f3f0e4');t('サラダ　デリ　サンドイッチ',384,112,24,600,'#d9c48a');
   r(0,250,768,134,'#c9ccce');r(0,250,768,8,'#eceeee');for(let i=30;i<740;i+=100){r(i,205,70,45,'#6ea35a');r(i+10,200,50,12,'#f4e9a0')}
  }else if(kind==='sweets'){
   r(0,0,768,384,'#f8f4ee');for(let i=0;i<768;i+=64)r(i,0,1,384,'#e6e1d8');
   r(60,30,648,100,'#2b2420');t('CAKE　TARTE　MACARON　COOKIE',384,80,34,620,'#f3e6d0');
   for(let j=0;j<2;j++){const y=170+j*100;r(0,y+70,768,10,'#d9c7ab');for(let i=0;i<10;i++){const x=20+i*74,c=['#f4c2c2','#f7e1a0','#c9e4c5','#e8d5f2','#f9d9b8','#ffffff'][pick(R,6)];r(x,y+22,52,48,c);r(x+8,y+14,36,10,'#b5651d')}}
  }else if(kind==='wagashi'){
   r(0,0,768,384,'#4a3b2c');for(let j=0;j<384;j+=48)r(0,j,768,2,'#2e241a');
   r(0,0,768,90,'#1d2d55');for(let k=1;k<4;k++)r(k*192-2,0,4,90,'#f4f1e6');t('大福　羊羹　最中　団子',384,46,36,700,'#f4f1e6');
   for(let j=0;j<2;j++){const y=130+j*110;r(0,y+80,768,12,'#b89a6e');for(let i=0;i<9;i++){const x=24+i*82,c=['#f6efe0','#e8b4b8','#9fbf8a','#d9c48a','#8a5a3a'][pick(R,5)];g.fillStyle=c;g.beginPath();g.ellipse(x+30,y+52,26,22,0,0,2*PI);g.fill();r(x+6,y+74,48,6,'#f6efe0')}}
  }else if(kind==='bakery'){
   r(0,0,768,384,'#d9b98a');for(let j=0;j<384;j+=32)r(0,j,768,2,'#b89460');
   r(60,24,648,80,'#5a3a1a');t('BAKERY　焼きたてパン',384,64,38,600,'#f6e7c8');
   for(let j=0;j<2;j++){const y=130+j*115;r(0,y+86,768,12,'#8a5a2a');for(let i=0;i<10;i++){const x=16+i*74,c=['#c98a4a','#e0a85a','#a86a3a','#f0d090'][pick(R,4)];g.fillStyle=c;g.beginPath();g.ellipse(x+30,y+56,28,20,0,0,2*PI);g.fill()}}
  }else if(kind==='souvenir'){
   r(0,0,768,384,'#5b4a3c');
   for(let j=0;j<3;j++){const y=24+j*118;r(0,y+94,768,10,'#d9c7ab');for(let i=0;i<10;i++){const x=12+i*76,c=['#c8343c','#2f5d8a','#e2b04a','#4e8a5f','#efe5d5','#8c5a9e'][pick(R,6)];r(x,y+16,60,76,c);r(x+10,y+30,40,22,'#fff8ea');r(x+14,y+60,32,6,'#fff8ea')}}
  }else if(kind==='conv'){
   r(0,0,768,384,'#f4f4f2');for(let i=0;i<768;i+=48)r(i,0,1,384,'#e0e0dc');
   r(0,0,768,56,'#1f7a3a');t('おにぎり　お弁当　ドリンク　雑誌',384,28,28,700,'#ffffff');
   r(470,70,280,300,'#1b4f7a');r(482,82,256,276,'#0b2238');for(let j=0;j<4;j++)for(let i=0;i<6;i++)r(492+i*42,96+j*66,30,50,['#e63946','#f4a261','#2a9d8f','#e9c46a','#8ecae6','#ffffff'][(i+j)%6]);
   for(let j=0;j<3;j++){const y=90+j*90;r(20,y+64,430,8,'#c9c9c4');for(let i=0;i<7;i++){const x=28+i*60,c=['#f2c41e','#e63946','#457b9d','#ffffff','#6ea35a'][pick(R,5)];r(x,y+14,50,50,c);r(x+8,y+22,34,8,'#333333')}}
  }else{
   r(0,0,768,384,'#dcdad6');for(let i=0;i<768;i+=96)r(i,0,1,384,'#c4c2be');
   r(80,60,608,180,'#ffffff');t('POP UP',384,120,80,560,'#2d9d8f');t('期間限定ショップ  Limited-time shop',384,200,28,560,'#444444');
   r(0,290,768,94,'#9a9794');r(0,290,768,8,'#bdbab6')
  }
 });
 const fascias={};
 const fascia=(name,en,bg,fg)=>fascias[name]??=ink(1024,128,(g,r,t)=>{r(0,0,1024,128,bg);r(0,118,1024,10,fg+'66');t(name,512,52,60,960,fg);t(en,512,102,24,960,fg)});
 const sign=i=>signs[i]??=ink(512,128,(g,r,t)=>{
  const [name,en,cat,,bg,fg,sub]=deliShops[i];
  r(0,0,512,128,bg);r(0,120,512,8,sub);
  t(name,256,50,50,480,fg);t(en+'   '+cat,256,100,21,480,sub)
 });
 const counter=ink(512,256,(g,r,t,R)=>{
  r(0,0,512,256,'#3b3e42');for(let i=0;i<512;i+=64)r(i,0,2,256,'#24262a');
  for(let i=0;i<3000;i++)r(R()*512,R()*256,2,1,i%2?'#ffffff10':'#00000018');
  r(0,0,512,10,'#55585c');r(0,236,512,20,'#2a2c2f')
 });
 const emboss=ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#f1efe9');
  for(let i=0;i<140;i++){g.strokeStyle=i%2?'#dcd9d1':'#fbfaf7';g.lineWidth=5;g.beginPath();const y=i*7.5-30;g.moveTo(0,y);g.bezierCurveTo(170,y+40,340,y-40,512,y);g.stroke()}
 });
 const brick=ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#3b3836');
  for(let j=0;j<16;j++)for(let i=0;i<9;i++){const x=i*64+(j%2)*32-32,c=56+R()*18|0;r(x+2,j*32+2,60,28,'rgb('+(c+6)+','+c+','+(c-3)+')')}
 });
 const foot=ink(128,128,(g,r,t)=>{
  r(0,0,128,128,'#7a1f28');g.fillStyle='#fff4f0';
  for(const [x,s] of [[46,-1],[82,1]]){g.beginPath();g.ellipse(x,70,14,26,s*.12,0,2*PI);g.fill();for(let i=0;i<4;i++){g.beginPath();g.ellipse(x-10+i*7+s*3,36,4,5,0,0,2*PI);g.fill()}}
 });
 const carpet=ink(256,256,(g,r,t,R)=>{
  r(0,0,256,256,'#5f5b55');for(let i=0;i<5000;i++)r(R()*256,R()*256,2,2,i%2?'#4a4742':'#6f6a63');
  r(0,0,256,1,'#4a4742');r(0,0,1,256,'#4a4742')
 });
 return k.shopTex={back,sign,fascia,counter,emboss,brick,foot,carpet}
}
// A deli counter: back wall with the shop's kitchen, name sign, dark counter
// base with a lit glass showcase, till and menu stand. `a` is the facing of
// the back wall (0 = counter faces south, PI = faces north); zw its z.
function deliCounter(k,ux,zw,a,W,pitch,idx){
 const {box,panel,quad,lit}=k,tex=shopTextures(k),glass=glassOf(k),s=a===0?1:-1;
 const kind=deliShops[idx][3];
 panel(ux,yB1+1.5,zw+s*.03,pitch,3.0,a,white,tex.back(kind),pitch/4.2,1);
 box(ux,yB1+2.5,zw+s*.06,W-.4,.78,.06,0x202020,lit);
 panel(ux,yB1+2.5,zw+s*.1,W-.5,.68,a,white,tex.sign(idx));
 const zc=zw+s*1.65,zf=zw+s*2.4;
 quad([ux-W/2,yB1+.003,zw],[ux+W/2,yB1+.003,zw],[ux+W/2,yB1+.003,zc],[ux-W/2,yB1+.003,zc],0x6a6460,lit);
 box(ux,yB1+.45,zc,W,.9,1.5,white,tex.counter,1,.9);
 quad([ux-W/2,yB1+.905,zc-.75],[ux+W/2,yB1+.905,zc-.75],[ux+W/2,yB1+.905,zc+.75],[ux-W/2,yB1+.905,zc+.75],0xd8d3ca,lit);
 box(ux,yB1+.04,zf-s*.03,W-.1,.03,.03,0xfff1c8,lit);
 // Showcase: bright shelf, trays, glass walls on thin posts.
 const shelf=kind==='sushi'?0xe4f4f8:kind==='grill'?0xffd9a0:0xfff3cc,zs=zc+s*.12,w=W-.5;
 box(ux,yB1+.93,zs,w,.05,1.1,shelf,lit);
 box(ux,yB1+1.5,zs-s*.5,w,.04,.1,0xcfd3d6,lit);
 const cols=Math.max(3,Math.round((W-.7)/.42)),pal=kind==='sushi'?[0xf08a7a,0xffffff,0xf4c87a,0xe56a5a]:kind==='grill'?[0x8a4a2a,0xc8703a,0xf0c070,0x6b3a1a]:[0xe9d7b8,0xd9a46b,0xb8c99a,0xc9705a];
 for(let i=0;i<cols;i++)for(let j=0;j<2;j++){
  const x=ux+(i-(cols-1)/2)*(W-.7)/cols,z=zs+s*(j?-.26:.22);
  box(x,yB1+.99,z,.3,.07,.22,pal[(i+j*2)%4],lit)
 }
 box(ux,yB1+.97,zs+s*.52,w,.03,.04,0xf6f3ee,lit);
 for(const [z,aa] of [[zs+s*.55,a],[zs-s*.55,a+PI]])panel(ux,yB1+1.25,z,w,.6,aa,0xcfe9f2,glass);
 for(const [x,aa] of [[ux-w/2,-H],[ux+w/2,H]])panel(x,yB1+1.25,zs,1.1,.6,aa,0xcfe9f2,glass);
 quad([ux-w/2,yB1+1.55,zs-.55],[ux+w/2,yB1+1.55,zs-.55],[ux+w/2,yB1+1.55,zs+.55],[ux-w/2,yB1+1.55,zs+.55],0xcfe9f2,glass);
 for(const x of [ux-w/2,ux+w/2])for(const z of [zs-.55,zs+.55])box(x,yB1+1.25,z,.03,.62,.03,0xb9bec2,lit);
 box(ux+W/2-.45,yB1+1.03,zc,.3,.22,.3,0x2a2d31,lit);
 box(ux-W/2+.45,yB1+1.05,zc+s*.3,.26,.3,.03,0xf6efe0,lit)
}
// Hanging two-sided sign.
function hangSign(k,x,y,z,a,w,h,tex){
 const {box,panel,lit}=k,nx=Math.sin(a),nz=Math.cos(a);
 box(x,y,z,abs(nz)>.5?w:.06,h,abs(nz)>.5?.06:w,0x202020,lit);
 panel(x+nx*.035,y,z+nz*.035,w-.06,h-.06,a,white,tex);
 panel(x-nx*.035,y,z-nz*.035,w-.06,h-.06,a+PI,white,tex)
}
// Queue rope: steel posts with a wire between.
function ropes(k,pts){
 const {box,beam,lit}=k;
 for(const [x,z] of pts){box(x,yB1+.015,z,.3,.03,.3,0x6d7276,lit);box(x,yB1+.5,z,.05,.98,.05,0xb8bcc0,lit);box(x,yB1+.99,z,.08,.03,.08,0xb8bcc0,lit)}
 for(let i=0;i+1<pts.length;i++)beam([pts[i][0],yB1+.92,pts[i][1]],[pts[i+1][0],yB1+.92,pts[i+1][1]],.02,0x8c8f93)
}
// A low bench of dark slats on steel legs; registers its solid.
function bench(k,x,z,along,len=1.8){
 const {box,solid,lit}=k,w=along?len:.45,d=along?.45:len;
 box(x,yB1+.43,z,w,.06,d,0x5a3f2a,lit);
 for(const o of [-len/2+.25,len/2-.25])box(x+(along?o:0),yB1+.2,z+(along?0:o),along?.06:.4,.4,along?.4:.06,0x4a4d50,lit);
 solid(x,z,w,d)
}
// A round column (16-gon) with a dark base ring; registers its solid.
function column(k,x,z,r=.4,colour=0xf2f0ea){
 const {quad,solid,lit}=k,N=16;
 for(let j=0;j<N;j++){
  const f0=2*PI*j/N,f1=2*PI*(j+1)/N,p=(f,y,rr=r)=>[x+rr*Math.sin(f),y,z+rr*Math.cos(f)];
  quad(p(f0,yB1),p(f1,yB1),p(f1,top),p(f0,top),colour,lit);
  quad(p(f0,yB1,r+.03),p(f1,yB1,r+.03),p(f1,yB1+.12,r+.03),p(f0,yB1+.12,r+.03),0x3a3d40,lit)
 }
 solid(x,z,2*r+.06,2*r+.06)
}

// Deli zone: bento and side-dish counters on both walls of the long hall.
function deliZone(k){
 const {box,quad,solid,lit,F}=k,tex=shopTextures(k);
 const [,,z0,z1]=halls.deli;
 // North wall carries shops 1–13 east→west, south wall 14–24 west→east; the
 // south-east stretch stays clear for the escalator well and its landing.
 const rows=[{wall:z0,a:0,xa:129,xb:183.6,n:13,shop:i=>12-i},{wall:z1,a:PI,xa:129,xb:170,n:11,shop:i=>13+i}];
 for(const row of rows){
  const s=row.a===0?1:-1,pitch=(row.xb-row.xa)/row.n,W=pitch-.1,zw=row.wall,cx=(row.xa+row.xb)/2,L=row.xb-row.xa;
  // Lowered soffit with battens, a dark edge, track rail and spots.
  box(cx,top-.23,zw+s*1.6,L,.44,3.2,0xf1ebe0,lit);
  box(cx,top-.47,zw+s*3.17,L,.06,.06,0x3a3330,lit);
  for(let d=.5;d<3.1;d+=.5)box(cx,top-.47,zw+s*d,L,.06,.05,0x8a6a48,lit);
  box(cx,top-.49,zw+s*2.75,L-.4,.05,.06,0x2a2a2a,lit);
  for(let i=0;i<row.n;i++){
   const ux=row.xa+(i+.5)*pitch,idx=row.shop(i);
   deliCounter(k,ux,zw,row.a,W,pitch,idx);
   solid(ux,zw+s*1.2,pitch,2.4);
   for(const o of [-1,0,1]){const x=ux+o*pitch/3.3;box(x,top-.57,zw+s*2.75,.1,.14,.1,0x2a2a2a,lit);box(x,top-.655,zw+s*2.8,.09,.02,.09,0xfff0c0,lit)}
   if(i%2===1)hangSign(k,ux,top-.72,zw+s*3.05,row.a,1.5,.48,tex.sign(idx));
   if(i%4===2)ropes(k,[[ux-1.0,zw+s*2.75],[ux-1.0,zw+s*4.2],[ux+.6,zw+s*4.2]]);
   if(i%3===1)for(let f=0;f<4;f++){const z=zw+s*(2.85+f*.62);quad([ux-.16,yB1+.007,z-.16],[ux+.16,yB1+.007,z-.16],[ux+.16,yB1+.007,z+.16],[ux-.16,yB1+.007,z+.16],white,tex.foot)}
  }
  for(let i=0;i<=row.n;i++)box(row.xa+i*pitch,yB1+1.5,zw+s*1.25,.1,3.0,2.5,0x3b3733,lit);
  const za=zw+s*2.4,zb=zw+s*4.4;
  quad([row.xa,yB1+.004,za],[row.xb,yB1+.004,za],[row.xb,yB1+.004,zb],[row.xa,yB1+.004,zb],white,tex.carpet,L/1.2,2/1.2)
 }
 // Wooden battens over the aisle (clear of the light troughs) and lanterns.
 for(let z=70.6;z<82.1;z+=.6){if(abs(z-74.4)<.3||abs(z-78.6)<.3)continue;box(156.3,top-.035,z,54.6,.05,.05,0x8a6a48,lit)}
 for(const [x,z] of [[139,70.9],[161,82.1]]){box(x,top-.3,z,.03,.6,.03,0x5a5a5a,lit);box(x,top-.88,z,.55,.55,.55,0xc0342c,lit);box(x,top-.88,z,.62,.08,.62,0x3a2a1a,lit)}
 F.posterRow(170.6,z1,183.4,z1,PI,{y:yB1+2.0,first:2});
 deliEntrance(k)
}
// Entrance from the gate hall (x 124..129): dark brick wall with a digital
// screen on the north, embossed white wall with the lit GRANSTA sign and the
// 26-shops directory on the south, a dark information pillar with the clock.
function deliEntrance(k){
 const {box,panel,solid,lit,ink,F}=k,tex=shopTextures(k),[,,z0,z1]=halls.deli;
 panel(126.5,yB1+CH/2,z0+.02,5,CH,0,white,tex.brick,5/2.2,CH/2.2);
 box(126.6,yB1+2.1,z0+.07,3.7,2.1,.1,0x101214,lit);
 const ad=ink(768,416,(g,r,t,R)=>{
  const f=g.createLinearGradient(0,0,768,416);f.addColorStop(0,'#ffcc33');f.addColorStop(.55,'#8fd14f');f.addColorStop(1,'#2fb6a8');r(0,0,768,416,f);
  for(let i=0;i<90;i++){g.fillStyle=['#ff6b6b','#ffffff','#ffe066','#4d96ff'][i%4]+'cc';g.beginPath();g.arc(R()*768,R()*416,4+R()*14,0,2*PI);g.fill()}
  r(60,60,420,300,'#ffffffd9');t('秋の味覚めぐり',270,130,64,400,'#1b4332');t('Autumn Flavours Fair',270,195,34,400,'#2d6a4f');
  t('9.1 ▶ 11.30',270,270,54,400,'#d62828');t('デリゾーン全店で開催',270,330,28,400,'#1b4332');
  r(520,80,200,260,'#1b4332');t('限定',620,150,52,180,'#ffe066');t('弁当',620,220,52,180,'#ffe066');t('26 SHOPS',620,300,26,180,'#ffffff')
 });
 panel(126.6,yB1+2.1,z0+.125,3.58,1.98,0,white,ad);
 box(126.6,yB1+.98,z0+.06,4.4,.04,.05,0x7fd9ff,lit);
 panel(126.5,yB1+CH/2,z1-.02,5.0,CH,PI,white,tex.emboss,5.0/1.6,CH/1.6);
 const logo=ink(1024,224,(g,r,t)=>{
  r(0,0,1024,224,'#f1efe9');
  const cols=['#e63946','#f4a261','#2a9d8f','#457b9d','#e9c46a','#e63946','#2a9d8f'];
  for(let i=0;i<7;i++){const h=[60,110,150,170,150,110,60][i];g.fillStyle=cols[i];g.beginPath();g.roundRect(40+i*24,112-h/2,16,h,8);g.fill()}
  t('GRANSTA',600,88,120,760,'#ffffff');t('TOKYO',600,180,64,760,'#ffffff')
 });
 box(126.7,top-.55,z1-.08,4.0,.8,.1,0xe4e1da,lit);panel(126.7,top-.55,z1-.14,3.9,.72,PI,white,logo);
 const dir=ink(768,1024,(g,r,t)=>{
  r(0,0,768,1024,'#eef3f3');r(0,0,768,150,'#ffffff');
  t('GRANSTA TOKYO',260,40,44,500,'#1b1e22');t('B1 DELI ZONE',240,90,48,460,'#1b1e22');t('26 SHOPS MAP',250,136,40,460,'#2d9d8f');
  t('Delicious & Wonderful  Come find your favorite!',384,172,20,700,'#555555');
  t('← スクエア ゼロ・グランスタ地下北口',200,206,18,380,'#333333');t('コインロッカー・手荷物預かり所 →',570,206,18,380,'#333333');
  for(let i=0;i<24;i++){
   const col=i<13?0:1,row=i<13?i:i-13,x=22+col*380,y=236+row*58;
   r(x,y,350,50,'#ffffff');r(x,y+48,350,2,'#9fc3c3');t(String(i+1),x+22,y+25,26,36,'#2d9d8f');
   t(deliShops[i][0],x+200,y+17,19,300,'#1b1e22');t(deliShops[i][2],x+200,y+38,13,300,'#666666')
  }
  r(22,998,728,4,'#2d9d8f');t('現在地  HERE',384,1012,16,300,'#d62828')
 });
 box(125.0,yB1+1.55,z1-.08,1.5,2.05,.1,0x2b2f33,lit);panel(125.0,yB1+1.55,z1-.14,1.38,1.92,PI,white,dir);
 // Information pillar with the clock at the corner where the hall widens.
 box(125.9,yB1+CH/2,69.95,.9,CH,.9,0x2f3134,lit);solid(125.9,69.95,.9,.9);
 F.clock(125.9,yB1+2.6,70.41,0);
 const info=ink(256,512,(g,r,t)=>{r(0,0,256,512,'#1b1e22');r(20,20,216,216,'#ffffff');t('i',128,128,170,200,'#1b1e22');t('インフォメーション',128,300,26,230,'#ffffff');t('Information',128,340,24,230,'#cfd3d6');t('デリゾーン',128,420,34,230,'#ffe066');t('DELI ZONE',128,460,22,230,'#ffe066')});
 panel(125.44,yB1+1.9,69.95,.8,1.6,-H,white,info);
 panel(126.36,yB1+1.9,69.95,.8,1.6,H,white,info)
}
// A shallow shop front standing against a wall whose inner face faces a
// (wall = its z for a = 0 / PI, its x for a = ±H): back panel over the
// tiles, dark fascia with the name, side fins, a counter with a lit glass
// case protruding `depth` into the room. Registers the footprint.
function shopFront(k,a,wall,u0,u1,kind,name,en,bg,fg,{depth=1.3,fin=0x3b3733,trays=[0xf4c2c2,0xf7e1a0,0xc9e4c5,0xe8d5f2]}={}){
 const {F,lit,solid,box,quad}=k,tex=shopTextures(k),glass=glassOf(k),{B,P,Q,W}=F.frame(a,wall),w=u1-u0,uc=(u0+u1)/2;
 P(uc,yB1+1.5,-.03,w,3.0,'room',white,tex.back(kind),w/4.2,1);
 B(uc,top-.225,-.22,w,.45,.44,0x2a2622);
 P(uc,top-.225,-.445,w-.1,.4,'room',white,tex.fascia(name,en,bg,fg));
 for(const u of [u0+.05,u1-.05])B(u,yB1+1.5,-depth/2,.1,3.0,depth,fin);
 for(let i=0;i<Math.max(2,Math.round(w/1.6));i++){const u=u0+(i+.5)*w/Math.max(2,Math.round(w/1.6));B(u,top-.52,-.9,.1,.14,.1,0x2a2a2a);B(u,top-.6,-.95,.09,.02,.09,0xfff0c0)}
 const vc=-(depth-.55),cw=w-.4;
 B(uc,yB1+.45,vc,cw,.9,1.1,white,tex.counter);
 Q(uc-cw/2,uc+cw/2,vc-.55,vc+.55,yB1+.905,0xd8d3ca,lit);
 B(uc,yB1+.04,-(depth-.02),cw,.03,.03,0xfff1c8);
 B(uc,yB1+.93,vc,cw-.3,.05,.9,0xfff3cc);
 const cols=Math.max(3,Math.round((cw-.4)/.42));
 for(let i=0;i<cols;i++)for(let j=0;j<2;j++)B(uc+(i-(cols-1)/2)*(cw-.4)/cols,yB1+.99,vc+(j?.2:-.2),.3,.07,.2,trays[(i+j*2)%trays.length]);
 for(const [v,face] of [[vc-.46,'room'],[vc+.46,'deep']])P(uc,yB1+1.25,v,cw-.3,.6,face,0xcfe9f2,glass);
 for(const [u,face] of [[uc-(cw-.3)/2,'minus'],[uc+(cw-.3)/2,'plus']])P(u,yB1+1.25,vc,.92,.6,face,0xcfe9f2,glass);
 Q(uc-(cw-.3)/2,uc+(cw-.3)/2,vc-.46,vc+.46,yB1+1.55,0xcfe9f2,glass);
 for(const u of [uc-(cw-.3)/2,uc+(cw-.3)/2])for(const v of [vc-.46,vc+.46])B(u,yB1+1.25,v,.03,.62,.03,0xb9bec2);
 B(uc+cw/2-.4,yB1+1.03,vc,.3,.22,.3,0x2a2d31);
 const [xa,za]=W(u0,0),[xb,zb]=W(u1,-depth);
 solid((xa+xb)/2,(za+zb)/2,abs(xb-xa),abs(zb-za))
}
// A round 16-gon disc, drum and annulus on the floor plane.
function roundStuff(k,x,z){
 const {quad,lit}=k,N=24,p=(f,r,y)=>[x+r*Math.sin(f),y,z+r*Math.cos(f)];
 const seg=(fn)=>{for(let j=0;j<N;j++)fn(2*PI*j/N,2*PI*(j+1)/N)};
 return {
  disc:(r,y,c)=>seg((f0,f1)=>quad([x,y,z],p(f0,r,y),p(f1,r,y),[x,y,z],c,lit)),
  annulus:(r0,r1,y,c)=>seg((f0,f1)=>quad(p(f0,r0,y),p(f1,r0,y),p(f1,r1,y),p(f0,r1,y),c,lit)),
  drum:(r,y0,y1,c)=>seg((f0,f1)=>quad(p(f0,r,y0),p(f1,r,y0),p(f1,r,y1),p(f0,r,y1),c,lit))
 }
}
// The Silver Bell itself: a big silver suzu (round bell with a slit) on a
// red cord under a dark-wood frame on a stone platform. Registers the
// platform. Proportions are estimates from the owner's description.
function silverBellObject(k,x,z){
 const {box,quad,beam,lit,solid}=k,R=roundStuff(k,x,z);
 R.drum(1.7,yB1,yB1+.16,0x3a3d40);R.disc(1.7,yB1+.16,0x9a9590);R.drum(1.2,yB1+.16,yB1+.32,0x4a4d50);R.disc(1.2,yB1+.32,0xb5b0a8);
 solid(x,z,3.5,3.5);
 for(const s of [-1,1])box(x+s*1.0,yB1+1.65,z,.26,2.66,.26,0x3a2a1e,lit);
 box(x,yB1+2.98,z,3.0,.3,.34,0x3a2a1e,lit);box(x,yB1+2.5,z,2.6,.16,.22,0x3a2a1e,lit);
 box(x,yB1+3.16,z,2.6,.06,.5,0x2a1e14,lit);
 // The bell: a sphere of radius .5 built from latitude bands.
 const yc=yB1+1.95,r0=.5,N=16,th=[0,.35,.7,1.05,1.4,1.75,2.0,2.1,2.4,2.75,PI];
 for(let i=0;i<th.length-1;i++)for(let j=0;j<N;j++){
  const f0=2*PI*j/N,f1=f0+2*PI/N,fm=(f0+f1)/2,slit=i===6;
  const p=(f,t)=>[x+r0*Math.sin(t)*Math.sin(f),yc+r0*Math.cos(t),z+r0*Math.sin(t)*Math.cos(f)];
  const tm=(th[i]+th[i+1])/2,b=.68+.3*Math.max(0,Math.cos(fm+PI*.65))+.14*Math.cos(tm)+(tm>.6&&tm<1.1?.1:0);
  const c=slit?0x2a2d31:(Math.min(255,228*b)|0)<<16|(Math.min(255,232*b)|0)<<8|(Math.min(255,238*b)|0);
  quad(p(f0,th[i]),p(f1,th[i]),p(f1,th[i+1]),p(f0,th[i+1]),c,lit)
 }
 box(x,yc+r0+.1,z,.18,.2,.05,0xa9adb1,lit);box(x,yc+r0+.1,z,.06,.2,.06,0x9a9ea2,lit);
 beam([x,yc+r0+.2,z],[x,yB1+2.83,z],.045,0xb03030);
 for(const dz of [-.09,.09])beam([x,yc+r0+.2,z+dz],[x,yc+.1,z+dz*7],.03,0xd9d2c4);
}

// Silver Bell waiting area and the closed Yaesu Underground Central Gate.
// The bell stands on the east side by the Yaesu gates (as on the official
// map), leaving the hall axis z 77 and the passage mouth at x 192..198 free.
function silverBell(k){
 const {box,panel,quad,solid,lit,ink,F}=k,[x0,x1,z0,z1]=halls.bell,bx=199.5,bz=82.3;
 silverBellObject(k,bx,bz);
 const R=roundStuff(k,bx,bz);
 R.annulus(1.75,2.5,yB1+.004,0x5a5752);R.annulus(2.5,2.9,yB1+.004,0xa9adb1);R.annulus(2.9,3.4,yB1+.004,0x5a5752);
 bench(k,196.2,80.5,false,1.9);bench(k,196.2,84.1,false,1.9);bench(k,202.9,84.3,false,1.9);bench(k,199.5,z1-.7,true,1.9);
 F.band(196.3,bz,-H,4.0,top-.55,top,F.bandTex('銀の鈴 待ち合わせ場所','Silver Bell Meeting Point','','','',''),F.bandTex('銀の鈴 待ち合わせ場所','Silver Bell Meeting Point','','','',''));
 F.band(186.6,74.6,-H,5.2,top-.55,top,F.bandTex('八重洲地下中央口','Yaesu Underground Central Gate','銀の鈴','Silver Bell','↑','↑'),F.bandTex('丸の内地下中央口','Marunouchi Underground Central Gate','デリゾーン','Deli Zone','↑','↑'));
 // Coin lockers on the north wall west of the passage mouth, their sign.
 const lockers=ink(1024,256,(g,r,t,R)=>{
  r(0,0,1024,256,'#8a8e92');
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){const x=i*64,y=j*84;r(x+2,y+2,60,80,j?'#b4b8bc':'#a8acb0');r(x+8,y+10,44,16,'#e07020');t(String(100+j*16+i),x+30,y+18,12,40,'#ffffff');r(x+26,y+50,8,8,'#3a3d40')}
 });
 const lx=188.2,lw=6.4;
 box(lx,yB1+.95,z0+.3,lw,1.9,.6,0x8a8e92,lit);panel(lx,yB1+.95,z0+.61,lw,1.9,0,white,lockers,lw/4,1);
 box(lx,yB1+1.93,z0+.3,lw+.04,.06,.64,0x5a5e62,lit);solid(lx,z0+.3,lw,.62);
 const lockerSign=ink(1024,160,(g,r,t)=>{r(0,0,1024,160,'#1b1e22');r(30,30,100,100,'#1aa3b5');r(50,50,60,60,'#ffffff');r(70,70,20,20,'#1aa3b5');t('コインロッカー　手荷物預かり所',580,62,56,820,'#ffffff');t('Coin Lockers   Baggage Storage',580,122,32,820,'#e4e6e8')});
 box(lx,yB1+2.55,z0+.06,5.6,.9,.1,0x1b1e22,lit);panel(lx,yB1+2.55,z0+.115,5.5,.84,0,white,lockerSign);
 // Information counter against the north wall east of the passage mouth.
 const infoTex=ink(1024,256,(g,r,t)=>{r(0,0,1024,256,'#1aa3b5');r(40,40,176,176,'#ffffff');t('i',128,128,150,160,'#1aa3b5');t('インフォメーション',620,80,60,700,'#ffffff');t('Information  /  Baggage Storage',620,170,36,700,'#e8f8fb')});
 const ix=201.4;
 box(ix,yB1+2.5,z0+.06,5.6,1.0,.1,0x1aa3b5,lit);panel(ix,yB1+2.5,z0+.115,5.5,.94,0,white,infoTex);
 panel(ix,yB1+1.0,z0+.03,5.6,2.0,0,0xf0eee8,lit);
 box(ix,yB1+.5,z0+1.0,3.2,1.0,.8,0x2b2f33,lit);quad([ix-1.6,yB1+1.005,z0+.6],[ix+1.6,yB1+1.005,z0+.6],[ix+1.6,yB1+1.005,z0+1.4],[ix-1.6,yB1+1.005,z0+1.4],0xe9e5dc,lit);
 box(ix,yB1+1.15,z0+1.0,3.2,.3,.84,0xf4f2ec,lit);box(ix-.8,yB1+1.5,z0+1.2,.4,.3,.05,0x1b1e22,lit);
 solid(ix,z0+1.0,3.3,.9);
 const toilets=ink(512,256,(g,r,t)=>{r(0,0,512,256,'#ffffff');r(40,40,80,176,'#2a6ab8');r(130,40,80,176,'#d62828');r(60,60,40,40,'#ffffff');r(150,60,40,40,'#ffffff');r(66,104,28,80,'#ffffff');r(150,110,40,60,'#ffffff');t('お手洗',350,90,56,260,'#1b1e22');t('Toilets →',350,170,40,260,'#1b1e22')});
 box(195.8,yB1+2.4,z1-.06,1.3,.66,.1,0x1b1e22,lit);panel(195.8,yB1+2.4,z1-.115,1.24,.6,PI,white,toilets);
 F.exitSign(185.6,top-.3,z0,0,'←');
 F.posterRow(185.2,z1,194.4,z1,PI,{y:yB1+2.0,first:1});
 F.posterRow(x1,z0+.4,x1,70.8,-H,{y:yB1+2.0,first:4});
 F.mapBoard(203.4,yB1+1.5,z1,PI);
 F.hoseCabinet(184.6,yB1+.6,z1,PI)
}
// Sweets along the passage up to Square Zero. The shop names here are
// placeholders by category, not the real tenants.
function sweetsLink(k){
 const {F}=k,[x0,x1,z0,z1]=halls.link;
 const shops=[[60,'sweets','スイーツ・焼菓子','Sweets & Baked Goods','#f4b4c8','#5a2a3a'],[51,'wagashi','和菓子','Japanese Confectionery','#1d2d55','#f4f1e6'],[42,'sweets','チョコレート','Chocolate','#4a2a1a','#f6e2c4'],[33,'bakery','ベーカリー','Bakery','#8a5a2a','#fff3d6'],[24,'souvenir','東京みやげ','Tokyo Souvenirs','#5b2333','#ffffff'],[15,'sweets','洋菓子','Western Confectionery','#ffffff','#2a2a2a'],[6,'wagashi','和菓子・餅','Wagashi & Mochi','#2d4a2a','#ffffff'],[-3,'sweets','焼菓子・クッキー','Cookies & Baked Goods','#e9b63a','#1a1a1a'],[-12,'souvenir','東京みやげ','Tokyo Souvenirs','#1c3f6e','#ffffff'],[-21,'sweets','スイーツ','Sweets','#c8161b','#ffffff']];
 shops.forEach(([c,kind,name,en,bg,fg],i)=>{
  shopFront(k,H,x0,c-3.2,c+3.2,kind,name,en,bg,fg,{fin:kind==='wagashi'?0x4a3b2c:kind==='bakery'?0x8a5a2a:0xe8e2d6,trays:kind==='souvenir'?[0xc8343c,0x2f5d8a,0xe2b04a,0x4e8a5f]:kind==='bakery'?[0xc98a4a,0xe0a85a,0xa86a3a,0xf0d090]:[0xf4c2c2,0xf7e1a0,0xc9e4c5,0xe8d5f2]});
  if(i<shops.length-1)F.posterRow(x0,c-5.7,x0,c-3.4,H,{y:yB1+2.0,first:i,screens:false})
 });
 F.posterRow(x1,z0+1.5,x1,z1-1.5,-H,{y:yB1+2.0,pitch:2.44,first:3});
 F.band((x0+x1)/2,63,0,5,top-.55,top,F.bandTex('スクエア ゼロ・丸の内地下北口','Square Zero / Marunouchi Underground North Gate','','','↑',''),F.bandTex('銀の鈴・デリゾーン','Silver Bell / Deli Zone','八重洲地下中央口','Yaesu Underground Central Gate','↑','↑'));
 F.band((x0+x1)/2,-23,PI,5,top-.55,top,F.bandTex('銀の鈴・デリゾーン','Silver Bell / Deli Zone','八重洲地下中央口','Yaesu Underground Central Gate','↑','↑'),F.bandTex('スクエア ゼロ・丸の内地下北口','Square Zero / Marunouchi Underground North Gate','','','↑',''));
 F.band((x0+x1)/2,20,0,5,top-.55,top,F.bandTex('スクエア ゼロ・丸の内地下北口','Square Zero / Marunouchi Underground North Gate','','','↑',''),F.bandTex('銀の鈴・デリゾーン','Silver Bell / Deli Zone','','','↑',''));
 F.exitSign(x0,top-.3,64.5,H,'↑');F.exitSign(x1,top-.3,-24.5,-H,'↑')
}
// Station restaurant front: dark red brick, tall arched white-framed windows
// with lace and a warm glow, a black steel door, a lit menu case.
function restaurantFront(k,x0,x1,zw){
 const {box,panel,quad,solid,lit,ink,F}=k,w=x1-x0,xc=(x0+x1)/2;
 const brick=ink(512,512,(g,r,t,R)=>{r(0,0,512,512,'#d9cfc0');for(let j=0;j<16;j++)for(let i=0;i<9;i++){const x=i*64+(j%2)*32-32,c=[['#7a2e22','#8a3a2a','#6e2a1e','#8f4030'][Math.floor(R()*4)]];r(x+3,j*32+3,58,26,c)}});
 panel(xc,yB1+CH/2,zw+.02,w,CH,0,white,brick,w/2.0,CH/2.0);
 box(xc,top-.14,zw+.07,w,.28,.1,0x1b1e22,lit);
 const head=ink(2048,128,(g,r,t)=>{r(0,0,2048,128,'#1b1e22');r(0,116,2048,6,'#c9a860');t('STATION RESTAURANT   THE CENTRAL   TOKYO',1024,64,70,1900,'#f3ead8')});
 panel(xc,top-.14,zw+.125,w-.2,.24,0,white,head);
 const win=lettered=>ink(512,640,(g,r,t,R)=>{
  r(0,0,512,640,'#7a2e22');
  const f=g.createLinearGradient(0,0,0,640);f.addColorStop(0,'#f1d9a8');f.addColorStop(.6,'#e2b97a');f.addColorStop(1,'#8a6a40');
  g.fillStyle=f;g.beginPath();g.moveTo(30,640);g.lineTo(30,230);g.arc(256,230,226,PI,0);g.lineTo(482,640);g.fill();
  for(let i=0;i<22;i++)r(40+i*20,60,8,560,'#ffffff55');
  r(60,330,392,90,'#5a3a2a44');r(90,300,60,60,'#f8e7a8');r(330,300,70,70,'#f0d890');
  g.strokeStyle='#f4f2ec';g.lineWidth=18;g.beginPath();g.moveTo(30,640);g.lineTo(30,230);g.arc(256,230,226,PI,0);g.lineTo(482,640);g.stroke();
  g.strokeStyle='#1b1e22';g.lineWidth=6;g.beginPath();g.moveTo(256,30);g.lineTo(256,640);g.moveTo(30,330);g.lineTo(482,330);g.stroke();
  g.strokeStyle='#f4f2ec';g.lineWidth=5;for(const a of [.3,.6,.9,1.2]){g.beginPath();g.arc(256,230,226-a*60,PI,0);g.stroke()}
  g.fillStyle='#ffffffcc';g.beginPath();g.moveTo(40,640);g.lineTo(40,600);for(let x=40;x<=472;x+=24){const h=560+(R()*40|0);g.lineTo(x,h);g.lineTo(x+12,h)}g.lineTo(472,640);g.fill();
  if(lettered){t('STATION RESTAURANT',256,440,30,400,'#fdfcf8');t('THE CENTRAL',256,490,54,420,'#fdfcf8');t('T O K Y O',256,530,22,300,'#fdfcf8')}
 });
 const plain=win(false),named=win(true);
 const wins=[[x0+2.15,plain],[x0+4.95,plain],[x0+9.85,named],[x0+12.65,plain]];
 for(const [x,tex] of wins){
  box(x,yB1+1.7,zw+.08,2.5,3.0,.1,0xf4f2ec,lit);panel(x,yB1+1.7,zw+.135,2.3,2.88,0,white,tex);
  for(const s of [-1,1])box(x+s*1.28,yB1+1.7,zw+.09,.08,3.0,.14,0x1b1e22,lit);
  box(x,yB1+.14,zw+.1,2.5,.06,.16,0x1b1e22,lit)
 }
 // Door, lit menu case, menu stand and two café tables outside.
 const xd=x0+7.4;
 box(xd,yB1+1.3,zw+.08,1.7,2.6,.12,0x1b1e22,lit);
 const door=ink(256,400,(g,r,t)=>{r(0,0,256,400,'#1b1e22');r(20,20,100,360,'#4a5a66');r(136,20,100,360,'#4a5a66');r(30,30,80,340,'#5c6f7c');r(146,30,80,340,'#5c6f7c');r(118,180,8,60,'#c9a860');r(130,180,8,60,'#c9a860');t('OPEN',128,300,26,120,'#f3ead8')});
 panel(xd,yB1+1.3,zw+.145,1.6,2.5,0,white,door);
 box(xd,yB1+2.72,zw+.3,2.0,.1,.6,0x1b1e22,lit);
 const menu=ink(256,320,(g,r,t)=>{r(0,0,256,320,'#f7f1e3');r(0,0,256,46,'#7a2e22');t('MENU',128,23,26,200,'#f3ead8');for(let i=0;i<7;i++){r(24,70+i*34,150,8,'#8a8378');r(190,70+i*34,42,8,'#7a2e22')}t('ランチ / ディナー',128,300,18,220,'#5a3a2a')});
 box(xd+1.8,yB1+1.35,zw+.1,.56,.76,.12,0xc9a860,lit);panel(xd+1.8,yB1+1.35,zw+.165,.5,.7,0,white,menu);
 const xs=xd-1.5;
 box(xs,yB1+.55,zw+1.0,.05,1.1,.05,0x1b1e22,lit);box(xs,yB1+.02,zw+1.0,.4,.04,.4,0x1b1e22,lit);
 box(xs,yB1+1.2,zw+.95,.45,.32,.04,0xc9a860,lit);panel(xs,yB1+1.2,zw+.975,.4,.28,0,white,menu);solid(xs,zw+1.0,.45,.45);
 for(const x of [x0+2.2,x0+11.8]){
  const R=roundStuff(k,x,zw+1.7);
  box(x,yB1+.36,zw+1.7,.08,.72,.08,0x1b1e22,lit);box(x,yB1+.02,zw+1.7,.5,.04,.5,0x1b1e22,lit);
  R.disc(.4,yB1+.74,0xf4f2ec);R.drum(.4,yB1+.7,yB1+.74,0xd9d5cc);
  for(const s of [-1,1]){box(x+s*.6,yB1+.23,zw+1.7,.4,.04,.4,0x3a3d40,lit);box(x+s*.6,yB1+.12,zw+1.7,.04,.22,.04,0x3a3d40,lit);box(x+s*.78,yB1+.45,zw+1.7,.04,.5,.4,0x3a3d40,lit)}
  solid(x,zw+1.7,1.6,.6)
 }
}
// Square Zero: event floor, the station restaurant and the IC-only gate.
function squareZero(k){
 const {box,panel,quad,solid,lit,ink,F}=k,[x0,x1,z0,z1]=halls.square;
 restaurantFront(k,162,176,z0);
 // Event floor: round grey carpet with a pale rim, its low edge.
 const R=roundStuff(k,195,-36);
 R.drum(6,yB1,yB1+.02,0x6f6b65);R.disc(5.6,yB1+.02,0x8f8c86);R.annulus(5.6,6,yB1+.02,0xd8d4cc);
 for(const [x,z] of [[165,-30],[165,-42],[180,-30],[180,-42],[200,-30],[200,-42]])column(k,x,z);
 ropes(k,[[201.4,-33.2],[201.9,-36],[201.4,-38.8]]);
 // Digital signage totems: two-sided screens on black stands.
 const totem=ink(256,768,(g,r,t)=>{r(0,0,256,768,'#0b1222');const f=g.createLinearGradient(0,0,0,768);f.addColorStop(0,'#1b4f9c');f.addColorStop(1,'#07203f');r(14,14,228,740,f);t('スクエア ゼロ',128,120,40,220,'#ffffff');t('SQUARE ZERO',128,170,24,220,'#9fd3ff');r(30,210,196,300,'#ffffff22');t('イベント',128,300,38,180,'#ffe066');t('開催中',128,350,38,180,'#ffe066');t('EVENT SPACE',128,420,20,180,'#ffffff');t('銀の鈴 →',128,560,34,200,'#ffffff');t('Silver Bell',128,600,22,200,'#cfe0ff');t('グランスタ東京',128,700,26,220,'#ffffff')});
 for(const [x,z] of [[171.5,-29.0],[203,-44]]){
  box(x,yB1+1.3,z,.7,2.6,.24,0x101214,lit);box(x,yB1+.03,z,.9,.06,.6,0x101214,lit);
  panel(x,yB1+1.35,z+.125,.62,2.1,0,white,totem);panel(x,yB1+1.35,z-.125,.62,2.1,PI,white,totem);solid(x,z,.9,.6)
 }
 // West wall by the IC gate: the GRANSTA mark; walls: posters, a map, exits.
 const mark=ink(768,384,(g,r,t)=>{r(0,0,768,384,'#f4f2ec');const cols=['#e63946','#f4a261','#2a9d8f','#457b9d','#e9c46a','#e63946','#2a9d8f'];for(let i=0;i<7;i++){const h=[90,150,200,230,200,150,90][i];g.fillStyle=cols[i];g.beginPath();g.roundRect(60+i*34,192-h/2,22,h,11);g.fill()}t('GRANSTA',520,150,96,440,'#1b1e22');t('TOKYO',520,250,56,440,'#1b1e22');t('スクエア ゼロ  Square Zero',520,330,30,440,'#555555')});
 box(x0+.06,yB1+2.2,-29.5,.1,1.3,2.6,0x1b1e22,lit);panel(x0+.115,yB1+2.2,-29.5,2.5,1.2,H,white,mark);
 F.posterRow(177,z0,190,z0,0,{y:yB1+2.0,first:0});
 F.posterRow(x0+2,z1,190,z1,PI,{y:yB1+2.0,pitch:2.44,first:2});
 F.posterRow(x1,z0+.5,x1,z1-.5,-H,{y:yB1+2.0,pitch:2.44,first:5});
 F.mapBoard(161.5,yB1+1.5,z1,PI);
 F.exitSign(160.5,top-.3,z1,PI,'→');
 F.band(160.6,-43,H,5.4,top-.55,top,F.bandTex('丸の内地下北口','Marunouchi Underground North Gate','','','↑',''),F.bandTex('スクエア ゼロ・銀の鈴','Square Zero / Silver Bell','','','↑',''));
 F.band(195,-28,PI,5,top-.55,top,F.bandTex('銀の鈴・デリゾーン','Silver Bell / Deli Zone','八重洲地下中央口','Yaesu Underground Central Gate','↑','↑'),F.bandTex('スクエア ゼロ','Square Zero','丸の内地下北口','Marunouchi Underground North Gate','↑','↑'));
 F.hoseCabinet(199,yB1+.6,z0,0)
}
// Paid side of the Marunouchi Underground North Gate and its passage:
// the UNIQLO front on the east wall, a NewDays kiosk, benches, boards.
function northWest(k){
 const {box,panel,quad,solid,lit,ink,F}=k,[lx0,lx1,lz0,lz1]=halls.nwLink,[hx0,hx1,hz0,hz1]=halls.nwHall;
 // UNIQLO: red fascia, three mannequin windows, glass doors, white piers.
 const red=0xe60012,xw=lx1;
 const fascia=ink(2048,160,(g,r,t)=>{r(0,0,2048,160,'#e60012');for(const x of [160,1680]){r(x,22,116,116,'#ffffff');t('UNI',x+58,56,40,110,'#e60012');t('QLO',x+58,104,40,110,'#e60012')}t('UNIQLO',1024,80,118,900,'#ffffff');t('ユニクロ',520,80,56,300,'#ffffff');t('ユニクロ',1530,80,56,300,'#ffffff')});
 box(xw-.17,top-.4,-92,.34,.7,16.2,red,lit);panel(xw-.345,top-.4,-92,16.0,.64,-H,white,fascia);
 const win=ink(1024,640,(g,r,t,R)=>{
  r(0,0,1024,640,'#f7f7f5');r(0,560,1024,80,'#e8e8e4');
  for(let i=0;i<3;i++){const x=180+i*300,c=['#c8161b','#1d2d55','#d9a520'][i];g.fillStyle='#c9c9c4';g.beginPath();g.arc(x,140,36,0,2*PI);g.fill();r(x-70,185,140,210,c);r(x-60,395,50,170,'#3a3d40');r(x+10,395,50,170,'#3a3d40');r(x-100,190,30,170,c);r(x+70,190,30,170,c)}
  for(let j=0;j<5;j++){const y=70+j*100;r(820,y+80,190,8,'#d6d3cc');for(let i=0;i<3;i++)r(830+i*60,y+20,50,60,['#e63946','#457b9d','#f4a261','#2a9d8f','#ffffff','#6c757d'][(i+j)%6])}
  t('LifeWear',500,610,36,400,'#555555')
 });
 for(const z of [-97.6,-86.4])panel(xw-.03,yB1+1.5,z,4.6,3.0,-H,white,win);
 const door=ink(512,384,(g,r,t)=>{r(0,0,512,384,'#2b2f33');r(16,16,230,352,'#9fc5d8');r(266,16,230,352,'#9fc5d8');r(236,150,8,90,'#dddddd');r(268,150,8,90,'#dddddd');t('UNIQLO',128,80,30,200,'#ffffff');t('入口 / Entrance',384,330,22,220,'#ffffff')});
 panel(xw-.03,yB1+1.5,-92,3.6,3.0,-H,white,door);
 for(const z of [-100,-95.3,-88.7,-84])box(xw-.1,yB1+1.5,z,.2,3.0,.6,0xf4f2ec,lit);
 box(xw-.12,yB1+.08,-92,.24,.16,16.2,0x5a5a5a,lit);solid(xw-.12,-92,.26,16.2);
 for(const z of [-98,-86])box(xw-.14,yB1+2.6,z,.3,.3,.3,red,lit);
 // NewDays kiosk on the west wall, posters elsewhere, the mid band.
 shopFront(k,H,lx0,-109,-103,'conv','NewDays','Convenience Store','#ffffff','#1f7a3a',{trays:[0xf2c41e,0xe63946,0x457b9d,0xffffff]});
 F.posterRow(lx0,-101.5,lx0,lz1-1.5,H,{y:yB1+2.0,pitch:2.44,first:1});
 F.posterRow(lx1,lz0+1.2,lx1,-101.2,-H,{y:yB1+2.0,first:3});
 F.posterRow(lx1,-82.8,lx1,lz1-1.5,-H,{y:yB1+2.0,pitch:2.44,first:4});
 F.band((lx0+lx1)/2,-79,PI,5.5,top-.55,top,F.bandTex('スクエア ゼロ・銀の鈴','Square Zero / Silver Bell','','','↑',''),F.bandTex('丸の内地下北口','Marunouchi Underground North Gate','','','↑',''));
 F.band((lx0+lx1)/2,-50,PI,5.5,top-.55,top,F.bandTex('スクエア ゼロ・銀の鈴','Square Zero / Silver Bell','','','↑',''),F.bandTex('丸の内地下北口','Marunouchi Underground North Gate','ユニクロ','UNIQLO','↑','↑'));
 F.exitSign(lx0,top-.3,-110,H,'↑');
 // North gate hall: map board, toilets sign, bench, posters, hose cabinet.
 F.mapBoard(155.5,yB1+1.5,hz0,0);
 const toilets=ink(512,256,(g,r,t)=>{r(0,0,512,256,'#ffffff');r(40,40,80,176,'#2a6ab8');r(130,40,80,176,'#d62828');r(60,60,40,40,'#ffffff');r(150,60,40,40,'#ffffff');r(66,104,28,80,'#ffffff');r(150,110,40,60,'#ffffff');t('お手洗',350,90,56,260,'#1b1e22');t('Toilets ↑',350,170,40,260,'#1b1e22')});
 box(152.8,yB1+2.4,hz0+.06,1.3,.66,.1,0x1b1e22,lit);panel(152.8,yB1+2.4,hz0+.115,1.24,.6,0,white,toilets);
 F.exitSign(150.6,top-.3,hz0,0,'←');
 bench(k,hx1-.3,-117,false,1.8);
 F.posterRow(hx1,hz0+.4,hx1,-118.4,-H,{y:yB1+2.0,first:2});
 F.posterRow(hx1,-115.6,hx1,hz1-.4,-H,{y:yB1+2.0,first:5});
 F.hoseCabinet(148.8,yB1+.6,hz1,PI)
}
