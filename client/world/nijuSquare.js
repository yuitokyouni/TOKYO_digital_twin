import {canvasTexture} from '../render/texture.js';
// B1, east entrance from the Shin-Tokyo Building. Diagram has west at top:
// https://tosho-clinic.com/oshirase/kyujitsu_ent.pdf p.1, lower plan.
// https://ascii.jp/elem/000/004/143/4143250/ route a, photo 2.
// https://www.marunouchi.com/tenants/10073/ and /10087/ confirm B1.
// Shop order, finishes and spacing are illustrative. Only B1 is walkable.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {b5} from '../sim/links.js';

const PI=Math.PI,H=PI/2,Y=3.36,W=0xffffff,bronze=0x79604b,black=0x302c27;
const rooms=[
 [-128,-126,24,28], // portal
 [-150,-128,24,30], // main aisle
 [-157,-150,16,30], // landings and lift
 [-153,-150,30,42]  // clinic approach
];
export const nijuSquare={
 inside:(x,z)=>rooms.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)||
  (x>=b5.building.x-.65&&x<=b5.head&&Math.abs(z-b5.building.z)<=2),
 build
};
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};
 const text=(s,x,y,size,m,k)=>{
  g.font='500 '+size+'px "Noto Sans CJK JP","Hiragino Sans",sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(s,x,y,m)
 };
 const grad=(x,y,a,b,...colors)=>{
  const r=g.createLinearGradient(x,y,a,b);colors.forEach((k,i)=>r.addColorStop(i/(colors.length-1),k));return r
 };
 draw(rect,text,grad);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
