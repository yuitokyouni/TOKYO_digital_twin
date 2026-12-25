// SE corner of the paid concourse. Dimensions in local metres, estimated
// from the Tokyo Station City plan and the approach photographs.
import {shops,yaesu,gatePoint,transferDoor} from './keiyoLayout.js';
import {keiyoShops} from './keiyoShops.js';
import {finalDescent} from './keiyoApproach.js';
import {facadeTools} from './marunouchi.js';
const white=0xffffff,steel=0xa0a6ab,black=0x252930,H=Math.PI/2;

function gates(scene,k,texture,F,way){
 // Model in the plane of the barrier. Sample only the metal housings for
 // the axis-aligned walk mask so the three diagonal gaps stay open.
 const {box,panel,finish}=facadeTools(scene,()=>{},'京葉地下八重洲口',yaesu.x,yaesu.z,-3*H/2);
 const body=(u,y,v,w,h,d,c)=>box(u,F+y,-v,w,h,d,c,k.unlit);
 const {span,pitch}=yaesu;
 const front=way('京葉地下八重洲口','Keiyo Underground Yaesu Gate','','↑',true);
 const back=way('東京駅　京葉地下八重洲口','Tokyo Station   Keiyo Yaesu Gate','JR');
 body(0,2.89,0,4.43,.826,.16,black);
 panel(0,F+2.89,.087,4.39,.788,0,white,front);
 panel(0,F+2.89,-.087,4.39,.788,Math.PI,white,back);
 const reader=texture(128,128,(r,t,g,d)=>{
  r(0,0,128,128,'#232729');d(64,64,56,'#0c96d2');d(64,64,47,'#63eafc');
  t('IC',64,65,58,79,'#165874')
 });
 for(const s of [-1,1]){
  body(1.75*s,3.433,0,.045,.275,.045,steel);
  const edge=1.5*pitch,len=span-edge;
  for(const y of [.25,.64,1.06])body(s*(edge+len/2),y,0,len,.068,.07,steel);
  for(let i=0;i<4;i++)body(s*(edge+len*(i+1)/4),.53,0,.063,1.06,.066,steel);
  for(let a=edge;a<=span+.05;a+=.13){
   const [x,z]=gatePoint(a*s);k.solid(z,-x,.2,.2)
  }
 }
 for(const n of [-1.5,-.5,.5,1.5]){
  const u=n*pitch;
  for(let b=-.93;b<=.94;b+=.155){
   const [x,z]=gatePoint(u,b);k.solid(z,-x,.344,.344)
  }
  body(u,.49,0,.367,.91,2.1,steel);
  body(u,.10,0,.378,.19,2.11,0x4b5053);
  body(u,.943,0,.382,.108,2.15,black);
  for(const s of [-1,1]){
   body(u,.49,s*1.055,.363,.781,.049,0x12834a);
   body(u,.67,s*1.086,.248,.183,.03,black);
   body(u,.665,s*1.106,.041,.116,.018,0x80ff97);
   for(const d of [-1,1])for(let j=1;j<4;j++)
    body(u+d*j*.018,.718-j*.016,s*1.106,.024,.027,.017,0x80ff97);
   body(u,1.012,s*.53,.225,.039,.112,0x7edb8b);
   const b=s*.832;
   k.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
    const [x,z]=gatePoint(u+i*.139,b+j*.139);return [z,F+1.002,-x]
   }),white,reader)
  }
 }
 finish()
}

// Bars aligned to a segment in station coordinates, with a square junction
// at each end only when there is a branch or change of direction.
function strip(k,F,x,z,a,b){
 const len=Math.hypot(a-x,b-z),u=.16*(b-z)/len,v=.16*(a-x)/len;
 const pair=(x,z)=>[[z-v,F+.017,-x-u],[z+v,F+.017,-x+u]];
 k.quad(...pair(x,z),...pair(a,b).reverse(),white,k.bars,1,len/.32)
}
export function yaesuCorner(scene,k,texture,F,h,way,preview,led,time){
 const {slab,tactile,litBox,spot,panel,wall}=k;
 const granite=finalDescent(k,texture,F,h,preview,led,time);
 keiyoShops(k,texture,F,h);
 gates(scene,k,texture,F,way);
 const {x,end,back}=shops,top=F+h;
 // Solid store back and return. Leave the public passage behind the
 // barrier connected to the south aisle and the existing exits.
 k.solid((end-8)/2,-(back+x)/2,8+end,back-x);
 panel((end-8)/2,F+h/2,-back,8+end,h,Math.PI,white,wall,3);
 panel(end,F+h/2,-(back+x)/2,back-x,h,H,white,wall,3);
 litBox(end+.014,F+.091,-(back+x)/2,.03,.182,back-x,0x686a65);
 slab(0,F+.002,-(x+155.4)/2,16,x-155.4,granite,5,4);
 for(const [z,w,a,d] of [[-5.81,4.38,162.46,4.11],[-1.5,5.1,160.62,8.55],[4.21,6.26,159.1,6.72]]){
  slab(z,F+.005,-a,w,d,k.paving,w/4,d/4,white)
 }
 const ribs=texture(512,512,(r,t,g)=>{
  r(0,0,512,512,g(0,0,0,512,'#74716e','#b5ad9e','#979187','#746f6b'));
  for(let i=0;i<512;i+=6)r(i,0,2.45,512,'#3d3d3c');
  for(const y of [0,256])r(0,y,512,2,'#363533')
 });
 const reflector=texture(192,192,(r,t,g,d)=>{
  d(96,96,94,'#494642');d(96,96,92,g(0,0,192,30,'#736e66','#cecabc','#999689','#78786c'));
  d(96,96,27,'#5e5b54');d(96,96,24,'#f9efd7');d(96,96,18,'#fff')
 });reflector.transparent=true;
 slab(0,top,-(x+155.4)/2,16,x-155.4,ribs,4,3,white,true);
 for(const a of [156.62,159.82,163.02,166.22]){
  litBox(0,top-.033,-a+1.1,16,.056,.035,0x656460);
  for(const b of [-6.51,-3.27,0,3.27,6.51]){
   slab(b,top-.015,-a,1.31,1.31,reflector,1,1,white,true);spot(b,top-.015,-a)
  }
 }
 // From the Mezzanine the principal route goes left before the shops.
 const turn=transferDoor.x+2.46;
 strip(k,F,156.56,0,turn-2.06,0);strip(k,F,turn-2.06,0,turn,-2.06);
 strip(k,F,turn,-2.06,turn,-8);
 strip(k,F,156.9,-4.16,turn,-4.16);
 strip(k,F,156.9,4.16,turn,4.16);
 strip(k,F,turn,-2.06,turn,4.16);
 const [bx,bz]=gatePoint(0,-2.07),[cx,cz]=gatePoint(0,2.07);
 strip(k,F,turn,4.16,bx,bz);strip(k,F,bx,bz,cx,cz);
 strip(k,F,cx,cz,cx,11);
 for(const [a,b] of [[turn,-4.16],[turn,-2.06],[turn,4.16],[bx,bz],[cx,cz],[cx,11]])tactile(b,F+.007,-a,.60,.60);
 // The wall across from the arrival carries the onward direction.
 const turnBoard=way('京葉線・武蔵野線','Keiyo & Musashino Lines','1–4','→');
 litBox(7.85,F+2.43,-159.5,.14,.879,4.74,black);
 panel(7.768,F+2.43,-159.5,4.69,.841,-H,white,turnBoard);
}
