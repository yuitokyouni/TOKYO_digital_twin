// Paid route. JR 1F and Keiyo B2 plans and photo sequence in
// scripts/audit/keiyo-transfer.md. Model distances and levels are estimates.
import {transferDoor,transferWidth,landingEast,depth,run} from './keiyoLayout.js';
import {finishKit,tone} from './stationFinish.js';
const {PI,abs}=Math,H=PI/2;
export const southEnd={x:137.9822485207101,z:279.12};
const {x:X,z:end}=southEnd;
export const descents=[21,254],walkways=[49,112,175];
export const walkLength=53;
// B1 only. Looking back towards the main station (-z), the rail against
// the west wall is on the left. Leave the full east aisle for walking.
export const walkwayOffset=-1.84;
const length=walkLength,width=transferDoor.half;
const banks=[...descents.map(a=>[a,a+run,true]),...walkways.map(a=>[a,a+length,false])];
const lanes=[{offset:0,speed:1},{offset:-1.84,speed:-1},{offset:1.84,speed:1}];
// The north flight has its own centre. Its west side ends at a tiled wall.
// Only the east side continues as a fixed stair.
const firstRails=[-2.76,-.92,.92,2.76],westFace=-2.94;
// At the final descent the west wall carries the glass. From east
// to west there are stairs and three belts. Operation is illustrative.
export const lastRails=[-4.6,-2.76,-.92,.92];
const lastLanes=[...lanes.slice(0,2),{offset:-3.68,speed:-1}];
export const connection={x:X,z:end,yaw:PI,width:transferWidth,to:'keiyoGate',transfer:true,
 arrive:[transferDoor.x,transferDoor.z+.82,PI],label:'京葉線のりば　B2'};
export function transferContains(x,z){
 return x>=53&&x<150&&z<=-9&&z>=-27||
  z>=-9&&z<=end+1&&x>=X-width&&x<=X+landingEast(end-z)
}
export function transferFloor(x,z){
 if(x<X-width||x>X+landingEast(end-z))return 0;
 return -descents.reduce((h,a)=>h+depth*Math.min(1,Math.max(0,(z-a)/run)),0)
}
export function transferBelt(x,z){
 const bank=banks.find(([a,b])=>z>=a&&z<b);
 if(!bank)return null;
 const axis=bank[2]?X:X+walkwayOffset;
 const lane=(bank[0]===descents[1]?lastLanes:lanes).find(l=>abs(x-axis-l.offset)<.84);
 return lane?[0,lane.speed*(bank[2]?.61:.86)]:null
}
export function routeName(x,z){
 if(x<14&&z>=-4)return '東京駅　丸の内南口（改札内）';
 if(z< -9||x<X-width)return '東京駅　南通路（改札内）';
 if(z<descents[0]+run/2)return 'グランスタ東京（京葉ストリートエリア） 1F';
 if(z>descents[1]+run/2)return '京葉線のりば　B2';
 const i=walkways.findIndex(a=>z>=a&&z<a+length);
 return i<0||!transferBelt(x,z)?'京葉線連絡通路　B1':'京葉線連絡通路　動く歩道 '+(i+1)+'/3'
}

// An old save just off a rail can fall inside a new rounded end.
export function clearWalkwayRail(x,z){
 if(!walkways.some(a=>z>=a-.72&&z<=a+walkLength+.72)||abs(x-X)>width)return x;
 const west=X+walkwayOffset+firstRails[0];
 if(x<=west+.38)return west+.92;
 for(const rail of firstRails.slice(1)){
  const centre=X+walkwayOffset+rail;
  if(abs(x-centre)<.38)return centre+(x<centre?-.4:.4)
 }
 return x
}

// The two faces of the Keiyo Street flight. Positions and lettering from
// https://1rankup.jp/img/t-ke-s-13.jpg and https://1rankup.jp/img/t-ke-s-14.jpg
// The split LED board is a static example, not a timetable.
function shinkansen(ink){
 return ink(1664,208,(g,r,t)=>{
  r(0,0,1664,208,'#222626');
  for(let i=0;i<2;i++){
   const x=i*832;
   r(x+4,4,824,200,'#565c60');r(x+8,8,816,50,'#26303c');
   r(x+25,20,6,26,'#ffda89');
   t(i?'上越・北陸（長野経由）新幹線':'東北・山形・秋田・北海道新幹線',x+227,33,28,364,'#fff');
   t(i?'Joetsu / Hokuriku (via Nagano) Shinkansen':'Tohoku / Yamagata / Akita / Hokkaido Shinkansen',x+619,33,18,372,'#fff');
   for(const [p,s] of [[160,'列車名  Train'],[360,'時刻  Time'],[502,'行先  Destination'],[638,'番線  Track'],[752,'編成  Cars']])
    t(s,x+p,74,17,116,'#e5dfce');
   r(x+9,87,814,57,'#111720');r(x+9,147,814,52,'#121624');
   const values=i?['TOKI','--:--','NIIGATA','–','–']:['やまびこ','--:--','盛岡','–','–'];
   values.forEach((s,j)=>t(s,x+[160,361,503,638,750][j],116,37,[259,116,147,76,129][j],j===0?(i?'#ffa19d':'#92e5ae'):'#ffefed'));
   t(i?'行先表示例　　Destinations':'東北・山形・秋田・北海道・上越・北陸新幹線',x+415,173,30,761,'#f0ddf8');
   for(let y=88;y<198;y+=4)r(x+9,y,814,1,'#0004')
  }
 })
}
function keiyoStreetBoard(ink){
 return ink(1664,196,(g,r,t)=>{
  r(0,0,1664,196,'#fbfaf4');t('↑',68,96,105,109);
  for(const [x,w,c,n,jp,en] of [
   [120,150,'#ef7922','1・2','中央線','Chuo Line'],[270,159,'#2899ce','3・6','京浜東北線','Keihin-Tohoku Line'],
   [429,145,'#82bc37','4・5','山手線','Yamanote Line'],[574,311,'#ed8827','7〜10','東海道線・上野東京ライン','Tokaido / Ueno-Tokyo Line'],
   [885,224,'#26915d','14〜23','新幹線','Shinkansen']
  ]){
   r(x,16,16,164,c);t(n,x+w/2+8,57,62,w-32);
   t(jp,x+w/2+7,118,31,w-27);t(en,x+w/2+7,159,19,w-30)
  }
  r(1114,0,11,196,'#26282b');t('60 m ↑',1227,49,36,172);
  for(const i of [0,1]){
   const x=1194+i*67,c=i?'#214592':'#c42543';
   g.fillStyle=c;g.beginPath();g.arc(x,92,11,0,2*PI);g.fill();
   r(x-14,106,28,36,c);if(!i)r(x-19,130,38,12,c);
   for(const s of [-1,1])r(x+s*8-5,142,10,31,c)
  }
  r(1320,0,344,196,'#ffd523');t('八重洲南口',1453,71,45,235);
  t('Yaesu South Exit',1453,128,27,235);t('↑',1613,95,107,98)
 })
}

