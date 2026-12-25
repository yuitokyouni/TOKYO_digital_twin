// Eitai-dori and the lane shared with Ote Center Building. Site references:
// https://www.hd.eneos.co.jp/about/map.html  south garage, western end
// https://yoi-machi.com/img/upload/map-1f02.webp  turnaround and lane
// https://www.mjd.co.jp/projects/27873/  double height portal and ceiling
// https://bb-building.net/tokyo/deta/1503.html  stone-framed signs and reveals
// The exact bay assignment, canopy projection, trees and lane width are
// estimated. These are exterior views. The car park is not a walk interior.
import {surface} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const white=0xffffff,steel=0x485150,iron=0x273336,silver=0xb3b6af,stone=0xe4ded1;
function plaques(){
 return surface('otemon-monuments',896,1472,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,w,440);
  for(const [k,c] of [[0,'#b5bebc'],[.42,'#e7e8e4'],[.79,'#c9d0d1'],[1,'#bcc5c8']])grad.addColorStop(k,c);
  r(0,0,w,1024,grad);
  for(let i=0;i<4300;i++)r(w*R(),1024*R(),R()*18,.8,i%2?'#737e8324':'#ffffff39');
  g.fillStyle='#151c1d';g.textAlign='center';g.font='bold 111px sans-serif';
  g.fillText('ENEOSグループ',448,291,783);
  g.fillStyle='#053e39';g.font='98px Arial,sans-serif';
  g.fillText('N I S H I M U R A',448,766,760);
  g.fillText('& A S A H I',448,878,560);
  for(const [x,y,c] of [[407,595,'#6ec027'],[73,814,'#479f97'],[733,814,'#57c2da']]){
   g.fillStyle='#005247';g.beginPath();g.moveTo(x,y);g.lineTo(x+85,y);g.lineTo(x+85,y+85);g.fill();
   g.fillStyle=c;g.beginPath();g.moveTo(x+42,y+42);g.lineTo(x+85,y);g.lineTo(x+85,y+85);g.fill()
  }
  r(0,1024,w,224,'#212f33');g.fillStyle='#fffbed';g.font='bold 79px sans-serif';
  g.fillText('大手門タワー・ENEOSビル',448,1131,784);
  g.font='34px sans-serif';g.fillText('OTEMON TOWER  /  ENEOS BUILDING',448,1206,756);
  r(0,1248,w,224,'#273539');r(16,1264,192,192,'#215382');
  g.fillStyle='#fff';g.font='bold 181px sans-serif';g.fillText('P',112,1424);
  g.font='bold 82px sans-serif';g.fillText('駐車場',540,1358);g.font='40px sans-serif';g.fillText('P A R K I N G',540,1421)
 })
}
function drive(){
 return surface('otemon-drive',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#646567');
  for(let k=0;k<13500;k++)r(R()*w,R()*h,2*R(),2*R(),k%2?'#18192155':'#e8e7e42c');
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=32){
   r(x,y,64,1.25,'#21242a70');r(x+(y%64?32:0),y,1.1,32,'#21242a55')
  }
 },true)
}

