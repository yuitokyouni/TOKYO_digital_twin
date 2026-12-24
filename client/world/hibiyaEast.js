// Marunouchi 2-3. The 2025 PLATEAU rings set the street alignment and the
// triangle data preserves the separate lift housings, parapets and roof plant.
// The bay counts, recesses and glazing colours below are visual estimates.
// Mitsubishi Corporation: https://www.mjd.co.jp/projects/29044/
// https://www.precon-system.info/ex/ex31_3.html (8 m pilotis, 31 m datum)
// https://www.mitsubishicorp.com/jp/ja/about/global/japan/tokyo/pdf/access.pdf
// NYK, the 1978 building: https://yusenfudousan.com/properties/
// https://argo-ms.com/wp-content/uploads/2019/04/argo-ms_map_with_pic.pdf
// https://www.marunouchi.com/building/yusen/
// Nothing in the canvas textures below is sampled from a photograph.
import {skylines} from '../data/skylines.js';
import {surface,facadeTools,masonry} from './marunouchi.js';
import {frontage} from './frontage.js';
import {mcPilotis} from './realLayout.js';

const {sin,cos,atan2,hypot,PI}=Math,half=PI/2,white=0xffffff;
const warm=0xe6d9c6,ink=0x343633,zinc=0x879493;

function parcel(scene,block,b,name,edge){
 const [p,q]=edge,angle=atan2(p[1]-q[1],q[0]-p[0]);
 const c=cos(angle),s=sin(angle);
 const u=b.p.map(([x,z])=>x*c-z*s),v=b.p.map(([x,z])=>x*s+z*c);
 const mid=t=>(Math.min(...t)+Math.max(...t))*.5;
 const x=mid(u)*c+mid(v)*s,z=mid(v)*c-mid(u)*s;
 const kit=facadeTools(scene,block,name,x,z,angle);
 const local=(a,d)=>[(a-x)*c-(d-z)*s,(a-x)*s+(d-z)*c];
 function roof(start){
  const [X,Z,,data]=skylines[b.id];
  const dv=new DataView(Uint8Array.from(atob(data),a=>a.charCodeAt(0)).buffer);
  for(let i=0;i<dv.byteLength;i+=21){
   const read=k=>dv.getInt16(i+k,true)/50;
   const tri=[0,6,12].map(j=>{
    const [a,d]=local(X+read(j),Z+read(j+4));
    return [a,read(j+2),d]
   });
   if(tri.some(p=>p[1]<start))continue;
   const grey=Math.round(105+dv.getUint8(i+19)*.5);
   kit.quad(...tri,tri[2],grey*65793)
  }
 }
 return {...kit,...frontage(kit,surface),roof,local}
}

// A facade-local frame. u increases to the right as seen from the pavement,
// positive depth points into the street. The four walls share the same kit.
function face(k,x,z,a){
 const c=Math.round(cos(a)),s=Math.round(sin(a));
 const point=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
 const pane=(u,y,d,w,h,col=white,m,...uv)=>k.panel(...point(u,y,d),w,h,a,col,m,...uv);
 const slab=(u,y,d,w,h,t,col,m,...uv)=>k.box(...point(u,y,d),c?w:t,h,c?t:w,col,m,...uv);
 const post=(u,d,rings,n)=>{const [X,,Z]=point(u,0,d);k.lathe(X,Z,rings,n)};
 return {point,pane,slab,post}
}

function glazing(nyk){
 const mat=surface(nyk?'nyk-smoke':'mc-azure',768,512,(g,w,h,r,R)=>{
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
   const x=i*64,y=j*128,t=g.createLinearGradient(x,y,x+7,y+110);
   const colors=nyk?['#17232b','#3b4a51','#827b71','#484948']:['#1b3545','#385770','#859faf','#54697a'];
   colors.forEach((col,n)=>t.addColorStop(n/3,col));
   r(x,y,64,128,t);
   if(R()<.48){
    const length=16+R()*74;
    r(x+3,y+4,57,length,'#c6c5b645');
    for(let q=5;q<length;q+=3)r(x+3,y+q,57,1,'#18263430')
   }
   if(R()<.45)r(x+9,y+9,47,1.7,'#ffeab580');
   r(x,y,64,128,R()<.5?'#e3f3ff0b':'#000f1d19');
   r(x,y+92,64,36,nyk?'#51463c':'#283e50');
   for(const dy of [0,90,106,123]){
    r(x,y+dy,64,4,nyk?'#2f2924':'#15222b');r(x,y+dy,64,1,'#f1eff780')
   }
   r(x,y,4,128,'#1c2327');r(x+4,y,1.6,128,'#c2d0cc8c');
   r(x+6,y+2,57,11,'#0a121932');r(x+6,y,6,128,'#0a121922')
  }
 });
 mat.name='Curtain walls';return mat
}

// Recessed ribbon windows, with timber-coloured reveals behind the glass.
function foyer(nyk){
 const mat=surface(nyk?'nyk-foyer':'mc-foyer',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#191e23','#43413b','#a18d72','#534737','#211e1a'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<6;i++){
   const x=i*128;
   r(x+12,170,112,276,nyk?'#5a5148':'#c6b28d');
   r(x+15,174,106,258,i%3?'#423a33':'#8b7967');
   for(let j=0;j<8;j++)r(x+18+j*13,175,5,246,'#d3b68720');
   for(let j=0;j<3;j++)r(x+45+j*8,85+j*33,40-j*9,4,'#fff4cd');
   r(x+19,175,90,3,'#f2cc86');
   if(i%3===1){r(x+27,256,76,111,'#181e24');r(x+31,259,68,103,'#afaba0');r(x+38,268,54,83,'#596974')}
   r(x+12,416,112,21,'#312d2b');
   r(x+6,440,122,40,'#b2a28c82');
   r(x+8,75,120,376,R()>.5?'#577d8c45':'#8995a02e');
   r(x,0,6,h,'#191f24');r(x+6,0,2,h,'#cfd8df73');
   r(x,2,128,8,'#151c23');r(x,126,128,6,'#131b21');r(x,134,128,2,'#dcdad54f')
  }
  for(let y of [395,401])r(0,y,w,2,'#e7e7dc88')
 });
 mat.name='Lobbies';return mat
}
function plate(text,bg,fg){
 return surface('hibiya-'+text,768,106,(g,w,h,r)=>{
  r(0,0,w,h,bg);g.fillStyle=fg;g.font='600 65px "Noto Serif CJK JP",serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.49,w-58)
 })
}
function portals(f,x,d,width,count,colour){
 const span=width/count;
 for(let j=0;j<=count;j++)f.slab(x-width/2+j*span,1.78,d,.15,3.28,.35,colour);
 for(let i=0;i<count;i++){
  const u=x-width/2+(i+.5)*span;
  f.slab(u,1.63,d,.052,2.98,.12,colour);
  for(let s of [-1,1]){
   f.slab(u+s*.135,1.34,d+.13,.034,1.12,.035,0xc4ac7f);
   for(let h of [.82,1.86])f.slab(u+s*.135,h,d+.085,.036,.04,.109,colour)
  }
 }
 for(let h of [.21,2.85,3.34])f.slab(x,h,d,width,.095,.28,colour)
}

