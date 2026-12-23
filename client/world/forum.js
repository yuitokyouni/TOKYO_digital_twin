// Tokyo International Forum. PLATEAU 2025 supplies both rings and heights.
// Cladding and signage are an interpretation of the visitor photos and 1F plan.
// https://www.t-i-forum.co.jp/visitors/facilities/a/
import * as T from '../lib/three.js';
import {buildings,forumBridgeIds} from './realLayout.js';
const {sin,PI,hypot,round,ceil,min,max}=Math;
const hall=buildings.find(b=>b.id==='bldg_8549e3e7-9619-49c2-9d3c-88d63fab4629');
const atrium=buildings.find(b=>b.id==='bldg_861e9fa3-3ab6-443b-a1b0-6457f4d2e6dd');
const bridges=buildings.filter(b=>forumBridgeIds.has(b.id));
const steel=0xc6cccf,ink=0x223039,white=0xffffff;
// Architectural references for the plaza and two elevations:
// https://www.nikkenren.com/kenchiku/pdf/596/0596.pdf
// https://www.vinoly.com/works/tokyo-international-forum/
// https://www.t-i-forum.co.jp/img/visitors/facilities/square/131-12-gallery-04.jpg
function materials(surface){
 const granite=surface('forum-granite',768,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#343538');
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
   const x=i*128,y=j*64,k=round(R()*16)+118;
   const t=g.createLinearGradient(x,y,x,y+64);
   t.addColorStop(0,'rgb('+k+','+(k+1)+','+(k+2)+')');
   t.addColorStop(1,'rgb('+(k-11)+','+(k-10)+','+(k-8)+')');
   r(x+1,y+1,127,63,t);r(x,y+1,128,1.2,'#a5a3a1')
  }
  for(let i=0;i<58000;i++)r(R()*w,R()*h,1+R()*3,1+R()*1.8,R()<.5?'#38303428':'#f9f7ed22')
 });
 const fins=surface('forum-fins',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#313537');
  for(let i=0;i<3;i++)for(let j=0;j<24;j++){
   const x=i*w/3,y=j*h/24,b=w/3-2;
   r(x,y,b,5,'#202629');r(x,y+5,b,5,'#52585d');r(x,y+10,b,2,'#878b8b');
   r(x,y+12,b,9,'#3c4245');r(x+2,y+2,b-2,18,R()>.6?'#8a9aa91a':'#302b2417')
  }
 });
 const foyer=surface('forum-hall-depth',1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#151e22','#677074','#303637','#544b3e','#1e2729'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<12;i++){
   const x=i*w/12;
   r(x,0,8,h,'#24282a');r(x+7,0,2,h,'#928e82');
   for(const y of [0,256]){
    r(x+11,y+34,72,172,R()>.42?'#273238':'#535044');r(x+7,y+192,76,40,'#111f27a8');
    for(let j=0;j<13;j++)r(x+12+j*5.2,y+44,2,118,'#9d907d30');
    if(R()<.76){
     r(x+11,y+10,69,5,'#cbc2a1');
     for(let j=0;j<3;j++)r(x+21+j*20,y+29,4,3,'#f5da99')
    }
   }
  }
  for(const y of [172,428]){
   r(0,y,w,51,'#76838566');
   for(let i=0;i<36;i++){r(i*29,y,2,51,'#162127');r(i*29,y+29,28,1,'#c8d3d8')}
   r(0,y-3,w,3,'#d0cebe');r(0,y+51,w,21,'#41474a');r(0,y+53,w,3,'#161f23')
  }
 });
 // Reflections are an original drawing. The roof, walkways, trusses and
 // support columns behind this translucent skin are real geometry.
 const panes=surface('forum-plaza-glass',1024,1024,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#70aada','#93b9cf','#abbfc6','#526b7d','#303d40'].forEach((v,i)=>t.addColorStop([0,.37,.52,.78,1][i],v));
  r(0,0,w,h,t);
  for(let i=0;i<7;i++){
   const x=154*i,y=128+R()*355;
   r(x,y,147,h,'#3048588f');
   for(let j=0;j<26;j++){
    r(x,y+j*32,145,12,'#d5dfe75a');r(x,y+10+j*32,145,3,'#293c4582')
   }
   for(let j=0;j<9;j++)r(x+16*j,y,4,h,'#d6e0dc65');
   r(x,y,149,4,'#e1e6dc')
  }
  for(let i=0;i<30;i++){
   const x=R()*w,y=R()*345+710;
   for(let j=0;j<70;j++)r(x+R()*135-64,y+R()*112-39,2+R()*14,2+R()*11,R()<.4?'#20323855':'#536b5399')
  }
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   r(i*64,64*j,63,62,R()>.42?'#1934471f':'#dae6ea16');
   r(i*64,64*j,1,64,'#1b2b32');r(i*64,64*j,64,1,'#18242c');
   r(i*64+2,j*64+2,3,3,'#eee9e1')
  }
 });
 panes.transparent=true;panes.opacity=.355;panes.depthWrite=false;panes.side=T.DoubleSide;
 const shade=panes.clone();shade.opacity=.485;
 const doors=surface('forum-doors',1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#202c2e','#483f34','#726d61','#263032','#72828a'].forEach((v,i)=>t.addColorStop(i/4,v));r(0,0,w,h,t);
  for(let i=0;i<12;i++){
   const x=i*86;
   r(x,117,83,242,R()>.4?'#1a252689':'#52535973');
   r(x+8,214,70,144,'#25323a7e');r(x+13,227,61,66,'#718a8d66');
   r(x,150,4,256,'#111c22');r(x+5,150,2,256,'#a4adb1');
   for(let j=0;j<4;j++)r(x+14+j*16,235,1,63,'#232c32');
   if(i%3===0){
    r(x+8,193,73,139,'#242b30');r(x+12,201,65,108,'#a29278');
    r(x+13,212,61,29,'#d3caad');r(x+15,203,43,5,'#f8dba2');
    for(let j=0;j<5;j++)r(x+16,266+j*7,18+R()*37,3,'#4c463f')
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=128*i+12+j*8,y=39+j*24;
   r(x,y,17,5,'#fce4bc');r(x-4,y-2,25,9,'#ffeaba23')
  }
  for(let i=0;i<15;i++)r(i*74,438,71,2,'#c7cbc974');
  r(0,461,w,6,'#243139');r(0,479,w,6,'#414c4e')
 });
 const sign=surface('forum-wayfinding',512,1024,(g,w,h,r)=>{
  r(0,0,w,h,'#14191c');
  for(const [j,c] of ['A','B','C','D'].entries()){
   const y=j*256;
   g.fillStyle='#fff';g.textAlign='left';g.font='bold 192px Arial,sans-serif';
   g.fillText(c,52,y+194);g.font='bold 78px Arial,sans-serif';g.fillText('hall',234,y+135);
   if(c==='B'||c==='D'){g.font='bold 33px Arial,sans-serif';g.fillText(c==='B'?'5 · 7':'1 · 5 · 7',236,y+179)}
  }
 });
 const lettering=surface('forum-transoms',512,1024,(g,w,h,r)=>{
  for(const [j,c] of ['A','B','C','D'].entries()){
   g.textAlign='right';g.fillStyle='#eff1ee';g.font='bold 96px Arial,sans-serif';g.fillText('hall',255,256*j+166);
   g.font='bold 194px Arial,sans-serif';g.fillText(c,434,256*j+196)
  }
 });
 lettering.alphaTest=.35;
 const roof=surface('forum-laminated',512,256,(g,w,h,r)=>{
  r(0,0,w,h,'#9abac0');
  for(let x=0;x<w;x+=128){
   r(x,0,3,h,'#435963');r(x+3,0,2,h,'#e2f1f6');
   for(let y=0;y<h;y+=64){r(x,y,128,2,'#536369');r(x+7,y+6,5,5,'#f1fcff')}
  }
 });
 roof.transparent=true;roof.opacity=.49;roof.depthWrite=false;roof.side=T.DoubleSide;
 const daylight=surface('forum-distant-panes',64,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#264557');t.addColorStop(.65,'#598091');t.addColorStop(1,'#85969a');
  r(0,0,w,h,t)
 });
 const trim=surface('forum-truss',64,64,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#dbe2e4');t.addColorStop(.76,'#ecf0f0');t.addColorStop(1,'#eef2ee');
  r(0,0,w,h,t)
 });
 trim.side=T.DoubleSide;
 return {granite,fins,foyer,panes,shade,doors,sign,lettering,roof,daylight,trim}
}

