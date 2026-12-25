// Marunouchi Oazo, station side. The two surveyed buildings flank a missing
// ground-level bay. The curtain wall and circulation are estimates, based on
// https://www.mjd.co.jp/projects/29066/ and https://co-trip.jp/spot/4375 .
import {facadeTools,surface,masonry,glass} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
import {ShapeUtils,Vector2} from '../lib/three.js';
import {ashlar} from './streetBays.js';
import {kitaguchi,nissay,shinCenter} from './oazoTowers.js';
import {kitaguchiId,hotelId,nissayId,shinCenterId,atriumId,oazoDoor,westArc,eastPier,oazoRing} from './oazoExteriorLayout.js';

const white=0xffffff,steel=0x42454a,aluminium=0xbcbab4,stone=0xddd8cc;
const {PI,sin,cos,round,hypot,atan2}=Math;
function logo(dark){
 const m=surface('oazo-'+(dark?'black':'white'),1024,448,(g,w,h)=>{
  g.fillStyle=dark?'#14191a':'#fffff9';g.textAlign='center';
  g.font='48px sans-serif';
  ['maru','no','uchi'].forEach((s,i)=>g.fillText(s,210,58+42*i,196));
  g.font='348px sans-serif';
  for(let i=0;i<4;i++)g.fillText('oazo'[i],179+i*222,381,200)
 });
 m.alphaTest=.38;return m
}
function directory(){
 return surface('oazo-guide',512,1024,(g,w,h,r)=>{
  r(0,0,w,h,'#252c30');r(21,209,w-42,793,'#ebebdf');
  g.textAlign='center';g.fillStyle='#fff';g.font='bold italic 102px Georgia';g.fillText('oazo',256,132);
  let y=255;
  for(const [floor,name,english] of [['7F','丸ノ内ホテル','MARUNOUCHI HOTEL'],['5·6F','レストラン','RESTAURANTS'],['1–4F','丸善 丸の内本店','MARUZEN'],['1F','○○広場','OAZO PLAZA'],['B1F','地下通路','UNDERGROUND']]){
   r(42,y,428,2,'#848481');g.textAlign='left';g.fillStyle='#282c2f';g.font='600 44px sans-serif';
   g.fillText(floor,48,y+68,118);g.fillText(name,184,y+68,270);
   g.font='24px sans-serif';g.fillText(english,185,y+108,267);y+=144
  }
 })
}
// A single continuous reflection across the curved panes. Vertical fins,
// crossbars and the offset top truss are separate from these glazing colours.
function curtain(){
 return surface('oazo-reflections',1024,1024,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [i,c] of [[0,'#b9d0da'],[.3,'#7790a1'],[.6,'#556870'],[.69,'#28373d'],[1,'#283236']])grad.addColorStop(i,c);
  r(0,0,w,h,grad);
  for(let i=0;i<16;i++){
   const x=i*64;
   r(x,0,64,h,i%5<2?'#28313340':'#49687a22');
   const b=160+Math.abs(i-9)*41+R()*18;
   r(x,b,64,695-b,i<8?'#2530389e':'#d3dad561');
   for(let y=b;y<688;y+=27){
    r(x,y,64,6,'#19232b61');r(x,y+6,64,1.8,'#f3ffff57')
   }
   r(x,697,64,330,i>7?'#2831326e':'#161d2340');
   for(let j=0;j<4;j++){
    const y=740+64*j;
    r(x,y,64,11,'#141b1f7a');
    if(R()>.48)r(x+22,y+17,21,3,'#ffe9a9d8')
   }
   r(x+4,700,5,320,'#f7ffff23')
  }
  for(const s of [-1,1]){
   g.save();g.translate(725,900);g.rotate(s*.57);
   r(-179,-7,290,24,'#b0b1a55c');r(-179,-10,290,2,'#efd0989c');g.restore()
  }
 })
}
function edge(kit,[a,b],[x,z]){
 const w=hypot(a-x,z-b),u=(a-x)/w,v=(z-b)/w,yaw=atan2(v,u);
 const at=(s,y,d)=>[(x+a)/2+u*s+v*d,y,(b+z)/2-v*s+u*d];
 const face=(s,y,d,l,h,c,m,...uv)=>kit.panel(...at(s,y,d),l,h,yaw,c,m,...uv);
 const rail=(y,d,k,c)=>kit.beam(at(-w/2,y,d),at(w/2,y,d),k,c);
 return {at,face,rail,w}
}
function roof(kit,p,y,c){
 const pos=p.map(([x,z])=>[x,y,z]);
 for(const [a,b,d] of ShapeUtils.triangulateShape(p.map(v=>new Vector2(...v)),[]))
  kit.quad(pos[a],pos[d],pos[b],pos[b],c)
}
function hotel(kit,b){
 // Rail side. The rounded plan is already present in the survey. Keep its
 // facets, but carry each projecting sill and window band around all of them.
 const [[level,upper]]=b.sections,granite=ashlar();
 const rooms=surface('oazo-rooms',1024,512,(g,w,h,r,R)=>{
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=i*128,y=j*128;
   r(x,y,128,128,'#ccb8ae');r(x,y,128,8,'#867571');
   r(x+16,y+15,96,93,'#343c3f');r(x+21,y+18,83,83,R()>.53?'#94aaa8':'#657a81');
   r(x+20,y+19,86,20,'#c5d1c9');r(x+19,y+20,8+R()*33,81,'#e8e3d9ab');
   r(x+64,y+18,5,89,'#425057');r(x,y+107,128,4,'#766560');r(x,y+119,128,9,'#e6d7d0')
  }
 });
 const shop=surface('oazo-maruzen',768,112,(g,w,h,r)=>{
  r(0,0,w,h,'#204040');g.fillStyle='#f4e6bb';g.textAlign='center';
  g.font='bold 62px Georgia,serif';g.fillText('MARUZEN',384,79,692)
 });
 b.p.forEach((p,i)=>{
  const {face,rail,w,at}=edge(kit,p,b.p[(i+1)%b.p.length]);
  const arc=i>=8&&i<=12,n=Math.max(1,round(w/6.2)),dx=w/n;
  face(0,4,0,w,8,white,glass('retail'),n*.5,1);
  face(0,21.5,0,w,27,0xd3bcb0,granite,w/7,4.04);
  for(let j=0;j<n&&dx>3.4;j++){
   const x=(j+.5)*dx-w/2;
   kit.beam(at(x-dx/2,0,.22),at(x-dx/2,8.2,.22),.64,stone);
   face(x,19.71,.085,dx-.6,19.46,0xb1dbc7,glass('blue'),.5,1);
   if(arc)for(const y of [10.01,14.85,19.68,24.54,29.42])kit.beam(at(x-dx*.45,y,.27),at(x+dx*.45,y,.27),.25,aluminium);
  }
  for(const y of [7.91,9.56,30.11,33.81,34.82])rail(y,.22,y===7.91?.77:.44,y===7.91?steel:0xbfaea7);
  if(i===11||i===9)face(0,5.3,.49,6.31,.96,white,shop)
 });
 roof(kit,b.p,level,0x899398);
 upper.forEach((p,i)=>{
  const {face,rail,w,at}=edge(kit,p,upper[(i+1)%upper.length]);
  const arc=i>=11&&i<=14,n=Math.max(1,round(w/3.58));
  face(0,39,0,w,8,0x9f8578,glass('bronze'),w/12,.25);
  face(0,(43+b.h)/2,0,w,b.h-43,white,rooms,n/8,2.5);
  for(const y of [35.25,42.68,43.01,b.h-.3])rail(y,.17,.61,0xd0bfb6);
  if(!arc)return;
  for(let j=0;j<n;j+=2)kit.beam(at(w*(j/n-.5),35,.21),at(w*(j/n-.5),43,.21),.71,0xbda79e);
  for(let j=0;j<10;j++){
   const y=43+j*(b.h-43)/10;
   rail(y,.14,.42,0xe0d2ca);
   rail(y+.48,.045,.15,0x897c77)
  }
 });
 roof(kit,upper,b.h,0x949a9c);
 for(let i=0;i<5;i++)kit.box(145-i*3.8,b.h+1.32,-276,3.02,2.53,11,0xa5a7a4)
}
function northAtrium(kit,b){
 const h=b.h;
 b.p.forEach((p,i)=>{
  const f=edge(kit,p,b.p[(i+1)%b.p.length]),n=Math.max(1,round(f.w/1.8));
  f.face(0,h/2,0,f.w,h,0xd4f3f1,curtain(),f.w/17,1);
  for(let j=0;j<=n;j++){
   const u=f.w*(j/n-.5);
   kit.beam(f.at(u,0,.06),f.at(u,h,.06),.13,steel)
  }
  for(let j=1;j<=8;j++)f.rail(h*j/8,.12,.11,aluminium);
  if(i!==8)return;
  for(const u of [-4.8,4.8])kit.beam(f.at(u,0,.23),f.at(u,h,.23),.61,stone);
  for(let j=0;j<7;j++){
   const u=(j-3)*1.42;
   f.face(u,1.94,.19,1.36,3.87,white,glass('retail'),.24,1);
   kit.beam(f.at(u-.68,0,.25),f.at(u-.68,3.92,.25),.064,aluminium)
  }
  f.face(0,7.17,.34,4.15,2.12,white,logo(false));
  const a=(u,v)=>f.at(u,4.12,v);
  kit.quad(a(-6,2.54),a(6,2.54),a(6,0),a(-6,0),0x86a3a8);
  kit.quad(a(-6,0),a(6,0),a(6,2.54),a(-6,2.54),0x678284);
  f.rail(4.15,2.54,.26,steel);
  for(let j=-3;j<=3;j++)kit.beam(a(2*j,0),a(2*j,2.54),.14,aluminium)
 });
 roof(kit,b.p,h,0x728e99)
}
function galleria(kit){
 const {box,panel,beam,quad}=kit,{x,z,width,height}=oazoDoor,glazing=curtain();
 const arc=[...westArc,eastPier,[123,z]],top=35;
 // East return, bridge to the hotel and a transparent-looking truss bay.
 for(const i of [0,4,5]){
  const {at,w,face,rail}=edge(kit,oazoRing[i],oazoRing[i+1]);
  face(0,top/2,0,w,top,0x91949a,glass('bronze'),w/18,2);
  for(let y=4.54;y<top-1.4;y+=4.3){
   rail(y,.21,.36,aluminium);
   if(i===5){
    rail(y+1.31,.22,.16,stone);
    for(let j=0;j<5;j++)beam(at(j*w/5-w/2,y+(j%2?1.31:.1),.22),at((j+1)*w/5-w/2,y+(j%2?.1:1.31),.22),.16,stone)
   }
  }
  for(const t of [-1,1])beam(at(t*w/2,0,.13),at(t*w/2,top,.13),.46,aluminium);
  if(i===4){
   // Broad stepped bay above the bronze colonnade.
   const cladding=masonry(false);
   face(0,21.46,.55,w,26.94,0x9a7b70,cladding,w/11,2.16);
   for(const s of [-1,1]){
    const l=s*w*.26;
    face(l,20.79,.6,w*.375,19.8,0xb3cfbd,glass('blue'),.54,1);
    for(const y of [11.1,15.8,20.7,25.7,30.5])beam(at(l-w*.19,y,.73),at(l+w*.19,y,.73),.24,aluminium);
    beam(at(s*w*.411,0,.41),at(s*w*.411,8.3,.41),.85,stone);
    face(s*w*.5,21.45,.36,.67,26.93,steel)
   }
   for(const y of [8.13,10.65,31.15,34.35])rail(y,.59,.6,0xb4a29a);
   rail(7.72,.38,.76,steel);
   const hotelMark=surface('oazo-marunouchi-hotel',1024,128,(g,w,h,r)=>{
    r(0,0,w,h,'#423a36');g.fillStyle='#f9edcf';g.textAlign='center';g.font='68px Georgia,serif';g.fillText('MARUNOUCHI  HOTEL',512,88,925)
   });
   face(0,4.74,.44,6.1,.76,white,hotelMark)
  }
 }
 for(let i=1;i<arc.length;i++){
  const [a,b]=arc[i-1],[u,v]=arc[i],{at,w,face,rail}=edge(kit,arc[i],arc[i-1]);
  const door=i===westArc.length,lo=door?height:0;
  face(0,(lo+top)/2,0,w,top-lo,white,glazing,(u-a)/17.1,(top-lo)/top,(a-105.95)/17.1,lo/top);
  for(let j=0;j<=(door?4:1);j++){
   const t=w*(j/(door?4:1)-.5);
   beam(at(t,lo,.03),at(t,top,.03),.078,steel);
   beam(at(t,lo,.11),at(t,12.4,.11),.05,aluminium)
  }
  for(let y=3.25;y<12;y+=2.27)rail(y,.085,.058,steel);
  for(let j=0;j<=14;j++)rail(12.4+1.6*j,.18,.23,steel);
  rail(34.95,.15,.27,aluminium);
  // Glazed roof follows the same polygon edges as the front bays.
  quad([a,top,b],[u,top,v],[u,top,-233],[a,top,-233],0xb1c8d0,glass('blue'),w/10,1);
  beam([a,top,b],[a,top,-233],.135,aluminium);
  const n=door?4:1;
  for(let j=0;j<n;j++){
   const l=w*(j/n-.5),r=l+w/n;
   beam(at(l,11.61,.14),at(r,12.38,.14),.087,aluminium);
   beam(at(r,11.61,.14),at(l,12.38,.14),.087,aluminium)
  }
  rail(11.61,.15,.14,aluminium)
 }
 panel(x,16.53,z+.34,5.75,2.58,0,white,logo(true));
 panel(x,7.46,z+.25,4.29,2.04,0,white,logo(false));
 // Keep the public opening clear. The recessed inner leaves sit behind
 // the transfer plane so the player can walk up to and under the lintel.
 box(x,height+.24,z+.46,width+.84,.48,2.28,aluminium);
 box(x,height+.02,z+.45,width+.68,.09,2.24,steel);
 // The real transfer is at z. Beyond it a short vestibule continues
 // the geometry so the station view stays closed at oblique angles.
 box(x,3.57,z-3.7,width,.55,6.32,0x4e4a45);
 box(x,.013,z-3.08,width,.043,6.13,stone);
 for(let i=1;i<9;i++)box(x,.037,z-i*.74,width,.006,.012,0xa6a099);
 for(let j=1;j<6;j++){
  box(x,3.29,z-j,width-.65,.064,.095,0xffedc1);
  box(x,3.19,z-j,width,.08,.074,0x857b6e)
 }
 const foyer=surface('oazo-foyer',1024,512,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [s,c] of [[0,'#516267'],[.35,'#948576'],[.68,'#65594b'],[.69,'#908675'],[1,'#e4ddcd']])grad.addColorStop(s,c);
  r(0,0,w,h,grad);
  for(let i=0;i<7;i++){
   const x=i*157;r(x+6,2,9,333,'#434449');r(x,4,8,340,'#d6cbb6');
   r(x+12,172,149,125,'#634433');
   for(let j=0;j<5;j++){
    r(x+12,172+j*25,149,3,'#c3a577');
    for(let k=0;k<25;k++)r(x+12+6*k,177+j*25,5,18,['#decab3','#dac0ab','#70413a','#827672','#b8915d'][R()*5|0])
   }
  }
  r(351,25,317,316,'#453d32');
  for(let i=0;i<12;i++){
   const step=265*.78**i;
   r(509-step*.52,144-step*.46,step,4,'#ffd58a');
   r(509-step*.52,144-step*.46,5,step*1.11,'#948672');
   r(509+step*.52,144-step*.46,5,step*1.11,'#bba37c');
   r(509-step*.52,144+step*.67,step,4,'#d2b594')
  }
  r(351,289,317,61,'#998a73');r(742,92,264,52,'#392e25');
  g.fillStyle='#f8edcd';g.font='33px Georgia';g.textAlign='center';g.fillText('MARUZEN',874,132,239)
 });
 panel(x,1.88,z-6.15,width,3.8,0,white,foyer);
 for(const s of [-1,1]){
  box(x+s*(width/2+.08),height/2,z-3,.23,height+.15,6.28,steel,glass('retail'),8,3.3);
  box(x+s*(width/2+.12),height/2,z-.46,.24,height,1.35,steel);
  for(const d of [.12,1.1,2.1,3.1,4.1,5.1])box(x+s*3.5,1.61,z-d,.19,3.23,.18,aluminium)
 }
 // Door leaves in the recess, behind the z−2 walking limit.
 for(const i of [-4,-2.5,-1.3,1.3,2.5,4]){
  box(x+i*.89,1.61,z-2.13,.054,3.22,.1,steel);
  if(Math.abs(i)===1.3)box(x+i*.89,1.42,z-2.035,.058,.96,.1,aluminium)
 }
 for(const s of [-1,1])for(const y of [.16,1.24,1.35,3.06])
  box(x+s*2.37,y,z-2.1,2.4,.055,.07,aluminium)
}
export function oazoExterior(scene,block,features){
 const byId=new Map(features.map(b=>[b.id,b]));
 if(byId.has(kitaguchiId))kitaguchi(scene,block,byId.get(kitaguchiId),tree);
 if(byId.has(nissayId))nissay(scene,block,byId.get(nissayId));
 if(byId.has(shinCenterId))shinCenter(scene,block,byId.get(shinCenterId));
 const kit=facadeTools(scene,block,'丸の内オアゾ　東京駅側',0,0,0);
 if(byId.has(atriumId))northAtrium(kit,byId.get(atriumId));
 if(byId.has(hotelId))hotel(kit,byId.get(hotelId));
 galleria(kit);
 approach(kit);
 kit.finish()
}
function tree({quad,solid,panel,box,beam},x,z,i){
 const h=6.5+.55*sin(3.75*i),plants=leaves(surface);
 quad([x-2.8,.022,z+2.8],[x+2.8,.022,z+2.8],[x+2.8,.022,z-2.8],[x-2.8,.022,z-2.8],white,shadows(surface));
 box(x,.022,z,1.46,.028,1.46,0x464641);
 for(let j=-5;j<=5;j++)box(x+j*.12,.04,z,.039,.011,1.45,0x797a72);
 beam([x,0,z],[x,h*.7,z],.17,0x584836);
 for(let j=0;j<8;j++){
  const a=j*2.4+.43*i,r=j<6?1.34:.44;
  const u=x+r*cos(a),v=z+r*sin(a),y=h*(j<6?.7+.085*sin(9*j):.98);
  beam([x,2.21+.22*(j%4),z],[u,y,v],.075,0x564332);
  for(let k=0;k<3;k++)panel(u,y+.2,v,3.26,3.6,a+k*PI/3,j%3?0xbbcdaa:0x85ad97,plants,.49,.49,.505,.005)
 }
 solid(x,z,.28,.28)
}

