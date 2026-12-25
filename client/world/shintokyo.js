// https://www.mec.co.jp/news/detail/2024/07/23_mec240723_shin-tokyobuilding
// https://www.marunouchi.com/building/shintokyo/?page=2 (1F plan, west at top)
// https://www.marunouchi.com/tenants/9560/ (John Lobb exterior)
// https://www.marunouchi.com/tenants/7343/ (Papas apparel)
// https://www.marunouchi.com/tenants/10003/ (Papas Cafe)
// Estimate the repeated bands, corner radii and storefront bay widths;
// do not infer public doors or tenant identity from an address alone.
import * as T from '../lib/three.js';
import {surface,facadeTools,plain} from './marunouchi.js';
import {shinTokyoAt,notchU,notchV} from './shintokyoLayout.js';
const white=0xffffff,pale=0xc6c9c8,trim=0x969ea0,dark=0x313b3e,base=0.15,podium=6.5;
const mix=(p,q,t)=>p.map((a,i)=>a+(q[i]-a)*t);
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function curves(ring,r=1.25){
 const points=[];
 for(let i=0;i<ring.length;i++){
  const p=ring[i],a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length];
  const A=mix(p,a,r/length(p,a)),B=mix(p,b,r/length(p,b));
  for(let j=0;j<=5;j++){
   const t=j/5;points.push(mix(mix(A,p,t),mix(p,B,t),t))
  }
 }
 return points
}
function office(){
 return surface('shintokyo-window-strip',256,256,(g,w,h,r)=>{
  for(let k=0;k<2;k++){
   const x=k*128,t=g.createLinearGradient(0,0,0,h);
   ['#29383e','#60727a','#869598','#4a626c','#31434a'].forEach((c,i)=>t.addColorStop(i/4,c));
   r(x,0,128,h,t);r(x,6,128,55,k?'#9aa6a92b':'#39464f58');
   r(x,0,128,8,'#232f37');r(x,248,128,8,'#263139');
   r(x,0,6,h,'#6d7678');r(x+6,0,2,h,'#a8b1b1');r(x+8,0,2,h,'#26383e')
  }
 })
}
function neutral(){
 return surface('shintokyo-neutral-1f',256,384,(g,w,h,r,R)=>{
  const d=g.createLinearGradient(0,0,0,h);
  ['#344749','#556262','#b5b4a5','#6d7066','#364749'].forEach((c,i)=>d.addColorStop(i/4,c));
  r(0,0,w,h,d);
  for(let i=0;i<3;i++){r(i*92,0,4,h,'#354346');r(i*92+4,0,2,h,'#a5ada8')}
  r(0,0,w,7,'#303d40');r(0,281,w,3,'#c4cdc350');
  for(let i=0;i<32;i++)r(R()*w,75,R()*4,200,'#ccdacf0e');
 })
}
function lobb(){
 return surface('shintokyo-john-lobb',768,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#282a2a');
  const t=g.createLinearGradient(0,65,0,498);
  ['#465656','#a69270','#d2b486','#745a3e','#342f2a'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(15,101,w-30,h-115,t);
  // Plain text on black panel: no imported branding or photographic material.
  r(0,0,w,102,'#202425');
  g.font='500 44px "Noto Sans",Arial,sans-serif';g.fillStyle='#f6f3e7';g.textAlign='center';g.textBaseline='middle';g.fillText('JOHN LOBB',384,51);
  for(const x of [0,223,379,402,533,750])r(x,101,13,411,'#222728');
  for(const x of [25,548]){
   for(let j=0;j<5;j++){
    const y=218+j*44;r(x,y,172,4,'#f0d9a4');
    for(let k=0;k<4;k++){
     g.fillStyle=['#604126','#2c2422','#745238'][Math.floor(R()*3)];g.beginPath();g.ellipse(x+18+40*k,y-7,13,5,0,0,Math.PI*2);g.fill()
    }
   }
  }
  r(218,112,325,5,'#b8b5a4');r(376,275,6,62,'#b6b6a8');r(411,275,6,62,'#b6b6a8');
  r(0,501,w,11,'#222729');
  for(let i=0;i<14;i++)r(R()*w,112,2,380,'#d0d7d619');
 })
}
function papasInterior(cafe){
 return surface(cafe?'shintokyo-papas-cafe-interior':'shintokyo-papas-apparel-interior',768,512,(g,w,h,r,R)=>{
  const d=g.createLinearGradient(0,0,0,h);
  ['#f0e2c4','#fff0c9','#ccb085','#ae824d','#503826'].forEach((c,i)=>d.addColorStop(i/4,c));r(0,0,w,h,d);
  // Warm plaster vaults, timber shelving, muted clothing/dining furnishings.
  for(let i=0;i<3;i++){
   const x=128+i*256;
   g.fillStyle='#f9e8c6';g.beginPath();g.ellipse(x,130,142,84,0,Math.PI,0);g.fill();
   r(x-106,135,212,5,'#a98b6b');r(x-1,22,2,51,'#76604b');
   g.fillStyle='#fff5d9';g.beginPath();g.ellipse(x,79,12,5,0,0,Math.PI*2);g.fill();
   if(cafe){
    r(x-113,185,226,136,'#bba583');r(x-113,320,226,92,'#623c2a');r(x-113,319,226,8,'#9a6b43');
    for(let k=0;k<7;k++)r(x-110+k*33,330,2,80,'#875837');
    for(const off of [-66,59]){r(x+off-24,207,48,66,'#624632');r(x+off-20,211,40,58,'#e2ceb0');r(x+off-13,221,26,39,'#8a775c')}
    r(x-104,348,208,25,'#3e2621');r(x-104,372,208,25,'#56312a');

    r(x-92,369,175,12,'#593b2b');r(x-22,381,8,100,'#463123');
    for(let c of [-75,70]){r(x+c-20,360,35,52,'#9e7044');r(x+c-19,410,33,7,'#60432b');r(x+c-19,415,4,56,'#453426');r(x+c+10,415,4,56,'#453426')}
   }else{
    r(x-114,171,222,220,'#8e5f38');
    for(let j=0;j<4;j++){
     const y=180+j*48;r(x-105,y,204,42,'#bd976b');r(x-107,y+42,208,5,'#6c462d');
     for(let k=0;k<7;k++){
      const v=x-96+29*k; r(v,y+14,20,23,['#4c4031','#ab9472','#8a7358','#55514b'][Math.floor(R()*4)])
     }
    }
    r(x-86,315,172,4,'#785335');
    for(let k=0;k<7;k++){
     const v=x-77+24*k; r(v,320,19,107,['#426069','#b0a08c','#62564d','#ded0b1','#a9a19d'][k%5])
    }
   }
  }
  // Soft highlights on glazing; not an exterior letter or painted merchandise.
  for(let i=0;i<25;i++)r(R()*w,0,1+R()*3,h,'#d4e3dc16');
 })
}
export function shinTokyo(scene,block,{p,holes,h}){
 const {box,quad,beam,finish,solid}=facadeTools(scene,block,'新東京ビル',0,0,0);
 const at=(u,v)=>shinTokyoAt(p,u,v),point=(a,y)=>[a[0],y,a[1]];
 const wall=(A,B,y0,y1,c,m=plain,u=1,v=1,depth=0)=>{
  const l=length(A,B);if(l<.001||y1<=y0)return;
  const n=[(B[1]-A[1])/l*depth,-(B[0]-A[0])/l*depth],plus=a=>a.map((x,i)=>x+n[i]);
  A=plus(A);B=plus(B);
  quad(point(B,y0),point(A,y0),point(A,y1),point(B,y1),c,m,u,v)
 };
 const roof=(ring,voids,y)=>{
  const a=ring.map(v=>new T.Vector2(...v)),b=voids.map(r=>r.map(v=>new T.Vector2(...v)));
  const all=[...ring,...voids.flat()];
  for(const f of T.ShapeUtils.triangulateShape(a,b)){
   let [A,B,C]=f.map(i=>all[i]);const c=(B[1]-A[1])*(C[0]-A[0])-(B[0]-A[0])*(C[1]-A[1]);if(c<0)[B,C]=[C,B];
   quad(point(A,y),point(B,y),point(C,y),point(A,y),0xb4b6b1);
  }
 };
 const ring=curves(p),voids=holes??[],window=office(),neutralGlass=neutral();
 const pitch=(h-podium)/8;
 for(const shape of [ring,...voids]){
  for(let k=0;k<shape.length;k++){
   const A=shape[k],B=shape[(k+1)%shape.length],L=length(A,B),rep=Math.max(.12,L/2.85);
   for(let j=0;j<8;j++){
    const y=podium+j*pitch;
    // Continuous, pale metal spandrels and dark horizontal strip glazing.
    wall(A,B,y,y+pitch*.40,pale);
    wall(A,B,y+pitch*.40,y+pitch*.94,white,window,rep,1,-.018);
    wall(A,B,y+pitch*.94,y+pitch,trim);
   }
   if(shape!==ring)wall(A,B,base,podium,pale);
  }
 }
 roof(ring,voids,h);
 // Only ground level steps back at the public pilotis. Most shopfronts
 // have reliable plan-side placement but not a surveyed exterior image.
 const retail=(A,B,kind='neutral')=>{
  const L=length(A,B),m=kind==='lobb'?lobb():neutralGlass;
  const n=kind==='neutral'?Math.max(1,L/3.35):1;
  wall(A,B,base,.47,0x797f7e);
  wall(A,B,.47,podium-.65,white,m,n,1,-.012);
  wall(A,B,podium-.65,podium,pale);
 };
 // Site plan along the west edge, reviewed with west at the top.
 const west=[notchV,.113,.18,.25,.328,.4,.6,.745,.885,1];
 for(let i=0;i<west.length-1;i++){
  const high=west[i+1],low=west[i];
  retail(at(0,high),at(0,low),i===1?'lobb':'neutral')
 }
 // North face and PEARLY GATES sector: no unverified signs/doors.
 for(const [u,v] of [[notchU,.48],[.48,1]])retail(at(u,0),at(v,0));
 // The official photo for the apparel shop shows a central triple-
 // divided arch entrance and adjoining arched windows, deep black-brown
 // metal-clad piers and warm wood joinery. The cafe photo shows a single
 // entrance arch with similar pilasters. Model that as geometry: not a
 // repeating sign texture. The precise cafe door orientation is unverified;
 // place one representative closed entrance on the southern elevation (plan
 // places cafe at the SE corner), and only windows on the other elevation.
 const archFront=(A,B,mode)=>{
  const cafe=mode!=='apparel',entrance=mode!=='cafe-window',L=length(A,B);
  const dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L;
  const xy=(u,q=0)=>[A[0]+u*dx+q*dz,A[1]+u*dz-q*dx];
  const pv=(u,y,q)=>point(xy(u,q),y);
  const pier=0x443932,edge=0x65574c,frame=0x32251e,wood=0x4d3225;
  const glazing=papasInterior(cafe), glazingDepth=-.13;
  function bar(lo,hi,y0,y1,q=.025,c=frame,m=plain){
   wall(xy(lo),xy(hi),y0,y1,c,m,1,1,q)
  }
  function prism(lo,hi,y0,y1,d0,d1,c){
   bar(lo,hi,y0,y1,d1,c);
   quad(pv(lo,y0,d1),pv(lo,y0,d0),pv(lo,y1,d0),pv(lo,y1,d1),c);
   quad(pv(hi,y0,d0),pv(hi,y0,d1),pv(hi,y1,d1),pv(hi,y1,d0),c);
   quad(pv(lo,y1,d1),pv(lo,y1,d0),pv(hi,y1,d0),pv(hi,y1,d1),c)
  }
  function pierAt(lo,hi){
   prism(lo,hi,base,podium-.51,-.02,.08,pier);
   for(let y=.28;y<podium-.5;y+=.86)bar(lo,hi,y,y+.034,.095,edge);
   bar(lo,hi,.15,.24,.105,0x97958e);
   for(let y=.35;y<podium-.5;y+=.86)for(const t of [.12,.88]){
    const u=lo+(hi-lo)*t;bar(u-.018,u+.018,y,y+.032,.11,0x9e9b92)
   }
  }
  function planter(u,q){
   const P=xy(u,q),[x,z]=P;
   box(x,.36,z,.65,.42,.65,0x976747);
   box(x,.58,z,.72,.11,.72,0xb18b65);
   box(x,.645,z,.62,.035,.62,0x594934);
   for(let j=0;j<21;j++){
    const ang=j*2.39,rad=.11+.19*((j%5)/4),y=.87+.67*((j%8)/7);
    const leaf=[x+Math.cos(ang)*rad,y,z+Math.sin(ang)*rad];
    beam([x,.65,z],leaf,.025,0x645940);
    const c=[0x4f6437,0x70824a,0x8d9a58,0x576f39][j%4];
    const u=.11*Math.cos(ang),v=.11*Math.sin(ang);
    quad([leaf[0]-u,y,leaf[2]-v],[leaf[0],y+.12,leaf[2]],[leaf[0]+u,y+.028,leaf[2]+v],[leaf[0],y-.05,leaf[2]],c);
    quad([leaf[0],y-.05,leaf[2]],[leaf[0]+u,y+.028,leaf[2]+v],[leaf[0],y+.12,leaf[2]],[leaf[0]-u,y,leaf[2]-v],c)
   }
   // wholly outside the closed glass wall, right beside the pier;
   // register the planters as obstacles rather than permitting passage.
   solid(x,z,.72,.72)
  }
  const bays=mode==='apparel'?3:mode==='cafe-window'?2:1;
  // Scale the entrance within the tenant's frontage. The rest of the
  // broad cafe sector remains similar glazed side windows, not extra doors.
  const edgeW=Math.min(.95,L*.075),gap=mode==='apparel'?.85:.82,total=L-edgeW*2-(bays-1)*gap,bw=total/bays;
  const begin=edgeW,stop=L-edgeW;
  const entryWidth=Math.min(4.8,bw*.68),mid=L*.5;
  const archBay=(lo,hi,door)=>{
   const w=hi-lo,c=(lo+hi)/2,r=w/2,spring=3.66,crown=5.78,ry=crown-spring;
   bar(lo,hi,base,5.95,glazingDepth,white,glazing);
   // Fill outside the elliptical arch with dark metal. Curved profiles
   // themselves are thin strips on the front plane; no flat painted arch.
   for(let i=0;i<20;i++){
    const a=i*Math.PI/20,b=(i+1)*Math.PI/20,xa=c+r*Math.cos(a),xb=c+r*Math.cos(b),ya=spring+ry*Math.sin(a),yb=spring+ry*Math.sin(b);
    const pt=(x,y)=>pv(x,y,.017);
    quad(pt(xa,ya),pt(xb,yb),pt(xb,5.95),pt(xa,5.95),frame);
    const ri=r-.17,yi=ry-.14;
    quad(pv(xb,yb,.049),pv(xa,ya,.049),pv(c+ri*Math.cos(a),spring+yi*Math.sin(a),.05),pv(c+ri*Math.cos(b),spring+yi*Math.sin(b),.05),wood)
   }
   // Three-piece curved transom and dark jambs. Heights are photographic
   // approximations; the interior is visually closed at the facade.
   for(const x of [lo+.075,hi-.075])prism(x-.072,x+.072,base,spring,.008,.04,frame);
   for(const f of [-1/3,1/3]){
    const x=c+r*f,y=spring+ry*Math.sqrt(1-f*f)-.035;
    prism(x-.065,x+.065,base,y,.012,.05,frame)
   }
   for(const y of [3.11,3.66])prism(lo,hi,y-.075,y+.075,.006,.058,frame);
   bar(lo,hi,.15,.44,.035,wood);
   if(!door){
    prism(lo,hi,.44,.78,.005,.047,frame);
    return
   }
   const half=Math.min(w*.29,1.07),a=c-half,b=c+half;
   // Timber glazed double leaves, solid panel below, warm shop behind glass.
   for(const x of [a,c,b])prism(x-.065,x+.065,.15,2.97,.025,.115,wood);
   for(const y of [.26,.70,1.44,2.09,2.94])prism(a,b,y-.04,y+.04,.025,.11,wood);
   bar(a,b,.19,.68,.075,wood);
   prism(a-.13,b+.13,2.96,3.22,.026,.155,wood);
   for(const x of [c-.15,c+.15])prism(x-.022,x+.022,1.03,1.26,.12,.18,0xc39b62);
   if(cafe){planter(lo+.39,.48);planter(hi-.39,.48)}
  };
  prism(0,L,5.92,podium,-.14,.06,pier);
  pierAt(0,edgeW);pierAt(stop,L);
  if(mode==='cafe'){
   const lo=mid-entryWidth*.5,hi=mid+entryWidth*.5;
   const pierWidth=.86;
   archBay(lo,hi,true);
   pierAt(lo-pierWidth,lo);pierAt(hi,hi+pierWidth);
   if(lo-pierWidth>begin+.3)archBay(begin,lo-pierWidth,false);else pierAt(begin,lo-pierWidth);
   if(hi+pierWidth<stop-.3)archBay(hi+pierWidth,stop,false);else pierAt(hi+pierWidth,stop)
  }else{
   for(let j=0;j<bays;j++){
    const lo=begin+j*(bw+gap),hi=lo+bw;
    archBay(lo,hi,entrance&&j===1);
    if(j<bays-1)pierAt(hi,hi+gap)
   }
  }
 };
 retail(at(1,0),at(1,.74));
 archFront(at(1,.74),at(1,.9),'apparel');
 archFront(at(1,.9),at(1,1),'cafe-window');
 archFront(at(1,1),at(.76,1),'cafe');
 retail(at(.76,1),at(.38,1));retail(at(.38,1),at(0,1));
 // Back walls in re-entrant pilotis; no fictional door to private interiors.
 retail(at(0,notchV),at(notchU,notchV));
 retail(at(notchU,notchV),at(notchU,0));
 const P=[at(0,0),at(notchU,0),at(notchU,notchV),at(0,notchV)];
 quad(point(P[3],base),point(P[2],base),point(P[1],base),point(P[0],base),0xbfc1b9);
 // Metal ceiling uses triangled, subtly folded panels in MEC's renewal photo.
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const A=at(notchU*i/6,notchV*j/5),B=at(notchU*(i+1)/6,notchV*j/5),C=at(notchU*(i+1)/6,notchV*(j+1)/5),D=at(notchU*i/6,notchV*(j+1)/5),M=mix(A,C,.5);
  for(const [k,a,b] of [[0,A,B],[1,B,C],[2,C,D],[3,D,A]])quad(point(a,podium),point(b,podium),point(M,podium-.09),point(a,podium),[0xbec1c1,0xa8adaf,0xc8cbca,0xd2d5d3][(i+j+k)%4]);
 }
 const [x,z]=at(.016,.014),r=.69;
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
  const A=[x+r*Math.cos(a),z+r*Math.sin(a)],B=[x+r*Math.cos(b),z+r*Math.sin(b)];
  wall(A,B,base,podium,[0xabadad,0xc3c7c7,0xb6babb,0x999fa0][i%4])
 }
 solid(x,z,r*2,r*2);
 for(const [u,v] of [[notchU,.012],[.014,notchV]]){
  const [px,pz]=at(u,v);box(px,(podium+base)/2,pz,.95,podium-base,.95,0xaeb2b1);solid(px,pz,.95,.95)
 }
 finish()
}