function bounds(p,z){
 const xs=[];
 for(let j=0;j<p.length;j++){
  const [x,a]=p[j],[u,b]=p[(j+1)%p.length];
  if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
 }
 return [Math.min(...xs),Math.max(...xs)]
}
// The five visitor doors and the two vehicle openings on the west side
// follow the 1F plan. The canopy detail comes from the west entrance photo.
// https://www.t-i-forum.co.jp/img/visitors/facilities/a/131-01-access-14.pdf
function westEnd(kit,e,m){
 const {w,at,bar,post,slab,face}=e,h=hall.h;
 face(0,w,.1,h,0,0xeeeeec,m.granite,w/9.4,h/6.6);
 face(0,w,h-1.26,h,.044,white,m.fins,w/7.3,.194);
 bar(0,w,h-.07,.171,.072,0x616768);
 // Narrow breaks in the stone track the joints between halls in plan.
 const p=hall.p;
 for(const i of [5,9,13]){
  const center=w-(p[i][1]+p[i+1][1])*.5+p[0][1];
  face(center-.436,center+.436,.1,h,.06,0x293236);
  for(const u of [center-.5,center+.5])post(u,.11,h,.119,.098,0xa8abaa)
 }
 face(0,w,4.63,4.93,.094,0x32393b);
 face(0,w,4.93,5.07,.121,0xc0c3bf);
 // Positions measured as fractions along the published plan, from north.
 const portals=[[.026,0],[.208,0],[.386,-1],[.466,1],[.628,2],[.789,3],[.898,-1]];
 for(const [fraction,id] of portals){
  const mid=w*(1-fraction),garage=id<0;
  const radius=garage?3.04:4.31,a=mid-radius,b=mid+radius;
  if(garage){
   face(a,b,.11,4.36,.082,0x151a1b);
   for(let k=0;k<5;k++){
    const u=radius*(1-k*.188);
    bar(mid-u+.03,mid+u-.03,4.23-k*.28,.081,.133,0x555452);
    for(const s of [-1,1])face(mid+s*u-.222,mid+s*u-.1,4.01-k*.28,4.094-k*.28,.141,0xf8d3a0)
   }
   continue
  }
  face(a,b,.12,4.65,.088,white,m.doors,.71,1);
  face(a,b,4.91,9.44,.073,0xd9e2e2,m.foyer,.58,.46);
  face(a,b,.12,9.47,.158,white,m.panes,.176,.182);
  for(let j=0;j<=6;j++){
   const u=a+(b-a)*j/6;
   post(u,.11,9.53,j%6===0?.248:.117,.18,0x848c8c);
   if(j%2===1){
    for(const s of [-1,1])post(u+s*.12,.814,1.754,.047,.297,0xd3d6d1)
   }
  }
  for(let j=0;j<13;j++)post(a+(b-a)*j/12,3.23,9.45,.066,.251,0xadb2b1);
  for(const y of [.194,2.973,4.328,6.63,9.39])bar(a,b,y,.107,.256,0xb0b3b2);
  slab(a-.236,b+.236,4.03,.064,2.81,0x929a9b);
  face(a-.236,b+.236,3.81,4.08,2.81,0xa4adaf);
  for(let j=0;j<8;j++)kit.beam(at(a+(b-a)*j/7,3.911,.08),at(a+(b-a)*j/7,3.911,2.81),.143,0x899395);
  face(b-3.18,b-.27,2.984,3.79,2.832,white,m.sign,.998,.246,0,.752-.25*id)
 }
}
// North elevation from Babasaki-dori. The end of Hall A is a windowless
// square-panelled volume above granite, not office floors with slit windows.
// https://www.marumo.co.jp/pdf/datasheet/lds286.pdf p.1
function northEnd(kit,e,m){
 const {w,at,face,bar,post,slab}=e,top=hall.h;
 face(0,w,0,top,-1.81,0xa1a4a4,m.granite,6,6);
 face(0,w,0,11.44,.03,0xddddde,m.granite,7,1.87);
 face(0,23.6,11.35,top-.61,.028,0x979895,m.granite,2.36,5.05);
 for(const u of [23.59,w]){
  const edge=[at(u,11.03,-1.82),at(u,11.03,.642),at(u,top-.06,.642),at(u,top-.06,-1.82)];
  kit.quad(...(u===w?edge:edge.reverse()),0x5d666b)
 }
 const pitch=(w-23.6)/10;
 face(23.6,w,11.04,top-.611,0,0x32383c);
 for(let i=0;i<10;i++){
  const u=23.6+i*pitch;
  for(let j=0;j<7;j++){
   const y=11.04+j*4.135;
   face(u+.032,u+pitch-.032,y+.035,y+4.10,.62,(i+2*j)%5===0?0x959998:0x9b9e9d);
   face(u+.033,u+pitch-.033,y+.036,y+.084,.631,0xc5c8c3)
  }
 }
 slab(23.6,w,11.062,-1.8,.64,0x4e5557);
 face(23.6,w,40.07,top-.279,.573,0x919697,m.fins,5,.41);
 for(let i=0;i<9;i++)post(23.6+(i+.5)*(w-23.6)/9,40.11,top-.279,.237,.67,0xa5a6a1);
 bar(0,w,top-.228,.41,.069,0x616765);
 face(21.93,22.446,.17,top-.41,.119,0x21292b);
 face(22.446,22.5,.17,top-.41,.129,0xa4a8a7);
 face(34.3,w-.96,.13,4.524,.16,0xadafba,m.doors,2.65,1);
 for(let i=0;i<17;i++)post(34.3+i*(w-35.26)/16,.13,4.551,.143,.182,0x54585a);
 bar(34.3,w-.967,4.563,.221,.19,0x3c4143);
 face(w-1.8,w,0,11.26,.26,white,m.granite,.205,2.21);
 const letters=kit.surface('forum-north-title',1024,96,(g,w,h)=>{
  g.font='bold 59px "Yu Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#161919';g.fillText('東京国際フォーラム   TOKYO INTERNATIONAL FORUM',514,52,992);
  g.fillStyle='#fffefa';g.fillText('東京国際フォーラム   TOKYO INTERNATIONAL FORUM',512,48,992)
 });
 letters.alphaTest=.36;
 face(6.6,19.19,6.03,7.26,.182,white,letters)
}
function horizontal(kit,p,h,color,flip=false){
 const pts=p.map(([x,z])=>new T.Vector2(x,z));
 const at=i=>[p[i][0],h,p[i][1]];
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[])){
  kit.quad(at(a),at(flip?b:c),at(flip?c:b),at(a),color)
 }
}
// Local metres run along a measured edge. d>0 projects into the plaza.
function elevation(kit,p,i){
 const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
 const w=hypot(X-x,Z-z),nx=(Z-z)/w,nz=(x-X)/w,angle=Math.atan2(nx,nz);
 const at=(u,y,d=0)=>[x-nz*u+nx*d,y,z+nx*u+nz*d];
 const bar=(u,v,y,t,d,c=steel)=>kit.beam(at(u,y,d),at(v,y,d),t,c);
 const post=(u,b,t,r,d,c=steel)=>kit.beam(at(u,b,d),at(u,t,d),r,c);
 function face(l,r,b,t,d,c,m,U=1,V=1,u0=0,v0=0){
  if(r-l<.001||t-b<.001)return;
  kit.panel(...at((l+r)/2,(b+t)/2,d),r-l,t-b,angle,c,m,U,V,u0,v0)
 }
 function slab(l,r,y,d1,d2,c){
  kit.quad(at(l,y,d1),at(r,y,d1),at(r,y,d2),at(l,y,d2),c);
  kit.quad(at(l,y,d2),at(r,y,d2),at(r,y,d1),at(l,y,d1),c)
 }
 return {w,at,bar,post,face,slab}
}
function entrance(kit,e,m,id,mid,corner){
 const {w,at,bar,face,post}=e,reach=corner?3.19:4.96,count=ceil(w/2.38);
 // White lattice, slim edge members and tension rods under laminated glass.
 kit.quad(at(0,4.63),at(w,4.63),at(w,4.63,reach),at(0,4.63,reach),white,m.roof,w/7.8,1);
 for(let i=0;i<=count;i++){
  const u=w*i/count;
  kit.beam(at(u,4.54,.01),at(u,4.54,reach),.153,0xe3e5e4);
  if(i%2===0)kit.beam(at(u,8.95),at(u,4.56,reach-.22),.058,steel)
 }
 for(const d of [.15,reach*.5,reach-.06])bar(0,w,4.552,.132,d,0xedece7);
 bar(0,w,4.681,.073,reach,0x7e9096);
 const span=corner?4.48:min(8.88,w*.49),a=mid-span/2,b=mid+span/2,pairs=corner?2:4;
 const offset=.752-.25*id;
 // Large black hall marker behind the outer door, small white lettering on
 // each transom. See the Hall A gallery photos 08 (outside) and 10 (inside).
 const panelWidth=corner?1.61:2.58;
 face(b-panelWidth,b,2.91,2.91+panelWidth*.5,-.612,white,m.sign,.998,.246,0,offset);
 for(let i=0;i<=pairs*2;i++){
  const u=a+span*i/(pairs*2);
  post(u,.16,2.98,i%2?.053:.087,.028,i%2?0x5c676b:0xc7cdd1);
  if(i%2===1){
   face(u-.451,u+.451,2.257,2.72,.068,white,m.lettering,.998,.246,0,offset);
   for(const sign of [-1,1]){
    const pos=u+sign*.129;
    post(pos,.871,1.658,.037,.121,0xf0f0eb);
    for(const y of [.923,1.595])kit.beam(at(pos,y),at(pos,y,.136),.036,steel)
   }
  }
 }
 for(const y of [.234,2.823,2.984])bar(a,b,y,.086,.016,0x84949a);
 for(const s of [-1,1]){
  const x=mid+s*(span*.5+.277);
  let last=at(x,.154,.301);
  for(let j=1;j<=8;j++){
   const t=j/8,next=at(x,.154+4.24*t,.302+.644*t**4);
   kit.beam(last,next,.352,0xe8e9e5);last=next
  }
  const [px,,pz]=at(x,.154,.301);kit.solid(px,pz,.35,.35)
 }
}
// The western halls open towards the plaza. Rear and return elevations are
// stone or metal, not repeated bands of office glazing. The actual ring
// already steps down in plan from the longest frontage (A) to shortest (D).
function halls(kit,m){
 const {p,h}=hall;
 horizontal(kit,p,h,0x666968);
 for(let i=0;i<p.length;i++){
  const e=elevation(kit,p,i),{w,face,post,at,bar,slab}=e;
  const n=[3,7,11,15].indexOf(i),corner=i===2,side=n>=0||corner;
  const pitch=w/Math.max(1,round(w/3.51));
  if(i===0){northEnd(kit,e,m);continue}
  if(i===19){westEnd(kit,e,m);continue}
  const nearWall=i===18,returnFace=[4,6,8,10,12,14,16].includes(i);
  const opening=side?w:returnFace?min(w,5.46):0;
  const base=.12;
  if(!side){
   if(nearWall){
    // Large, unbroken stone elevations along the perimeter. Recessed
    // portions of the street floor alternate with the granite piers.
    face(0,w,0,h,0,white,m.granite,w/9.3,h/6.6);
    const bays=max(1,round(w/14.4));
    for(let j=0;j<bays;j++){
     const a=w*j/bays,b=w*(j+1)/bays;
     if(j===bays-1)continue;
     face(a+1.2,b-1.2,.18,4.21,.064,0xafb9c0,m.doors,(b-a)/13,1);
     for(let u=a+1.2;u<b-1.2;u+=1.63)post(u,.18,4.23,.095,.109,ink);
     bar(a+1.1,b-1.1,4.29,.15,.13,0x404a4e)
    }
    face(0,w,h-1.07,h,.045,white,m.fins,w/6,.17)
   }else{
    const start=(i%4===0)?0:w-opening;
    face(0,w,0,h,0,0x909da1,m.foyer,w/13.2,h/9.8);
    if(opening>0){
     const l=start===0?opening:0,r=start===0?w:start;
     face(l,r,0,5.4,.057,white,m.granite,w/8,1);
     face(l,r,5.4,h,.072,0xefeff0,m.fins,w/9,(h-5.4)/8);
     for(let y=5.6;y<h;y+=4.88)bar(l,r,y,.127,.147,0x50575a);
     face(start,start+opening,.16,h,.15,white,m.panes,opening/51.2,1);
     post(start,.1,h,.178,.19,0x444d50);post(start+opening,.1,h,.174,.19,0x454e52)
    }
   }
   bar(0,w,h-.11,.222,.104,0x81888a);continue
  }
  const num=max(0,n);
  // A dark foyer beyond a full-height glazed curtain. Cantilevered lobby
  // landings are at the same datum as the bridges crossing the plaza.
  const recess=corner?1.55:3.65;
  face(0,w,0,5.06,-1.19,white,m.doors,w/13.12,1);
  face(0,w,5.04,h,-recess,white,m.foyer,w/14,(h-5)/9.8);
  for(const u of [0,w]){
   if((corner&&u===w)||(n===0&&u===0))continue; // A wraps around the corner
   const edge=[at(u,0,-recess-.045),at(u,0,.02),at(u,h,.02),at(u,h,-recess-.045)];
   kit.quad(...edge,0x404749);kit.quad(...edge.reverse(),0x455053)
  }
  slab(0,w,.148,-1.24,.05,0x868888);
  slab(0,w,4.965,-recess-.06,0,0x79838c);
  slab(0,w,h-.15,-recess-.06,.08,0x4b5255);
  const floors=[5.04,10.14,15.04,20.02,24.95,30.03,35.01,40.1];
  for(let j=0;j<floors.length;j++){
   const y=floors[j],open=(j===num+1||j===num+3||(n===0&&j>4));
   const d=open?-1.82:-.668;
   slab(0,w,y,-recess-.042,d,0x657077);
   face(0,w,y-.41,y,d,0xa0a7a6);
   face(0,w,y-.47,y-.397,d+.021,0x262f36);
   bar(0,w,y+1.069,.067,d,0xc2c6c4);
   if(!open)face(0,w,y+1.166,y+1.686,d-.08,0x728084);
   for(let u=pitch/2;u<w;u+=pitch){
    face(u-.034,u+.034,y,y+1.09,d+.013,0xb9beba)
   }
   if(!corner&&j<6&&j%2===num%2){
    // Sloping circulation visible behind the curtain wall.
    const a=min(w*.45,5+num*1.61),b=a+10.61;
    for(const [low,high,color] of [[-.62,.024,0x7a8283],[.024,.129,0xc5cccb],[.97,1.04,0xbfc8c7]]){
     kit.quad(at(b,y+4.98+low,-1.336),at(a,y+low,-1.336),at(a,y+high,-1.336),at(b,y+4.98+high,-1.336),color)
    }
   }
  }
  // Three prominent two-legged frames show through Hall A. The smaller
  // foyers use shorter braces on the same rhythm.
  if(!corner){
   const count=[3,2,2,1][num],peak=[39.3,32.8,29.8,24.5][num];
   for(let k=0;k<count;k++){
    const u=w*(k+.5)/count;
    for(const side of [-1,1]){
     const toe=u+side*(w/(2*count)-.51);
     kit.beam(at(toe,4.96,-.382),at(u,peak,-.382),.456,0xd1d6d5);
     kit.beam(at(toe+.067,4.96,-.142),at(u+.067,peak,-.142),.064,0xafbcbb)
    }
   }
  }
  face(0,w,.13,4.966,-.022,white,m.panes,w/49,.178,0,0);
  face(0,w,4.966,h,.035,0xc5ccce,m.shade,w/49,1);
  for(let j=0;j<=round(w/pitch);j++){
   const u=pitch*j;
   post(u,base,4.98,.092,.027,0xbbc3c5);
   post(u,4.98,h,.113,.084,ink);
   face(u-.026,u+.026,5.11,h,.155,0x77888e);
   if(j%2===1)post(u,4.97,h,.52,-1.055,0xa6b3b6)
  }
  for(let j=0;j<16;j++){
   const y=5.06+j*(h-5.06)/16;
   face(0,w,y-.061,y+.046,.155,0x253036);
   face(0,w,y+.046,y+.073,.16,0x80969f)
  }
  for(const y of [.185,5.017,h-.19])bar(0,w,y,.174,.083,ink);
  const mid=corner?w*.54:num===0?12.1:w*.43;
  entrance(kit,e,m,num,mid,corner)
 }
}
// The outer building includes the conference wing. The PLATEAU section
// above 32 m records the narrower, lens-shaped atrium independently.
function glassHall(kit,m){
 const {p,h,sections:[[datum,upper]]}=atrium;
 const {beam,quad}=kit;
 const lens=[...upper.slice(0,8),...upper.slice(11,18)];
 // A horizontal granite conference wall inside the glass hall, with slots
 // where the elevated bridges arrive. It is visible through the plaza side.
 for(let j=7;j<lens.length;j++){
  const {w,at,bar,post}=elevation(kit,lens,j);
  if(w<.01)continue;
  const inwall=(l,r,b,t,d,color,mat,U=1,V=1)=>{
   quad(at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),color,mat,U,V)
  };
  inwall(0,w,datum,h,-.04,white,m.daylight);
  inwall(0,w,0,datum,-.126,0xc2c5c2,m.granite,w/10.7,4.32);
  for(const y of [4.97,10.22,15,19.93,24.9]){
   inwall(0,w,y-.214,y+.28,-.329,ink);
   inwall(0,w,y+.288,y+.442,-.339,0xb1bcbe);
   inwall(0,w,y+.48,y+2.67,-.231,white,m.foyer,w/16,.34)
  }
  const n=max(1,round(w/7.6));
  for(let a=0;a<n;a++)post(a*w/n,.1,datum,.468,-.369,0xacaead);
  bar(0,w,datum,.42,-.144,0xc4c9ca)
 }
 // Expose the open well. Keep only the eastern terrace between the two
 // measured rings. The roof at datum must not block views up to the truss.
 const east=[...p.slice(6,16),...lens.slice(8).reverse()];
 horizontal(kit,east,datum+.09,0xa3a5a4);
 for(let j=6;j<15;j++){
  const {w,face,post,bar}=elevation(kit,p,j);
  face(0,w,0,datum,.0,white,m.granite,w/9.68,4.97);
  const bays=max(1,round(w/9.8));
  for(let k=0;k<bays;k++){
   const u=w*(k+.5)/bays,s=min(w*.32,1.24);
   face(u-s,u+s,0,datum,.072,0xc3d4d7,m.foyer,.21,3.06);
   face(u-s,u+s,0,datum,.174,white,m.panes,.057,.49);
   for(const d of [-1,1])post(u+s*d,0,datum,.18,.073,0xe7eceb)
  }
  bar(0,w,datum,.379,.05,0x656e76)
 }
 // Point-fixed curtain, with tension posts. Thin horizontal seams at the
 // pane edges are separate from the elevated ramp and bridge landings.
 for(let j=0;j<lens.length;j++){
  const west=j<7,bottom=west?.1:datum;
  const {w,face,post,at,bar}=elevation(kit,lens,j);
  const n=max(1,round(w/3.54));
  face(0,w,bottom,h,0,white,m.panes,n/16,(h-bottom)/52,0,bottom/52);
  for(let k=0;k<n;k++){
   const u=k*w/n;
   post(u,bottom,h-.06,.092,.021,0x3d535d);
   if((k%2===0||n<4)&&w>4){
    const d=west?-.763:-.302;
    post(u,bottom,h,.128,d,steel);
    for(let a=bottom+3.17;a<h;a+=12.84)beam(at(u,a,d),at(u,a,.097),.052,0xc2ccce)
   }
  }
  for(let y=3.21;y<h;y+=3.21){
   if(y<=bottom)continue;
   face(0,w,y-.034,y+.026,.057,0x293e48);
   face(0,w,y+.026,y+.052,.06,0x8c9fa1)
  }
  bar(0,w,h-.046,.173,.057,steel);
  if(!west)continue;
  bar(0,w,.232,.231,.028,ink);
  const entrance=j===0||j===3||j===5||j===6;
  // Deep wintergarden opening and low grey granite base along the glass.
  if(entrance){
   const c=w*.5,s=min(w*.27,j===3?6.13:4.71);
   face(c-s,c+s,0,3.843,-.891,0xc9cacf,m.doors,.81,1);
   for(let k=-4;k<=4;k++)post(c+s*k/4,.196,3.687,.122,-.072,0xdde3e4);
   for(let y of [1.21,2.99,3.76])bar(c-s,c+s,y,.067,.077,steel);
   kit.quad(at(c-s,3.88),at(c+s,3.88),at(c+s,3.88,2.42),at(c-s,3.88,2.42),white,m.roof,1.24,.66);
   for(const u of [c-s,c,c+s])beam(at(u,5.623,-.02),at(u,3.87,2.396),.062,steel);
   bar(c-s,c+s,3.87,.121,2.414,steel)
  }
  face(0,w,.14,.652,.059,0xc2c6c9,m.granite,w/8,.194)
 }
 horizontal(kit,lens,h-.07,0xb3c0c5,true);
 horizontal(kit,lens,h,0x96aaae);
 horizontal(kit,p,.138,0xaaa8a2);
 roofTruss(kit,lens,h,m.trim);
 galleryRamps(kit,lens,m)
}
// The PLATEAU lens, with ribs at 3.5 m and a pair of compression
// members. See https://www.obayashi.co.jp/chronicle/works/18700.html
function roofTruss({beam,quad},lens,h,trim){
 const [x,z]=lens[7],[u,v]=lens[0],L=hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L;
 const plane=lens.map(([a,b])=>[(a-x)*dz-(b-z)*dx,(a-x)*dx+(b-z)*dz]);
 const pos=(s,t,y)=>[x+t*dx+s*dz,y,z+t*dz-s*dx];
 const n=round(L/3.5),chalk=0xf6f7f3;
 let previous;
 for(let i=0;i<n;i++){
  const t=(i+.5)*L/n,[l,r]=bounds(plane,t),depth=14.4*sin(PI*t/L);
  const keel=a=>pos(l+(r-l)*a,t,h-.893-depth*4*a*(1-a));
  const spine=keel(.5);
  const rim=k=>pos(l+(r-l)*k,t,h-.673);
  if(previous)beam(previous,spine,.601,chalk);
  previous=spine;
  for(let j=0;j<8;j++){
   const a=keel(j/8),b=keel((j+1)/8);
   beam(a,b,.328,chalk);
   quad(a,b,[b[0],b[1]+.614,b[2]],[a[0],a[1]+.614,a[2]],white,trim);
   if(j%2===1)beam(a,rim(j/8),.093,steel)
  }
  beam(rim(0),rim(1),.219,0xd1d7d6);
  for(const k of [.075,.925])beam(spine,rim(k),.092,0xc1cbd0);
  if(i===6||i===n-7){
   const a=pos((l+r)*.5,t,.2),b=pos((l+r)*.5,t,h-depth-4.291);
   beam(a,b,1.164,0xd6dcdb);
   for(const k of [.08,.92])beam(b,keel(k),.631,chalk)
  }
 }
}
// Suspended decks, silver rails and a continuous ascending ramp behind the
// transparent skin. Heights and widths of the inclined portions are estimates.
function galleryRamps(kit,lens,m){
 const {beam,quad}=kit;
 const chalk=0xe2e7e6;
 function deck(a,b,w){
  const dx=b[2]-a[2],dz=a[0]-b[0],len=hypot(dx,dz);
  const point=(p,r,h)=>[p[0]+r*dx/len,p[1]+h,p[2]+r*dz/len];
  const A=(r,h)=>point(a,r,h),B=(r,h)=>point(b,r,h);
  quad(A(-w,0),B(-w,0),B(w,0),A(w,0),0xa2aaae);
  quad(A(w,-.61),B(w,-.61),B(-w,-.61),A(-w,-.61),0x65727b);
  for(const k of [-w,w]){
   const side=(h1,h2,c,mat)=>{
    const ring=[A(k,h1),B(k,h1),B(k,h2),A(k,h2)];
    quad(...(k>0?ring:ring.reverse()),c,mat,len/42,.067)
   };
   side(-.63,.03,white,m.trim);side(0,1.05,white,m.roof);
   beam(A(k,.02),B(k,.02),.09,chalk);beam(A(k,1.099),B(k,1.099),.094,chalk);
   const n=max(1,round(len/3.4));
   for(let i=0;i<n;i++){
    const p=a.map((v,j)=>v+(b[j]-v)*i/n);
    const c=point(p,k,0);
    beam(c,[c[0],c[1]+1.104,c[2]],.051,0xc0cace)
   }
  }
 }
 const walk=(z,u,y)=>{const [l,r]=bounds(lens,z);return [l+(r-l)*u,y,z]};
 let past;
 for(let j=0;j<=20;j++){
  const z=445+j*8.064,h=2.51+j*.526;
  const [l]=bounds(lens,z);
  const pt=[l+3.022,h,z];
  if(past)deck(past,pt,1.159);
  if(j%2===0)beam(pt,[pt[0],53,pt[2]],.082,0xcdd6d9);
  past=pt
 }
 for(const b of bridges){
  const z=(b.p[1][1]+b.p[2][1])/2,y=b.h-3.29;
  const a=walk(z,.029,y),c=walk(z-5,.917,y+.063);
  deck(a,c,1.456);
  for(const p of [a,c])beam(p,[p[0],52.61,p[2]],.126,0x9aa7aa)
 }
 const offsets=[456,508,562,587];
 for(let j=1;j<offsets.length;j++){
  const a=walk(offsets[j-1],.894,24.79-(j-1)*4.001),b=walk(offsets[j],.894,24.79-j*4.001);
  deck(a,b,1.33)
 }
}
function skywalks(kit,m){
 const {beam,quad}=kit;
 for(const {p,h} of bridges){
  const deck=(k,off)=>[p[k][0],h+off,p[k][1]];
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   quad(deck(j,-3.386),deck(i,-3.386),deck(i,-.25),deck(j,-.25),white,m.shade,i%2?.061:.82,.087);
   quad(deck(j,-3.64),deck(i,-3.64),deck(i,-3.386),deck(j,-3.386),steel);
   for(const level of [-3.59,-3.41,-2.48,-.126])beam(deck(i,level),deck(j,level),level===-2.48?.079:.246,steel);
   const edge=elevation(kit,p,i),n=max(1,round(edge.w/3.37));
   for(let k=0;k<n;k++){
    const a=k*edge.w/n,b=(k+1)*edge.w/n;
    edge.post(a,h-3.6,h-.093,.113,0);
    if(i%2===0&&k%3===1)beam(edge.at(a,h-3.46),edge.at(b,h-.216),.123,0xb3bfc6)
   }
  }
  quad(deck(0,0),deck(3,0),deck(2,0),deck(1,0),steel);
  quad(deck(0,-3.64),deck(1,-3.64),deck(2,-3.64),deck(3,-3.64),0x707a7e)
 }
}