// Mitsubishi Corporation has stone grids facing its neighbours and narrower
// vertical fins on the two elevations facing the palace and Tokyo Station.
function stoneGrid(f,width,base,top,n,floors,glass,stone,low){
 const pitch=width/n,rise=(top-base)/floors,y=(top+base)/2;
 f.pane(0,y,-.49,width,top-base,0xe4e5dd,glass,n/6,floors/4);
 for(let j=0;j<=floors;j++){
  const h=base+rise*j;
  f.slab(0,h+.29,-.24,width,.92,.5,0xe8e2d7,stone,9,5);
  f.slab(0,h-.21,-.36,width,.09,.28,0x514c46);
  f.slab(0,h+.79,-.18,width,.082,.41,0xbbb8ae)
 }
 for(let i=0;i<=n;i++){
  const x=(i-n*.5)*pitch;
  f.slab(x,y,-.12,low?.39:.7,top-base,.78,warm,stone,7,8);
  if(low){
   f.slab(x,y,.42,.13,top-base,.47,0x545249);
   f.slab(x-.047,y,.658,.054,top-base,.019,0xb0a28a)
  }
 }
 for(let a of [-1,1])f.slab(a*(width/2-.36),y,-.28,1.04,top-base,.97,warm,stone,7,7)
}
function verticalGlass(f,width,base,top,n,floors,glass,stone,low){
 const pitch=width/n,high=top-base,y=(base+top)*.5;
 f.pane(0,y,-.27,width,high,white,glass,n/6,floors/4);
 for(let i=0;i<=n;i++){
  const u=(i-n/2)*pitch;
  f.slab(u,y,-.02,.18,high,.64,0x242d30);
  f.slab(u,y,.25,low?.21:.32,high,.61,0xe5e1d9,stone,6,8);
  f.slab(u+pitch/2,y,-.17,.045,high,.22,0x8d9696)
 }
 for(let j=1;j<floors;j++)f.slab(0,base+high*j/floors,-.21,width,.13,.22,0x4a504e);
 for(let s of [-1,1])f.slab(s*(width/2-.27),y,-.25,.72,high,.62,warm,stone,6,8);
 f.slab(0,top-.12,-.05,width,.24,.67,0xc2c4c0)
}
function diamond(){
 return surface('mc-pylon',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#d6cfc1');
  for(let i=0;i<3;i++){
   g.save();g.translate(w/2,h*.55);g.rotate(2*PI*i/3);
   g.beginPath();g.moveTo(0,0);g.lineTo(-33,-57.2);g.lineTo(0,-114.4);g.lineTo(33,-57.2);
   g.closePath();g.fillStyle='#c02320';g.fill();g.restore()
  }
 })
}
// Late 2026, the north end of the Nakadori elevation.
// https://www.mitsubishicorp.com/jp/en/ryowa/information/261001/
// https://www.mitsubishicorp.com/jp/ja/info/2026/info_20260216001.html
function place231(k,f,x){
 const cafe=surface('mc-231-shop',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#1b3937','#556663','#abafa4','#413c37','#676559'].forEach((v,i)=>t.addColorStop(i/4,v));
  r(0,0,w,h,t);
  for(let i=0;i<100;i++)r(8*i,145,3,269,'#2b140f3b');
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)r(65+i*71,45+j*28,14-j*3,3,'#ffedc6');
  for(let i=0;i<7;i++){
   r(9+i*112,145,83,188,'#221e16');
   for(let j=0;j<3;j++){
    const y=227+46*j;
    r(9+i*112,y,83,4,'#bc9c64');
    for(let m=0;m<6;m++)r(13+i*112+m*13,y-22,8,22,R()>.5?'#e9d3aa':'#886a54')
   }
  }
  r(0,199,w,99,'#8daaa9cb');r(0,201,w,1,'#c3cccd');r(0,447,w,34,'#bbcecaa2');
  for(let j=0;j<5;j++){
   const x=37+j*50,y=418+R()*47;
   r(x-15,y,34,45,'#cac3aa');
   for(let i=0;i<60;i++){
    const u=x-30+R()*61,v=y-R()*80;
    g.beginPath();g.ellipse(u,v,3+R()*4,6+R()*5,R()*3,0,2*PI);
    g.fillStyle=v>y-49?'#405833':['#dab3a0','#f5e8c5','#808e3c','#c95039'][Math.floor(4*R())];g.fill()
   }
  }
  r(0,0,w,h,'#49848c52');r(0,241,w,2,'#1928257e');r(0,22,w,12,'#08171788');
  g.fillStyle='#dbece7';g.font='bold 19px Arial';g.textAlign='right';
  for(const [i,line] of ['CAFE','FLOWER','& SOMETHING'].entries())g.fillText(line,741,371+24*i,135)
 });
 // Full-height stone surround and a stepped white reveal, photo from 2026.
 const name=surface('mc-231-lettering',480,286,(g,w,h,r)=>{
  r(0,0,w,h,'#e4e2de');
  for(let a of [70,115,200,245,290,379])r(a,48,29,98,'#212226');
  g.font='500 58px Arial';g.fillStyle='#232325';g.textAlign='center';g.fillText('231 PLACE',240,221)
 });
 f.pane(x,3.68,.095,8.03,7.08,white,cafe);
 for(let i of [-1,1]){
  for(let j=0;j<3;j++)f.slab(x+i*(1.76+j*1.08),4.99,.14,.064,4.43,.11,0x233531);
  f.slab(x+i*4.09,3.73,.14,.27,7.18,.23,0x51544b);
  f.slab(x+i*1.692,3.71,.196,.84,7.18,.265,0xcfc8ba);
  for(let j=1;j<9;j++)f.slab(x+i*1.692,.12+j*.8,.333,.84,.011,.014,0x897d6f);
  f.slab(x+i*1.69,.23,.24,.845,.22,.215,0x494643);
  f.slab(x+i*1.69,1.4,.34,.41,.78,.15,0x524841);
  f.slab(x+i*1.69,1.4,.425,.35,.71,.015,0xf5e9dc);
  for(let j=0;j<5;j++)f.slab(x+i*(1.21-j*.105),3.27,.32-j*.046,.118,6.31,.07,0xf4f1ee);
  f.slab(x+i*.741,1.34,.214,.071,2.4,.17,0x282727)
 }
 f.slab(x,6.86,.25,2.6,.88,.28,0xcfc8ba);
 for(let j=0;j<5;j++)f.slab(x,6.38-j*.105,.32-j*.046,2.45-j*.21,.12,.07,0xf6f2ec);
 f.slab(x,4.16,.125,1.55,3.48,.04,0xe4e2de);
 f.pane(x,4.15,.154,1.47,.84,white,name);
 f.slab(x,2.63,.327,1.66,.266,.43,0x2d292a);
 f.slab(x,2.47,.402,.068,.019,.064,white,k.opal);
 f.pane(x,1.33,.124,1.41,2.35,white,foyer(false),.26,1);
 f.slab(x,1.34,.2,.05,2.35,.081,0x262327);
 for(let h of [.24,1.45,2.37])f.slab(x,h,.185,1.53,.061,.06,ink)
}
// Nakadori, looking west. The automatic office door and 231 PLACE are
// behind the same deep soffit. Neither is the public passage on B1.
// The name is on the door header, not on either granite return.
function nakaEntrance(k){
 const f=face(k,42.15,0,half),{depth:reveal,span}=mcPilotis,door=-4.98;
 const g=face(k,42.15-reveal,0,half);
 const dark=0x222b2c,nickel=0x898e87;
 const granite=surface('mc-naka-granite',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#c8cac8');
  for(let i=0;i<21000;i++){
   const c=R();r(R()*w,R()*h,1+R(),1+R(),c<.35?'#1c2b3d39':'#ffffff63')
  }
  for(let j=0;j<4;j++){
   r(0,j*96,w,1.25,'#50575d');r(0,j*96+1.25,w,.8,'#eee');
   r(j*96,0,1,h,'#676967')
  }
  r(0,18,w,1,'#485156');r(0,366,w,1,'#485156')
 },true);
 const paving=surface('mc-naka-paving',512,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#9b9b9b');
  for(let j=0;j<8;j++)for(let i=0;i<10;i++){
   const k=Math.round(181+R()*9);
   r(i*w/10,j*32,w/10-.65,31.4,'rgb('+k+','+(k+1)+','+(k+2)+')')
  }
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#2c3035a8');t.addColorStop(1,'#5f61641c');r(0,0,w,h,t)
 });
 k.quad(f.point(-span/2,.168,0),f.point(span/2,.168,0),f.point(span/2,.168,-reveal-.19),f.point(-span/2,.168,-reveal-.19),white,paving,3,1);
 const label=surface('mc-naka-company',768,168,(g,w,h,r)=>{
  const metal=g.createLinearGradient(0,0,0,h);
  ['#b3b5ac','#e3e2dc','#bdbfb7'].forEach((c,i)=>metal.addColorStop(i*.5,c));
  r(0,0,w,h,metal);
  for(let i=0;i<3;i++){
   g.save();g.translate(81,92);g.rotate(i*2*PI/3);
   g.beginPath();g.moveTo(0,0);g.lineTo(-17,-29.45);g.lineTo(0,-58.9);g.lineTo(17,-29.45);
   g.closePath();g.fillStyle='#c21b1c';g.fill();g.restore()
  }
  g.fillStyle='#171d20';g.font='bold 77px "Noto Sans CJK JP",sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText('三菱商事株式会社',430,81,590)
 });
 label.name=label.map.name;
 const glass=surface('mc-naka-glass',768,512,(g,w,h,r,R)=>{
  const shade=g.createLinearGradient(0,0,0,h);
  ['#1c3436','#4c6660','#a2b9ab','#74958a','#536960'].forEach((c,i)=>shade.addColorStop(i/4,c));
  r(0,0,w,h,shade);
  for(let i=0;i<12;i++){
   r(i*64,0,63,h,i%3?'#dee8df12':'#23363217');
   for(let j=0;j<4;j++)r(i*64+3,13+j*53,58,2,'#fff8cf89')
  }
  // Reflected tree canopy in the upper panes. Drawn in the material itself.
  for(let i=0;i<1250;i++){
   const x=R()*w,y=115+Math.sin(x/95)*60+R()*142;
   g.fillStyle=R()>.6?'#dbf4d11d':'#1c3d2b1d';g.beginPath();
   g.ellipse(x,y,2+R()*9,3+R()*13,R()*PI,0,2*PI);g.fill()
  }
  for(let y of [405,409])r(0,y,w,1.75,'#ebead660')
 });
 glass.transparent=true;glass.depthWrite=false;glass.opacity=.48;glass.name='Lobbies';
 // Granite end walls, shadowed sides of the pilotis, dark metal fascia.
 for(const a of [-1,1]){
  f.slab(a*16.8,4.04,-2.47,3.56,7.96,5.29,white,granite,5.3,5);
  f.slab(a*16.8,.27,-2.47,3.58,.22,5.32,0x626565);
  f.slab(a*16.8,7.16,-.043,3.57,.046,.43,0x6a7472);
  g.slab(a*14.01,3.9,-.63,2.21,7.62,1.2,0x56605e,granite,5.3,5)
 }
 f.slab(0,7.97,-2.91,30.06,.59,6.66,0x444c4f);
 f.slab(0,8.53,.38,30.14,.89,.37,0xb9bfbb);
 f.slab(0,8.06,.49,30.14,.115,.25,0x717675);
 f.slab(0,7.81,.458,30.12,.28,.123,0xb1b5b0);
 for(let j=0;j<=8;j++){
  const z=.32-.68*j;
  f.slab(0,7.62,z,30.09,.089,.085,0x686d6c);
  if(j%2)for(let u of [-10,-4,2,8])f.slab(u,7.56,z-.29,.22,.022,.1,white,k.opal)
 }
 // Continuous clear lobby glazing with a central sliding door, an inner
 // vestibule and its narrow rails. The office mark spans only the doorway.
 g.pane(door,3.9,.008,16.05,7.48,white,glass);
 for(let i=-5;i<=5;i++){
  const u=door+i*1.45,short=Math.abs(i)<2;
  g.slab(u,short?5.82:3.9,.082,.075,short?3.68:7.49,.17,dark);
  if(i!==0)g.slab(u-.033,3.91,.178,.014,7.47,.026,nickel)
 }
 for(const h of [.22,3.94,7.55])g.slab(door,h,.09,16.09,.058,.145,dark);
 for(let i=0;i<5;i++)g.slab(door,7.35,-1.29-i*2.37,14.85,.05,.094,white,k.opal);
 for(const a of [-1,1]){
  const u=door+a*1.45;
  g.slab(u,2,.133,.089,3.78,.186,dark);
  g.slab(u,2,-.48,.072,3.78,1.08,nickel);
  g.slab(door+a*1.077,2,.14,.049,3.69,.09,0x5e685f);
  g.slab(door+a*.525,.27,.128,1.02,.097,.082,nickel);
  g.slab(door+a*.525,1.59,.169,1.02,.017,.046,0xc5c7af)
 }
 g.pane(door,2.05,-1.11,2.91,3.68,white,foyer(false),.3,1);
 g.slab(door,2,.122,.055,3.74,.054,0x3e443e);
 g.slab(door,3.66,.17,2.96,.526,.188,0x575d59);
 g.pane(door,3.66,.282,2.06,.45,white,label);
 g.slab(door,.184,.47,3.32,.037,1.43,0x3a3c37);
 // The former shop in older reference views was replaced in March 2026.
 const shop=8.08;
 g.slab(shop,3.88,-.41,9.84,7.61,.78,0x383834);
 g.slab(12.52,3.89,.008,.79,7.6,.32,0xabaaa5,granite,5,5);
 place231(k,g,shop)
}
function hibiyaEntrance(k,stone){
 const f=face(k,-42.15,0,-half),end=7;
 const glass=surface('mc-transparent',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#588392');r(5,6,66,121,'#e0f4f629');r(137,0,29,h,'#dbe7ef20');
  r(0,82,w,1.2,'#f3ffff');r(0,86,w,1.4,'#f3ffff')
 });
 glass.transparent=true;glass.depthWrite=false;glass.opacity=.33;glass.name='Lobbies';
 // The glazed lobby is modelled all the way through. It is visible from
 // either pavement, with no walk-through into the corporate ground floor.
 f.pane(0,4,-2.87,14,7.96,white,glass,4,1);
 for(let i=-5;i<=5;i++)f.slab(i*1.4,5.6,-2.79,.062,4.74,.13,zinc);
 for(let h of [3.26,5.28,7.31])f.slab(0,h,-2.81,14,.061,.18,ink);
 for(let a of [-1,1]){
  portals(f,a*2.42,-2.77,4.32,2,0x686961);
  f.slab(a*6.46,1.71,-2.8,1.21,3.41,.17,ink);
  f.pane(a*6.46,1.71,-2.69,1.18,3.3,white,foyer(false),.15,1);
  f.slab(a*7.9,4,-1.32,1.5,7.98,2.68,0xe7e0d8,stone,8,6);
  f.slab(a*7.9,.31,-1.32,1.53,.33,2.76,0x6a6660);
  f.post(a*5.86,-.84,[[.13,.63],[.38,.63,0x686255],[.42,.599,0x9e988e],[7.76,.599,0xc3bbb0],[8,.6,0x625d56]],12);
  f.slab(a*13.53,4,-1.05,9.78,7.99,1.96,0xddd8ce,stone,7,6);
  f.slab(a*13.53,.41,-.65,9.89,.57,1.27,0x817c75);
  f.pane(a*13.4,4.22,-.042,7.64,6.11,white,foyer(false),.8,1);
  for(let j=-2;j<=2;j++)f.slab(a*13.4+j*1.9,4.2,.023,.109,6.24,.21,ink);
  for(let h of [1.16,3.82,7.27])f.slab(a*13.4,h,.011,7.68,.14,.23,0x706a60);
  for(let i=0;i<4;i++)f.slab(a*(.91+1.38*i),3.9,-1.59,.12,.025,.12,white,k.opal)
 }
 // Slender projecting glass-and-metal canopy and the portal piers.
 f.slab(0,4.11,-1.19,end*2,.34,3.51,0xa6a395);
 f.slab(0,3.97,.57,end*2+.08,.095,.12,0x494840);
 f.slab(0,4.21,.608,end*2+.05,.053,.08,0xe6e4de);
 for(let i=-5;i<=5;i++)f.slab(i*1.14,3.92,-1.192,.024,.06,3.4,0x73776e);
 f.slab(0,3.59,-2.61,10.2,.63,.18,0x3c413c);
 f.pane(0,3.6,-2.504,4.1,.484,white,plate('三 菱 商 事 ビ ル','#383937','#e6dfd2'));
 f.pane(-7.9,2.18,.046,.76,.76,white,diamond());
 f.pane(-7.9,1.6,.048,1.34,.215,white,plate('三 菱 商 事','#d6cfc1','#242623'))
}
function mcLane(k,s,z,stone){
 const f=face(k,0,s*z,s===1?0:PI);
 f.slab(0,4,-2.65,84.25,8,1.21,0xd4c8be,stone,7,6);
 // North door on the street connecting Nakadori and Hibiya-dori.
 for(let j=-5;j<=5;j++){
  const x=j*7.54;
  f.pane(x,4,-1.99,7.55,7.78,white,foyer(false),.76,1,j*.22,0);
  f.slab(x,1.03,-1.66,7.62,1.81,.66,0xcac1b1,stone,5,8);
  f.slab(x,.28,-1.52,7.65,.28,.97,0x706e63);
  f.slab(x,5.47,-1.88,7.66,.14,.29,ink);
  if(j===0&&s<0){
   f.pane(0,2.05,-.73,7.28,3.97,white,foyer(false),.8,1);
   portals(f,0,-.68,5.3,2,ink);
   f.slab(0,3.98,-.11,7.54,.24,2.98,0x816e5d);
   f.pane(0,3.57,-.6,3.71,.48,white,plate('三 菱 商 事 ビ ル','#383937','#e6dfd2'))
  }
 }
 for(let i=0;i<12;i++){
  const x=(i-5.5)*7.54;
  f.slab(x,4,-.96,1.24,8,2.36,warm,stone,6,6);
  f.slab(x,.35,-.96,1.26,.41,2.4,0x74756c);
  f.slab(x,7.87,-.96,1.26,.24,2.38,0x69645c)
 }
}