function westPosters(ink){
 // Recess the long cases above the west handrail. All artwork is drawn
 // here, including the original bay views in place of commercial artwork.
 return ['舞浜','海浜幕張','東京','蘇我'].map((name,i)=>{
  const m=ink(768,256,(g,r,t,R)=>{
   const sky=g.createLinearGradient(0,0,0,256);
   sky.addColorStop(0,['#10234c','#03406b','#122745','#4f3051'][i]);
   sky.addColorStop(.7,['#c285a1','#65bacb','#a096bc','#efaa75'][i]);
   sky.addColorStop(1,'#215067');
   r(0,0,768,256,sky);
   for(let n=0;n<90;n++)r(300+R()*468,R()*132,1.5,1.5,'#fff6cd');
   const disk=(x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,2*PI);g.fill()};
   if(i===0){
    for(const [x,y,radius,col] of [[462,68,43,'#ffcf78'],[603,103,77,'#ffa2b3'],[720,58,35,'#f4ebc3']]){
     for(let k=0;k<48;k++){
      const theta=k*PI/24;
      for(let d=.28;d<1;d+=.09)disk(x+Math.cos(theta)*radius*d,y+Math.sin(theta)*radius*d+12*d*d,d,col)
     }
    }
   }else if(i===1){
    for(let k=0;k<5;k++)disk(492+k*19,88-18*Math.sin(k*.63),22,'#e4f1f4');
    r(432,88,225,10,'#e4f1f4')
   }else disk(624-i*46,73+i*6,i===2?31:63,'#fff2ce');
   for(let n=0;n<2;n++)for(let x=298;x<770;){
    const w=10+Math.floor(R()*26),h=13+R()*(n?62:96);
    r(x,194-h,w,h,n?'#13293f':'#35506a');
    for(let a=4;a<w-3;a+=6)for(let b=6;b<h-4;b+=7)if(R()<.38)r(x+a,194-b,3,2,b%3?'#ffe194':'#b5dce7');
    x+=w+1
   }
   if(i===2){
    for(let y=14;y<180;y++){
     const x=676,w=1+(y/39)**2;
     r(x-w,y,w*2,1,y%26<7?'#fff0c7':'#df6541')
    }
    r(664,96,24,6,'#ffefb0')
   }
   for(let n=0;n<330;n++)r(285+R()*478,195+R()*58,2+R()*26,1.6,n%3?'#e2f3ff59':'#ffda8466');
   const shade=g.createLinearGradient(0,0,430,0);
   shade.addColorStop(0,'#0b1e36');shade.addColorStop(.56,'#10233ee6');shade.addColorStop(1,'#13213000');
   r(0,0,430,256,shade);
   t('T O K Y O   B A Y',153,57,16,222,'#f4d8ab');
   t(name,153,123,55,237,'#fff9ef');r(67,175,172,2,'#dbb27b');
   t('KEIYŌ LINE',153,205,17,174,'#f6eddd')
  });
  m.name='keiyo-west-poster';return m
 });
}

