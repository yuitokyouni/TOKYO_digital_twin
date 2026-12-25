// The landing is seen from both jrSouth and the B2 hall. Use one geometry
// and the same lane spacing right down to the last step on both sides.
import {transferDoor,landingEast,depth,run} from './keiyoLayout.js';
import {lastRails,descents,southEnd} from './keiyoTransfer.js';
import {creationGlass} from './keiyoArt.js';
const {PI}=Math,H=PI/2,white=0xffffff,black=0x191c20,steel=0x9da6a8;

// Sweep a closed cross-section around both returns. Separate open beams
// leave triangular slits at every change of angle near the landing.
function handrail(quad,start,foot,top,F,v){
 const w=.056,blue=0x17264b;
 let prev;
 function section(u,y,du,dy){
  const next=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,t])=>[u+t*du,y+t*dy,v+s*w]);
  if(prev)for(let i=0;i<4;i++){
   const j=(i+1)%4;
   quad(prev[i],prev[j],next[j],next[i],blue)
  }
  prev=next
 }
 for(const [u,y,s] of [[start,top,-1],[foot,F,1]]){
  for(let i=0;i<=16;i++){
   const theta=PI*(s<0?16-i:i)/16,sin=s*Math.sin(theta),cos=Math.cos(theta);
   section(u+s*.18+.37*sin,y+.63+.37*cos,w*sin,w*cos)
  }
 }
}

