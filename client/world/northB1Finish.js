// Finishes of the Tokyo Station B1 north free hub (stationNorthB1 in
// stationRooms.js): the Marunouchi Underground North Gate hall with its JR
// East gate line, the corridor from the rotunda, and the dado / poster /
// panelled-ceiling language of the older corridors west of the Oazo link.
// Everything is drawn in code; posters, notices and the fare board are
// original designs, not reproductions. The walk plan (client/sim/northPlan.js)
// and the shell are untouched: every counter, machine, bench or pillar placed
// here registers its own footprint, all of them along the walls, clear of the
// tactile lines, the door lanes and the ±1 m sight lines of
// scripts/audit/north-walk.mjs.
// Sources: Tokyo Station City yard map 1F/B1 (2026-08-01)
// https://www.tokyostationcity.com/information/pdf/stationyard_1fb1.pdf
// (the gate name 丸の内地下北口, NewDays / サービス / 雑貨 units and the ticket
// machines on its free side, the north free passage); Tokyo Metro exit
// numbers M8–M12 as in scripts/audit/north-network.md. Counts, spans and
// dimensions are estimates (see scripts/audit/issues.json).
import * as T from '../lib/three.js';
import {canvasTexture} from '../render/texture.js';
import {finishKit,tone} from './stationFinish.js';
import {northRects,northRoutes,northTies} from '../sim/northPlan.js';
import {northExits} from '../sim/northExits.js';
const {abs,PI,sin,cos,hypot,min,max,round,floor}=Math,H=PI/2,S=[-1,1];
const white=0xffffff,north=-116.88,m12=-143,axis=39.2,CH=3.34,Y=CH-.01;
const green='#1f8a4c',inkHex='#1b1e22',jrGreen=0x1f8a4c;
const area=(rs,x,z)=>rs.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
// The Oazo link (oazoLink.js) already finishes everything at x>=38, z<-133.
const linkZone=(x,z)=>x>=38&&z<-133;
// The new corridor and the gate hall get the warm ceiling; the rest white.
const warmZone=(x,z)=>x>97&&z>-133.7;
const names={8:'North Bus Stop',9:'Shin-Marunouchi Building',10:'Marunouchi oazo',11:'North Bus Stop',12:'Marunouchi North Exit'};

function ink(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const r=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 const t=(str,x,y,size,width,color='#fff',weight='600')=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(str,x,y,width)};
 let seed=4451,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 draw(g,r,t,rand);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
const disk=(g,x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,2*PI);g.fill()};
const rrect=(g,x,y,w,h,rad,c)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,rad);else g.rect(x,y,w,h);g.fill()};