// ---------------------------------------------------------------------------
// Finishes of the transfer hall (x 87..151, z −27..−9) and of Keiyo Street.
// Bays along the north wall, west to east, follow the 2026-08-01 station
// map: そば, the JR East 南のりかえ口 (tracks 20〜23), 土産・弁当, the JR
// Central 南のりかえ口 (tracks 14〜19, up a short flight), then the Yaesu
// South gates. Bay widths, recess depths, gate counts, poster spacing, the
// ceiling fittings and the band positions are model estimates.
const hallZ=-27,southZ=-9;
function hallNorth(F,{wall,box,panel,ink,lit}){
 const z=hallZ;
 wall(87,z,92.02,z);
 const k=F.posterRow(87,z,92,z,0,{y:2.0,start:.1});
 F.transferGate(0,z,92,103,'east',{label:'南',en:'South',tracks:'20〜23',ceil:3.555});
 // The third shop faces the Keiyo Street mouth: arriving from the Keiyo
 // Line a bento shop is straight ahead and the JR Central gate is reached
 // past its left side (1rankup.jp/tokyoeki/ke-s.html, t-ke-s-15/16).
 const shops=[[103,107,'soba','そば処','Soba & Udon'],[107,113,'souvenir','土産・弁当','Souvenirs & Bento'],
  [133.5,139.5,'bento','駅弁・おにぎり','Ekiben & Onigiri']];
 for(const [u0,u1,kind,name,en] of shops){
  F.kiosk(0,z,u0,u1,3.2,kind,name,en,3.57);
  // Lid over the slot between the hall ceiling and the kiosk fascia.
  box((u0+u1)/2,3.605,z-.12,u1-u0,.06,.24,0x3a2e24,lit)
 }
 wall(112.98,z,117.02,z);
 F.mapBoard(114.1,1.5,z,0);
 F.exitSign(114.1,2.62,z,0,'→');
 aed(115.45,1.3,z,{box,panel,ink,lit});
 F.hoseCabinet(116.35,.6,z,0);
 F.transferGate(0,z,117,131,'central',{label:'南',en:'South',lines:'東海道・山陽新幹線',
  linesEn:'Tokaido / Sanyo Shinkansen',tracks:'14〜19',steps:7,ceil:3.555});
 wall(130.98,z,133.52,z);wall(139.48,z,151,z);
 F.posterRow(139.5,z,151,z,0,{y:2.0,start:.3,first:k})
}
// Wall-mounted AED cabinet. Original pictogram, not a product image.
function aed(x,y,z,{box,panel,ink,lit}){
 const tex=ink(256,320,(g,r,t)=>{
  r(0,0,256,320,'#f7f7f3');r(0,0,256,52,'#d7232b');t('AED',128,27,38,200,'#ffffff');
  g.fillStyle='#d7232b';g.beginPath();g.moveTo(128,262);
  g.bezierCurveTo(30,190,50,98,128,136);g.bezierCurveTo(206,98,226,190,128,262);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(142,140);g.lineTo(104,200);g.lineTo(128,200);
  g.lineTo(114,248);g.lineTo(154,182);g.lineTo(130,182);g.closePath();g.fill();
  t('自動体外式除細動器',128,296,19,236,'#3b3b3b')
 });
 box(x,y,z+.09,.44,.54,.18,0xf1f1ec,lit);
 panel(x,y,z+.185,.40,.50,0,0xffffff,tex);
 box(x,y+.29,z+.09,.46,.03,.2,0xd7232b,lit)
}
// South wall: poster cases, vending machines well away from the walked
// line (z −15.2) and from the Keiyo turn (opening x 133.2..142.8).
function hallSouth(F){
 const z=southZ;
 const k=F.posterRow(88,z,128,z,PI,{y:2.0,first:40});
 F.vending(130,z,PI,3);
 F.posterRow(143,z,149.6,z,PI,{y:2.0,first:k})
}
// Warm panelled ceiling, rows of downlights, two light troughs and lowered
// soffits with cove lighting along the plain wall segments. Rows avoid the
// post tops (z −22.5, −11.1) and every hanger rod.
function hallCeiling(F,{box,lit}){
 const y=3.555;
 F.ceilingPanels(87,151,hallZ,southZ,y,'warm');
 // Riser closing the step up to the 3.57 cap of the passage west of x 87.
 box(87,(y+3.57)/2,(hallZ+southZ)/2,.03,3.57-y,southZ-hallZ,0xc9c0b0,lit);
 for(const [a,b] of [[87,92],[113,117],[131,133.5],[139.5,151]])F.soffit(a,b,hallZ,hallZ+1.3,3.2,y+.005,tone.soffit,'s');
 for(const [a,b] of [[87,X-width],[X+width,151]])F.soffit(a,b,southZ-1.3,southZ,3.2,y+.005,tone.soffit,'n');
 F.soffit(149.7,151,hallZ+1.3,southZ-1.3,3.2,y+.005,tone.soffit,'w');
 for(const z of [-24.4,-20.5,-18.4,-16.3,-14.2,-12.2])F.downlights(87,151,z-.5,z+.5,y,1.8);
 for(const z of [-21.5,-13.2])F.troughs(87,z,151,z,y,{len:2.4,pitch:4.8,start:1.2})
}
// Black bands across the passage, read walking east, each just before its
// gate (the JR East band in frame 7 of the owner's video hangs over the gate
// zone). The backs point the other way to the Marunouchi South gate.
function hallBands(F,ink){
 const back=F.bandTex('丸の内南口','Marunouchi South Exit','中央通路・北通路','Central / North Passage','↑','↑');
 const front=(jp,en,accent)=>ink(2048,240,(g,r,t)=>{
  r(0,0,2048,240,'#1b1e22');r(0,226,2048,14,accent);
  t('↑',100,118,150,160,'#ffffff');
  t('新幹線 南のりかえ口',580,84,94,800,'#ffffff');
  t('Shinkansen South Transfer',580,178,44,800,'#e4e6e8');
  r(1020,30,3,176,'#5a6066');
  t(jp,1536,78,46,960,'#ffffff');t(en,1536,166,28,960,'#e4e6e8')
 });
 F.band(91.6,-18,-H,14,2.75,3.57,front('東北・山形・秋田・北海道・上越・北陸（長野経由）新幹線のりば',
  'Tōhoku · Yamagata · Akita · Hokkaidō · Jōetsu · Hokuriku (via Nagano) Shinkansen Tracks','#1f8a4c'),back);
 F.band(112.4,-18,-H,14,2.75,3.57,front('東海道・山陽新幹線のりば','Tōkaidō · Sanyō Shinkansen Tracks','#1b84cd'),back)
}
// White-clad round columns. The north row nearest each gate carries a
// wrapped operator sign, after the columns in frames 8–9 of the owner's
// video (white shafts, blue JR Central sign). The shaded jrSouth post stays
// inside for collision; the cladding is visual only.
function cladPosts({quad,ink,lit}){
 const n=28,r=.475,white=0xffffff;
 const wrap=op=>{
  const [c,lines,en,tracks]=op==='central'?['#1b84cd','東海道・山陽新幹線','Tōkaidō · Sanyō Shinkansen','14〜19']:['#1f8a4c','東北・上越・北陸新幹線','Tōhoku · Jōetsu · Hokuriku Shinkansen','20〜23'];
  return ink(1536,512,(g,r_,t)=>{
   r_(0,0,1536,512,c);r_(0,0,1536,6,'#ffffff66');r_(0,506,1536,6,'#ffffff66');
   for(let k=0;k<3;k++){
    const x=256+k*512;
    t('新幹線',x,78,74,440,'#ffffff');t('南のりかえ口',x,160,62,470,'#ffffff');
    t('Shinkansen South Transfer',x,228,30,470,'#eaf3ff');
    r_(x-180,262,360,3,'#ffffff99');
    t(lines,x,318,40,470,'#ffffff');t(en,x,372,24,470,'#eaf3ff');
    t('のりば '+tracks+'　Tracks '+tracks,x,448,34,470,'#ffffff')
   }
  })
 };
 const signs={east:wrap('east'),central:wrap('central')};
 for(const x of [89,98,107,116,125])for(const z of [-22.5,-11.1]){
  const op=z===-22.5&&(x===98||x===125)?(x===98?'east':'central'):null;
  for(let i=0;i<n;i++){
   const a=2*PI*i/n,b=2*PI*(i+1)/n,p=(j,h,rr=r)=>[x+rr*Math.sin(j),h,z+rr*Math.cos(j)];
   quad(p(a,0),p(b,0),p(b,3.58),p(a,3.58),0xf1eee6,lit);
   if(op)quad(p(a,2.1,r+.009),p(b,2.1,r+.009),p(b,3.4,r+.009),p(a,3.4,r+.009),white,signs[op],1/n,1,i/n,0)
  }
 }
}
// Keiyo Street 1F: white panelled ceiling with troughs along the street, a
// lowered soffit over the shop side and a poster row on the plain west wall.
function streetFinish(F){
 const y=3.555,first=descents[0];
 F.ceilingPanels(X-width,X+width,southZ,first,y,'white');
 for(const s of [-1,1])F.troughs(X+2.1*s,southZ,X+2.1*s,first,y,{len:2.4,pitch:3.6,start:.6});
 F.soffit(X+3.3,X+width,southZ,first,3.25,y+.005,tone.soffit,'w');
 F.posterRow(X-width+.15,1.1,X-width+.15,10.9,H,{y:2.0,first:60})
}
// First descent: stone-surrounded black sign cases on the closed west wall
// and a green lit information panel, after frame 14 of the owner's video.
// Lettering is original. The dark band under the ceiling follows the slope.
function descentFinish(F,{box,panel,quad,ink,lit},y){
 const u=X+westFace,a=descents[0],b=a+run,white=0xffffff;
 const stone=ink(256,256,(g,r,t,R)=>{
  r(0,0,256,256,'#5b5047');
  for(let k=0;k<5000;k++)r(R()*256,R()*256,1+R()*2,1+R()*2,k%3?'#3f362f':'#8c8075')
 });
 const info=ink(1024,480,(g,r,t)=>{
  r(0,0,1024,480,'#17b24a');r(0,0,1024,10,'#0d7d33');r(0,470,1024,10,'#0d7d33');
  t('京葉線・武蔵野線 のりば',512,118,80,940,'#ffffff');
  t('動く歩道では手すりにおつかまりください',512,232,50,940,'#ffffff');
  t('Keiyō Line  /  Musashino Line  —  moving walkways ahead',512,330,34,940,'#eafff0');
  t('Please hold the handrail on the moving walkways',512,416,30,940,'#eafff0')
 });
 const bay=ink(768,256,(g,r,t,R)=>{
  const sky=g.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#0f2a55');sky.addColorStop(.72,'#7fb6c9');sky.addColorStop(1,'#2f6f82');
  r(0,0,768,256,sky);
  for(let n=0;n<60;n++)r(R()*768,R()*120,1.5,1.5,'#fff6cd');
  g.fillStyle='#fff2ce';g.beginPath();g.arc(600,70,34,0,2*PI);g.fill();
  for(let x=0;x<768;){const w=8+Math.floor(R()*22),h=20+R()*70;r(x,196-h,w,h,'#17304a');x+=w+1}
  for(let n=0;n<220;n++)r(R()*768,198+R()*56,2+R()*24,1.5,n%3?'#e2f3ff59':'#ffda8466');
  r(0,0,290,256,'#0b1e36cc');t('ベイエリアへ',145,96,46,250,'#fff9ef');
  t('K E I Y Ō   L I N E',145,160,20,250,'#f4d8ab');r(40,190,210,2,'#dbb27b')
 });
 quad([u+.012,y(a)+3.05,a],[u+.012,y(b)+3.05,b],[u+.012,y(b)+3.57,b],[u+.012,y(a)+3.57,a],0x7b6b59,lit);
 for(const [z,tex,w,h] of [[23.5,info,2.3,1.08],[27.6,bay,2.1,.7]]){
  const yc=y(z)+2.05;
  box(u+.06,yc,z,.12,h+.56,w+.56,white,stone,.5,.5);
  box(u+.15,yc,z,.06,h+.14,w+.14,0x141619,lit);
  panel(u+.185,yc,z,w,h,H,white,tex)
 }
}

