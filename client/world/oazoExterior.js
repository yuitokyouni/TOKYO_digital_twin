// Marunouchi Oazo, station side. The two surveyed buildings flank a missing
// ground-level bay. The curtain wall and circulation are estimates, based on
// https://www.mjd.co.jp/projects/29066/ and https://co-trip.jp/spot/4375 .
import {facadeTools,surface,masonry,glass} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
import {kitaguchiId,hotelId,oazoDoor,westArc,eastPier,oazoRing} from './oazoExteriorLayout.js';

const white=0xffffff,steel=0x42454a,aluminium=0xbcbab4,stone=0xddd8cc;
const {PI,sin,cos,round,hypot,atan2}=Math;
function logo(dark){
 const m=surface('oazo-'+(dark?'black':'white'),1024,448,(g,w,h)=>{
  g.fillStyle=dark?'#14191a':'#fffff9';g.textAlign='center';
  g.font='600 62px sans-serif';g.fillText('M A R U N O U C H I',512,81,900);
  g.font='italic 600 397px Georgia,serif';
  for(let i=0;i<4;i++)g.fillText('oazo'[i],155+i*236,386,221)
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
function kitaguchi(kit,b){
 const stonework=masonry(false),panes=glass('bronze');
 b.p.forEach((p,i)=>{
  const {face,rail,w,at}=edge(kit,p,b.p[(i+1)%b.p.length]);
  const bays=Math.max(1,round(w/5.6)),l=w/bays,h=b.cutAt+.09;
  face(0,h/2,0,w,h,white,stonework,w/9,h/13);
  for(let j=0;j<bays;j++){
   const s=(j+.5)*l-w/2;
   if(i!==1||j<4||j===bays-1){
    face(s,4.1,.036,l-.68,7.74,white,panes,.25,.5);
    kit.beam(at(s-l/2,.11,.03),at(s-l/2,8.8,.03),.35,stone)
   }
   for(let y=10.3;y<19;y+=4.05){
    face(s,y,.05,l*.69,1.81,0xb5bbc3,panes,.25,.239);
    face(s,y-.93,.07,l*.71,.14,0x706f6b)
   }
  }
  for(const y of [.24,8.11,8.5,12.44,16.54])rail(y,.085,.15,aluminium)
 })
}
function hotel(kit,b){
 const skin=surface('oazo-hotel',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#77665f');
  for(let i=0;i<64;i++)for(let j=-1;j<25;j++)r(j*22+(i%2)*11,i*8,21,7,R()<.5?'#8c7470':'#806a65');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=128*i+33,y=128*j+19;
   r(x-4,y-3,66,96,'#b6a89f');r(x,y,60,89,'#283239');
   r(x+6,y+6,51,80,R()<.4?'#acb6b4':'#65777f');r(x+6,y+8,51,15,'#c8d6d7');
   r(x+28,y,3,88,'#393e41');r(x,y+50,59,4,'#373d40');r(x-6,y+90,70,5,'#d0c4ba')
  }
 });
 const [[level,upper]]=b.sections;
 for(const [p,lo,hi] of [[b.p,0,level],[upper,level,b.h]]){
  p.forEach((point,i)=>{
   const {at,w,face,rail}=edge(kit,point,p[(i+1)%p.length]);
   const y=lo||8;
   if(!lo)face(0,4,0,w,8,0xc4c6c2,glass('retail'),w/10,1);
   face(0,(hi+y)/2,0,w,hi-y,white,skin,Math.max(1,round(w/3.1))/4,lo?3.75:1.5);
   if(lo&&i>=10&&i<=15){
    // Set back the room windows between deep bands facing Tokyo Station.
    face(0,(lo+hi)/2,.09,w*.72,hi-lo,0xb3c8c5,glass('bronze'),w/19,3.75);
    for(let j=1;j<15;j++){
     const h=lo+(hi-lo)*j/15;
     kit.beam(at(-w*.36,h,.26),at(w*.36,h,.26),.47,0x98766a)
    }
    for(const s of [-1,1])kit.beam(at(s*w*.36,lo,.35),at(s*w*.36,hi,.35),.67,0xb59689)
   }
   for(const h of [y,hi-.25])rail(h,.04,.3,aluminium)
  })
 }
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
 const tower=features.find(b=>b.id===kitaguchiId),east=features.find(b=>b.id===hotelId);
 if(!tower||!east)return;
 const kit=facadeTools(scene,block,'丸の内オアゾ　東京駅側',0,0,0);
 kitaguchi(kit,tower);
 hotel(kit,east);
 galleria(kit);
 approach(kit);
 kit.finish()
}

// Flush tree grates on the stone side, sea-green light columns toward the
// hotel. No full-width hedge: keep both the middle aisle and side route.
function approach({box,panel,quad,beam,solid}){
 const shade=shadows(surface),plants=leaves(surface);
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
 for(const [i,z] of [-214.26,-208.7,-203.14,-197.58].entries()){
  const x=108.74,h=6.5+.55*sin(3.75*i);
  slab(x,.022,z,2.8,2.8,shade);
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
