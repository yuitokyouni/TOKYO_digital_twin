// JR Yurakucho, between the east side of the railway and Kotsu Kaikan.
// D7 is the lift on the station side. D8 is on the other side of the road.
// https://www.yes-machikyo.or.jp/common/ekimae/transfer/
// Street-level exteriors only. Dimensions and planting estimated from the 2020 view.
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
const {PI,sin,cos}=Math;
const iron=0x343a40,steel=0x949f9d,light=0xd6d8d3,white=0xffffff;
function paving(){
 return surface('yurakucho-setts',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#858581');
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const x=i*64+(j%2)*32,y=j*32;
   r(x+1,y+1,62.6,30.6,['#c9c8c3','#dddcd6','#bab8b1','#b3b6b6','#c4c1b7','#98999a'][R()*6|0]);
   r(x+1,y+1,62,1,'#ffffff67');
  }
  for(let i=0;i<9500;i++)r(R()*w,R()*h,1+2*R(),1,R()<.5?'#0609181c':'#ffffff48')
 },true)
}
function glazing(){
 return surface('yurakucho-lift-glass',512,256,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,12,h);
  for(const [n,c] of [[0,'#2e4146'],[.43,'#64847f'],[.81,'#506862'],[1,'#384547']])t.addColorStop(n,c);
  r(0,0,w,h,t);
  for(let i=0;i<24;i++){
   const x=R()*w,y=R()*125;
   r(x,y,16+R()*20,h-y,'#a0dbcc19');r(x+5,y+5,9,h-y,'#13202b2e')
  }
  for(let i=0;i<4;i++){
   r(i*128,0,5,h,'#34494a');r(i*128+5,0,2,h,'#afc6c6');r(i*128,0,128,12,'#13252366')
  }
 })
}
function liftSign(){
 return surface('yurakucho-d7',768,128,(g,w,h,r)=>{
  r(0,0,w,h,'#f3f1e9');r(0,0,158,h,'#007c9a');r(w-134,0,134,h,'#343a40');
  g.textAlign='center';g.fillStyle='#fff';g.font='bold 65px sans-serif';
  g.fillText('EV',79,87);g.fillText('D7',w-67,87);
  g.fillStyle='#262e32';g.font='bold 65px sans-serif';g.fillText('有楽町駅',396,67);
  g.font='34px sans-serif';g.fillText('Yurakucho Sta.',396,111)
 })
}
export function kotsuSquare(scene,block){
 // Local +Z follows the kerb to the south-west, +X looks across to the hall.
 const kit=facadeTools(scene,block,'有楽町駅前広場',132,657,-Math.atan(.612));
 const {box,beam,panel,solid,quad,finish}=kit,{lathe,slab}=frontage(kit,surface);
 const shade=shadows(surface),leaf=leaves(surface);
 const patch=(x,z,y,w,d,c,m,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 // Subdivide rotated barriers to keep their axis-aligned colliders close to the kerb.
 function strip(x,z,w,d){
  const n=Math.ceil(d/.83);
  for(let i=0;i<n;i++)solid(x,z-d/2+(i+.5)*d/n,w,d/n)
 }
 const tiles=paving();
 patch(.65,40.25,.014,18.3,73.5,0xe8e8e9,tiles,18.3/3.2,73.5/3.2);
 for(let j=0;j<37;j++)box(9.846,.028,4.3+j*2,.106,.092,1.99,0xaaa9a3);
 const tactile=surface('yurakucho-guide',64,64,(g,w,h,r)=>{
  r(0,0,w,h,'#ad8645');
  for(let i=0;i<4;i++){r(4+i*16,2,8,60,'#d4ae5b');r(4+i*16,2,2,59,'#ffe89e')}
 },true);
 patch(-4.4,40.25,.029,.32,73.5,white,tactile,1,230);
 for(const z of [5,27,58]){
  for(let j=0;j<4;j++)box(2.68,.032,z+j*.078-.117,13.81,.017,.042,0xd4ae5b);
  box(-4.4,.031,z,.58,.017,.58,0xd8b36b)
 }
 // Ringed lanterns on a three-rod shaft.
 function lamp(x,z){
  patch(x,z,.023,1.55,1.55,white,shade);solid(x,z,.29,.29);
  lathe(x,z,[[0,.15],[.08,.15,iron],[.14,.118,iron],[.91,.103,iron],[.94,0,iron]],10);
  for(let j=0;j<3;j++){
   const a=j*2*PI/3;
   box(x+.076*sin(a),2.29,z+.076*cos(a),.036,2.78,.036,iron)
  }
  lathe(x,z,[[3.64,.014],[3.74,.152,iron],[3.78,.18,iron],[4.19,.18,0xfff5de],[4.23,.2,iron],[4.3,.01,iron]],12);
  for(let i=0;i<4;i++){const y=3.77+i*.137;lathe(x,z,[[y,.178],[y,.211,iron],[y+.034,.211,iron],[y+.034,.177,iron]],12)}
 }
 for(const z of [4.15,23,40,63])lamp(-2.84,z);
 for(const z of [8,24,43,62])lamp(8.7,z);
 // Keep the crossing and diagonal route from the station clear.
 for(const [z,d] of [[10,6],[21,5],[48,7],[65,6]]){
  for(let j=0;j<=4;j++)box(9.48,.37,z-d/2+j*d/4,.052,.735,.052,iron);
  for(const y of [.36,.746])box(9.48,y,z,.059,.048,d+.05,y>.5?steel:iron);
  strip(9.48,z,.06,d)
 }
 for(let i=0;i<4;i++){
  const x=-2.15+i*1.16;
  box(x,.374,3.64,.061,.735,.061,iron);
  if(i!==3)solid(x+.58,3.64,1.16,.061)
 }
 for(const y of [.36,.746])box(-.41,y,3.64,3.53,.048,.059,y>.5?steel:iron);
 // D7 glass lift shaft with a louvred crown. Low glazed return under a pitched cap.
 const pane=glazing(),base=0x32363c;
 patch(1.75,14,.022,10,17,white,shade);
 box(3.33,.55,14.1,3.52,1.1,9,base);box(3.33,1.5,14.1,3.47,.86,8.95,white,pane,4.8,.86);
 box(3.33,1.12,14.1,3.59,.072,9.06,steel);
 for(const y of [.09,.46,.81])box(3.33,y,14.1,3.53,.018,9.01,0x24282b);
 panel(3.33,2.60,18.65,3.52,1.44,0,white,pane);
 box(3.33,1.92,18.65,3.55,.072,.095,steel);
 for(const side of [-1,1]){
  const x=3.33+side*1.76;
  for(let j=0;j<5;j++){
   const h=.81+j*.336;
   box(x,1.11+h/2,9.65+j*2.22,.063,h,.078,steel)
  }
  box(x,1.924,14.1,.085,.066,9.1,steel);
  beam([x,1.93,9.45],[x,3.32,18.72],.125,steel);
  const a=[x,1.92,9.49],b=[x,1.92,18.7],c=[x,3.32,18.7];
  if(side>0)quad(b,a,a,c,white,pane,2,1);
  else quad(a,b,c,c,white,pane,2,1)
 }
 quad([1.45,3.32,18.72],[5.21,3.32,18.72],[5.21,1.93,9.45],[1.45,1.93,9.45],0xc7cbce);
 for(let j=0;j<=6;j++)box(3.33,1.937+j*.2317,9.45+j*1.545,3.8,.055,.061,light);
 strip(3.33,14.1,3.45,9);
 const x=.035,z=16.88;
 box(x,.55,z,3.04,1.1,3.46,base);box(x,2.7,z,3.03,3.24,3.44,white,pane,4.08,3.26);
 for(const i of [-1,1])for(const j of [-1,1])box(x+i*1.49,2.19,z+j*1.71,.115,4.39,.115,steel);
 for(let j=0;j<15;j++)box(x,3.01+j*.088,z-1.766,2.73,.049,.105,steel);
 box(x,4.36,z,3.4,.15,3.81,light);box(x,2.651,z-1.8,2.98,.55,.21,iron);
 panel(x,2.651,z-1.916,2.88,.48,PI,white,liftSign());
 box(x,1.21,z+1.74,1.81,2.41,.09,steel);
 box(x,2.47,z+1.78,1.81,.14,.12,iron);
 panel(x,2.73,z+1.78,2.46,.41,0,white,liftSign());
 for(const i of [-1,1])box(x+i*.389,1.16,z+1.797,.767,2.29,.042,0x737e81);
 strip(x,z,3.04,3.54);
 // Staggered low beds, with breaks for people crossing the forecourt.
 function spray(x,y,z,w,h,a,k){
  const u=w*cos(a)/2,v=w*sin(a)/2;
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],k?0xbad2a5:0xe2edbf,leaf,.492,.492,k?.504:.004,.504)
 }
 for(const [z,d] of [[34,8],[49,9],[66,9],[74,4]]){
  const x=7.84;
  patch(x,z,.023,3.65,d+2.7,white,shade);slab(x,.15,z,1.88,.321,d,.58,0xb7b4a8);
  slab(x,.31,z,1.67,.076,d-.21,.53,0x504839);
  strip(x,z,1.76,d-.2);
  for(let j=0;j<d*3;j++)for(let k=0;k<3;k++)spray(x+.48*(k-1),.33,z-(d-1)/2+j*(d-1)/(d*3),1,.63+.09*sin(j*2+k),j*1.81+k*2.14,j%2);
  if(d<5)continue;
  const trunk=x-.31;
  lathe(trunk,z,[[.26,.16],[1.57,.137,0x594937],[2.71,.091,0x533f33]],7);
  for(let j=0;j<7;j++){
   const a=j*2.4+.17*z,u=trunk+.85*sin(a),v=z+1.23*cos(a),y=3.77+.49*sin(j*4.7);
   beam([trunk,1.93+j*.103,z],[u,y+.36,v],.091,0x584332);
   for(let k=0;k<3;k++)spray(u,y-.88,v,2.99,2.97,a+k*PI/3,0)
  }
 }
 finish()
}
