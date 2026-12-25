// Paid route. JR 1F and Keiyo B2 plans and photo sequence in
// scripts/audit/keiyo-transfer.md. Model distances and levels are estimates.
import {transferDoor,depth,run} from './keiyoLayout.js';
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
export const connection={x:X,z:end,yaw:PI,width:2*width-.25,to:'keiyoGate',transfer:true,
 arrive:[transferDoor.x,transferDoor.z+.82,PI],label:'京葉線のりば　B2'};
export function transferContains(x,z){
 return x>=53&&x<150&&z<=-9&&z>=-27||
  z>=-9&&z<=end+1&&abs(x-X)<=width
}
export function transferFloor(x,z){
 if(abs(x-X)>width)return 0;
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
 if(z<descents[0]+run/2)return '京葉ストリート　1F';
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

// Reuse the marble, floor, ceiling, paving and signs of the adjoining passage.
export function transferHall(scene,{box,block,quad,beam,side,ink,board,wall,post,hang,
 horizontal,shell,lamp,tactile,pad,floor,ceiling,greyTile,lit,white,black,steel}){
 const red=0xc92139,way='#cc173b',up=board('出口・のりかえ　連絡通路','Passageway to Exit & Transfer','↑',false,'#288651');
 const onward=board('京葉線（武蔵野線）','Keiyō Line   /   Musashino Line','↑',false,way);
 const mai=board('京葉線　舞浜・蘇我方面','Keiyō Line   for Maihama & Soga','↑',false,way);
 const down=board('京葉線のりば　武蔵野線','Keiyō Line   /   Musashino Line','↘',false,way);
 const turn=board('京葉線　舞浜方面','Keiyō Line   for Maihama','→',false,way);
 const west=board('丸の内南口・中央通路','Marunouchi South / Central Passage','↑',true);
 shell(87,151,-27,-9);
 wall(87,-27,151,-27);wall(87,-9,X-width,-9);wall(X+width,-9,151,-9);wall(151,-27,151,-9);
 for(let x=84.44;x<150;x+=2.78)for(let z=-11;z> -27;z-=3.35)lamp(x,z);
 for(let x=83.4;x<149;x+=6.74)box(x,3.464,-18,.26,.245,17.99,0xb6b6b1);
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
   if(!westGallery)strip(s*w-.32*s,s*w-.62*s,3.53,0x868781);
   for(let i=0;i<d-.3;i+=3.15){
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
 const street=ink(768,144,(g,r,t)=>{
  r(0,0,768,144,'#232d38');t('KEIYO STREET',384,54,66,690,'#f5ebdb');
  t('京 葉 ス ト リ ー ト',384,114,22,460,'#ffc37e')
 });
 // Ecute's wood portal, metallic round columns and lit stand-alone displays.
 const ad=ink(300,416,(g,r,t)=>{
  r(0,0,300,416,'#f6f0d9');t('京葉ストリート',150,56,29,261);
  for(let j=0;j<4;j++){
   r(16,101+j*72,90,61,['#81aaba','#a79173','#68484b','#947670'][j]);
   for(let i=0;i<3;i++)r(128,106+j*72+14*i,145-i*26,8,'#787672')
  }
 });
 const ecute=ink(768,992,(g,r,t,R)=>{
  r(0,0,768,992,'#c3a27b');
  for(let i=0;i<1300;i++){
   const p=R()*1430;
   g.strokeStyle=i%2?'#694b2421':'#fff3c530';g.lineWidth=R()*4;
   g.beginPath();g.moveTo(0,p-391);g.lineTo(384,p);g.lineTo(768,p-391);g.stroke()
  }
  const shade=g.createLinearGradient(0,0,0,992);
  shade.addColorStop(0,'#5039209c');shade.addColorStop(.34,'#fffff018');shade.addColorStop(1,'#4734294b');
  r(0,0,768,992,shade);
  g.textBaseline='middle';g.textAlign='left';
  for(const [label,x,sz,limit,style] of [['ecute',24,64,158,'italic bold '],['KeiyoStreet',187,102,552,'bold ']]){
   g.font=style+sz+'px Georgia,serif';
   g.fillStyle='#60462c';g.fillText(label,x+5,299,limit);
   g.fillStyle='#fffdf9';g.fillText(label,x,291,limit)
  }
  r(174,418,410,284,'#5b4e42');r(182,426,394,268,'#303837');
  for(const x of [26,592]){
   r(x,405,152,362,'#716151');r(x+5,410,142,352,'#efe5cc');
   t(x===26?'フロアガイド':'ショップ案内',x+76,443,22,132);
   for(let j=0;j<7;j++){
    r(x+14,474+39*j,47,30,['#af6154','#8ca384','#ac8549'][j%3]);
    for(let i=0;i<3;i++)r(x+67,479+39*j+6*i,68-i*7,3,'#796450')
   }
  }
 });
 // A shallow wood return on the left, with enough room to continue
 // straight ahead from any of the three belts.
 const shopWidth=width-2.34,shopX=X-width+shopWidth/2;
 box(shopX,1.775,13.04,shopWidth,3.55,4.0,0xb09170,lit);
 block(shopX,13.04,shopWidth,4);
 side(shopX,1.775,15.052,shopWidth,3.55,0,white,ecute);
 box(shopX,.04,15.056,shopWidth,.08,.02,steel);
 side(X-2.329,1.63,13.04,3.83,2.41,H,0x5a4639);
 for(const z of [12.27,13.82])side(X-2.315,1.63,z,1.17,1.69,H,white,ad);
 for(const s of [-1,1]){
  const a=X+s*(width-.15);
  for(const z of [-4,7,15]){
   if(z===15&&s<0)continue;
   side(a,1.72,z,7.9,3.44,-H*s,0xae936f);
   for(let j=-12;j<=12;j++)side(a-.018*s,1.63,z+.31*j,.026,3.24,-H*s,0x827258);
   side(a-.03*s,2.83,z,5.5,.73,-H*s,white,street);
   if(z===-4)continue;
   for(let j=-2;j<=2;j++){
    side(a-.05*s,1.25,z+j*1.49,1.39,2.32,-H*s,j%2?0x756657:0x392f2b);
    for(const h of [.53,1.07,1.61,2.15]){
     box(a-.08*s,h,z+j*1.49,.13,.065,1.4,0xe5cda7);
     for(let k=-2;k<=2;k++)box(a-.07*s,h+.18,z+j*1.49+.254*k,.082,.27,.19,[0xb49571,0xebb771,0xf9e4ca][(j+k+4)%3])
    }
   }
  }
  for(const z of [.45,10.92]){
   if(z===10.92&&s<0)continue;
   const x=X+s*3.74;
   post(x,z,.43);
   box(x,1.78,z,1.14,3.56,1.14,0xa6835d,lit);block(x,z,1.14,1.14);
   for(const k of [-1,1]){
    box(x,1.64,z+.58*k,1.16,2.79,.07,black);
    side(x,1.64,z+.623*k,.89,1.48,k===1?0:PI,white,ad)
   }
  }
 }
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