export function otemonCourt(kit,f){
 const {pos,slab,panel,tile,light,grille,pane,south,w,base,cap,line}=f;
 const {quad,solid,beam}=kit;
 const signs=plaques(),leaf=leaves(surface),shade=shadows(surface),paving=drive();
 const stop=(u,d,l,t)=>{
  const [x,,z]=pos(u,0,d);
  solid(x,z,south?l:t,south?t:l)
 };
 function deck(u,y,d,l,t,c,m,ru=1,rv=1){
  quad(pos(u-l/2,y,d+t/2),pos(u+l/2,y,d+t/2),pos(u+l/2,y,d-t/2),pos(u-l/2,y,d-t/2),c,m,ru,rv)
 }
 function plaque(u,y,d,l,h,name){
  const [v,rise]={eneos:[960,512],law:[448,512],entry:[224,224],garage:[0,224]}[name];
  panel(u,y,d,l,h,white,signs,1,rise/1472,0,v/1472)
 }
 // Small beds sit between the columns and the through path. Keep the
 // vegetation on the same footprint as the stone curb and collision mask.
 function bed(u,d,l,t,tree=0){
  deck(u,.039,d,l*1.33,t*2.34,white,shade);
  slab(u,.088,d,l,.207,t,0x85847b);
  slab(u,.208,d,l-.16,.055,t-.16,0x34402b);
  stop(u,d,l,t);
  function spray(x,y,z,width,h,a,tint,crown=false){
   const i=width*.5*Math.cos(a),j=width*.5*Math.sin(a);
   quad(pos(x-i,y,z-j),pos(x+i,y,z+j),pos(x+i,y+h,z+j),pos(x-i,y+h,z-j),tint,leaf,.492,.492,crown?.504:.004,crown?.004:.504)
  }
  const n=Math.ceil(l*2.4);
  for(let i=0;i<n;i++)for(let k of [-1,0,1]){
   const a=i*2.399+k*1.207;
   spray(u+(i/(n-1)-.5)*(l-.57),.211,d+k*t*.264,.91,.52+.21*Math.cos(a),a,k?0xdce1a6:0xb8c58c)
  }
  if(!tree)return;
  const h=tree;
  beam(pos(u,.2,d),pos(u+.16,h*.71,d),.158,0x665342);
  deck(u,.027,d,h*.99,h*1.23,white,shade);
  for(let k=0;k<9;k++){
   const a=k*2.4+u,r=k<2?.43:1.48+.59*Math.cos(a),b=u+r*Math.cos(a),z=d+r*.74*Math.sin(a),y=h-(k<2?.3:1.12+1.1*Math.sin(a));
   beam(pos(u+.09,1.96+.38*Math.cos(a),d),pos(b,y-.63,z),.063,0x5f4a33);
   for(const m of [0,1.57])spray(b,y-1.97,z,3.02+.47*Math.cos(a),3.27+.41*Math.sin(a),a+m,k%2?0xb2bd95:0xdeebd5,true)
  }
 }
 // An embossed stone edging, black toe, glass infill and metal cap.
 function monument(u,k){
  const d=5.87;
  bed(u,d,3.31,1.63);
  for(const s of [-1,1])slab(u+s*1.068,.989,d,.216,1.68,.296,0xa49e97,tile,1,1.6);
  slab(u,.58,d,1.956,.57,.166,iron);slab(u,1.25,d,1.966,1.18,.145,silver);
  slab(u,1.851,d,2.425,.042,.332,steel);
  plaque(u,1.249,d+.076,1.937,1.18,k)
 }
 function canopy(u,span,depth){
  const y=4.02,width=span-.14;
  const n=Math.ceil(width/1.89),pitch=width/n;
  for(let i=0;i<=n;i++){
   const x=u-width/2+i*pitch;
   slab(x,y,.5*depth-.53,.076,.155,depth+1.14,steel);
   if(i<n){
    const a=x+.047,b=x+pitch-.047;
    quad(pos(a,y,depth),pos(b,y,depth),pos(b,y,-1.06),pos(a,y,-1.06),0xb8d5de,pane);
    quad(pos(a,y-.009,-1.06),pos(b,y-.009,-1.06),pos(b,y-.009,depth),pos(a,y-.009,depth),0x94b5c0,pane)
   }
  }
  for(const d of [0,depth/2,depth]){
   slab(u,y,d,width,.214,.103,steel);slab(u,y+.091,d+.05,width,.029,.045,silver)
  }
  for(const s of [-1,1]){
   const x=u+s*width/2;
   beam(pos(x,y+1.54,.08),pos(x,y+.073,depth-.18),.046,silver);
   slab(x,y+1.55,.087,.23,.23,.16,iron)
  }
 }
 // The direction of the garage bay follows the building, not the skew of
 // Eitai-dori. Leave the municipal sidewalk visible across the driveway.
 const parking=(line(0)+line(3))/2;
 if(south){
  deck(parking,.012,4.05,8.34,9.6,0xafb4b5,paving,2.12,2.5);
  for(const s of [-1,1])deck(parking+s*4.1,.021,4.05,.094,9.59,stone);
  deck(parking,.021,4,.089,9.52,stone);
  deck(parking,.023,8.23,8.17,.19,iron);
  for(let k=-34;k<=34;k++)deck(parking+.118*k,.025,8.23,.033,.15,silver);
  monument(-2.49,'eneos');monument(13.56,'law');
  bed(-11.99,4.39,5.45,1.71,6.01);bed(21.36,5.18,5.91,1.96,7.3);
  canopy((line(7)+line(10))/2,11.17,3.65)
 }else{
  // The dark paved access lane runs back to Hotoria. Narrow pedestrian
  // strips on each side and the route between the two towers stay clear.
  deck(-2.65,.011,6.72,79.5,5.67,0xc0bdba,paving,18.5,1.37);
  for(const d of [3.92,9.52]){
   deck(-2.65,.017,d,79.5,.17,0xaaa89d);deck(-2.65,.021,d,79.5,.048,0x51575b)
  }
  // Break the abrupt edge of the paving at the shared loading lane.
  quad(pos(-43.24,.012,10.32),pos(-42.4,.012,9.555),pos(-42.4,.012,3.885),pos(-43.24,.012,3.12),0xc0bdba,paving,.193,1.37);
  // Drain and bollards where the paved lane meets the sidewalk.
  deck(-41.92,.022,6.72,.15,5.59,iron);
  for(let j=-9;j<=9;j++)deck(-41.92,.025,6.72+j*.281,.146,.026,silver);
  for(const s of [-1,1]){
   const b=6.72+4.39*s;
   deck(-40.3,.032,b,1.43,1.35,white,shade);
   slab(-40.3,.423,b,.138,.881,.138,steel);
   slab(-40.3,.787,b,.143,.056,.143,silver);
   stop(-40.3,b,.138,.138)
  }
  for(const [u,l,h] of [[-25.4,6.1,6.8],[-13.6,8.21,5.8],[12.41,6.4,6.58],[24.4,8.2,7.04]])bed(u,1.343,l,1.57,h);
  canopy(0,11,2.52)
 }
 // The Eitai-dori view shows the depth of each stone spandrel,
 // paired sunshades and a recessed stack after the first three east bays.
 const rise=(cap-base)/21;
 for(let k=0;k<21;k++){
  const y=base+rise*k;
  slab(0,y+.52,.51,w-.52,.81,.809,0xb5b7b5,tile,1.73,2.19);
  slab(0,y+.071,.587,w-.52,.14,1.028,0x666c70);
  slab(0,y+.839,.951,w-.52,.126,.111,0xd2d4d3);
  for(const d of [.361,.642])slab(0,y-.108,d,w-.52,.094,.16,0x3e4749);
  if(!south){
   const x=(line(3)+line(4))/2;
   slab(x,y+rise/2,.146,2.56,rise,.046,0x192329);
   slab(x,y+.695,1.239,2.71,1.33,.172,0x5b6061);
   slab(x,y+1.385,1.233,2.83,.083,.214,0xb0b5b4)
  }
 }
 function garage(u,span){
  const inner=span-1.42;
  slab(u,2.47,-8,span,5.1,.33,0x141d24);
  slab(u,.018,-4.36,inner,.052,7.3,0x565659);
  slab(u,4.47,-4.05,inner,.31,8.2,0x424846);
  for(const s of [-1,1]){
   slab(u+s*inner/2,2.2,-4.03,.34,4.46,8.14,0xa69e90,tile,1,3);
   slab(u+s*(inner/2-.23),.174,-4.05,.29,.348,8.11,0xb3ada2);
   for(let k=0;k<4;k++)slab(u+s*2.2,4.26,-1.58-1.66*k,1.77,.051,.228,white,light)
  }
  slab(u,6.54,-.97,inner+.25,3.86,.48,white,grille,2.4,1.8);
  for(let i=0;i<12;i++)slab(u,5.34+.243*i,-.65,inner+.21,.081,.275,silver);
  slab(u,4.85,-.305,inner+.39,.983,.633,iron);
  plaque(u,4.837,.017,3.22,.79,'garage');
  for(const s of [-1,1]){
   slab(u+s*3.4,4.85,.025,.64,.26,.064,steel);
   slab(u+s*3.4,4.85,.061,.52,.155,.03,s<0?0x4ba384:0xc0765c)
  }
  slab(u,.179,-3.6,.801,.327,5.61,0xa5a298);
  slab(u,1.05,-1.89,.47,1.434,.361,0xce9332);
  slab(u,1.52,-1.69,.33,.229,.033,iron);
  for(const s of [-1,1]){
   slab(u+2.18*s,1.167,-3.2,3.75,.098,.083,stone);
   for(let k=0;k<6;k++)slab(u+s*(.44+k*.635),1.167,-3.147,.281,.103,.033,0xb14b3e)
  }
 }
 function entry(u,span){
  const width=span-1.2;
  slab(u,4.19,-7.48,width+.32,8.43,.48,0x616760,pane);
  slab(u,4,-7.84,width+.6,8.22,.38,0xd0a779,tile,6,3.4);
  for(let k=-2;k<=2;k++){
   slab(u+1.14*k,1.76,-7.32,1.09,3.28,.24,iron);
   slab(u+1.14*k,1.64,-7.18,.91,3.02,.061,0x465959);
   slab(u+1.14*k,3.26,-7.17,.83,.078,.088,white,light)
  }
  for(let k=-4;k<=4;k++)slab(u+1.063*k,5.87,-7.22,.099,3.405,.471,0xad9465);
  slab(u,.071,-3.71,width+.4,.182,7.74,0xb5ac99);
  for(const s of [-1,1]){
   slab(u+s*width/2,4.14,-4.26,.31,8.29,6.8,0xecc792,tile,1.41,3.1);
   slab(u+s*width*.428,1.07,-3.78,.92,1.32,3.9,0x413831);
   slab(u+s*width*.428,1.738,-3.78,1.05,.056,4.01,silver)
  }
  slab(u,8.14,-4.21,width,.209,6.76,iron);
  for(let k=0;k<7;k++){
   const d=-1.36-k*.91;
   quad(pos(u-1.64,7.96,d-.403),pos(u+3.6,7.96,d-.403),pos(u+3.6,7.96,d+.403),pos(u-1.64,7.96,d+.403),white,light)
  }
  for(const d of [-4.47,-1.18]){
   panel(u,4.21,d,width,8.12,white,pane);
   for(let k=-4;k<=4;k++)slab(u+width*k/8,4.18,d+.087,.064,8.19,.15,iron);
   for(const y of [.238,3.28,5.81,7.59])slab(u,y,d+.076,width,.071,.185,iron);
   for(const k of [-1,1]){
    const x=u+width*k/4;
    slab(x,3.21,d+.146,width/4,.18,.28,steel);
    slab(x,1.75,d+.101,.057,3.086,.09,iron);
    for(const s of [-1,1])slab(x+s*.151,1.47,d+.21,.053,1.35,.061,silver)
   }
  }
  slab(u,3.604,-.984,3.468,.726,.252,iron);
  plaque(u,3.604,-.85,3.344,.65,'entry');
  deck(u,.183,-.659,7.11,1.79,0x4a504f)
 }
 return (j,u,span)=>{
  if(south&&j===1){garage(u,span);return true}
  if(j===4){entry(u,span);return true}
  if(span<5){
   slab(u,4.205,-1.05,span-.884,8.51,.32,0xa3a096,grille);
   for(let k=-5;k<=5;k++)slab(u+k*.193,4.165,-.753,.077,8.36,.361,silver);
   return true
  }
  return false
 }
}