// ------------------------------------------------------------- textures
// Polished dark stone (dado, floor borders) and the cream wall tiles of the
// owner's reference frame. Grain and tone are estimates.
const stone=(base,light,dark,tiles=2)=>ink(512,256,(g,r,t,R)=>{
 r(0,0,512,256,base);
 for(let k=0;k<7000;k++)r(R()*512,R()*256,1+R()*3,1,k%3?light:dark);
 for(let k=0;k<30;k++)r(R()*512,R()*256,20+R()*100,1,light+'66');
 for(let i=0;i<tiles;i++)r(i*512/tiles,0,2,256,dark);
 r(0,0,512,2,dark)
});
const creamTiles=()=>ink(512,384,(g,r,t,R)=>{
 r(0,0,512,384,'#b9ae9b');
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){const k=206+R()*12|0;r(i*128+1.5,j*128+1.5,125.5,125.5,'rgb('+k+','+(k-7)+','+(k-22)+')')}
 for(let i=0;i<16000;i++)r(512*R(),384*R(),1,1,i%2?'#6a604f1f':'#fffbe838')
});
// Black direction band listing several destinations in columns.
function listTex(entries,accent=null){
 return ink(2048,240,(g,r,t)=>{
  r(0,0,2048,240,inkHex);if(accent)r(0,228,2048,12,accent);
  const n=entries.length,w=2048/n,big=n<=3;
  entries.forEach(([arrow,jp,en],i)=>{
   const x0=i*w;
   if(i)r(x0,30,3,180,'#5a6066');
   t(arrow,x0+72,118,big?120:96,120,'#ffffff');
   t(jp,x0+w/2+62,88,big?60:46,w-180,'#ffffff');t(en,x0+w/2+62,170,big?30:24,w-180,'#e4e6e8')
  })
 })
}
const gateHeader=()=>ink(2048,200,(g,r,t)=>{
 r(0,0,2048,200,'#fbfbf7');r(0,190,2048,10,green);
 r(60,40,180,120,green);t('JR',150,100,78,160,'#ffffff','800');
 t('JR線  丸の内地下北口',1000,78,86,1300,'#15171a');
 t('Marunouchi Underground North Gate',1000,152,42,1300,'#2b2f33');
 r(1720,50,260,100,'#eef3f0');t('IC・きっぷ',1850,100,40,240,green)
});
const gateFront=()=>ink(2048,240,(g,r,t)=>{
 r(0,0,2048,240,inkHex);r(0,228,2048,12,green);
 t('↑',110,120,150,180,'#ffffff');
 t('JR線 のりば',640,86,90,900,'#ffffff');t('JR Lines   Tracks 1–10',640,180,44,900,'#e4e6e8');
 r(1120,30,3,180,'#5a6066');
 t('新幹線',1400,86,70,420,'#ffffff');t('Shinkansen',1400,170,34,420,'#e4e6e8');
 rrect(g,1660,46,130,86,10,'#ffffff');r(1672,58,106,62,'#2a9d5f');t('IC',1725,90,38,90,'#ffffff','800');
 t('交通系IC',1725,186,24,150,'#e4e6e8');
 r(1850,52,150,80,'#ffffff');r(1850,88,150,8,'#b7bcc0');r(1864,64,22,14,inkHex);r(1960,64,24,14,'#d62828');
 t('きっぷ',1925,186,24,150,'#e4e6e8')
});
const wideLane=()=>ink(512,64,(g,r,t)=>{r(0,0,512,64,green);t('ひろい改札口   Wide Lane',256,32,30,480,'#ffffff')});
const officeGlass=()=>ink(1024,480,(g,r,t)=>{
 const f=g.createLinearGradient(0,0,0,480);f.addColorStop(0,'#eaf2ee');f.addColorStop(1,'#cfdcd6');r(0,0,1024,480,f);
 r(0,0,1024,70,green);t('みどりの窓口',300,36,44,500,'#ffffff');t('Ticket Office',760,36,30,400,'#e4f3ea');
 [200,520,840].forEach((x,i)=>{r(x-110,120,220,200,'#f7f9f7');r(x-110,120,220,28,'#2b2f33');t(String(i+1)+'番',x,134,18,60,'#ffffff');
  r(x-80,180,160,70,'#dfe6e3');r(x-60,270,120,24,'#9aa3a0')});
 r(0,330,1024,150,'#8f9a95');r(0,330,1024,10,'#c7cfcb');
 for(let x=0;x<1024;x+=16)r(x,0,2,480,'#ffffff12')
});
const officeSign=()=>ink(1024,110,(g,r,t)=>{r(0,0,1024,110,'#ffffff');r(0,0,180,110,green);t('JR',90,55,56,150,'#ffffff','800');t('みどりの窓口',470,38,54,560,'#15171a');t('Ticket Office・Reserved Seat Tickets',470,86,26,560,'#2b2f33');r(780,20,224,70,'#eef3f0');t('指定席・特急券',892,55,30,200,green)});
const ticketSign=()=>ink(1024,96,(g,r,t)=>{r(0,0,1024,96,'#ffffff');r(0,0,1024,12,green);t('きっぷうりば',360,54,54,560,'#15171a');t('Tickets',800,54,40,300,green)});
// Fare board: a fan of station names only; no fares are fabricated.
const fareBoard=()=>ink(2048,520,(g,r,t)=>{
 r(0,0,2048,520,'#f4f2ec');r(0,0,2048,64,inkHex);t('運賃表  Fares from Tokyo　（表示例・運賃は券売機の画面でご確認ください）',1024,32,30,1900,'#ffffff');
 const cx=1024,cy=560;
 for(const [rad,c] of [[500,'#ffe9b3'],[400,'#ffd98a'],[300,'#ffc766'],[200,'#ffb347'],[110,'#ff9f33']]){g.fillStyle=c;g.beginPath();g.arc(cx,cy,rad,PI,2*PI);g.fill()}
 const spots=[['神田',cx+70,470],['秋葉原',cx+150,400],['上野',cx+240,330],['大宮',cx+500,150],['千葉',cx+860,330],['舞浜',cx+700,440],['品川',cx-120,440],['横浜',cx-760,330],['新宿',cx-340,250],['渋谷',cx-500,330],['池袋',cx-260,150],['新橋',cx-60,480]];
 for(const [n,x,y] of spots){r(x-54,y-18,108,36,'#ffffffcc');t(n,x,y,26,100,'#15171a')}
 r(cx-60,cy-130,120,50,'#d62828');t('東京',cx,cy-105,32,110,'#ffffff');
 r(1580,420,420,80,'#ffffffdd');t('IC運賃 / きっぷ運賃',1790,460,24,400,'#2b2f33')
});
const tvmScreen=()=>ink(256,200,(g,r,t)=>{r(0,0,256,200,'#0d2a5c');r(10,10,236,40,'#1f6fd0');t('きっぷ  Tickets',128,30,20,220,'#ffffff');
 const items=['乗車券','入場券','チャージ','定期券','IC','English'];
 for(let j=0;j<3;j++)for(let i=0;i<2;i++){r(14+i*118,62+j*42,110,34,'#e8f0ff');t(items[j*2+i],69+i*118,79+j*42,16,100,'#15171a')}});
const lockerFront=()=>ink(384,384,(g,r,t)=>{r(0,0,384,384,'#6f767a');
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=i*128+4,y=j*96+4;r(x,y,120,88,'#9ea5a8');r(x+6,y+6,108,76,'#aab1b4');r(x+40,y+30,40,10,'#2b2f33');t(String(101+j*3+i),x+60,y+62,16,60,'#1b1e22');r(x+96,y+36,8,16,'#1b1e22')}});
const lockerSign=()=>ink(1024,96,(g,r,t)=>{r(0,0,1024,96,inkHex);t('コインロッカー',380,48,50,600,'#ffffff');t('Coin Lockers',820,48,34,300,'#e4e6e8')});
const newdaysFascia=()=>ink(1536,160,(g,r,t)=>{r(0,0,1536,160,'#1a3e8c');r(0,146,1536,14,'#ffffff');t('NewDays',620,80,112,900,'#ffffff','800');t('ニューデイズ',1250,86,44,380,'#dbe6ff')});
const newdaysSide=()=>ink(512,192,(g,r,t)=>{r(0,0,512,192,'#1a3e8c');r(0,176,512,16,'#ffffff');t('NewDays',256,88,86,460,'#ffffff','800')});
const shelves=()=>ink(1024,400,(g,r,t,R)=>{r(0,0,1024,400,'#e9e9e4');
 const cols=['#e63946','#f4a261','#2a9d8f','#e9c46a','#8ecae6','#ffffff','#6a994e','#bc6c25','#d9d9d9','#3a86ff'];
 for(let j=0;j<4;j++){const y=20+j*95;r(0,y+76,1024,8,'#b9b9b1');for(let i=0;i<16;i++){const x=10+i*64,c=cols[floor(R()*10)];r(x,y+14,50,60,c);r(x+8,y+30,34,16,'#ffffffaa')}}});