export function mitsubishi(scene,block,b){
 const k=parcel(scene,block,b,'三菱商事ビル',b.p),stone=masonry(false),glass=glazing(false);
 // Two opposing stone frames around the glazed through-lobby.
 k.box(0,.126,0,84.26,.075,37.17,0xc4bbad);
 k.box(0,8.17,0,84.31,.34,37.29,0x837e75);
 for(let side of [-1,1]){
  k.box(-1.9,4,side*7.46,77.2,8,.93,0xd9d0bf,stone,8,6);
  k.box(-1.9,.37,side*6.96,77.2,.46,.17,0x6f6b60);
  for(let i=-5;i<=5;i++){
   k.box(i*6.71,4,side*6.5,1.4,8,1.27,0xdad5c9,stone,7,6);
   k.box(i*6.71,7.95,side*3.45,.21,.081,3.5,white,k.opal)
  }
  mcLane(k,side,18.65,stone);
  if(side===1)nakaEntrance(k);else hibiyaEntrance(k,stone);
  const end=face(k,side*42.15,0,side*half);
  const long=face(k,0,side*18.64,side===1?0:PI);
  const high=face(k,.28,side*18.64,side===1?0:PI);
  // PLATEAU roof lines at 29.7 and 96.17 m above this parcel.
  stoneGrid(long,83.74,8.57,29.15,28,5,glass,stone,true);
  verticalGlass(end,37.22,8,29.74,12,5,glass,stone,true);
  stoneGrid(high,66.51,30.04,95.46,20,15,glass,stone,false);
  verticalGlass(face(k,.28+33.52*side,0,side*half),37.27,29.61,96.15,12,15,glass,stone,false)
 }
 k.box(0,29.63,0,84.44,.2,37.33,0xb1b2ae);
 k.box(.28,96.1,0,67.1,.19,37.33,0xafb8bb);
 k.roof(94);
 // Recessed screened mechanical floors behind the glass finials.
 for(const side of [-1,1]){
  const long=face(k,.28,side*15.86,side===1?0:PI);
  long.pane(0,104.33,.15,67.08,16.45,0xbac3bf,glass,4,1);
  for(let j=-11;j<=11;j++)long.slab(j*2.91,104.34,.31,.135,16.47,.33,0xb6b5b0);
  verticalGlass(face(k,.28+33.6*side,.13,side*half),31.45,96.11,112.61,10,4,glass,stone,false)
 }
 k.finish()
}