// Reuse the marble, floor, ceiling, paving and signs of the adjoining passage.
export function transferHall(scene,{box,block,quad,beam,side,panel,ink,board,wall,post,hang,
 horizontal,shell,lamp,tactile,pad,floor,ceiling,greyTile,lit,white,black,steel}){
 const red=0xc92139,way='#cc173b',up=board('出口・のりかえ　連絡通路','Passageway to Exit & Transfer','↑',false,'#288651');
 const onward=board('京葉線（武蔵野線）','Keiyō Line   /   Musashino Line','↑',false,way);
 const mai=board('京葉線　舞浜・蘇我方面','Keiyō Line   for Maihama & Soga','↑',false,way);
 const down=board('京葉線のりば　武蔵野線','Keiyō Line   /   Musashino Line','↘',false,way);
 const turn=board('京葉線　舞浜方面','Keiyō Line   for Maihama','→',false,way);
 const west=board('丸の内南口・中央通路','Marunouchi South / Central Passage','↑',true);
 const F=finishKit({box,panel,quad,beam,ink,block,lit});
 shell(87,151,-27,-9,false);
 wall(87,-9,X-width,-9);wall(X+width,-9,151,-9);wall(151,-27,151,-9);
 hallNorth(F,{wall,box,panel,ink,lit});
 hallSouth(F);
 hallCeiling(F,{box,lit});
 hallBands(F,ink);
 cladPosts({quad,ink,lit});
 for(let x=89;x<134;x+=9)for(const z of [-22.5,-11.1])post(x,z,.46);
 for(const [x,num,jp,en] of [[63,'7・8','上野東京ライン','Ueno-Tokyo Line'],[79,'9・10','東海道線','Tokaido Line']]){
  hang(x,-23,0,4.25,2.72,board(num+'　'+jp,en,'',false,'#ef8721'))
 }
 tactile(84,-15.2,X+2.46,-15.2);pad(X+2.46,-15.2);
 horizontal(15.3,X+2,-16.73,-16.54,.013,red);
 horizontal(X+1.84,X+2.03,-16.54,-9,.013,red);
 tactile(X+2.46,-15.2,X+2.46,-9);
 for(const x of [31,52,75,95,116,132]){
  hang(x,-17.65,-H,4.7,2.8,x===132?turn:onward);
  side(x+.07,2.8,-17.65,4.7,.895,H,white,west)
 }
 // The Yaesu gate line is the eastern limit, not a shortcut to B2.
 const yaesu=board('八重洲南口','Yaesu South Exit','↑',true);
 hang(148,-17.9,-H,5.25,2.8,yaesu);
 for(let n=-4;n<=4;n++){
  const z=-18+n*1.39;
  box(150.2,.49,z,1.54,.98,.34,steel);
  box(150.2,.99,z,1.57,.095,.36,black);
  box(149.42,.56,z,.09,.91,.34,0x759d42);
  box(149.72,1.05,z,.25,.023,.21,0x58b6e1);
  if(n<4)box(150,.6,z+.7,.09,.39,1.1,0x334039)
 }
 // Wide tiled gallery, two down flights, three independent moving walks.
 const y=z=>transferFloor(X,z),first=descents[0],foot=first+run;
 const tiles=ink(384,384,(g,r,t,R)=>{
  r(0,0,384,384,'#908976');
  for(let i=0;i<24;i++)for(let j=0;j<12;j++){
   const f=189+Math.floor(R()*12);
   r(i*16+.6,j*32+.5,15.1,31,'rgb('+f+','+(f-5)+','+(f-20)+')');
   r(i*16+.6,j*32+.5,1,30,'#fffbdd45')
  }
 });
 const streetFloor=ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#92795c');
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const n=202+Math.floor(R()*19);
   r(i*64+(j%2)*32,j*32,63,31,'rgb('+n+','+(n-25)+','+(n-57)+')')
  }
 });
 function span(a,b,w){
  const A=y(a),B=y(b),d=b-a;
  function strip(l,r,h,col,mat=lit,u=1,v=1){
   quad([X+l,B+h,b],[X+r,B+h,b],[X+r,A+h,a],[X+l,A+h,a],col,mat,u,v)
  }
  if(A===B){
   if(b===first)strip(-w,w,0,white,streetFloor,2*w/3.9,d/3.9);
   else strip(-w,w,0,white,floor,2*w/5.6,d/5.6)
  }
  strip(-w,w,3.57,white,ceiling,2*w/3.6,d/3.6);
  for(const s of [-1,1]){
   const u=X+(a===first&&s<0?westFace:w*s);
   const skirt=a===first?.14:0;
   const westGallery=a===foot&&s<0;
   quad([u,A-skirt,a],[u,B-skirt,b],[u,B+3.57,b],[u,A+3.57,a],westGallery?0xf0e6d1:white,a===first?tiles:westGallery?lit:greyTile,d/4,1);
   if(westGallery){
    for(const [h,c,t] of [[.08,0x51473d,.16],[1.29,0xad937a,.15],[2.52,0x71523c,.095],[2.58,0xb28c53,.024]])
     box(u+.014,A+h,(a+b)/2,.03,t,d,c,lit);
    // Shallow soffit on the closed side, carried on the wall above the rail.
    box(u+.68,A+3.365,(a+b)/2,1.36,.39,d,0xe8e4d8,lit);
    box(u+1.14,A+3.155,(a+b)/2,.18,.03,d,0xfffce6,lit)
   }else if(a!==first)for(const [h,c,t] of [[.12,black,.21],[2.52,red,.105],[2.4,0xe79434,.041],[3.2,steel,.07]]){
    const p=u-s*.018;
    quad([p,A+h,a],[p,B+h,b],[p,B+h+t,b],[p,A+h+t,a],c,lit)
   }
   if(!westGallery&&b!==first)strip(s*w-.32*s,s*w-.62*s,3.53,0x868781);
   if(b!==first)for(let i=0;i<d-.3;i+=3.15){
    const z=a+i+.12,q=Math.min(z+2.8,b-.04);
    const ax=X+2.1*s;
    quad([ax-.15,y(z)+3.51,z],[ax+.15,y(z)+3.51,z],[ax+.15,y(q)+3.51,q],[ax-.15,y(q)+3.51,q],0xfffeef,lit);
   }
  }
  if(A===B){
   if(a===foot){
    const t=(u,v,l,r)=>tactile(X+u,v,X+l,r,.32,A+.012);
    t(3.65,a,3.44,a+3);t(3.44,a+3,3.44,b-3);t(3.44,b-3,2.46,b)
   }else if(b===first){
    strip(1.84,2.03,.021,red);tactile(X+2.46,a,X+2.46,b-3);
    tactile(X+2.46,b-3,X+3.65,b-1.1);tactile(X+3.65,b-1.1,X+3.65,b)
   }else{
    strip(1.84,2.03,.021,red);
    tactile(X+2.46,a,X+2.46,b,.32,A+.012)
   }
  }
 }
 // Both scenes draw the same lower flight and landing past this cut.
 const breaks=[-9,descents[0],descents[0]+run,descents[1]];
 for(let i=1;i<breaks.length;i++)span(breaks[i-1],breaks[i],width);
 // The west wall closes the former second stair, including both ends.
 block(X+(westFace-width)/2,(first+foot)/2,width+westFace,run);
 for(const z of [first,foot]){
  const x=X+(westFace-width)/2;
  side(x,y(z)+1.785,z,width+westFace,3.57,z===first?PI:0,white,tiles)
 }
 for(const dx of lastRails)block(X+dx,descents[1]+run/2,.15,run+.52);
 const info=(z,sign,back=up,w=4.68)=>{
  const h=y(z)+2.83;
  box(X,h,z,w+.08,.19*w+.06,.12,black);
  for(const s of [-1,1]){
   side(X,h,z+s*.074,w,.19*w,s<0?PI:0,white,s<0?sign:back);
   box(X+s*w*.4,h+.45,z,.036,.57,.035,steel)
  }
 };
 for(const z of [-4,106,169,242])info(z,z===-4?mai:z===242?down:onward);
 for(const [z,w,b,m] of [[foot+4,7.94,1.01,shinkansen(ink)],[first-4.4,6.61,.78,keiyoStreetBoard(ink)]]){
  const h=y(z)+2.96;
  box(X,h,z,w+.10,b+.09,.19,black);
  side(X,h,z+.103,w,b,0,white,m);
  side(X,h,z-.103,w,b,PI,white,mai);
  for(const s of [-1,1])box(X+s*w*.406,y(z)+3.43,z,.055,.28,.052,steel)
 }
 gransta({box,block,side,ink,post,lit,white,black,steel});
 streetFinish(F);
 descentFinish(F,{box,panel,quad,ink,lit},y);
 // Backlit poster cases, pilasters and close-spaced soffit lamps.
 const posters=['舞浜','海浜幕張','東京','蘇我'].map((name,i)=>ink(448,256,(g,r,t)=>{
  r(0,0,448,256,['#427783','#537fa2','#326667','#856355'][i]);
  for(let k=0;k<28;k++){
   const h=8+(k*29+i*37)%69;
   r(k*16,228-h,14,h,'#26384a');r(k*16+3,234-h,7,4,'#e8c993')
  }
  r(0,228,448,28,'#cadad3');t(name,224,78,61,322,'#fff');t('KEIYŌ LINE',224,135,19,300,'#eee');
 }));
 const landscapes=westPosters(ink);
 for(let j=0;j<35;j++){
  const z=36+j*6.18;
  const x=X+4.52,base=y(z),west=X-width;
  box(x,base+1.76,z,.55,3.52,.53,0xc9bb9e);block(x,z,.55,.53);
  box(x+.12,base+1.64,z+3,.19,1.55,2.59,0x393732);
  side(x+.017,base+1.64,z+3,2.39,1.33,-H,white,posters[(j+2)%4]);
  box(x,base+2.46,z+3,.24,.075,2.58,0xfff8dd,lit);
  box(x-1.2,base+3.5,z,.23,.07,.23,0xffffee,lit);
  box(west+.03,base+1.58,z,.066,3.16,.72,0xd8cdb7,lit);
  const h=base+2.04;
  box(west+.055,h,z+3,.13,1.74,4.38,0x78532f,lit);
  side(west+.128,h,z+3,4.32,1.68,H,0xb39261);
  side(west+.138,h,z+3,4.02,1.43,H,0x584937);
  side(west+.145,h,z+3,3.96,1.37,H,0xe0d7bc);
  side(west+.154,h,z+3,3.84,1.28,H,white,landscapes[j%4]);
  box(west+.14,base+2.94,z+3,.24,.046,4.32,0xfff5d8,lit)
 }
 const oak=ink(512,128,(g,r,t,R)=>{
  const wood=g.createLinearGradient(0,0,0,128);
  wood.addColorStop(0,'#8e4923');wood.addColorStop(.13,'#c0783b');
  wood.addColorStop(.89,'#ae5e29');wood.addColorStop(1,'#8a4a27');
  r(0,0,512,128,wood);
  for(let i=0;i<1100;i++)r(R()*512,R()*128,2+R()*24,1,i%2?'#55280b10':'#ffddad1a');
  r(0,0,2,128,'#854720')
 });
 const rib=lanes.map(()=>ink(128,128,(g,r)=>{
  r(0,0,128,128,'#454847');
  for(let i=0;i<128;i+=4)r(i,0,1,128,'#727679');
  r(0,0,128,4,'#191d1e');r(0,4,128,2,'#b8b8a7');
  for(const i of [1,123])r(i,0,4,128,'#e7bb46')
 }));
 scene.userData.moveWalks=t=>rib.forEach((m,i)=>{m.map.offset.y=t*lanes[i].speed*.86/.4%1});
 const signals=['↑',''].map((mark,i)=>ink(144,80,(g,r,t)=>{
  r(0,0,144,80,'#191c20');
  if(i){g.fillStyle='#ed4a31';g.beginPath();g.arc(72,40,31,0,2*PI);g.fill();r(49,35,46,10,'#fff')}
  else t(mark,72,42,71,116,'#53e479')
 }));
 for(const [a,b,stairs] of banks){
  if(a===descents[1])continue;
  const axis=stairs?X:X+walkwayOffset;
  for(const off of firstRails){
   const x=axis+off;
   const closed=!stairs&&off===firstRails[0];
   const outside=!stairs&&off===firstRails[3];
   if(closed){
    // Steel infill from the tile to the outer skin. No slot for a walker.
    const wallX=X-width,gap=x-.1-wallX;
    block((wallX+x+.1)/2,(a+b)/2,x+.1-wallX,b-a+.86);
    box(wallX+gap/2,y(a)+.51,(a+b)/2,gap,1.01,b-a+.4,steel,lit);
    const cap=x-.06-wallX;
    box(wallX+cap/2,y(a)+1.026,(a+b)/2,cap,.022,b-a+.39,0xe0e4e5,lit)
   }else block(x,(a+b)/2,stairs?.225:.2,b-a+(stairs?1:.86));
   for(const s of [-1,1]){
    const u=x+s*.07;
    quad([u,y(a)+.08,a],[u,y(b)+.08,b],[u,y(b)+.92,b],[u,y(a)+.92,a],0x515860,lit);
    for(const v of [.24,.78,.91])beam([u,y(a)+v,a],[u,y(b)+v,b],.014,steel)
   }
   for(const [h,size,col] of [[.13,.17,steel],[.928,.154,0xb6c3c5],[1,.11,0x1b3a7e]]){
    beam([x,y(a)+h,a],[x,y(b)+h,b],size,col)
   }
   if(outside){
    const Y=y(a);
    const u=x+.087;
    quad([u,Y+.161,b],[u,Y+.161,a],[u,Y+.865,a],[u,Y+.865,b],white,oak,28);
    box(x+.08,Y+.115,(a+b)/2,.04,.106,b-a,0x939da0,lit);
    box(x+.08,Y+.882,(a+b)/2,.04,.049,b-a,0xdde0db,lit)
   }
   for(const z of [a,b]){
    if(stairs){
     // Stainless return ends. A blue handrail curls down to the sill.
     const s=z===b?1:-1,Y=y(z);
     box(x,Y+.44,z+.158*s,.221,.85,.38,steel,lit);
     box(x,Y+.56,z+.355*s,.172,.41,.021,0x525b64,lit);
     box(x,Y+.71,z+.37*s,.145,.071,.012,0xf1c353,lit);
     const curve=(dx,i)=>[x+dx,Y+.61+.392*Math.cos(i*PI/11),z+s*(.124+.385*Math.sin(i*PI/11))];
     for(let j=0;j<11;j++){
      quad(curve(-.087,j),curve(.087,j),curve(.087,j+1),curve(-.087,j+1),j<8?0x193d87:0x293342,lit);
      for(const d of [-1,1])quad([x+d*.085,Y+.61,z],curve(d*.085,j),curve(d*.085,j+1),[x+d*.085,Y+.61,z],steel,lit)
     }
     beam([x,Y+1,z],[x,Y+1,z+.137*s],.134,0x1b3a7e);
     continue
    }
    // The blue handrail curls down into a brushed metal newel.
    const s=z===b?1:-1,Y=y(z);
    box(x,Y+.31,z+.084*s,.18,.53,.168,steel,lit);
    const arc=(dx,j,r)=>[x+dx,Y+.64+r*Math.cos(j*PI/14),z+s*r*Math.sin(j*PI/14)];
    for(let j=0;j<14;j++){
     quad(arc(-.088,j,.41),arc(.088,j,.41),arc(.088,j+1,.41),arc(-.088,j+1,.41),0x1b3a7e,lit);
     for(const d of [-1,1]){
      const p=d*.089;
      quad(arc(p,j,.41),arc(p,j,.34),arc(p,j+1,.34),arc(p,j+1,.41),steel,lit);
      quad(arc(p,j,.34),arc(p,j,0),arc(p,j+1,0),arc(p,j+1,.34),outside&&d>0?0xb56a31:0x535e64,lit)
     }
    }
   }
  }
  if(stairs){
   const edge=X+2.86,right=X+width;
   quad([X+westFace,y(b)-.11,b],[edge,y(b)-.11,b],[edge,y(a)-.11,a],[X+westFace,y(a)-.11,a],0x47505c,lit);
   for(let i=0;i<32;i++){
    const z=a+(i+.5)*run/32,h=y(z),tip=z+run/64;
    box((edge+right)/2,h-.102,z,right-edge,.204,run/32+.002,0xa09a82,lit);
    horizontal(edge,right,z-run/64,tip,h+.003,0xe5dbbe);
    horizontal(edge,right,tip-.066,tip-.01,h+.006,0x625d53);
    for(const {offset} of lanes){
     const x=X+offset;
     box(x,h-.10,z,1.79,.2,run/32+.003,0x222627,lit);
     horizontal(x-.865,x+.865,z-run/64,tip,h+.006,white,rib[0]);
     horizontal(x-.856,x+.856,tip-.023,tip,h+.009,0xdec354)
    }
   }
   for(const z of [a,b]){
    const s=z===a?-1:1,m=z+s*.94;
    horizontal(X-2.88,X+2.88,z,z+s*.73,y(z)+.018,steel);
    for(const {offset} of lanes)horizontal(X+offset-.79,X+offset+.79,z,z+s*.72,y(z)+.024,0x85898b);
    horizontal(X-2.88,right-.10,m-.19,m+.19,y(z)+.028,0xe3b931)
   }
   beam([right-.12,y(a)+.92,a],[right-.12,y(b)+.92,b],.064,steel)
  }else{
   for(const z of [a-.93,b+.93])horizontal(axis-2.85,axis+2.85,z-.2,z+.2,y(a)+.018,0xebc541);
   for(let i=0;i<3;i++){
    const x=axis+lanes[i].offset;
    horizontal(x-.86,x+.86,a,b,y(a)+.035,white,rib[i],1,length/.4);
    for(const s of [-1,1]){
     const z=s===1?b+.62:a-.62;
     box(x,y(z)+2.69,z,.98,.53,.138,black);
     for(const d of [-1,1])box(x+d*.34,y(z)+3.25,z,.026,.65,.026,steel);
     side(x,y(z)+2.69,z+s*.077,.91,.45,s>0?0:PI,white,signals[Number(lanes[i].speed===s)])
    }
    for(const p of [a,b]){
     const sign=p===a?-1:1,h=y(p);
     horizontal(x-.86,x+.86,p-.36,p+.36,h+.052,0x858b8e);
     horizontal(x-.81,x+.81,p-.31,p+.31,h+.057,0x484f52);
     for(let k=-2;k<=2;k++)horizontal(x+k*.26-.006,x+k*.26+.006,p-.30,p+.30,h+.061,0x767e81);
     horizontal(x-.81,x+.81,p-sign*.32,p-sign*.27,h+.064,0xb8b5a3)
    }
   }
  }
 }
}