const aedTex=()=>ink(192,240,(g,r,t)=>{r(0,0,192,240,'#ffffff');r(0,0,192,60,'#2a9d5f');t('AED',96,30,36,150,'#ffffff','800');
 g.fillStyle='#2a9d5f';g.beginPath();g.moveTo(96,200);g.bezierCurveTo(30,150,40,90,96,120);g.bezierCurveTo(152,90,162,150,96,200);g.fill();
 r(84,118,24,60,'#ffffff');t('自動体外式除細動器',96,225,12,180,'#2b2f33')});
const plateTex=(n,label,en)=>ink(512,448,(g,r,t)=>{r(0,0,512,448,'#ffffff');r(0,0,512,200,'#ffd400');r(24,24,152,152,inkHex);t('M'+n,100,100,66,140,'#ffd400','800');
 t('出口',330,78,70,300,inkHex);t('Exit',330,150,40,300,inkHex);t(label,256,268,52,480,inkHex);t(en,256,330,30,480,'#2b2f33');r(40,380,432,3,'#9a9a9a');t('地上  Street',256,415,30,400,'#2b2f33')});
// Original landscape artwork for the wide backlit frames.
const ads=()=>[0,1,2].map(i=>ink(768,480,(g,r,t,R)=>{
 if(i===0){
  const f=g.createLinearGradient(0,0,0,480);f.addColorStop(0,'#1f8a4c');f.addColorStop(1,'#bfe3cf');r(0,0,768,480,f);
  g.fillStyle='#2f6b4a';g.beginPath();g.moveTo(0,330);g.lineTo(140,200);g.lineTo(260,300);g.lineTo(400,150);g.lineTo(540,290);g.lineTo(768,180);g.lineTo(768,480);g.lineTo(0,480);g.fill();
  r(0,380,768,6,'#ffffff');for(let k=0;k<8;k++)r(60+k*86,352,70,28,'#f4f1e6');
  t('週末は、列車で。',384,80,58,700,'#ffffff');t('JR EAST  Weekend Trips',384,430,24,600,'#1b1e22')
 }else if(i===1){
  r(0,0,768,480,'#0f1a3a');for(let k=0;k<160;k++)r(R()*768,R()*300,2+R()*2,2+R()*2,'#ffe9a8');
  for(let k=0;k<9;k++)r(20+k*84,260+R()*60,60,220,'#1c2b55');
  r(0,400,768,80,'#f4e3b2');t('丸の内 冬のイルミネーション',384,440,36,700,'#1b1e22');t('MARUNOUCHI  WINTER LIGHTS',384,60,28,600,'#ffe9a8')
 }else{
  r(0,0,768,480,'#f6efe2');r(0,0,768,90,'#5b2333');t('東京駅 B1  グランスタ東京',384,46,40,700,'#fff6e2');
  const cols=['#c8343c','#2f5d8a','#e2b04a','#4e8a5f','#8c5a9e','#d2743a'];
  for(let k=0;k<6;k++){const x=40+k*118;r(x,140,98,160,cols[k]);r(x+14,160,70,40,'#fff8ea');r(x+14,220,50,10,'#fff8ea')}
  t('おみやげ・お弁当・スイーツ',384,360,40,700,'#5b2333');t('Gifts · Bento · Sweets   改札内 1F / B1',384,430,24,700,'#2b2f33')
 }
}));
// Wrapped information column: pictograms and the exit directory.
const infoTex=()=>ink(2048,1024,(g,r,t)=>{
 r(0,0,2048,1024,inkHex);r(0,0,2048,150,'#2b5f9c');
 disk(g,1024,75,52,'#ffffff');t('i',1024,78,74,80,'#2b5f9c','800');
 t('案内  Information',600,75,56,600,'#ffffff');t('東京駅 北地下自由通路',1460,75,44,620,'#dbe6ff');
 const icons=[['トイレ','Toilets'],['エレベーター','Elevator'],['コインロッカー','Lockers'],['きっぷうりば','Tickets'],['AED','AED'],['休憩','Seats']];
 icons.forEach(([jp,en],i)=>{
  const x=170+i*300,y=210;rrect(g,x-80,y,160,160,16,'#ffffff');
  if(i===0){disk(g,x-30,y+40,14,inkHex);r(x-42,y+58,24,50,inkHex);disk(g,x+30,y+40,14,inkHex);g.fillStyle=inkHex;g.beginPath();g.moveTo(x+30,y+56);g.lineTo(x+54,y+110);g.lineTo(x+6,y+110);g.fill();r(x-3,y+20,6,120,'#9aa0a6')}
  else if(i===1){r(x-50,y+30,100,100,inkHex);r(x-40,y+40,80,80,'#ffffff');t('↑↓',x,y+82,40,80,inkHex)}
  else if(i===2){for(let a=0;a<3;a++)for(let b=0;b<2;b++)r(x-54+a*38,y+30+b*52,32,44,inkHex)}
  else if(i===3){r(x-60,y+50,120,60,inkHex);r(x-50,y+74,100,6,'#ffffff');r(x-44,y+60,20,10,'#ffffff')}
  else if(i===4){g.fillStyle='#2a9d5f';g.beginPath();g.moveTo(x,y+130);g.bezierCurveTo(x-70,y+80,x-50,y+20,x,y+50);g.bezierCurveTo(x+50,y+20,x+70,y+80,x,y+130);g.fill();t('AED',x,y+80,30,90,'#ffffff','800')}
  else{r(x-60,y+70,120,16,inkHex);r(x-50,y+86,10,40,inkHex);r(x+40,y+86,10,40,inkHex);r(x-60,y+40,10,30,inkHex)}
  t(jp,x,410,30,280,'#ffffff');t(en,x,450,22,280,'#c9ced3')
 });
 const dir=[['↑','M8  北口バスのりば','North Bus Stop'],['↑','M9  新丸ビル前','Shin-Marunouchi Building'],['↑','M10  丸の内オアゾ前','Marunouchi oazo'],['↑','M11  北口バスのりば','North Bus Stop'],
  ['↑','M12  丸の内北口','Marunouchi North Exit'],['↑','JR線  丸の内地下北口','JR Lines  Underground North Gate'],['↓','丸の内地下中央口・丸ノ内線','Underground Central Gate / Marunouchi Line'],['↑','東西線 大手町駅','Tozai Line Otemachi']];
 dir.forEach(([a,jp,en],i)=>{const col=i%2,row=floor(i/2),x=40+col*1000,y=560+row*110;r(x,y-40,960,96,row%2?'#23272c':'#1b1e22');t(a,x+50,y+6,56,70,'#ffd400');t(jp,x+500,y-12,40,820,'#ffffff');t(en,x+500,y+32,24,820,'#c9ced3')})
});

