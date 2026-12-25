// Otemachi C10, north side of Eitai-dori, opening towards Ote-mon.
// Approximate registration, shape and lower wall finish:
// https://anime-tourism.jp//t/179/268-2/
// https://www.office-navi.jp/building/02036037/
// https://r-body.com/blog/20180716/1031/
// https://offisite.jp/office/16723
// Local -Z goes east down the stair. This is a street-only landing.
// Do not register it as a link to the Marunouchi B1 concourse.
import * as T from '../lib/three.js';
import {leaves,shadows} from './museumGarden.js';
import {frontage} from './frontage.js';
import {facadeTools,surface} from './marunouchi.js';
const X=-284.72,Z=-407.09,half=1.24,length=9.52,lip=1.03,count=21,tread=.31,rise=.164;
const landing=lip+count*tread,grade=.005,base=grade-count*rise;
const H=Math.PI/2,white=0xffffff,bronze=0x66544c,steel=0x969f9e;
export const oteShaft={x:X+length/2,z:Z-half,width:length,length:2*half,sign:1};
function floor(d){
 return grade-Math.min(count,Math.max(0,(d-lip)/tread))*rise
}
export function oteFloor(x,z){
 const d=x-X;
 return d<0||d>length||Math.abs(z-Z)>half?null:floor(d)
}
export function oteLanding(x,z){
 return x>=X+landing-.12&&oteFloor(x,z)!==null
}
// Keep the chase camera on the same side of both parapets as the walker.
export function oteCamera(x,z,sn,cs,distance){
 if(x<X-distance-2||x>X+length+distance||Math.abs(z-Z)>half+distance+1)return null;
 const y=oteFloor(x,z);
 for(let t=.1;t<=distance;t+=.1){
  const d=x-sn*t-X,u=Math.abs(z+cs*t-Z);
  if(d<0||d>length+.28||u>half+.33)continue;
  if(d>length-.14||u>half-.15||Math.abs(floor(d)-(y??grade))>.52)return Math.max(0,t-.13)
 }
 return y===null?null:distance
}
function stone(){
 return surface('ote-granite',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#967d69');
  for(let j=0;j<36000;j++)r(R()*w,R()*h,1+R()*2,1+R()*2,R()<.5?'#3629214d':'#ead1b841');
  for(let i=0;i<3;i++){r(0,i*128,w,1,'#25160e7f');r(i*128,0,1,h,'#2c24187f')}
 },true)
}
function boards(){
 const m=surface('ote-c10-directory',1024,512,(g,w,h,r)=>{
  const text=(s,x,y,n,c,W)=>{
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+n+'px sans-serif';
   g.fillStyle=c;g.fillText(s,x,y,W)
  };
  const ink='#172330',pale='#f7f6f0';
  // Lettering sits on the polished stone arch. The yellow C10 denotes
  // an exit, distinct from Nijubashimae's Chiyoda Line station code.
  text('大 手 町 駅',512,70,127,'#332825',848);
  text('Otemachi Sta.',512,173,58,'#3f3530',760);
  r(0,224,w,288,'#29292d');r(10,236,216,204,'#009fc4');
  g.beginPath();g.moveTo(25,369);g.bezierCurveTo(55,274,82,281,120,339);
  g.bezierCurveTo(176,443,66,443,120,339);g.bezierCurveTo(158,281,183,274,210,369);
  g.lineWidth=14;g.strokeStyle=pale;g.stroke();
  text('Tokyo Metro',118,413,29,pale,205);
  text('大手町駅',498,325,118,pale,445);
  text('Otemachi Sta.',498,423,56,pale,460);
  r(760,238,249,258,'#ffd23a');text('出口  Exit',884,295,49,ink,209);
  text('C10',884,410,142,ink,226)
 });
 m.alphaTest=.42;return m
}
export function oteC10(scene,block){
 const k=facadeTools(scene,block,'大手町駅 C10 永代通り',X,Z,-H);
 const {box,quad,beam,solid,panel,finish}=k,rock=stone(),sign=boards();
 const interior=surface('ote-dressed-wall',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#cbc6bb');
  for(let i=0;i<14500;i++)r(R()*w,R()*h,1.3,1.3,R()>.5?'#43372646':'#ffffff48');
  for(let i=0;i<3;i++){
   r(0,h*i/3,w,1.4,'#7b756f');
   r(w*(i%2)/2,h*i/3,1.4,h/3,'#7b756f')
  }
 },true);
 const glass=surface('ote-barrel-glass',256,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [k,c] of [[0,'#597772'],[.15,'#6c988b'],[.32,'#ccdfdf'],[.57,'#81abaf'],[.87,'#8bad9e'],[1,'#365653']])t.addColorStop(k,c);
  r(0,0,w,h,t);
  for(let i=0;i<9;i++)r(11+i*42,0,5,h,'#ffffff32')
 });
 glass.transparent=true;glass.opacity=.53;glass.depthWrite=false;glass.side=T.DoubleSide;
 const surround=surface('ote-portal',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#cfbda5');
  for(let j=0;j<15000;j++)r(R()*w,R()*h,1+R(),1+R(),R()<.5?'#36292147':'#fffdeb7d')
 });
 const axis=1.56,outer=half+.3,stoneEnd=.67;
 const point=(i,d,r)=>[Math.sin(i*Math.PI/24-H)*r,axis+Math.cos(i*Math.PI/24-H)*r*1.11,-d];
 function arch(d,e,r,R,c,m){
  for(let i=0;i<24;i++){
   const a=point(i,d,r),b=point(i+1,d,r),A=point(i,d,R),B=point(i+1,d,R);
   const f=point(i,e,r),g=point(i+1,e,r),F=point(i,e,R),G=point(i+1,e,R);
   quad(a,b,B,A,d===0?white:c,d===0?surround:m,.12,.19,i*.12);
   quad(g,f,F,G,c,m,.12,.19,i*.12);
   quad(A,B,G,F,c,m,.12,.32,i*.12);
   quad(b,a,f,g,c,m,.12,.32,i*.12)
  }
 }
 const rear=length+.19;
 arch(0,stoneEnd,half,outer,0xf2dac7,rock);
 panel(0,3.065,.009,.98,.224,0,white,sign,1,220/512,0,292/512);
 // Each shallow arch rib joins both coping stones. One continuous
 // curved sheet between them avoids seams on the transparent surfaces.
 for(let i=0;i<24;i++){
  const p=(j,d)=>point(j,d,outer-.128);
  quad(p(i,stoneEnd),p(i+1,stoneEnd),p(i+1,rear),p(i,rear),white,glass,3,1/24,0,i/24);
  const a=p(i,rear),b=p(i+1,rear);
  quad([a[0],axis,-rear],a,b,[b[0],axis,-rear],white,glass)
 }
 for(let j=0;j<=7;j++){
  const d=stoneEnd+(rear-stoneEnd)*j/7;
  arch(d-.032,d+.032,outer-.178,outer-.105,0xb6b9ae);
  if(j<7)for(const i of [6,12,18])beam(point(i,d,outer-.125),point(i,d+(rear-stoneEnd)/7,outer-.125),.039,steel)
 }
 for(const s of [-1,1]){
  const x=s*(half+.15),a=s*half;
  solid(x,-rear/2,.3,rear);
  box(x,(axis+base)/2,-rear/2,.30,axis-base,rear,0xc1b2a5,rock,2.5,1.8);
  panel(x,axis/2,.003,.30,axis,0,white,surround,.19,1);
  box(x,axis,-rear/2,.32,.077,rear,bronze);
  box(x,axis+.047,-(rear+stoneEnd)/2,.088,.041,rear-stoneEnd,steel);
  // Light stone lining and twin brushed steel rails on wall brackets.
  panel(a-s*.004,(base+axis)/2,-length/2,length,axis-base,-s*H,white,interior,6,2.9);
  const u=s*(half-.11);
  const nodes=[.34,lip,landing,length-.33];
  for(const h of [.69,.925]){
   const pt=(j,d)=>[u+.032*Math.sin(j*Math.PI/4),floor(d)+h+.032*Math.cos(j*Math.PI/4),-d];
   for(let j=0;j<8;j++)for(let i=0;i<3;i++){
    const d=nodes[i],e=nodes[i+1];
    quad(pt(j,d),pt(j+1,d),pt(j+1,e),pt(j,e),[0xd1d5d3,0x969e9d,0x758080,0x6e7477,0x5d6666,0x868d8c,0xa6adad,0xd0d7d8][j])
   }
   for(const d of [.34,1.54,2.89,4.24,5.59,6.94,8.16,length-.33]){
    box((a+u)/2,floor(d)+h-.015,-d,.116,.034,.045,steel)
   }
  }
 }
 // Horizontal treads, contrasting nosings and a level lower landing.
 const caution=surface('ote-dots',128,128,(g,w,h,r)=>{
  r(0,0,w,h,'#bb8b39');r(1,1,w-2,h-2,'#d9a337');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(const b of [2,0]){
   g.fillStyle=b?'#986e2b':'#f2cd58';g.beginPath();g.arc(13+i*25,13+j*25+b,6,0,Math.PI*2);g.fill()
  }
 });
 function warning(d,y){
  quad([-1.08,y,-d],[1.08,y,-d],[1.08,y,-d-.31],[-1.08,y,-d-.31],white,caution,7,1)
 }
 for(let j=0;j<=count;j++){
  const a=j===0?0:lip+(j-.5)*tread,b=j===count?length:lip+(j+.5)*tread;
  const y=grade-j*rise,z=-(a+b)/2;
  box(0,y-.099,z,2*half,.198,b-a,0xaca8a1);
  if(j===count)break;
  box(0,y-.006,-b+.017,half*2-.024,.016,.054,0x454442);
  box(0,y-.014,-b,half*2-.024,.021,.018,0xd6d0bf)
 }
 warning(.43,grade+.002);warning(landing+.24,base+.003);
 // The wall across the landing marks the model limit. No through link.
 solid(0,-length-.12,2*half,.24);
 box(0,(axis+base)/2,-length-.12,2*half,axis-base,.24,0xc2b8aa,rock,2.5,1.8);
 panel(0,base+1.4,-length+.007,2*half,2.8,0,0xb2b2ad,interior,1.5,1.7);
 box(0,base+2.59,-length+.19,2*half,.152,.4,0xc0bcb4);
 box(0,base+2.505,-length+.2,2.04,.025,.097,0xfff2bd);
 box(0,base+1.74,-length+.04,1.86,.532,.06,bronze);
 panel(0,base+1.74,-length+.075,1.80,.488,0,white,sign,1,288/512);
 // Low illuminated directory beside the sidewalk, with a plate facing
 // pedestrians coming from Ote-mon and another towards Eitai-dori.
 const sx=2.55,sz=-.79;
 box(sx,.81,sz,.61,1.5,.61,0x2d2926);
 box(sx,.694,sz,1.07,.875,1.24,0x34302d);
 box(sx,1.399,sz,1.09,.395,1.26,0x282623);
 panel(sx+.55,1.399,sz,1.13,.326,H,white,sign,.49,288/512,.24);
 panel(sx,1.399,sz+.638,1,.332,0,white,sign,1,288/512);
 panel(sx,1.399,sz-.638,1,.332,Math.PI,white,sign,1,288/512);
 // The shop roster changes. Use only the two legible fixed wayfinding
 // labels on the road side and the panel divisions facing Ote-mon.
 const info=surface('ote-guide',768,512,(g,w,h,r)=>{
  r(0,0,w,h,'#39312e');r(14,14,740,139,'#138dc3');
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 123px serif';g.fillText('LAWSON',384,128,695);
  g.font='bold 52px sans-serif';g.fillText('OTE CENTER PLAZA',384,449,590)
 });
 panel(sx+.54,.70,sz,1.193,.827,H,white,info);
 for(let j=0;j<4;j++)for(const s of [-1,0,1]){
  box(sx+.331*s,.385+.203*j,sz+.626,.31,.182,.018,[0xc6cbbe,0x222625,0xdcc9b6,0x625886][(j+s+1)%4]);
  box(sx+.331*s,.385+.203*j,sz+.638,.195,.023,.008,j%2?0x676267:0xf3f2e5)
 }
 // Keep the raised Eitai-dori pavement clear. The planting strip and
 // directory stand entirely on the private parcel.
 const leaf=leaves(surface),shade=shadows(surface),{lathe}=frontage(k,surface);
 function spray(x,y,z,w,h,a,c,bush=false){
  const u=w*.5*Math.cos(a),v=w*.5*Math.sin(a);
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],c,leaf,.492,.492,bush?.004:.504,bush?.504:.004)
 }
 for(const [i,[z,h]] of [[-2.48,7.12],[-8.39,7.65],[-14.33,6.91]].entries()){
  const x=2.54,l=i?3.36:5.8;
  const dz=i?z:-2.53;
  box(x,.019,dz,1.26,.074,l,0x4a4b3a);
  solid(x,dz,1.26,l);
  quad([1.6,.017,z+3],[5.2,.017,z+3],[5.2,.017,z-3],[1.6,.017,z-3],white,shade);
  lathe(x,z,[[.05,.174],[.48,.124,0x645241],[2.55,.093,0x685845],[h*.72,.061,0x5c4a39]],9);
  for(let j=0;j<8;j++){
   const a=i+j*2.4,dx=.95*Math.cos(a),b=1.24*Math.sin(a),t=h*(.49+.052*j);
   beam([x,1.93+j*.159,z],[x+dx*.75,t-.45,z+b*.74],.081,0x5d4835);
   beam([x+dx*.75,t-.45,z+b*.74],[x+dx,t,z+b],.051,0x6b5942);
   for(let m=0;m<3;m++)spray(x+dx,t-.86,z+b,2.68,2.78,a+m*1.12,j%3?0xd4e7ad:0xabbab2)
  }
  for(let j=0;j<l*4;j++)for(let u of [-.39,0,.39]){
   const t=dz+l/2-.12-j*.25;
   if(t<sz+.86&&t>sz-.86&&u===0)continue;
   spray(x+u,.047,t,.67,.294+.08*Math.cos(j+u),j*2.39+u,0xc1cb9f,true)
  }
 }
 finish()
}