function gransta({box,block,side,ink,post,lit,white,black,steel}){
 // Gransta Tokyo 1F, August 2026 station plan and Gransta guide p.9.
 // The guide leaves the old western shop sites unlabelled. Use plain
 // panels on this side. Storefronts and dimensions are illustrative.
 const fascia=ink(960,160,(g,r,t)=>{
  r(0,0,960,160,'#392e26');
  for(let j=0;j<960;j+=11)r(j,0,2,160,'#4e3f31');
  t('GRANSTA TOKYO',480,53,78,840,'#fffdf4');
  t('グランスタ東京　京葉ストリートエリア',480,125,34,846,'#f9e3bf')
 });
 const display=ink(320,540,(g,r,t)=>{
  r(0,0,320,540,'#282925');r(8,8,304,524,'#646660');r(11,11,298,518,'#131b1f');
  r(20,20,280,500,'#fafaf6');r(227,20,73,53,'#222428');t('1F',264,47,33,65,'#fff');
  const colors=['#008fc8','#66b94a','#f0572e','#d72534','#66b94a','#ffb320','#de2238'];
  g.lineCap='round';g.lineWidth=21;
  for(const s of [-1,1])for(let j=0;j<7;j++){
   const x=160+(j-3)*27,h=[16,41,67,51,67,41,16][j];
   g.strokeStyle=colors[s<0?j:6-j];g.beginPath();
   g.moveTo(x,213+s*15);g.lineTo(x,213+s*h);g.stroke()
  }
  t('GRANSTA',160,327,39,211);t('TOKYO',160,362,21,132);
  r(65,414,190,2,'#c6bbb0');
  t('京葉ストリートエリア',160,454,22,240)
 });
 const wood=ink(512,768,(g,r,t,R)=>{
  r(0,0,512,768,'#72513d');
  for(let j=0;j<16;j++){
   const x=j*32;
   r(x,0,30,768,['#815640','#9e7456','#bd9676','#704738','#aa805d'][Math.floor(5*R())]);
   for(let i=0;i<48;i++)r(x+R()*30,R()*768,1+R(),R()*435,'#fff0c21a');
   r(x,0,2,768,'#ffe3b973');r(x+28,0,4,768,'#201e1a77')
  }
  const shade=g.createLinearGradient(0,0,0,768);
  shade.addColorStop(0,'#321d0eaa');shade.addColorStop(.32,'#ffddac12');shade.addColorStop(1,'#321d0e66');
  r(0,0,512,768,shade)
 });
 // The return stays clear of all three belts.
 const shopWidth=width-2.34,shopX=X-width+shopWidth/2;
 box(shopX,1.775,13.04,shopWidth,3.55,4,0x634c3e,lit);
 block(shopX,13.04,shopWidth,4);
 for(const s of [-1,1]){
  const z=13.04+s*2.01,a=s===1?0:PI;
  side(shopX,1.775,z,shopWidth,3.55,a,white,wood);
  side(shopX,2.61,z+s*.013,shopWidth,.52,a,white,fascia);
  box(shopX,1.35,z+s*.026,1.12,1.88,.05,black);
  side(shopX,1.35,z+s*.056,1.08,1.84,a,white,display);
  box(shopX,.07,z,shopWidth,.14,.035,steel)
 }
 side(X-2.329,1.775,13.04,4,3.55,H,white,wood);
 side(X-2.316,2.61,13.04,4,.52,H,white,fascia);
 const panels=ink(768,352,(g,r)=>{
  const wash=g.createLinearGradient(0,0,0,352);
  wash.addColorStop(0,'#a69f96');wash.addColorStop(.24,'#f1eee6');wash.addColorStop(1,'#d2cbc2');
  r(0,0,768,352,wash);
  for(let i=0;i<768;i+=96)r(i,0,1.6,352,'#ada79f');
  r(0,0,768,54,'#514036');r(0,54,768,4,'#fff2d4');r(0,335,768,17,'#675c55')
 });
 for(const s of [-1,1]){
  const a=X+s*(width-.15);
  side(a,1.77,-4.18,9.6,3.54,-H*s,white,panels);
  if(s<0)side(a,1.77,5.83,10.4,3.54,H,white,panels);
  for(const z of [.45,10.92]){
   if(z===10.92&&s<0)continue;
   const x=X+s*3.74;
   post(x,z,.43);
   box(x,1.78,z,1.14,3.56,1.14,0x684937,lit);block(x,z,1.14,1.14);
   side(x-.58*s,1.78,z,1.14,3.56,-s*H,white,wood);
   for(const k of [-1,1]){
    box(x,1.64,z+.58*k,1.16,2.79,.07,black);
    side(x,1.64,z+.623*k,.89,1.48,k===1?0:PI,white,display)
   }
  }
 }
 // East side, from the escalator towards the Yaesu South ticket gates.
 // Signs and shelf fronts are inset into the wall margin. Nothing
 // projects past the walk clearance or across the tactile strip.
 const deliX=X+width-.15;
 const convenience=ink(960,168,(g,r,t)=>{
  r(0,0,960,168,'#fffef8');
  r(0,146,960,15,'#72b338');r(0,161,960,7,'#157545');
  t('New',131,74,95,201,'#90be29');t('Days',330,74,95,210,'#008443');
  t('+',489,79,52,48);t('HANAGATAYA',722,79,55,385,'#4b3b36')
 });
 const groceries=ink(720,360,(g,r,t,R)=>{
  r(0,0,720,360,'#5d564e');
  for(let j=0;j<4;j++){
   const y=90*j;
   for(let k=0;k<18;k++){
    const x=k*40,c=['#8a582d','#78a178','#e7c285','#b63e42','#6296b1','#eae5d7'][Math.floor(R()*6)];
    r(x+2,y+12,34,62,c);r(x+7,y+22,24,28,'#fff9e5');r(x+10,y+29,18,4,c);r(x+10,y+37,12,4,c);
    if(j===0)r(x+12,y+2,13,10,c)
   }
   r(0,y+74,720,12,'#f5ecdb');
   for(let x=9;x<720;x+=80)r(x,y+76,40,7,'#b69a60')
  }
 });

 // One shallow counter per bay, with different back walls and stock.
 const stalls=[
  [16.34,19.52,'Bütz SANDWICH','sandwich','#785743','#fffaf0'],
  [13.28,16.34,'sakana bacca','seafood','#f6f2e6','#173959'],
  [10.92,13.28,'魚力海鮮寿司','sushi','#323539','#ffe8cb'],
  [8.58,10.92,'デイジイ東京','bakery','#906c50','#fffce6'],
  [6.24,8.58,'東京ミルクチーズ工場','sweets','#24425c','#fffaf0']
 ];
 for(const [a,b,label,kind,wallColor,titleColor] of stalls){
  const z=(a+b)/2,w=b-a;
  const sandwich=kind==='sandwich';
  const backdrop=ink(512,512,(g,r,t,R)=>{
   r(0,0,512,512,wallColor);
   for(let x=0;x<512;x+=26)r(x,0,2,512,'#14182022');
   for(let i=0;i<930;i++)r(R()*512,R()*512,1,24,'#fff3e41a');
   r(0,0,512,65,'#252324');r(0,66,512,6,'#ffebbb');
   if(kind==='seafood'){
    t('Tokyo Seafood Shop',230,112,33,397,titleColor);
    r(45,158,221,174,'#0b4687');t('sakana',156,201,48,164,'#fff');
    t('bacca',156,247,48,157,'#fff');r(86,279,139,4,'#fff');r(86,289,139,4,'#fff')
   }else{
    t(label,256,131,47,446,titleColor);
    r(44,185,173,106,'#231f1c88');
    for(let j=0;j<4;j++){
     r(53+j*41,201,34,51,['#cfa87c','#ebd4b1','#e1a36a','#e9cfa6'][j]);
     r(53+j*41,260,24,5,'#fffce6')
    }
   }
   r(302,169,175,129,'#252725');
   for(let y=189;y<280;y+=16){
    r(317,y,77+35*R(),4,'#eee7d0');r(437,y,29,4,'#ead8bd')
   }
  });
  const caseFront=ink(480,198,(g,r,t,R)=>{
   r(0,0,480,198,'#262829');
   r(0,128,480,70,wallColor);
   for(let y=134;y<198;y+=15)r(0,y,480,2,'#1418202e');
   for(const y of [8,69]){
    for(let x=6;x<468;x+=47){
     r(x,y,43,42,sandwich?'#f8ebcf':'#ebe5d7');
     const fill=['#f19552','#af4532','#f8cb69','#c58045'][Math.floor(4*R())];
     if(kind==='bakery'||kind==='sweets'){
      r(x+2,y+1,39,40,kind==='bakery'?'#cd8749':'#84a3b7');r(x+7,y+12,29,13,'#f6eddc')
     }else for(let i=0;i<3;i++){
      if(sandwich)r(x+3,y+10+7*i,36,6,i===1?'#75a443':fill);
      else r(x+4+12*i,y+5,10,32,i===2?'#96a951':fill)
     }
     r(x+9,y+49,27,6,'#fff2da')
    }
    r(0,y+41,480,4,'#dfc18d')
   }
   const glass=g.createLinearGradient(0,0,480,175);
   glass.addColorStop(0,'#d0eefe14');glass.addColorStop(.36,'#fffaff47');glass.addColorStop(.38,'#bee7ff1c');
   r(0,0,480,127,glass)
  });
  side(deliX,1.77,z,w,3.54,-H,white,backdrop);
  box(deliX-.04,.69,z,.076,1.38,w,0x342d26,lit);
  side(deliX-.088,.69,z,w-.04,1.37,-H,white,caseFront);
  box(deliX-.07,1.385,z,.088,.034,w,steel,lit);
  box(deliX-.07,3.03,z,.088,.058,w,0xffefd4,lit)
 }
 side(deliX,1.77,3.43,5.62,3.54,-H,0x524739);
 side(deliX-.06,2.81,3.43,5.55,.81,-H,white,convenience);
 side(deliX-.06,1.22,3.43,5.52,2.13,-H,white,groceries);
 for(const z of [.67,2.51,4.35,6.19])box(deliX-.065,1.19,z,.11,2.38,.065,steel);
}