// Grey-pink granite, a much coarser grain than the neighbouring stone.
function nykStone(){
 return surface('nyk-granite',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#c6afa0');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   r(i*128,j*96,128,96,R()>.5?'#8674641a':'#fcebd229');
   r(i*128,j*96,1.3,96,'#443b35a6');r(i*128,j*96,128,1.2,'#322a2497')
  }
  for(let j=0;j<24500;j++){
   const x=R()*w,y=R()*h,c=R();
   r(x,y,1+R()*2,1+R()*1.7,c<.25?'#2c242074':c<.6?'#725a4933':'#fffbeb77')
  }
 },true)
}
// Clockwise perimeter of the main elevation above the one-storey canopy.
// The tower steps back 5.7 m at both ends. The wide piers continue through
// the exposed pilotis only. Broad light spandrels wrap the ribbon windows.
function nykUpper(k,stone,top){
 const glass=glazing(true),rise=(top-8)/14;
 const ring=[
  [-42.54,-12.06,2],[-25.68,-11.94,1],[-25.64,-17.6,6],
  [26.05,-17.23,1],[25.99,-11.45,2],[42.55,-11.32,3],
  [42.55,14.8,2],[25.71,14.68,1],[25.67,20.36,6],
  [-26.02,19.99,1],[-25.98,14.33,2],[-42.54,14.2,3]
 ];
 for(let i=0;i<ring.length;i++){
  const [X,Z,count]=ring[i],[x,z]=ring[(i+1)%ring.length];
  const length=hypot(X-x,Z-z),a=atan2(z-Z,X-x),c=cos(a),s=sin(a);
  const p=(u,y,d)=>[(x+X)/2+u*c+d*s,y,(z+Z)/2-u*s+d*c];
  const y=(8+top)*.5,w=length/count;
  k.panel(...p(0,y,-.32),length+.005,top-8,a,white,glass,count/2,14/4,0,-.29);
  if(count>1)for(let j=0;j<count;j++){
   if(i===5&&j===0)continue; // Replaced by the south-east corner pier.
   const [u,,v]=p((j-count*.5)*w,0,-.2);
   k.box(u,4,v,1.4,8,1.4,0xe5dbcd,stone,5.6,4.8);
   k.box(u,.36,v,1.43,.46,1.43,0x625951)
  }
  // Management company's west facade. Shade under the horizontal bands.
  for(let j=0;j<14;j++){
   const h=8+j*rise,l=length/2;
   k.panel(...p(0,h+.766,0),length,1.532,a,0xd3d2cb);
   k.panel(...p(0,h+.09,.006),length,.18,a,0x949a97);
   k.panel(...p(0,h+1.49,.006),length,.074,a,0xedede9);
   for(let v=1;v<count*3;v++)k.panel(...p((v-count*1.5)*w/3,h+.811,.009),.019,1.42,a,0x85837f);
   k.quad(p(-l,h,-.37),p(l,h,-.37),p(l,h,0),p(-l,h,0),0x5c6060);
   k.quad(p(-l,h+1.53,0),p(l,h+1.53,0),p(l,h+1.53,-.37),p(-l,h+1.53,-.37),0xe1e0d9)
  }
  k.beam(p(-length/2,8,-.185),p(-length/2,top,-.185),.38,0xbabbb5);
  k.beam(p(-length/2,top-.28,0),p(length/2,top-.28,0),.57,0xc6b9a4)
 }
 k.roof(57)
}
function nykCanopy(k,stone,b){
 const p=b.p.map(v=>k.local(...v));
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],a=atan2(Z-z,x-X);
  const length=hypot(X-x,Z-z);
  k.panel((x+X)/2,7.42,(z+Z)/2,length,1.17,a,0xb3a89e,stone,length/5,.25);
  k.beam([x,6.88,z],[X,6.88,Z],.19,0x423a32);
  k.beam([x,7.94,z],[X,7.94,Z],.14,0x7e6f5d);
  for(let h of [6.834,8]){
   const A=[x,h,z],B=[X,h,Z],O=[0,h,0];
   k.quad(h===8?B:A,h===8?A:B,O,O,h===8?0x635d56:0x655448)
  }
 }
}
// Display windows following the 2015 Tokujin Yoshioka space design, with
// the crimson horizontal rails. Width and advertised looks are illustrative.
// https://www.japandesign.ne.jp/space/150415_issey_miyake_marunouchi/
function boutique(k,f){
 const backdrop=surface('nyk-display',1024,512,(g,w,h,r,R)=>{
  const light=g.createLinearGradient(0,0,0,h);
  ['#2d2824','#6a5e51','#dbc292','#ae926c','#443e36'].forEach((c,i)=>light.addColorStop(i/4,c));
  r(0,0,w,h,light);
  for(let j=0;j<3;j++){
   const y=45+24*j;
   for(let i=0;i<12;i++){
    const x=i*88+16;
    g.fillStyle='#fbf5df';g.beginPath();g.ellipse(x,y,7-j*1.35,3-j*.55,0,0,2*PI);g.fill()
   }
  }
  for(let i=0;i<16;i++){
   const x=i*64;
   r(x,128,61,296,i%5?'#8e7d65':'#756449');
   r(x+1,128,60,270,'#c6af8c');
   for(let j=0;j<120;j++)r(x+R()*59,129+R()*262,R()*6,1+R()*5,'#49362b2a')
  }
  r(42,276,932,6,'#c9251d');r(42,282,932,4,'#4d140f');
  for(let j=0;j<48;j++){
   const x=72+j*18.2,y=297+R()*8;
   const col=['#f2e9d2','#202026','#9b4739','#3a4243','#39302d','#eee2d1'][Math.floor(R()*6)];
   r(x-2,286,2,11,'#413d39');
   r(x-6,y,17,87+R()*31,col);r(x-3,y,4,89,'#ffffff15');r(x+6,y+3,4,89,'#12121244')
  }
  for(let j of [89,763]){r(j,391,125,46,'#b6aa9e');r(j,389,125,4,'#fff9ef')}
 });
 const displayGlass=surface('nyk-window',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#8eacb5');r(0,8,47,119,'#ebf1ef32');
  r(0,85,w,1,'#eff7ea');r(0,87,w,1,'#edefdf')
 });
 displayGlass.name='Lobbies';displayGlass.transparent=true;
 displayGlass.opacity=.24;displayGlass.depthWrite=false;
 const h=4.71;
 f.pane(0,2.55,-3.32,24.78,h,white,backdrop,2,1);
 f.pane(0,2.55,-.52,24.68,h,white,displayGlass,6,1);
 f.slab(0,.165,-1.98,24.7,.12,3.1,0xc1b6a4);
 f.slab(0,4.96,-1.83,24.81,.21,3.57,0x5f574b);
 for(let j=-6;j<=6;j++)f.slab(j*2.04,4.828,-1.27,.105,.037,.083,white,k.opal);
 for(let j=-6;j<=6;j++)f.slab(j*2.04,2.55,-.47,.03,h,.084,0x4c4a3e);
 for(let side of [-1,1]){
  f.slab(side*12.42,2.5,-1.53,.52,4.97,3.94,0x4f473d);
  f.slab(side*6.89,2.32,-1.77,9.18,.076,.095,0xc71c14);
  f.slab(side*6.89,.32,-1.47,8.6,.21,1.64,0x736963);
  for(let j=0;j<3;j++){
   const u=side*(3.97+2.69*j);
   const col=[0xece2d0,0x32312d,0xa24b2e,0x4b677a][j+(side===1?1:0)];
   f.post(u,-1.19,[[.43,.19],[.48,.19,ink],[.49,.026,ink],[.67,.026,zinc],[.67,.37,col],[.85,.34,col],[1.41,.154,col],[1.84,.224,col],[1.93,.089,col],[2.12,.094,0x49463f],[2.21,.018,0x49463f]],9);
   f.slab(u,2.26,-1.45,.031,.11,.66,ink)
  }
 }
 f.slab(0,5.91,-.73,25.31,1.94,1.41,0x2b2825);
 f.pane(0,5.73,-.007,6.68,.8,white,plate('ISSEY MIYAKE','#252420','#fcf9f4'));
 portals(f,0,-.33,4.06,2,0x6a6762);
 for(let i of [-1,1])f.slab(i*2.045,2.45,-.22,.15,4.71,.58,0x393729)
}
// South-east corner on Nakadori. Historical frontage, not a public shop
// or a current service point. The adjacent clothing bays remain separate.
// https://www.rasin.co.jp/blog/rolex_servicesenter/
// https://www.rolex.com/ja-jp/watch-care-and-service/service-locator/japan/tokyo
function nykCorner(k){
 const f=face(k,42.5,16.97,half);
 const slate=0x282e32,metal=0x7a7d75,brass=0xc1a269;
 const pale=surface('nyk-east-stone',256,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#d4d6d4');
  for(let j=0;j<6000;j++)r(R()*w,R()*h,1.3,1.6,R()<.53?'#19324416':'#ffffff4a');
  for(let j=0;j<3;j++){
   r(0,j*128,w,1.45,'#676761');r(0,j*128+1.45,w,.86,'#eee')
  }
 },true);
 const panel=surface('nyk-rolex-sign',896,216,(g,w,h,r,R)=>{
  const stone=g.createLinearGradient(0,0,0,h);
  ['#181f22','#34403f','#222d2c','#0c1716'].forEach((c,i)=>stone.addColorStop(i/3,c));
  r(0,0,w,h,stone);
  for(let i=0;i<4400;i++)r(R()*w,R()*h,R()*4,2,'#bfc7ba17');
  const gold=g.createLinearGradient(0,28,0,h-23);
  ['#bd9650','#fff0a6','#d6b96a','#9c7938'].forEach((c,i)=>gold.addColorStop(i/3,c));
  for(const x of [100,796]){
   g.fillStyle=gold;
   for(let i=-2;i<=2;i++){
    const u=x+i*25,y=44+i*i*4;
    g.beginPath();g.moveTo(x-12+i*14,146);g.lineTo(u,y);g.lineTo(x+12+i*14,146);g.fill();
    g.beginPath();g.arc(u,y,8,0,2*PI);g.fill()
   }
   g.beginPath();g.ellipse(x,148,40,13,0,0,2*PI);g.fill();
   g.fillStyle='#1e2724';g.beginPath();g.ellipse(x,148,32,6,0,0,2*PI);g.fill()
  }
  g.font='bold 144px "Times New Roman",serif';g.textAlign='center';
  g.fillStyle='#12120c';g.fillText('ROLEX',450,164,505);
  g.fillStyle=gold;g.fillText('ROLEX',447,160,505)
 });
 panel.name=panel.map.name;
 const lobby=surface('nyk-corner-light',512,512,(g,w,h,r,R)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  ['#635943','#edd9a9','#fcf1cc','#ebd9b1','#948e7f'].forEach((c,j)=>bg.addColorStop(j/4,c));
  r(0,0,w,h,bg);
  for(let i=0;i<4;i++){
   r(29+i*131,87,2,347,'#99866667');
   r(35+i*131,52,37,4,'#fff6de')
  }
  r(0,421,w,20,'#8e775a');r(0,443,w,3,'#6a5437');r(0,455,w,53,'#b7b4a690');
  for(let j=0;j<7;j++)r(j*81,0,18+R()*43,h,'#617e8623')
 });
 const top=surface('nyk-corner-glass',512,320,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#15252e','#354950','#687779','#43554d'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let j=0;j<13;j++)r(j*40,0,R()*25,h,'#c9deea0a');
  for(let j=0;j<410;j++){
   g.fillStyle=R()<.51?'#29401c1f':'#90b77618';g.beginPath();
   g.ellipse(R()*w,R()*h,2+R()*6,2+R()*8,R()*PI,0,PI*2);g.fill()
  }
 });
 // Stone piers frame two tall bays. Use actual openings for the lettering
 // and keep the inset doors behind the two narrow, green-glass side lights.
 for(const x of [-6.47,-2.17,2.17]){
  f.slab(x,3.55,-.489,.91,6.81,1.12,white,pale,2.8,4.86);
  f.slab(x,.26,-.43,.94,.22,1.24,0x626260)
 }
 for(let i of [0,-4.32]){
  f.pane(i,5.52,-.28,3.53,2.45,white,top);
  f.slab(i,5.52,-.21,.066,2.44,.15,slate);
  f.slab(i,3.90,-.275,3.48,1.08,.352,slate);
  for(let y of [3.42,4.38])f.slab(i,y,-.08,3.51,.085,.21,metal)
 }
 f.slab(-2.15,7.38,.02,9.63,1.03,.32,white,pale,3.36,4.86);
 f.slab(-2.15,6.87,.06,9.65,.087,.29,0x444847);
 f.slab(-2.15,7.93,.07,9.67,.091,.36,0x797e81);
 f.pane(0,3.9,-.061,3.31,.795,white,panel);
 f.pane(0,1.79,-1.42,3.49,3.31,white,lobby);
 f.slab(0,.195,-.69,3.5,.092,1.52,0x4b4841);
 f.slab(0,3.37,-.84,3.51,.129,1.49,slate);
 for(const a of [-1,1]){
  f.pane(a*1.348,1.81,-.21,.76,3.12,0x859789,top);
  for(let x of [.96,1.72])f.slab(x*a,1.77,-.226,.07,3.22,.18,metal);
  for(let i=0;i<=5;i++)f.slab(a*1.34,.245+i*.625,-.176,.79,.028,.09,metal);
  f.slab(a*.936,1.78,-.596,.081,3.21,.87,slate);
  f.slab(a*.837,1.49,-.74,.091,2.61,.11,slate);
  f.slab(a*.123,1.44,-.59,.038,1.06,.065,brass);
  for(let h of [.92,1.96])f.slab(a*.123,h,-.662,.042,.056,.156,brass);
  f.slab(a*.47,3.25,-.624,.102,.04,.116,white,k.opal)
 }
 for(let h of [.29,2.78,3.32])f.slab(0,h,-.73,1.89,.096,.13,slate);
 f.slab(0,1.51,-.72,.067,2.59,.087,slate);
 f.slab(0,1.64,-.676,1.84,.023,.04,0xd5d0bd);
 f.pane(-4.32,1.83,-.43,3.51,3.16,white,lobby);
 for(let j=-1;j<=1;j++)f.slab(-4.32+j*1.25,1.8,-.31,.049,3.19,.18,slate);
 f.slab(-4.32,.344,-.33,3.51,.27,.35,0x555954);
 // Carry the lit window and its transom around the corner into the side lane.
 const side=face(k,40.21,23.925,0);
 side.pane(0,2.03,-.27,3.53,2.87,white,lobby);
 side.pane(0,5.49,-.27,3.53,2.42,white,top);
 side.slab(0,3.91,-.214,3.52,1.01,.23,slate);
 side.slab(0,.389,-.25,3.52,.57,.31,0x535457);
 for(let x of [-1.73,0,1.73])side.slab(x,3.63,-.193,.083,6.29,.157,slate);
 side.slab(-1.98,3.5,-.41,.4,6.72,.72,white,pale,2.8,4.86);
 side.slab(-.021,7.38,.016,4.78,1.03,.21,white,pale,3.36,4.86);
 side.slab(-.021,6.87,.063,4.78,.087,.195,0x444847);
 side.slab(-.021,7.93,.07,4.78,.091,.23,0x797e81)
}
function nykNorth(k,stone){
 const f=face(k,.1,-17.39,PI);
 f.pane(0,3.41,-1.92,51.3,6.79,white,foyer(true),4.9,1);
 for(let i=-3;i<=3;i++){
  const x=i*8.54;
  f.slab(x,3.38,-1.31,1.24,6.77,1.55,0xc6b9ad,stone,5,5);
  f.slab(x,.31,-1.28,1.28,.35,1.61,0x51483f);
  if(i===3)break;
  const u=x+4.27;
  f.slab(u,.35,-1.61,7.37,.41,.68,0x534a42);
  f.slab(u,4.47,-1.64,7.37,.14,.69,0x564e45);
  for(let s of [-1,0,1])f.slab(u+1.87*s,3.47,-1.82,.069,6.46,.16,0x615348);
  if(Math.abs(u)>19){
   // Two discrete Gyoko-dori doors, either side of the central window bays.
   f.pane(u,2.07,-.77,7.25,3.89,white,foyer(true),.71,1);
   portals(f,u,-.59,5.68,2,0x4b4137);
   f.slab(u,3.85,-.48,7.4,.81,.46,0x332d28);
   f.pane(u,3.85,-.235,4.05,.57,white,plate('郵 船 ビ ル デ ィ ン グ','#302a25','#e1d2b6'));
   f.slab(u,.185,-.11,6.22,.05,2.52,0x47433e)
  }
 }
 // Lights under the full-width brow, extending beyond the central doors.
 for(let j=-9;j<=9;j++){
  f.slab(j*4.04,6.773,3.58,.022,.082,5.87,0x46372b);
  for(let d of [1.69,5.07])f.slab(j*4.04+1.2,6.77,d,.16,.033,.16,white,k.opal)
 }
 for(const s of [-1,1]){
  const wing=face(k,s*34.08,-11.7,PI);
  wing.pane(0,3.4,.04,16.99,6.8,white,foyer(true),1.66,1);
  wing.slab(0,.36,.12,16.97,.41,.44,0x71625b);
  wing.slab(0,5.11,.09,16.97,.15,.24,ink);
  for(let j=-3;j<=3;j++)wing.slab(j*2.07,3.41,.11,.089,6.8,.28,0x665343);
  k.box(s*25.41,3.4,-13.57,.97,6.8,5.93,0xdecfbe,stone,5,5);
  k.box(s*39.17,3.41,-19.42,1.83,6.83,1.83,0xe4d7c6,stone,5,4.83);
  k.box(s*39.17,.31,-19.42,1.88,.36,1.88,0x685b54)
 }
}