// Flush tree grates on the stone side, sea-green light columns toward the
// hotel. No full-width hedge: keep both the middle aisle and side route.
function approach(kit){
 const {box,panel,quad,solid}=kit,shade=shadows(surface);
 const glow=surface('oazo-lantern',128,256,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#dcefe8');grad.addColorStop(1,'#98c2c3');r(0,0,w,h,grad);
  for(let j=1;j<4;j++)r(0,j*64,w,1,'#54808566')
 });
 const paving=surface('oazo-tile',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#97938d');
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   const k=184+round(R()*12);r(i*64+.7,j*h/12+.7,63,41.5,'rgb('+k+','+(k-3)+','+(k-8)+')')
  }
 },true);
 const slab=(x,y,z,w,d,m,u=1,v=1)=>quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],white,m,u,v);
 slab(115.45,.013,-206.25,9.65,10.76,paving,3,3.3);
 slab(110.4,.013,-218.1,4.35,1.84,paving,1.35,.58);
 for(const [i,z] of [-214.26,-208.7,-203.14,-197.58].entries())tree(kit,108.74,z,i);
 for(const [i,z] of [-214.26,-208.7,-203.14].entries()){
  const x=124.53;
  slab(x,.024,z,1.8,1.8,shade);
  box(x,.98,z,.68,1.96,.68,0x646970);
  box(x,4.21,z,.7,4.5,.7,white,glow);
  for(const s of [-1,1])for(const t of [-1,1])box(x+s*.35,4.21,z+t*.35,.037,4.57,.037,steel);
  box(x,6.49,z,.75,.08,.75,0x747c80);
  solid(x,z,.75,.75);
  if(i===1){
   box(x-1.08,1.14,z,1.19,2.28,.23,steel);
   panel(x-1.08,1.14,z+.122,1.1,2.21,0,white,directory());
   panel(x-1.08,1.14,z-.122,1.1,2.21,PI,white,directory());
   solid(x-1.08,z,1.19,.25)
  }
 }
}
