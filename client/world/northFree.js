import {RepeatWrapping} from "../lib/three.js";
// JR East 1F plan, Marunouchi North, outside the ticket gates. From the
// octagon, pass the gallery on the left before turning towards Yaesu.
// https://www.jreast.co.jp/estation/stations/img/floormap/1039_1f.png
// Finish and sign wording from the supplied view. Depth, width, lighting
// and tactile paving are approximations. No simulated through connection.
const {PI,SQRT2:R,abs,hypot,atan2}=Math;
const w=2.55,turn=13,end=30,d=11.14,ceiling=3.47,grey=0x393b3c,white=0xffffff;
const portal=(u,l=d)=>[(l+u)/R,(u-l)/R];
// Use exactly the same mitre plane for both halves of the passage.
const bend=u=>[turn+u*(R-1),u-turn];
export function inNorthFree(x,z){
 const u=(x+z)/R;
 return x<=turn+(z+turn)*(R-1)
    ? (x-z)/R>11.05&&abs(u)<w
    : x<end&&abs(z+turn)<w
}
export function northFree({quad,panel,box,lit,paint,block,street}){
 const limit=street?21:end;
 const stone=paint(512,512,(g,r)=>{
  const f=g.createLinearGradient(0,0,500,64);
  ['#363636','#56544f','#464543','#3f4041','#383838'].forEach((c,i)=>f.addColorStop(i/4,c));
  g.fillStyle=f;g.fillRect(0,0,512,512);
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
   r(i*256,j*128,256,2,'#1d2021');r(i*256,j*128,2,128,'#27292a');r(i*256,j*128+2,256,1,'#cac4b767');
  }
  let n=847;
  const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<47000;i++)r(rnd()*512,rnd()*512,1.4,1.4,i%2?'#fff4da27':'#05060633');
 });
 const tiles=paint(512,512,(g,r)=>{
  r(0,0,512,512,'#a19d94');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   r(i*128+.6,j*128+.6,126.9,126.9,(i+j)%2?'#e2ded4':'#d9d5cc');
  }
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
   g.save();g.translate(i*128,j*128);g.rotate(PI/4);r(-7,-7,14,14,'#464442');g.restore()
  }
 });
 for(const m of [stone,tiles]){
  m.map.wrapS=m.map.wrapT=RepeatWrapping;
 }
 function level(A,B,C,D,y,c,m=lit,u=1,v=1){
  const p=([x,z])=>[x,y,z];quad(p(A),p(B),p(C),p(D),c,m,u,v)
 }
 function wall([x,z],[X,Z],lo,hi,c,m=lit){
  const len=hypot(x-X,z-Z);
  panel((x+X)/2,(lo+hi)/2,(z+Z)/2,len,hi-lo,atan2(z-Z,X-x),c,m,m===stone?len/3.5:1,m===stone?(hi-lo)/3.5:1)
 }
 function strip([x,z],[X,Z],width,y,c){
  const k=.5*width/hypot(X-x,Z-z),a=k*(z-Z),b=k*(X-x);
  level([x-a,z-b],[x+a,z+b],[X+a,Z+b],[X-a,Z-b],y,c)
 }
 function paving(a,b){
  strip(a,b,.34,.016,0xd9af37);
  const [x,z]=a,[X,Z]=b,n=hypot(X-x,Z-z);
  for(const i of [-1.5,-.5,.5,1.5]){
   const u=(z-Z)*.071*i/n,v=(X-x)*.071*i/n;
   strip([x+u,z+v],[X+u,Z+v],.029,.021,0xf6cf53);
  }
 }
 function dots(x,z){
  box(x,.022,z,.58,.014,.58,0xe9c149,lit);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)box(x+i*.076,.032,z+j*.076,.036,.009,.036,0xffda5d,lit)
 }
 // Deep stone reveal in the north-east face. Header sits below the
 // continuous dome cornice. Return the jambs into the darker passage.
 for(const s of [-1,1]){
  const u=s*w,v=s*4.62,A=portal(u),B=bend(u),C=[limit,u-turn];
  wall(portal(u,10.92),portal(v,10.92),0,3.46,white,stone);
  wall(portal(v,10.92),portal(v),0,4.72,grey);
  wall(portal(u,10.92),A,0,ceiling,0x292827);
  wall(A,B,0,ceiling,0xb2afab,stone);
  wall(B,C,0,ceiling,0xcfcfcc,stone);
  for(const [l,h,col] of [[0,.16,0x282622],[3.28,ceiling,0x2a2928]]){
   const q=u-s*.017;
   wall(portal(q),bend(q),l,h,col);wall(bend(q),[limit,q-turn],l,h,col)
  }
 }
 wall(portal(-4.62,10.92),portal(4.62,10.92),3.45,4.75,white,stone);
 wall(portal(-w,10.9),portal(w,10.9),3.51,4.53,0x222323);
 const sign=paint(1280,210,(g,r,c,t)=>{
  r(0,0,1280,210,'#fefdf2');t('↑',114,98,161,174,'#1b2845');
  t('八重洲側への自由通路',736,66,94,1038,'#1b2845');
  t('Passage to Yaesu Side',735,160,53,1030,'#1b2845')
 });
 const [sx,sz]=portal(0,10.87);
 panel(sx,4.02,sz,4.92,.87,-PI/4,white,sign);
 level(portal(-w,10.92),portal(w,10.92),portal(w),portal(-w),ceiling,grey);
 for(const [a,b,c,e,n] of [[portal(-w),portal(w),bend(w),bend(-w),7.25],[bend(-w),bend(w),[limit,-turn+w],[limit,-turn-w],limit-turn]]){
  level(a,b,c,e,.005,white,tiles,w*.5,n/4);
  level(a,b,c,e,ceiling,0x999991)
 }
 for(const i of [12.2,14.5,16.8]){
  for(const u of [-1.35,1.35])strip(portal(u,i-.68),portal(u,i+.68),.22,3.45,0xfffaeb)
 }
 for(let x=14.95;x<limit;x+=2.45)for(const s of [-1,1]){
  box(x,3.423,-turn+s*1.33,1.9,.09,.28,0x716f69,lit);
  box(x,3.369,-turn+s*1.33,1.78,.03,.195,0xfffaef,lit)
 }
 // No second fare barrier. Floor guidance branches off before the readers.
 paving([-10.68,0],[9.5,0]);paving([0,0],[turn,-turn]);paving([turn,-turn],[limit,-turn]);
 dots(0,0);dots(turn,-turn);
 const board=paint(448,840,(g,r,c,t)=>{
  r(0,0,448,840,'#343739');r(15,16,418,76,'#eceeea');
  t('東京駅　1F',224,54,40,380,'#1a2c38');
  r(16,115,416,135,'#f5dc58');t('↑ 八重洲北口',224,157,43,387,'#242728');t('Yaesu North Exit',224,213,27,395,'#242728');
  r(16,270,416,133,'#f4f1e6');t('↓ 丸の内北口',224,312,43,390,'#242728');t('Marunouchi North Exit',224,367,28,385,'#242728');
  r(16,423,416,70,'#2f754d');t('北自由通路',224,458,35,368);
 });
 const terminal=paint(256,816,(g,r)=>{
  r(0,0,256,816,'#275743');r(0,0,256,84,'#41a468');
  r(17,131,222,245,'#202826');r(30,152,196,208,'#aacbc0');
  for(let j=0;j<4;j++)r(37,168+46*j,182,26,'#dce8dd');
  r(32,430,188,29,'#242e2a');r(0,720,256,96,'#313638')
 });
 for(const [u,m,h,b] of [[-1.88,board,2.32,1.13],[2,terminal,1.95,.59]]){
  const [x,z]=portal(u,11.52);
  panel(x,h/2,z,b,h,-PI/4,white,m);
  wall(portal(u-b/2,11.52),portal(u-b/2,11.8),0,h,grey);
  wall(portal(u+b/2,11.52),portal(u+b/2,11.8),0,h,grey);
  wall(portal(u-b/2,11.8),portal(u+b/2,11.8),0,h,grey);
  level(portal(u-b/2,11.52),portal(u+b/2,11.52),portal(u+b/2,11.8),portal(u-b/2,11.8),h,grey);
  block(x+.1,z-.1,(b+.28)/R,(b+.28)/R)
 }
 // Keep a few unwalkable bays for depth beyond the model boundary. The
 // interface provides the limit notice, not a fabricated station sign.
 const far=limit+(street?0:20);
 if(!street){
  for(const s of [-1,1]){
   const z=-turn+s*w;
   wall([limit,z],[far,z],0,ceiling,0xcfcfcc,stone);
   const q=z-s*.017;
   wall([limit,q],[far,q],0,.16,0x282622);
   wall([limit,q],[far,q],3.28,ceiling,0x2a2928);
   for(let x=32.1;x<far-.65;x+=2.45){
    box(x,3.423,-turn+s*1.33,1.9,.09,.28,0x716f69,lit);
    box(x,3.369,-turn+s*1.33,1.78,.03,.195,0xefe9d9,lit)
   }
  }
  // Continue the same metre grid outside the traversable extent.
  const L=limit-turn;
  quad([limit,.005,-turn-w],[limit,.005,-turn+w],[far,.005,-turn+w],[far,.005,-turn-w],0xf1f0ee,tiles,w*.5,(far-limit)/4,0,L/4);
  level([limit,-turn-w],[limit,-turn+w],[far,-turn+w],[far,-turn-w],ceiling,0x999991);
  paving([limit,-turn],[far,-turn]);
 }
 wall([far,-turn-w],[far,-turn+w],0,ceiling,0x666862,stone)
}