export function finishNorthB1(k,block){
 const {box,quad,panel,beam,plain}=k;
 const F=finishKit({box,panel,quad,beam,ink,block,lit:plain});
 const dado=stone('#2f3236','#43474c','#1d1f22',2),cream=creamTiles();
 const border=stone('#34373b','#45494e','#202327',2),centre=stone('#3d4046','#4c5057','#2a2d31',1);
 const art=ads();
 // Footprints [x0,x1,z0,z1] that keep the poster rows away.
 const reserved=[];
 const reserve=(x0,x1,z0,z1)=>reserved.push([min(x0,x1),max(x0,x1),min(z0,z1),max(z0,z1)]);
 const solid=(x,z,w,d)=>{block(x,z,w,d);reserve(x-w/2,x+w/2,z-d/2,z+d/2)};

 // ----------------------------------------------------------- the plan
 // Mirrors the shell call in northB1: sight-line stubs beyond the doors and
 // the M12 flight belong to the union so that no finish crosses an opening.
 const stairs=northExits.map(w=>w.span(-1,w.seam));
 const rs=[...northRects,...stairs,[105,118,m12-1.55,m12+1.55],[104,122,-140.6,-135.7],[117,122,-150,-136],[-26,-9.9,-90.25,-85.75],
  [axis-4.5,axis+4.5,northTies.central[1],-9.5],[axis-19,axis+5,-9.6,8],[axis-18,axis+5,7,18]];
 const opening=(x,z)=>x>96&&x<105&&z<northTies.oazo[1]||x===148.9&&abs(z-north)<4.6;
 const X=[...new Set(rs.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b),Z=[...new Set(rs.flatMap(r=>r.slice(2,4)))].sort((a,b)=>a-b);
 const cells=[],walls=[];
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
  const a=X[i],b=X[i+1],c=Z[j],d=Z[j+1],x=(a+b)/2,z=(c+d)/2;
  if(!area(rs,x,z))continue;
  const dressed=area(northRects,x,z)&&!linkZone(x,z);
  const w={n:!area(rs,x,c-.001)&&!opening(x,c),s:!area(rs,x,d+.001),w:!area(rs,a-.001,z)&&!opening(a,z),e:!area(rs,b+.001,z)&&!opening(b,z)};
  if(!dressed)continue;
  cells.push({a,b,c,d,x,z,w});
  if(w.n)walls.push({x0:a,z0:c,x1:b,z1:c,a:0});
  if(w.s)walls.push({x0:b,z0:d,x1:a,z1:d,a:PI});
  if(w.w)walls.push({x0:a,z0:d,x1:a,z1:c,a:H});
  if(w.e)walls.push({x0:b,z0:c,x1:b,z1:d,a:-H})
 }
 // Preview stub beyond the gate: the paid hall of Gransta B1 lives in another
 // scene, so a non-colliding sight line continues the hall to x=156.
 const stub=[148.9,156,north-4.6,north+4.6];
 walls.push({x0:stub[0],z0:stub[2],x1:stub[1],z1:stub[2],a:0},{x0:stub[1],z0:stub[3],x1:stub[0],z1:stub[3],a:PI},{x0:stub[1],z0:stub[2],x1:stub[1],z1:stub[3],a:-H});

 // The same ceiling fixtures as northB1 (kept) so the new troughs fall
 // between them. Same loop, same order, same dedupe radius.
 const lit=[];
 for(const [id,width,points] of northRoutes){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],length=hypot(u-x,v-z),horizontal=x!==u;
   if(id==='oazo'||(id==='gallery'&&i===points.length-1)||id==='east'||id==='M12')continue;
   const count=max(1,round(length/5.2)),w=min(3.65,width-1.1);
   for(let j=0;j<count;j++){
    const t=(j+.5)/count,a=x+(u-x)*t,b=z+(v-z)*t;
    if(lit.some(([l,m])=>hypot(a-l,b-m)<2.4))continue;
    lit.push([a,b,horizontal?.14:w/2,horizontal?w/2:.14])
   }
  }
 }
 const hitsFixture=(x0,x1,z0,z1)=>lit.some(([a,b,hw,hd])=>x0<a+hw+.25&&x1>a-hw-.25&&z0<b+hd+.25&&z1>b-hd-.25);
 // Dressed route segments: the plan's centre lines clipped to the region
 // outside the Oazo link's own finishes.
 const segments=[];
 for(const [id,width,points] of northRoutes){
  if(['oazo','M12','east','M11'].includes(id))continue;
  for(let i=1;i<points.length;i++){
   let [x,z]=points[i-1],[u,v]=points[i];
   if(id==='gallery'){if(i>1)continue;u=min(u,38)}
   if(id==='jrGate'&&i===1)z=max(z,-133.7);
   segments.push({width,x,z,u,v})
  }
 }

 // ------------------------------------------------------------ helpers
 const ceil=(a,b,c,d,kind)=>quad([a,Y,c],[b,Y,c],[b,Y,d],[a,Y,d],white,F.panelTex(kind),(b-a)/2.4,(d-c)/2.4,a/2.4,c/2.4);
 const floorBand=(x0,x1,z0,z1,y,m)=>quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],white,m,(x1-x0)/2.4,(z1-z0)/2.4,x0/2.4,-z1/2.4);
 // A box lying along a wall whose inner face faces a, thickness t off it.
 function onWall(x,y,z,a,w,h,t,col,mat=plain,off=0){
  const nx=sin(a),nz=cos(a),along=abs(nz)>.5;
  box(x+nx*(off+t/2),y,z+nz*(off+t/2),along?w:t,h,along?t:w,col,mat)
 }
 function wallBand(x,y,z,a,w,tex){
  const nx=sin(a),nz=cos(a);
  onWall(x,y,z,a,w,.72,.16,tone.ink);
  panel(x+nx*.175,y,z+nz*.175,w,.66,a,white,tex)
 }
 function adFrame(x,y,z,a,w,h,tex){
  const nx=sin(a),nz=cos(a);
  onWall(x,y,z,a,w+.12,h+.12,.11,0x463e39);
  panel(x+nx*.118,y,z+nz*.118,w+.06,h+.06,a,0xfff6dc,plain);
  panel(x+nx*.124,y,z+nz*.124,w,h,a,white,tex);
  const along=abs(nz)>.5;
  reserve(x-(along?w/2+.2:.4),x+(along?w/2+.2:.4),z-(along?.4:w/2+.2),z+(along?.4:w/2+.2))
 }
 function aed(x,z,a){
  const nx=sin(a),nz=cos(a);
  onWall(x,1.2,z,a,.46,.58,.22,0xffffff);
  panel(x+nx*.225,1.2,z+nz*.225,.42,.54,a,white,aedTex());
  const along=abs(nz)>.5;reserve(x-(along?.45:.5),x+(along?.45:.5),z-(along?.5:.45),z+(along?.5:.45))
 }
 function bench(x,z){
  box(x,.44,z,.46,.06,1.8,0x8a6a48,plain);box(x-.2,.72,z,.05,.5,1.8,0x8a6a48,plain);
  for(const s of S){box(x,.2,z+s*.78,.42,.4,.05,0x4a4f52,plain);box(x-.2,.47,z+s*.78,.05,.5,.05,0x4a4f52,plain)}
  solid(x,z,.5,1.84)
 }
 function pierRing(x,z,r){
  const n=24,p=(t,y,rr)=>[x+rr*sin(t),y,z+rr*cos(t)],u=2*PI*(r+.012)/2.4;
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,b=a+2*PI/n;
   quad(p(a,0,r+.012),p(b,0,r+.012),p(b,1.05,r+.012),p(a,1.05,r+.012),white,dado,u/n,1,u*j/n,0);
   quad(p(a,1.05,r+.03),p(b,1.05,r+.03),p(b,1.09,r+.03),p(a,1.09,r+.03),tone.steel,plain);
   quad(p(a,1.09,r),p(b,1.09,r),p(b,1.09,r+.03),p(a,1.09,r+.03),tone.steel,plain)
  }
 }
 // Yellow exit plate and an exit sign on both corridor walls before a stair.
 function stairPlates(x,z,a,w,n,label){
  const tex=plateTex(n,label,names[n]),nx=sin(a),nz=cos(a);
  onWall(x,2.3,z,a,w,.8,.06,0xffffff);
  panel(x+nx*.065,2.3,z+nz*.065,w-.02,.78,a,white,tex);
  F.exitSign(x,2.95,z,a,'↑');
  const along=abs(nz)>.5;reserve(x-(along?w/2+.2:.5),x+(along?w/2+.2:.5),z-(along?.5:w/2+.2),z+(along?.5:w/2+.2))
 }

 // ------------------------------------------------------------- gate
 // JR East gate line of the Marunouchi Underground North Gate: three machines
 // either side of a 2.9 m wide lane (the walk mask's through lane), closed
 // paddles in the side lanes, glass closures to the walls, a lit header and
 // the black direction band on the approach. Counts are estimates.
 function gateLine(){
  const x=northTies.jrGate[0],z=north;
  for(const s of S){
   for(let j=0;j<3;j++){
    const v=z+s*(1.63+j*1.22);
    box(x,.5,v,2.0,1.0,.36,0xc9cdcf,plain);box(x,1.03,v,2.02,.06,.38,0xd9dcdd,plain);
    box(x,.08,v,2.0,.16,.4,0x293331,plain);
    for(const e of S){
     box(x+e*.78,1.09,v,.44,.1,.4,jrGreen,plain);
     box(x+e*.55,1.135,v,.26,.014,.3,0x2f7fd6,plain);box(x+e*.55,1.146,v,.2,.006,.24,0x9fdcff,plain);
     box(x,.6,v+e*.19,1.9,.5,.014,jrGreen,plain);
     box(x+e*1.0,.78,v,.012,.12,.22,tone.ink,plain);panel(x+e*1.007,.78,v,.18,.09,e*H,0x6fe0b0,plain)
    }
    if(j<2){const u=v+s*.61;box(x,.55,u,.9,.46,.03,jrGreen,plain);box(x,.15,u,.4,.3,.05,0x6b7275,plain)}
   }
   // Paddles of the wide lane folded against the machines, lit lane edge.
   box(x+.45,.55,z+s*1.465,.9,.46,.03,jrGreen,plain);
   box(x,.03,z+s*1.4,2.0,.03,.06,0x9fe6b0,plain);
   const p=z+s*4.425;box(x,.6,p,.05,1.1,.35,0xd3e1e6,plain);box(x,1.14,p,.07,.05,.35,tone.steel,plain);
   block(x,z+s*3.025,2.0,3.15)
  }
  box(148.65,2.92,z,.22,.62,9.0,0xfbfbf7,plain);
  const head=gateHeader();
  panel(148.535,2.92,z,8.9,.56,-H,white,head);
  panel(148.765,2.92,z,8.9,.56,H,white,head);
  box(148.65,2.46,z,.08,.26,1.8,jrGreen,plain);panel(148.605,2.46,z,1.76,.22,-H,white,wideLane());
  F.band(146,z,-H,8.6,2.78,CH,gateFront(),listTex([['↑','丸の内北口 M8〜M12','North Exits M8–M12'],['↑','東西線 大手町駅','Tozai Line Otemachi'],['↑','新丸ビル・オアゾ','Shin-Marunouchi / oazo']]))
 }

 // -------------------------------------------------- gate hall furniture
 function ticketMachines(){
  const z=north+4.6,sign=ticketSign();
  for(let j=0;j<4;j++){
   const x=143.3+j*.8;
   box(x,.06,z-.29,.76,.12,.58,tone.ink,plain);
   box(x,.95,z-.29,.76,1.7,.56,0x2f4d44,plain);
   box(x,1.78,z-.3,.74,.06,.58,0x3e6358,plain);
   panel(x,1.28,z-.575,.52,.4,PI,white,tvmScreen());
   box(x,.86,z-.58,.6,.06,.04,0xb9bec0,plain);box(x+.2,1.0,z-.58,.14,.03,.02,0x1b1e22,plain);
   box(x-.2,.68,z-.58,.16,.1,.02,0xe8e8e2,plain)
  }
  box(144.5,2.07,z-.12,3.6,.34,.24,0xffffff,plain);panel(144.5,2.07,z-.245,3.5,.3,PI,white,sign);
  box(144.5,2.72,z-.08,3.5,.96,.16,tone.ink,plain);panel(144.5,2.72,z-.165,3.4,.86,PI,white,fareBoard());
  solid(144.5,z-.29,3.4,.6);reserve(142.6,146.4,z-.5,z)
 }
 function ticketOffice(){
  const z=north-4.6,x=143.6;
  box(x,.5,z+.27,4.0,1.0,.54,0x3b3936,plain);box(x,1.01,z+.3,4.04,.05,.6,0xe6e1d6,plain);
  panel(x,1.95,z+.09,4.0,1.9,0,white,officeGlass());
  for(const s of S)box(x+s*2.0,1.95,z+.11,.08,1.9,.1,0x8a8f93,plain);
  box(x,3.0,z+.15,4.0,.42,.3,0xffffff,plain);panel(x,3.0,z+.305,3.9,.36,0,white,officeSign());
  solid(x,z+.3,4.04,.6);reserve(141.3,145.9,z,z+.5)
 }
 function mapStand(){
  const x=141.9,z=north+3.86;
  box(x,1.55,z,1.9,3.1,.5,0x2b2e32,plain);
  F.mapBoard(x,1.5,z-.25,PI);F.clock(x,2.6,z-.25,PI);
  for(const s of S)box(x+s*.97,1.55,z,.06,3.1,.54,0x44484d,plain);
  solid(x,z,1.9,.5)
 }
 function newDays(){
  const z=north-3.0,x0=126,x1=132,xc=129,d=1.47;
  quad([x0,.005,z+d],[x1,.005,z+d],[x1,.005,z],[x0,.005,z],white,F.vinyl,(x1-x0)/1.2,d/1.2);
  for(const x of [x0+.05,x1-.05])box(x,1.4,z+d/2,.1,2.8,d,0xf3eee4,plain);
  panel(xc,1.35,z+.1,5.8,2.3,0,white,shelves(),5.8/4,1);
  box(xc,3.0,z+d/2,6.0,.6,d,0x1a3e8c,plain);panel(xc,3.0,z+d+.005,5.9,.54,0,white,newdaysFascia());
  box(xc,2.69,z+d/2,5.6,.02,1.1,0xfff6dc,plain);
  box(127.2,.5,z+1.1,2.2,1.0,.62,0x1f3a7a,plain);box(127.2,1.01,z+1.1,2.24,.04,.68,0xe7e3da,plain);box(127.6,1.13,z+1.08,.4,.2,.4,0x2b2f33,plain);
  box(130.2,.62,z+.88,2.8,1.24,.75,0x8d9699,plain);
  for(const s of S)panel(130.2,.7,z+.88+s*.38,2.7,1.0,s>0?0:PI,white,shelves(),2.7/4,1);
  box(126.5,.55,z+1.15,.5,1.1,.5,0x1a3e8c,plain);
  for(const s of S){box(xc+s*2.98,2.3,z+.8,.06,.4,1.0,0x1a3e8c,plain);panel(xc+s*3.012,2.3,z+.8,.96,.36,s*H,white,newdaysSide())}
  solid(xc,z+d/2,6.0,d);reserve(x0-.2,x1+.2,z,z+d)
 }
 function lockers(){
  const z=north+3.0,front=lockerFront();
  for(const x of [116.6,118.7,120.8]){
   box(x,.06,z-.28,1.9,.12,.56,tone.ink,plain);
   box(x,.98,z-.28,1.9,1.96,.56,0x9ea4a6,plain);
   panel(x,1.0,z-.565,1.84,1.84,PI,white,front);
   solid(x,z-.28,1.9,.58)
  }
  box(118.7,2.32,z-.12,3.0,.28,.2,tone.ink,plain);panel(118.7,2.32,z-.225,2.9,.24,PI,white,lockerSign());
  reserve(115.4,122,z-.6,z)
 }
 // Sight line into the paid B1 hall: floor, ceiling and walls only.
 function previewStub(){
  const [a,b,c,d]=stub;
  k.slab(a,b,c,d,0,k.tiles,white);k.slab(a,b,c,d,CH,k.ceiling,white,true);
  k.wallAt(a,c,b,c,CH);k.wallAt(b,d,a,d,CH);k.wallAt(b,c,b,d,CH);
  ceil(a,b,c,d,'warm');
  floorBand(a,b,c,c+.9,.004,border);floorBand(a,b,d-.9,d,.004,border);floorBand(b-.9,b,c+.9,d-.9,.004,border);
  floorBand(141,b-.9,north-.7,north+.7,.003,centre);
  for(const s of S){
   F.troughs(a+.5,north+s*2.1,b-.4,north+s*2.1,Y,{len:2.4,pitch:4.8,start:.2});
   F.downlights(a+.5,b-.4,north+s*4.1-.01,north+s*4.1+.01,Y,2.4)
  }
  F.band(155.2,north,-H,8.4,2.78,CH,F.bandTex('グランスタ東京 B1','Gransta Tokyo B1','デリゾーン・銀の鈴','Deli Zone / Silver Bell','→','→',green));
  for(const s of S)adFrame(b,1.75,north+s*2.5,-H,2.6,1.5,art[s>0?1:2])
 }

 // ------------------------------------------------- hub furniture
 function hubFurniture(){
  // Round information pillar in line with the west piers of the spine.
  F.signColumn(4.39,-101.4,H,.45,0,CH-.02,infoTex());solid(4.39,-101.4,.9,.9);
  bench(3.64,-61);bench(3.64,-74.6);
  F.vending(11.8,-47.5,-H,2);reserve(10.9,11.8,-48.8,-46.2);
  F.hoseCabinet(3.4,.6,-110.2,H);reserve(3.4,3.9,-110.7,-109.7);
  F.clock(3.4,2.55,-92.4,H);reserve(3.4,3.9,-92.8,-92);
  // Dark stone dado rings on the spine piers (pier positions as in northB1).
  for(let z=-78;z< -20;z+=6.8)for(const s of S)pierRing(7.6+s*3.36,z,.35);
  for(let z=-149;z< -94;z+=8.65)for(const s of S)if(abs(z+123.4)>5)pierRing(7.6+s*3.21,z,.36);
  // Wide backlit frames at the lobby and the bus junction.
  adFrame(3.4,1.95,-84,H,2.6,1.5,art[0]);adFrame(11.8,1.95,-92,-H,2.6,1.5,art[1]);
  adFrame(4.9,1.95,-123.4,H,2.4,1.45,art[2]);
  // Stair plates: both corridor walls 1.4 m before each stair door.
  const routeOf=Object.fromEntries(northRoutes.map(r=>[r[0],r]));
  for(const w of northExits){
   const half=routeOf['M'+w.n][1]/2,[dx,dz]=w.at(w.seam);
   if(w.axis==='z'){for(const s of S)stairPlates(w.x+s*half,dz+1.4,s>0?-H:H,.9,w.n,w.label)}
   else{for(const s of S)stairPlates(w.x-w.sign*(w.seam-.43),w.z+s*half,s>0?PI:0,.6,w.n,w.label)}
  }
  for(const s of S)stairPlates(104.4,m12+s*1.55,s>0?PI:0,.6,12,'丸の内北口');
  // The M9 arcade's stone reveals (northB1) stay clear of poster frames.
  for(let z=-142;z< -94;z+=6.8)for(const s of S){const x=-2.1+s*2.04;reserve(x-.3,x+.3,z-.45,z+.45)}
  // Wall-mounted direction panels drawn by northB1.
  reserve(27.3,31.5,-121.2,-120.2);reserve(5.0,10.2,-163.9,-162.8);reserve(22.3,26.6,-175.7,-174.7)
 }
 function corridorFurniture(){
  F.vending(110.5,north-3.0,0,2);reserve(109.2,111.8,north-3.0,north-2.1);
  F.hoseCabinet(107.6,.6,north+3.0,PI);reserve(107.1,108.1,north+2.5,north+3.0);
  aed(106.6,north+3.0,PI);
  F.hoseCabinet(147.4,.6,north-4.6,0);reserve(146.9,147.9,north-4.6,north-4.1);
  F.clock(141,2.4,north-3.8,H);F.exitSign(141,2.95,north-3.8,H,'←');
  F.exitSign(103.5,2.95,north-3.4,-H,'↑');F.exitSign(97.5,2.95,-131.5,H,'↑');
  adFrame(97.5,1.95,-127.5,H,2.6,1.5,art[1]);adFrame(97.5,1.95,-123.3,H,2.6,1.5,art[0]);
  // Direction bands: the rotunda approach, the long hall and the corner.
  F.band(100.5,-131.2,PI,5.4,2.78,CH,
   F.bandTex('JR線 丸の内地下北口','JR Lines  Marunouchi Underground North Gate','新幹線','Shinkansen','↑','',green),
   listTex([['↑','オアゾ・M10','oazo / M10'],['←','M8・M9・M11・新丸ビル','M8–M11 / Shin-Marunouchi'],['←','丸ノ内線・地下中央口','Marunouchi Line / Central Gate'],['→','M12・東西線 大手町駅','M12 / Tozai Line Otemachi']]));
  F.band(118,north,-H,5.4,2.78,CH,
   F.bandTex('JR線 丸の内地下北口','JR Lines  Marunouchi Underground North Gate','新幹線','Shinkansen','↑','',green),
   listTex([['↑','丸の内北口 M8〜M12','North Exits M8–M12'],['↑','丸の内地下中央口・丸ノ内線','Underground Central Gate / Marunouchi Line'],['↑','東西線 大手町駅・新丸ビル・オアゾ','Tozai Line Otemachi / Shin-Marunouchi / oazo']]));
  wallBand(97.5,2.6,north,H,4.4,listTex([['→','丸の内北口 M8〜M12','North Exits M8–M12'],['→','丸ノ内線・東西線 大手町駅','Marunouchi Line / Tozai Line Otemachi'],['→','新丸ビル・オアゾ','Shin-Marunouchi / oazo']]));
  wallBand(100.5,2.6,north+3.0,PI,4.4,F.bandTex('JR線 丸の内地下北口','JR Lines  Marunouchi Underground North Gate','新幹線','Shinkansen','←','',green));
  reserve(97.5,97.8,north-2.5,north+2.5);reserve(98.2,102.8,north+2.6,north+3.0)
 }

 // ----------------------------------------------------------- surfaces
 function surfaces(){
  for(const w of walls){
   const len=hypot(w.x1-w.x0,w.z1-w.z0),mx=(w.x0+w.x1)/2,mz=(w.z0+w.z1)/2,nx=sin(w.a),nz=cos(w.a);
   panel(mx+nx*.03,.525,mz+nz*.03,len,1.05,w.a,white,dado,len/2.4,1);
   onWall(mx,1.075,mz,w.a,len,.05,.08,tone.steel,plain,.015);
   panel(mx+nx*.02,2.165,mz+nz*.02,len,2.15,w.a,white,cream,len/3.6,1)
  }
  for(const {a,b,c,d,x,z,w} of cells){
   const s=min(.9,(b-a)/2,(d-c)/2);
   if(w.n)floorBand(a,b,c,c+s,.004,border);
   if(w.s)floorBand(a,b,d-s,d,.004,border);
   if(w.w)floorBand(a,a+s,c+(w.n?s:0),d-(w.s?s:0),.004,border);
   if(w.e)floorBand(b-s,b,c+(w.n?s:0),d-(w.s?s:0),.004,border);
   ceil(a,b,c,d,warmZone(x,z)?'warm':'white')
  }
  for(const {x,z,u,v} of segments){
   if(x===u)floorBand(x-.7,x+.7,min(z,v),max(z,v),.003,centre);
   else floorBand(min(x,u),max(x,u),z-.7,z+.7,.003,centre)
  }
  // Troughs midway between the existing fixtures, downlights by the walls.
  for(const {width,x,z,u,v} of segments){
   const half=width/2,L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L,px=-dz,pz=dx,count=max(1,round(L/5.2)),off=half-1.0;
   if(width>=4.2)for(let j=0;j<count-1;j++){
    const s=(j+1)/count*L;
    for(const sg of S){
     const cx=x+dx*s+px*sg*off,cz=z+dz*s+pz*sg*off;
     if(hitsFixture(cx-abs(dx)*1.2-.15,cx+abs(dx)*1.2+.15,cz-abs(dz)*1.2-.15,cz+abs(dz)*1.2+.15))continue;
     F.troughs(cx-dx*1.2,cz-dz*1.2,cx+dx*1.2,cz+dz*1.2,Y,{len:2.4,pitch:99,start:0})
    }
   }
   for(const sg of S){
    const o=half-.55;
    if(x===u)F.downlights(x+sg*o-.01,x+sg*o+.01,min(z,v)+.3,max(z,v)-.3,Y,2.4);
    else F.downlights(min(x,u)+.3,max(x,u)-.3,z+sg*o-.01,z+sg*o+.01,Y,2.4)
   }
  }
  F.downlights(141.4,148.5,north-4.1,north+4.1,Y,2.4)
 }

 // ------------------------------------------------------------ posters
 function runs(){
  const groups=new Map();
  for(const w of walls){
   const along=w.a===0||w.a===PI,key=w.a+'|'+(along?w.z0:w.x0);
   const lo=along?min(w.x0,w.x1):min(w.z0,w.z1),hi=along?max(w.x0,w.x1):max(w.z0,w.z1);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push([lo,hi])
  }
  const out=[];
  for(const [key,list] of groups){
   const [a,at]=key.split('|').map(Number);
   list.sort((p,q)=>p[0]-q[0]);
   let [lo,hi]=list[0];
   for(const [p,q] of list.slice(1)){if(p>hi+1e-6){out.push({a,at,lo,hi});[lo,hi]=[p,q]}else hi=max(hi,q)}
   out.push({a,at,lo,hi})
  }
  return out
 }
 function postersAlong({a,at,lo,hi},first){
  const along=a===0||a===PI,inward=along?cos(a):sin(a);
  const spans=[];
  for(const [x0,x1,z0,z1] of reserved){
   const [p0,p1,q0,q1]=along?[x0,x1,z0,z1]:[z0,z1,x0,x1];
   const near=inward>0?(q0<at+.6&&q1>at-.1):(q1>at-.6&&q0<at+.1);
   if(near&&p1>lo&&p0<hi)spans.push([max(lo,p0)-.15,min(hi,p1)+.15])
  }
  spans.sort((p,q)=>p[0]-q[0]);
  const gaps=[];let s=lo;
  for(const [p,q] of spans){if(p>s)gaps.push([s,p]);s=max(s,q)}
  if(s<hi)gaps.push([s,hi]);
  for(const [p,q] of gaps){
   const L=q-p-.2,n=floor(L/1.22);
   if(n<1)continue;
   const start=(L-n*1.22)/2-.04;
   first=along?F.posterRow(p+.1,at,q-.1,at,a,{y:2,start,first}):F.posterRow(at,p+.1,at,q-.1,a,{y:2,start,first})
  }
  return first
 }

 gateLine();ticketMachines();ticketOffice();mapStand();newDays();lockers();previewStub();
 hubFurniture();corridorFurniture();surfaces();
 let first=0;
 for(const run of runs())if(run.hi-run.lo>=2.5)first=postersAlong(run,first)
}