export function forum(scene,block,{facadeTools,surface}){
 // Convert the shared landmark transform back to the original metre frame.
 const m=new T.Group();
 m.scale.set(1/1.34,1/1.28,1/3.89);m.position.set(-114/1.34,0,-524/3.89);scene.add(m);
 const register=(x,z,w,d)=>block((x-114)/1.34,(z-524)/3.89,w/1.34,d/3.89);
 const kit=facadeTools(m,register,'forum',0,0,0),{quad,finish}=kit;
 kit.surface=surface;
 const shared=materials(surface);
 halls(kit,shared);
 glassHall(kit,shared);
 skywalks(kit,shared);
 // The hall perimeter is already in realLayout.inside. The custom glass
 // building uses narrow strips clipped to the actual tapered footprint.
 for(let z=417;z<633.75;z+=.5){
  const [x,u]=bounds(atrium.p,z+.25);
  if(u>x)register((x+u)/2,z+.25,u-x,.5)
 }
 // Running joints and silver drainage strips beside the glass canopies.
 const square=surface('forum-court',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#71777c');
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){
   const v=134+round(R()*13);
   r(i*64+1,j*32+1,63,31,'rgb('+v+','+(v+1)+','+(v+5)+')');
  }
  for(let i=0;i<25000;i++)r(R()*w,R()*h,1.5,1,R()<.5?'#23263028':'#f1f2f523');
  r(0,0,w,7,'#454a53');r(0,4,w,1,'#9da2ac');r(0,0,3,h,'#5c646b')
 });
 for(let z=419;z<623;z++){
  const left=min(bounds(hall.p,z)[1],bounds(hall.p,z+1)[1])-1;
  const right=max(bounds(atrium.p,z)[0],bounds(atrium.p,z+1)[0])+1;
  quad([left,.146,z+1],[right,.146,z+1],[right,.146,z],[left,.146,z],white,square,(right-left)/6,1/6,left/6,-(z+1)/6)
 }
 finish()
}