export function yusen(scene,block,b){
 const k=parcel(scene,block,b,'郵船ビルディング',[b.p[5],b.p[4]]),stone=nykStone();
 nykCanopy(k,stone,b);
 nykUpper(k,stone,60.76);
 nykNorth(k,stone);
 const west=face(k,-42.52,1.09,-half),south=face(k,0,23.92,0);
 // Daylit west windows and the service elevation facing Mitsubishi.
 west.pane(0,3.39,-1.06,25.96,6.78,white,foyer(true),2.5,1);
 west.slab(0,.59,-.84,26,1.08,.59,0xb4a493,stone,4,4);
 west.slab(0,5.21,-.88,26,.23,.6,0x685a4a);
 for(let j=-5;j<=5;j++)west.slab(j*2.13,3.45,-.96,.091,6.39,.28,0x615447);
 south.slab(-.63,3.38,-1.46,83.5,6.81,1.12,0xd6ccbd,stone,5.8,4.8);
 for(let j=-4;j<=4;j++){
  const u=j*8.45;
  south.pane(u,3.26,-.86,7.45,5.12,0xc2c6c6,foyer(true),.75,1,j*.15,0);
  south.slab(u,5.83,-.74,7.55,.19,.44,ink);
  south.slab(u,.62,-.79,7.54,.28,.4,0x72665c)
 }
 for(const side of [-1,1]){
  if(side===-1){
   k.box(-41.72,3.43,18.99,1.43,6.85,9.84,0xd5c3b4,stone,6,5);
   k.box(-41.72,.36,18.99,1.49,.49,9.92,0x5b514b)
  }
  k.box(side*41.72,3.43,-11.43,1.43,6.85,1.57,0xe0cab8,stone,6,5)
 }
 boutique(k,face(k,42.5,1.72,half));
 nykCorner(k);
 k.finish()
}