function lineBoard(texture){
 return texture(1536,202,(r,t,g,d,c)=>{
  r(0,0,1536,202,g(0,0,0,202,'#e2e1de','#ffffff','#f7f6f6'));
  r(38,18,166,166,'#141a22');
  c.lineWidth=14;c.lineJoin='round';c.lineCap='round';c.strokeStyle='white';
  c.beginPath();c.moveTo(63,76);c.lineTo(77,76);c.lineTo(145,146);c.lineTo(178,146);c.stroke();
  d(79,48,10,'#fff');r(72,59,14,29,'#fff');
  c.lineWidth=6;c.beginPath();c.moveTo(128,53);c.lineTo(166,91);c.lineTo(141,91);
  c.moveTo(166,91);c.lineTo(166,66);c.stroke();
  r(249,28,35,148,'#ce173d');r(251,31,31,33,'white');t('JE',267,47,21,31);
  t('京葉線',310,72,90,300,'#12171e','left');
  t('（武蔵野線）',580,74,74,394,'#14191e','left');
  r(992,48,42,40,'#e97827');r(995,51,36,34,'#fff');t('JM',1013,69,24,34);
  t('Keiyo Line  (Musashino Line)',308,149,53,724,'#1d2025','left');
  for(const [y,jp,en] of [[43,'新松戸方面','for Shin-Matsudo'],[102,'舞浜・海浜幕張・蘇我方面','for Maihama, Kaihimmakuhari & Soga'],[160,'西船橋・武蔵野線方面','for Nishi-Funabashi & Musashino Line']]){
   t(jp,1098,y-9,25,411,'#1b2227','left');t(en,1098,y+15,18,411,'#333a40','left')
  }
 })
}
function exitBoard(texture){
 return texture(1536,202,(r,t)=>{
  r(0,0,1536,202,'#fffcf5');r(0,0,584,202,'#ffda19');t('↑',62,90,143,93);
  t('出口・のりかえ',326,45,55,439);t('連絡通路',327,108,61,437);
  t('Passageway to Exit & Transfer',335,166,28,443);
  t('↑',652,92,148,96);
  for(const [i,ja,col] of [[0,'横須賀線・総武線','#2575ab'],[1,'中央線','#e65d22'],[2,'京浜東北線','#14a4d0'],[3,'山手線','#7abb41'],[4,'東海道線','#e38f28'],[5,'上野東京ライン','#329950']]){
   const x=727+263*Math.floor(i/3),y=14+i%3*58;
   r(x,y,15,50,col);t(ja,x+26,y+25,30,213,'#151719','left')
  }
  r(1253,33,15,129,'#068053');r(1277,33,15,129,'#2270bd');
  t('新幹線',1409,77,52,190);t('Shinkansen',1409,138,28,186)
 })
}
export function finalDescent(k,texture,F,h,preview,led,time){
 const {panel,litBox,wall,slab,tactile,beam,quad,spot}=k;
 const {x,z,half}=transferDoor,foot=z-(southEnd.z-descents[1]-run),start=foot-run;
 const top=F+depth,cap=top+3.57;
 // Keep the head of the shaft open above the glass. The low lintel is
 // beyond the comb plate, leaving a full-height landing at the bottom.
 const lintel=foot+3.7,mid=(lintel+start)/2,length=lintel-start;
 const mosaic=texture(384,384,(r,t,g)=>{
  r(0,0,384,384,g(0,0,0,384,'#a39787','#e4dfd0','#d5cfbd','#bfb8a8'));
  for(let i=0;i<384;i+=16){r(i,0,1,384,'#665e5484');r(0,i,384,1,'#6b635a8c')}
  for(let i=0;i<384;i+=96)r(0,i,384,2,'#77716c')
 });
 for(const s of [-1,1]){
  const edge=-x+s*half;
  panel(mid,(cap+F)/2,edge,length,cap-F,s>0?PI:0,s>0?black:white,s>0?k.unlit:mosaic,4,2.5);
  // Continue the pharmacy side to the shop jamb. Both room builds
  // share the same slope and the same walkable footprint.
  const joints=s<0?[lintel,z-transferDoor.flare,z]:[lintel,z];
  for(let j=1;j<joints.length;j++){
   const a=joints[j-1],b=joints[j];
   const face=u=>s<0?-x-landingEast(z-u):edge;
   const at=(u,y,p=0)=>[u,F+y,face(u)-s*p];
   const wall=[at(a,0),at(b,0),at(b,h),at(a,h)];
   quad(...(s>0?wall.reverse():wall),white,mosaic,Math.hypot(b-a,face(b)-face(a))/3.5);
   for(const y of [.095,1.2,2.63]){
    const t=y<1?.095:.032;
    const strip=[at(a,y-t,.014),at(b,y-t,.014),at(b,y+t,.014),at(a,y+t,.014)];
    quad(...(s>0?strip.reverse():strip),0x867e75,k.unlit)
   }
  }
  for(let i=0;i<4;i++){
   const u=lintel+1.45+2.85*i;
   spot(u,F+h,-x+3.85*s);
   litBox(u,F+h-.06,-x+2.2*s,2.54,.037,.113,0xfffee9)
  }
  litBox(mid,cap-.055,-x+s*2.84,length,.11,.27,0x575659);
  for(let i=0;i<6;i++)spot(start+1+2.16*i,cap-.115,-x+s*2.84);
  beam([start,top+.87,edge-.16*s],[foot,F+.87,edge-.16*s],.073,steel)
 }
 slab(mid,cap,-x,length,2*half,k.roof,4,3,0x4f5354,true);
 for(const s of [-1,1]){
  litBox(mid,cap-.163,-x+3.63*s,length,.313,.58,0x39393a);
  for(let j=0;j<6;j++)litBox(start+.32+2.39*j,cap-.173,-x+3.63*s,.06,.376,.63,0x656668)
 }
 litBox(mid,cap-.046,-x,length,.11,.082,0x23252a);
 const extra=landingEast(0)-half;
 slab((lintel+z)/2,F+h,-x-extra/2,z-lintel,half*2+extra,k.roof,1,4,white,true);
 const art=creationGlass(texture);art.name='keiyo-glass';
 const glassZ=lintel-4.86;
 litBox(glassZ,F+4.99,-x+half-.056,9.51,5.44,.105,0x0c0d12);
 panel(glassZ,F+4.99,-x+half-.126,9,5,PI,white,art);
 for(let j=0;j<7;j++)spot(glassZ-4.14+1.38*j,cap,-x+half-.48);
 litBox(lintel,F+(h+depth+3.57)/2,-x,.16,depth+3.57-h,half*2,0xefece4);
 const down=lineBoard(texture),back=exitBoard(texture);down.name='keiyo-line-board';back.name='keiyo-exit-board';
 panel(lintel-.087,F+h+.624,-x,8.67,1.14,-H,white,down);
 // Recess the reverse sign, so the white fascia ends at the lettering
 // when viewed from the steps and the departures stay visible below.
 litBox(lintel+.54,F+h-.036,-x,1.18,.09,half*2,0x777673);
 for(let i=0;i<16;i++)litBox(lintel+i*.07,F+h-.093,-x,.037,.035,half*2,0xb7b4ae);
 litBox(lintel+3.3,F+h-.552,-x,.14,1.096,8.11,0x242628);
 panel(lintel+3.38,F+h-.55,-x,7.96,1.016,H,white,back);
 panel(lintel+3.22,F+h-.55,-x+.44,5.94,.897,-H,white,led);
 panel(lintel+3.22,F+h-.55,-x-3.51,.801,.801,-H,white,time);
 // Tiles, three ribbed escalators and the fixed stair on the east side.
 const tread=texture(128,96,(r)=>{
  r(0,0,128,96,'#35393d');
  for(let i=0;i<128;i+=4)r(i,0,1.5,96,'#737876');
  for(const u of [0,124])r(u,0,4,96,'#f4ca47');
  r(0,0,128,6,'#eac45d')
 });
 const riser=texture(128,32,(r,t,g)=>{
  r(0,0,128,32,g(0,0,0,32,'#484e50','#34393c','#262a2d'));
  for(let i=0;i<128;i+=4)r(i,0,1.5,32,'#ffffff17')
 });
 const granite=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,512,0,'#a28778','#b5988b','#bc9d90','#ad958b'));
  let seed=799;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<46000;i++)r(random()*512,random()*512,1.1,1.5,i%2?'#41292b62':'#fff6dc70')
 });
 const left=lastRails.at(-1),stairs=half-left;
 // Warm stone cheek along the stairs, with a polished coping.
 const lip=-x-left-.165;
 for(const side of [-.106,.106]){
  const v=lip+side,face=[[start,top-.14,v],[foot,F-.14,v],[foot,F+1.06,v],[start,top+1.06,v]];
  if(side<0)face.reverse();
  quad(...face,0xe3d0aa,mosaic,2.8,.37)
 }
 beam([start,top+1.045,lip],[foot,F+1.045,lip],.24,0xcebc99);
 // Keep the stone confined to the fixed stair. A recessed pan closes
 // the edges below the metal steps, never sharing a visible riser.
 quad([start,top-.14,-x+half],[foot,F-.14,-x+half],
  [foot,F-.14,-x-left],[start,top-.14,-x-left],0x373d40,k.unlit);
 for(let i=0;i<32;i++){
  const u=start+(i+.5)*run/32,y=top-(i+.5)*depth/32;
  litBox(u,y-.102,-x-(left+half)/2,run/32,.202,stairs,0xb9afa1);
  for(let j=1;j<lastRails.length;j++){
   const a=-x-lastRails[j],b=-x-lastRails[j-1],h=y+.01;
   const front=u+run/64,back=u-run/64,lower=h-depth/32;
   quad([front,h,b],[front,h,a],[back,h,a],[back,h,b],white,tread);
   quad([front,lower,b],[front,lower,a],[front,h,a],[front,h,b],white,riser);
   if(!i)quad([back,h,b],[back,h,a],[back,top,a],[back,top,b],white,riser)
  }
  litBox(u+.12,y+.006,-x-(left+half)/2,.038,.012,stairs,0xf3d561)
 }
 for(const r of lastRails){
  const v=-x-r;
  for(const s of [-1,1]){
   const e=v+s*.073;
   const face=[[start,top,e],[foot,F,e],[foot,F+.93,e],[start,top+.93,e]];
   if(s<0)face.reverse();
   quad(...face,0xb1b9b9,k.unlit)
  }
  for(const [a,w,c] of [[.13,.17,steel],[.79,.045,0xe9e5db],[.926,.158,steel]])
   beam([start-.18,top+a,v],[foot+.18,F+a,v],w,c);
  handrail(quad,start,foot,top,F,v);
  for(const [u,y] of [[start,top],[foot,F]]){
   litBox(u,y+.47,v,.42,.94,.19,steel);
   litBox(u,y+.63,v,.425,.24,.196,black);
   litBox(u,y+.68,v,.435,.065,.09,0x71dfac)
  }
 }
 if(!preview){
  slab(start-5,top,-x,10,half*2,k.paving,2,2);
  slab(start-5,cap,-x,10,half*2,k.roof,2,2,white,true);
  for(const s of [-1,1])panel(start-5,top+1.785,-x+s*half,10,3.57,s>0?PI:0,white,wall,2);
  panel(start-10,top+1.785,-x,2*half,3.57,H,0xaaa9a5,wall,2)
 }
 for(const [u,y] of [[start-.62,top],[foot+.62,F]]){
  slab(u,y+.008,-x+1.84,1.24,5.52,k.unlit,1,1,0x999990);
  for(let i=0;i<95;i++)slab(u,y+.011,-x+4.58-.058*i,1.24,.016,k.unlit,1,1,0x595958)
 }
 tactile(start-1.46,top,-x,.49,9.3);
 const len=z-foot;
 slab((z+foot)/2,F,-x-extra/2,len,2*half+extra,granite,len/3,4);
 slab((z+foot)/2,F+.004,-x-2.46,len,4.11,k.paving,len/4,1);
 slab((z+foot)/2,F+.004,-x+.74,len,.48,k.unlit,1,1,0xeeeae1);
 tactile(foot+1.48,F+.006,-x,.52,9.27);
 tactile((z+foot)/2,F,-x-2.46,len,.32,false);
 return granite
}