// B5 from Hibiya-dori. The lower door, stairs, escalators and upper
// landing are drawn from the same dimensions on both sides of the link.
// https://ligare.jp/wp/wp-content/themes/ligare/assets/pdf/access.pdf
// https://fng.or.jp/koukyo/2018/12/10/b5/  (DSC03255 to DSC03258)
// https://www.fccj.or.jp/article/inquiries-access
// Heights, materials and the number of steps are approximations.
export function drawB5({box,panel,quad,beam,block},x,z,station=false){
 const base=x+b5.foot-b5.building.x,head=x+b5.head-b5.building.x,run=head-base;
 const lit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const glass=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.36,depthWrite:false});
 const cladding=paint(384,256,(r,t,g)=>{
  r(0,0,384,256,g(0,0,0,256,'#8c7153','#e5c491','#ebcfaa','#b09776'));
  for(let j=0;j<8;j++){
   r(0,j*32,384,1,'#71503260');
   for(let k=0;k<3;k++)r(k*128+j%2*64,j*32,1,32,'#553f2a46')
  }
 });
 const roof=paint(128,128,r=>{
  r(0,0,128,128,'#755436');
  for(let i=0;i<16;i++)r(0,i*8,128,1.6,'#3d2719')
 });
 const flat=(a,b,l,r,h,k)=>quad([a,h,l],[a,h,r],[b,h,r],[b,h,l],k,lit);
 const sign=(u,h,dir,jp,en,yellow=false)=>{
  const letters=paint(896,142,(r,t)=>{
   const k=yellow?'#191914':'#fffaeb';
   r(0,0,896,142,yellow?'#ffd842':'#232224');
   t(jp,448,48,59,847,k);t(en,448,108,29,842,k)
  });
  box(u,h,z,.1,.654,3.88,0x282423,lit);
  panel(u+Math.sin(dir)*.052,h,z,3.81,.606,dir,W,letters)
 };
 // Recessed lower vestibule. Keep the glass leaves outside the opening.
 flat(x,base,z-2,z+2,0,0x76685c);
 for(let j=0;j<8;j++)flat(x+j*.625,x+j*.625+.013,z-2,z+2,.003,0x3a352f);
 for(const s of [-1,1]){
  const edge=z+2*s;
  panel((x+base)/2,1.65,edge,base-x,3.3,s<0?0:PI,W,cladding,1.5);
  box((x+base)/2,.08,edge,base-x,.16,.042,black,lit);
  box(x+.24,1.23,z+1.879*s,.08,2.46,.24,0x98c0cc,glass);
  box(x+.24,1.23,z+1.76*s,.078,2.46,.046,bronze);
  box(x+.24,1.23,z+1.98*s,.18,2.46,.073,bronze);
  for(const h of [.94,1.04])box(x+.24,h,z+1.87*s,.09,.019,.21,0xe9e9e9,lit);
  quad([base,0,edge],[head,Y,edge],[head,Y+3.3,edge],[base,3.3,edge],W,cladding,2);
  for(const offset of [1.15,2.6,4.1])box(x+offset,3.268,z+s*1.06,.125,.041,.125,0xfff9df,lit);
  beam([base,3.24,z+s*1.06],[head,Y+3.24,z+s*1.06],.068,0xfff3cb)
 }
 quad([x,3.3,z-2],[x,3.3,z+2],[base,3.3,z+2],[base,3.3,z-2],W,roof,2,3);
 quad([base,3.3,z-2],[base,3.3,z+2],[head,3.3+Y,z+2],[head,3.3+Y,z-2],W,roof,3,3);
 sign(x+.36,2.795,H,'← 日比谷・有楽町　　二重橋前 →','Hibiya / Yurakucho                    Nijubashimae');
 sign(x+.24,2.795,-H,'B5　丸の内二重橋ビル　↑','Marunouchi Nijubashi Building',true);
 sign(x-6.41,1.57,H,'← 日比谷駅・有楽町駅　二重橋前駅 →','Hibiya / Yurakucho                     Nijubashimae');
 // Lift doors are scenery. The stairs and both escalator lanes can be walked.
 box(base-1.36,1.2,z-1.965,1.8,2.4,.097,0x302d29,lit);
 for(const s of [-1,1])panel(base-1.36+s*.385,1.077,z-1.91,.75,2.15,0,0x93897e,lit);
 box(base-1.36,2.27,z-1.90,.32,.087,.018,0xfad180,lit);
 for(let j=0;j<21;j++){
  const a=base+j*run/21,b=base+(j+1)*run/21,y=Y*(j+.5)/21;
  for(const [l,r,stair] of [[-2,-.5,true],[-.5,.5,false],[.5,2,false]]){
   flat(a,b,z+l,z+r,y,stair?0xa2988d:0x353538);
   panel(a,y-.08,z+(l+r)/2,r-l,.161,-H,stair?0x736a61:0x17191a,lit);
   flat(a,a+.027,z+l,z+r,y+.004,stair?0x453c32:0xdba936);
   if(!stair)for(let k=1;k<6;k++)flat(a+k*.05,a+k*.05+.006,z+l,z+r,y+.002,0x525255)
  }
 }
 panel(head,Y-.04,z,4,.081,-H,0x59534a,lit);
 for(const side of [-1.94,-.5,.5,1.94]){
  const v=z+side;
  const p=(t,h)=>[base+t,Y*Math.min(1,Math.max(0,t/run))+h,v];
  if(!station)block((base+head)/2,v,run+.86,.12);
  for(const [a,b] of [[-.35,0],[0,run],[run,run+.35]]){
   if(side> -1){
    quad(p(a,.04),p(b,.04),p(b,.915),p(a,.915),0x97bec8,glass);
    quad(p(a,-.1),p(b,-.1),p(b,.19),p(a,.19),0x777e82,lit);
    beam(p(a,.863),p(b,.863),.042,0xf9eedb)
   }
   beam(p(a,.94),p(b,.94),.068,side< -1?0xc0bdb7:0x262322)
  }
  if(side< -1){
   for(let i=0;i<=5;i++)beam(p(i*run/5,0),p(i*run/5,.94),.042,0xc0bdb7)
  }else for(const s of [-1,1]){
   const arc=t=>p((s>0?run:0)+s*(.35+.31*Math.sin(t)),.63+.31*Math.cos(t));
   for(let k=0;k<8;k++)beam(arc(k*PI/8),arc((k+1)*PI/8),.068,0x262322)
  }
 }
 for(const [u,h] of [[base-.66,.012],[head+.66,Y+.012]]){
  flat(u-.36,u+.36,z-.5,z+1.97,h,0x777674);
  flat(u-.2,u+.2,z-1.94,z-.51,h,0xe6bb38)
 }
 sign(head-.22,Y+2.788,H,'↓ B5　二重橋前駅・日比谷駅','Nijubashimae Sta. / Hibiya Sta.');
 sign(head-.34,Y+2.788,-H,'B1　丸の内二重橋ビル','Marunouchi Nijubashi Building');
 if(station){
  // Continue the sight line into the building until the walker transfers.
  flat(head,head+7,z-3,z+5,Y,0xb9ac99);
  flat(head,head+7,z-3,z+5,Y+3.3,0xf5e9d2);
  panel(head+7,Y+1.65,z+1,8,3.3,-H,W,cladding,2);
  for(const s of [-1,1])panel(head+3.5,Y+1.65,z+1+s*4,7,3.3,-s*H,W,cladding,2)
 }else{
  // A real T-junction beyond the doors, not an opaque end wall.
  flat(x-6.5,x,z-16,z+16,0,0xb9b9b1);
  flat(x-6.5,x,z-16,z+16,3.12,0xe3e5e2);
  panel(x-6.5,1.56,z,32,3.12,H,0xd2edff,cladding,9);
  box(x-6.48,.122,z,.044,.244,32,0x232a31,lit);
  box(x-6.48,2.94,z,.044,.28,32,0x475055,lit);
  box(x-6.48,2.772,z,.045,.058,32,0x128c79,lit);
  flat(x-.93,x-.61,z-16,z+16,.012,0xf2c42c);
  flat(x-.78,x+.6,z-.16,z+.16,.014,0xf2c42c);
  for(const s of [-1,1]){
   panel(x,1.56,z+s*9,14,3.12,-H,0xb8c1c1,cladding,4);
   panel(x-3.25,1.56,z+16*s,6.5,3.12,-s*H,0x878787,lit);
   box(x-3.25+s*2,3.085,z,.27,.035,32,0xfbffff,lit)
  }
 }
}
function build(scene,block){
 const {box,panel,quad,beam,finish}=facadeTools(scene,block,'丸の内二重橋ビル B1',0,0,0);
 const lit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const glass=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.23,depthWrite:false});
 const stone=paint(384,384,(r,t,g)=>{
  r(0,0,384,384,g(0,0,0,384,'#968777','#cabca7','#e9dec7','#d7cbb5','#b6a387'));
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   r(i*96,j*96,.95,96,'#57423272');r(i*96,j*96,96,1,'#63523c75')
  }
  for(let j=0;j<5200;j++)r((j*43.41)%384,(j*j*7.32)%384,2,1,j%2?'#fff5de29':'#6050410f')
 });
 const marble=paint(384,384,(r,t,g)=>{
  r(0,0,384,384,'#918778');
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   r(64*i,64*j,63.27,63.27,['#cac0ad','#d4ccbd','#bfb5a7','#e6decc','#dcd2be'][(i*i+7*j+i*j)%5]);
   for(let k=0;k<24;k++)r(i*64+k*17%51,j*64+(k*k*3)%63,13,.7,'#ffffff16')
  }
  r(0,0,384,384,g(0,0,0,384,'#5539205a','#fff6dc18','#fffcf15e','#fff6dc18','#5539205a'))
 });
 const steel=paint(128,256,(r,t,g)=>{
  r(0,0,128,256,g(8,0,100,256,'#444445','#a7a49e','#dedbd0','#958d80','#625f58'));
  for(let i=0;i<96;i++)r(0,Math.sin(99*i)*127+128,128,.91,'#ffffff20')
 });
 const top=(x,z,w,d,h,k,m=lit,u=1,v=1)=>{
  const a=w/2,b=d/2;
  quad([x-a,h,z+b],[x+a,h,z+b],[x+a,h,z-b],[x-a,h,z-b],k,m,u,v)
 };
 const name=(x,z,dir,h,w,d,ja,en,bg='#272523',ink='#fff4d6')=>{
  const letters=paint(640,128,(r,t)=>{
   r(0,0,640,128,bg);
   t(ja,320,46,55,606,ink);t(en,320,98,25,590,ink)
  });
  panel(x,Y+h,z,w,d,dir,W,letters)
 };
 const tileWall=(x,z,dir,w)=>{
  const side=Math.abs(dir)===H;
  panel(x,Y+1.65,z,w,3.3,dir,W,stone,w/3.3);
  for(const [h,k] of [[.075,black],[3.22,bronze]])
   box(x,Y+h,z,side?.074:w,.15,side?w:.074,k,lit);
 };
 function lamp(x,z){
  box(x,Y+3.268,z,.177,.027,.177,black,lit);
  box(x,Y+3.243,z,.132,.021,.132,0xfff8d9,lit)
 }
 for(const [a,b,c,d] of rooms){
  top((a+b)/2,(c+d)/2,b-a,d-c,Y,W,marble,(b-a)/5,(d-c)/6);
  top((a+b)/2,(c+d)/2,b-a,d-c,Y+3.3,0xf3e8d3);
 }
 // Brass and glass reveal at the open connection. The crossbeam carries
 // separate inbound and outbound legends and does not span the walking plane.
 tileWall(-127,24,0,2);tileWall(-127,28,PI,2);tileWall(-128,29,-H,2);
 box(-127.1,Y+2.884,26,.33,.826,4,black,lit);
 name(-126.92,26,H,2.891,3.73,.676,'丸の内二重橋ビル','MARUNOUCHI NIJUBASHI BUILDING    B1');
 name(-127.28,26,-H,2.891,3.73,.676,'新東京ビル 接続口','Shin-Tokyo Building');
 for(const s of [-1,1]){
  const z=26+s*1.72;
  box(-127.1,Y+1.241,z,.1,2.48,.55,0x8aa1a7,glass);
  for(const d of [-.253,.253])box(-127.1,Y+1.241,z+d,.091,2.48,.054,bronze);
  for(const h of [.11,1.06,1.11])box(-127.1,Y+h,z,.114,.023,.551,0xf8efe2,lit);
  block(-127.1,z,.12,.55);
  top(-139,27+s*2.535,22,.27,Y+.008,0x675549);
  top(-139,27+s*2.335,22,.022,Y+.008,0xab8962);
  box(-139,Y+3.21,27+s*2.15,22,.18,.33,0x645443,lit);
  box(-139,Y+3.111,27+s*2.15,22,.018,.104,0xfff6d9,lit);
  for(let x=-149;x<=-129;x+=2)lamp(x,27+s*1.21)
 }
 top(-127.1,26,.73,3.98,Y+.012,0x68635b);
 // Recessed storefronts. Timber screens, stocked shelves, split curtains
 // and stand-off lintels give the two shops different silhouettes.
 const stock=paint(512,256,(r,t,g)=>{
  r(0,0,512,256,g(0,0,0,256,'#c69054','#6c3a21','#442819'));
  for(let j=0;j<3;j++){
   const y=4+80*j;
   r(0,y,512,71,g(0,y,0,y+71,'#ffe7a7','#b27639','#553622'));
   for(let i=0;i<16;i++){
    const x=6+32*i,k=['#5c3a20','#28372b','#272529','#644226'][(i*7+j)%4];
    r(x+6,y+12,8,19,k);r(x,y+29,20,42,k);
    r(x+1,y+42,18,17,i%4===2?'#deb566':'#e5d6bf');r(x+9,y+46,2,10,'#381f16')
   }
  }
 });
 for(const s of [-1,1]){
  const dir=s>0?PI:0,z=27+3*s;
  const title=s===1?'焼き鳥 松元':'ぬる燗 佐藤',en=s===1?'YAKITORI MATSUMOTO':'NURUKAN SATO';
  const wood=s===1?0x4a3122:0x96754d;
  for(const u of [-148,-130])tileWall(u,z,dir,4);
  top(-139,z+s*.48,14,.96,Y,0x514335);
  top(-139,z+s*.48,14,.96,Y+3.3,wood);
  panel(-139,Y+1.66,z+s*.95,14,3.35,dir,W,stock,5,1);
  for(const u of [-146,-132])box(u,Y+1.57,z+s*.49,.16,3.15,1.06,wood);
  box(-139,Y+2.815,z,14,.97,.41,wood,lit);
  box(-139,Y+2.345,z-s*.226,14,.042,.056,0xffdf9c,lit);
  name(-139,z-s*.23,dir,2.828,3.14,.63,title,en,s===1?'#241f1c':'#f6e5c3',s===1?'#ffebc6':'#332b25');
  panel(-139,Y+1.17,z,13.96,2.34,dir,0x979da0,glass);
  for(const k of [-1,1]){
   const u=-139+4.05*k;
   box(u,Y+.54,z+s*.214,5.81,1.08,.491,wood);
   box(u,Y+1.086,z+s*.214,5.85,.062,.551,0xc9a775);
   for(let i=-3;i<=3;i++)box(u+i*.939,Y+1.17,z,.068,2.34,.096,wood);
   for(let i=0;i<11;i++)box(u+k*(1.81+.092*i),Y+1.173,z-s*.09,.037,2.346,.051,bronze);
   box(u,Y+1.63,z-s*.095,.169,.672,.213,0xffe9bb,lit)
  }
  panel(-139,Y+1.169,z+s*.165,2.34,2.34,dir,0x271f1b,lit);
  for(let k=-2;k<=2;k++){
   const u=-139+.423*k;
   box(u,Y+1.82,z-s*.052,.397,.987,.053,s===1?0xf2eadb:0x23333b,lit);
   box(u,Y+1.424,z-s*.085,.394,.021,.018,s===1?0x58332f:0xc4a969,lit)
  }
 }
 // The east stair continues to street level (scenery). West descends to B5.
 tileWall(-153.5,16,0,7);tileWall(-157,25.5,H,9);
 tileWall(-157,16.5,H,1);tileWall(-150,17,-H,2);
 tileWall(-155,30,PI,4);tileWall(-150,23.25,-H,1.5);
 for(let x=-156;x<=-151;x+=2)for(let z=17;z<30;z+=2)lamp(x,z);
 box(-151.5,Y+1.33,16.098,2.257,2.66,.18,0x474541,lit);
 for(const s of [-1,1])panel(-151.5+.389*s,Y+1.07,16.22,.761,2.14,0,W,steel);
 box(-151.5,Y+2.302,16.228,.449,.206,.035,black,lit);
 box(-151.5,Y+2.295,16.252,.118,.059,.021,0xffc25b,lit);
 name(-151.5,16.234,0,2.892,2.2,.412,'エレベーター','ELEVATOR     B1F');
 box(-152.511,Y+1.159,16.224,.148,.52,.036,0x917959);
 box(-152.511,Y+1.144,16.248,.064,.067,.017,0xffedbe,lit);
 top(-151.5,16.57,2.2,.5,Y+.013,0x998f7b);
 drawB5({box,panel,quad,beam,block},b5.building.x,b5.building.z);
 {
  const x=-150,z=18,dir=1,width=4.5;
  const X=x+dir*3.3;
  top(X,z+width/2,6.6,width,Y+3.306,0x595550);
  for(const end of [z,z+width])panel(X,Y+1.65,end,6.6,3.35,end===z?0:PI,0x655a4d,lit);
  panel(x+dir*6.6,Y+1.65,z+width/2,width,3.35,-dir*H,black,lit);
  for(let i=0;i<20;i++){
   const y=Y+i*.165;
   box(x+dir*(i+.5)*.33,y+.08,z+width/2,.33,.179,width,0x555454,lit);
   top(x+dir*(i*.33+.036),z+width/2,.052,width,y+.171,0xceab58);
  }
  for(const a of [z+.17,z+width/2,z+width-.17]){
   quad([x,Y,a],[x+dir*4.7,Y+2.35,a],[x+dir*4.7,Y+3.29,a],[x,Y+.94,a],0x92abb4,glass);
   beam([x,Y+.93,a],[x+dir*4.65,Y+3.255,a],.074,black);
   beam([x,Y+.16,a],[x+dir*6,Y+3.16,a],.108,0x9b9992)
  }
  top(x-dir*.14,z+width/2,.26,width-.1,Y+.012,0xe4b643)
 }
 // East side of the approach is the chamber. Clinic and pharmacy opposite.
 tileWall(-150,36,-H,12);tileWall(-153,36,H,12);tileWall(-151.5,42,PI,3);
 name(-150.05,35,-H,1.68,4.6,.78,'東京商工会議所','The Tokyo Chamber of Commerce and Industry','#655c50');
 for(const [z,ja,en] of [[35.6,'薬局','Pharmacy'],[40,'東商ビル診療所','Tosho Building Clinic']]){
  panel(-152.975,Y+1.25,z,3.14,2.5,H,0xe1e9e5,lit);
  name(-152.94,z,H,2.784,3.11,.503,ja,en,'#f4f3ec','#346263');
  for(const k of [-1,0,1])box(-152.94,Y+1.24,z+1.47*k,.09,2.49,.056,bronze);
  box(-152.91,Y+1.19,z,.062,.096,3,0x719a96,lit)
 }
 name(-156.92,26,H,1.89,4.34,.81,'丸の内二重橋ビル','MARUNOUCHI  NIJUBASHI  BUILDING      B1F','#594e41');
 name(-156.92,26,H,1.18,4.34,.62,'← 東商ビル診療所　 B5 地下鉄・EV →','Clinic                         B5 Subway / Elevator','#40372e');
 name(-154.41,16.047,0,1.64,2.96,.63,'← B5　二重橋前駅・日比谷駅','Nijubashimae / Hibiya','#373430');
 for(const z of [23.1,28.9])box(-156.9,Y+1.76,z,.141,1.24,.206,0xffeac5,lit);
 for(let z=31;z<42;z+=2)lamp(-151.5,z);
 finish()
}
