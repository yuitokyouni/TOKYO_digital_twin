// Hibiya-dori, from the user's November 2026 view and the east entrance
// illustration at https://office.mec.co.jp/otemachi_park/gallery.html
// Local u is north (right facing the doors), v points out toward the kerb.
// The three names describe the street signs, not a directory of all offices.
import {surface} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const {sin,cos,PI}=Math,ink=0x243436,trim=0x626b6a,white=0xffffff;
function signs(){
 return surface('park-street-signs',1024,1536,(g,w,h,r,R)=>{
  for(let i=0;i<3;i++){
   const y=i*512,grad=g.createLinearGradient(0,y,w,y+320);
   ['#969e9b','#b0b9b5','#c6cdcb','#aab4b5','#acb8b6'].forEach((v,j)=>grad.addColorStop(j*.25,v));
   r(0,y,w,512,grad);
   for(let j=0;j<1700;j++)r(R()*w,y+R()*511,54*R(),1,j%2?'#f6f6fc10':'#383e4612');
   for(const x of [29,w-29])for(const dy of [31,459]){
    r(x-5,y+dy-5,10,10,'#697070');r(x-4,y+dy-4,8,6,'#e9eeeb')
   }
  }
  // Open C, low cap-line and a single vermilion arch across both i stems.
  g.strokeStyle='#032874';g.lineWidth=46;g.lineCap='butt';
  g.beginPath();g.arc(332,307,85,.69,2*PI-.69);g.stroke();
  for(const x of [447,734])r(x,205,48,207,'#032874');
  g.beginPath();g.moveTo(595,155);g.lineTo(595,341);
  g.bezierCurveTo(595,396,633,405,684,378);g.stroke();r(525,205,154,42,'#032874');
  g.beginPath();g.moveTo(443,168);g.bezierCurveTo(514,37,696,37,781,168);
  g.lineTo(718,168);g.bezierCurveTo(660,94,549,98,505,168);g.fillStyle='#df282d';g.fill();
  g.textAlign='center';g.fillStyle='#232322';g.font='bold 258px Georgia,serif';g.fillText('pwc',475,851,607);
  for(const [x,y,d,c] of [[423,636,109,'#d33f22'],[513,610,110,'#f66b1c'],[603,585,113,'#eb4b17'],[701,603,90,'#fa7926']])r(x,y,d,32,c);
  g.fillStyle='#1c2528';g.textAlign='left';g.font='bold italic 140px Arial,sans-serif';g.fillText('AMT',89,1330,282);
  g.beginPath();g.moveTo(432,1185);g.lineTo(382,1362);g.strokeStyle='#142c34';g.lineWidth=9;g.stroke();
  g.font='bold italic 54px Arial,sans-serif';g.fillText('ANDERSON MŌRI',451,1264,486);
  g.fillText('& TOMOTSUNE',451,1329,439)
 })
}
function vestibule(){
 return surface('park-vestibule',1024,768,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#203435','#344d4a','#476457','#38534b','#193431','#263a3e','#5b6d70'].forEach((s,i)=>grad.addColorStop(i/6,s));
  r(0,0,w,h,grad);
  for(let k=0;k<7;k++){
   const x=125+k*129;
   r(x,65,24,617,'#10191965');
   r(x+16,65,4,617,'#a7beba4f');
   for(let j=0;j<9;j++)r(x,36+17*j,37,3,'#f3f1d0ac');
   r(x+18,521,78,129,'#312f22ba');
   r(x+22,528,69,84,'#725f42');
   r(x+23,528,64,3,'#f7db9d')
  }
  for(let i=0;i<12;i++){
   const x=i*86;
   r(x,0,85,h,i%3?'#102c3575':'#a7cada21');
   for(let j=0;j<8;j++)r(x+1,257-4*i+38*j,85,9,'#adc7bb0f')
  }
  // Broken reflections of the trees across the glass.
  for(let j=0;j<9;j++){
   const x=R()*w,y=250+R()*301;
   for(let k=0;k<540;k++){
    const a=R()*PI*2,d=R()**.62;
    r(x+cos(a)*d*132,y+sin(a)*d*117,2+R()*14,2+R()*11,k%3?'#6e9e4528':'#0f301d24')
   }
  }
 })
}
function foliage(){
 return surface('park-clipped-leaves',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#283729');
  const c=['#1f3520','#35552d','#416629','#53782f','#6b8a41','#98b45f'];
  for(let i=0;i<5100;i++){
   g.fillStyle=c[Math.floor(R()*6)];g.beginPath();
   g.ellipse(R()*w,R()*h,2+R()*5,1+R()*2,R()*PI,0,PI*2);g.fill()
  }
 },true)
}
export function parkEastEntrance(kit,f,w,h,glass){
 const {stone,cluster,slab,lathe,quad,beam,opal}=kit;
 const tree=leaves(surface),shade=shadows(surface),hedge=foliage();
 const {pt,rect,stop,print}=f;
 // The high opening is in the northern bay, not on the middle pier.
 // A deep stone portal projects around the two-storey glazing.
 const mid=15.88;
 print(0,5.27,-.078,w,10.54,white,vestibule(),3);
 f.mullions(0,5.26,.02,w,10.52,34,ink,.076);
 rect(0,.127,.04,w,.24,.21,ink);
 for(const u of [-23.94,-8.04,7.82,23.94]){
  const deep=u>0?3.07:1.18;
  f.column(u,10.33,1.76,deep,0xe9e6e1,deep*.5-.07);
  rect(u,(h+10.32)*.5,1.28,1.76,h-10.32,2.68,0xd0cecc,stone,4,6)
 }
 print(0,(h+10.29)*.5,2.55,w,h-10.29,white,glass,3,.9);
 f.mullions(0,(h+10.29)*.5,2.61,w,h-10.29,34,ink,.075);
 for(const y of [10.28,14.59,h-.12]){
  rect(0,y,2.591,w,.26,.43,ink);
  rect(0,y+.05,2.814,w,.042,.023,0x647372)
 }
 rect(0,10.127,1.3,w,.218,2.76,0x8d9693);
 for(let i=0;i<36;i++)rect((i-17.5)*w/36,10.01,1.3,.027,.02,2.68,trim);
 for(const s of [-1,1]){
  // Glass returns and deep reveals.
  const u=mid+6.61*s;
  rect(u,5,.219,.45,9.95,.52,0x70817e);
  for(let k=0;k<6;k++)rect(u+.12*s,4.98,.76+.31*k,.047,9.91,.066,0x566763);
  f.door(mid+s*2.67,4.62,3.32,.21,ink)
 }
 const top=3.81;
 rect(mid,top,2.31,13.01,.097,4.61,0x4b6563);
 for(const y of [top-.124,top+.097])rect(mid,y,4.61,13.09,.081,.129,ink);
 rect(mid,top,4.61,13.09,.182,.094,0x45615d);
 for(let i=-4;i<=4;i++){
  const u=mid+1.543*i;
  rect(u,top-.06,2.39,.082,.135,4.54,ink);
  rect(u,top-.142,3.75,.118,.022,.24,white,opal)
 }
 for(const s of [-1,1]){
  rect(mid+s*6.41,1.93,4.54,.155,3.82,.153,ink);
  rect(mid+s*6.41,1.87,4.632,.043,3.7,.031,0x6c797a);
  rect(mid+s*6.41,.17,4.54,.242,.35,.239,0x435050);
  stop(mid+s*6.41,4.54,.155,.153)
 }
 for(const u of [-16,0]){
  f.canopy(u,3.78,13.97,2.88,ink,.178);
  f.door(u,4.54,3.32,.165,ink)
 }
 f.label(-16,3.445,2.78,6.17,.44,0);
 // Cut metal work on the corner, made from separate open ribs.
 const fin=23.27,v=4.98;
 rect(fin,.39,v,1.41,.77,1.06,0x583b2d);
 stop(fin,v,1.41,1.06);
 for(const s of [-1,1])for(const a of [-1,1])rect(fin+s*.665,2.56,v+a*.48,.061,3.82,.059,0x302921);
 for(let j=0;j<8;j++)for(let i=0;i<4;i++){
  const u=fin-.501+.334*i,y=.805+.456*j;
  const at=(u0,y0)=>pt(u+u0,y+y0,v+.484);
  beam(at(-.168,.048),at(.167,.427),.04,0x433130);
  beam(at(-.168,.4),at(.167,.118),.046,0x392925);
  beam(at(0,.022),at(.115,.459),.033,0x342a27)
 }
 // Freestanding brushed metal tenant signs set in one low planting bed.
 const plaque=signs();
 function bed(u,v,width,depth,y,pavement=false){
  const [x,,z]=pt(u,0,v),base=pavement?.151:.03;
  slab(x,.09+base,z,depth,.18,width,.15,0x665f50);
  slab(x,y*.51+base,z,depth-.04,y*.94,width-.05,.16,0x7f965d,hedge,.73);
  const yy=base+y*.99;
  quad([x-depth*.46,yy,z+width*.49],[x+depth*.46,yy,z+width*.49],[x+depth*.46,yy,z-width*.49],[x-depth*.46,yy,z-width*.49],0xc2d5b5,hedge,1,width);
  for(const side of [-1,1]){
   const xx=x+side*depth*.483,a=z+side*(width-.32)*.5,b=z-side*(width-.32)*.5;
   quad([xx,base+.11,a],[xx,base+.11,b],[xx,yy,b],[xx,yy,a],0xb6caac,hedge,width,.96)
  }
  for(const side of [-1,1]){
   const zz=z+side*(width-.02)*.5,a=x-side*(depth-.22)*.5,b=x+side*(depth-.22)*.5;
   quad([a,base+.114,zz],[b,base+.114,zz],[b,yy,zz],[a,yy,zz],0xb2d496,hedge,1,.71)
  }
  for(let i=0;i<width*3;i++){
   const k=i/3-width/2+.16;
   for(let j=-1;j<=1;j++){
    const dx=.38*cos(i*2.7),dz=.38*sin(i*2.7),mid=x+j*depth*.37;
    quad([mid-dx,y+base-.21,z+k-dz],[mid+dx,y+base-.21,z+k+dz],
     [mid+dx,y+base+.24,z+k+dz],[mid-dx,y+base+.24,z+k-dz],0xd9f2ae,tree,.49,.49,.005,.505)
   }
  }
  stop(u,v,width,depth)
 }
 bed(11.11,9.93,8.49,1.48,.31);
 for(let j=0;j<3;j++){
  const u=8.48+j*2.63,d=10.08;
  rect(u,.879,d,2.29,1.366,.211,0x87918f);
  rect(u,1.566,d,2.32,.037,.243,0x768281);
  for(const s of [-1,1])rect(u+s*1.121,.914,d+.087,.046,1.29,.064,0xb6bbb6);
  print(u,.939,d+.113,2.19,1.214,white,plaque,1,.329,.669-j/3)
 }
 for(const [u,v,s] of [[-17.8,10.02,1.26],[-6.6,9.96,.98],[5.65,9.84,1.15],[21.45,9.72,1.19]]){
  const [x,,z]=pt(u,0,v);cluster(x,z,s)
 }
 // A younger tree behind the boards leaves a window through to the canopy.
 const [tx,,tz]=pt(12.03,0,8.61);
 lathe(tx,tz,[[0,.154],[2.6,.08,0x69523f],[7.11,.046,0x75644c]],8);
 stop(12.03,8.61,.28,.28);
 for(let k=0;k<13;k++){
  const a=k*2.4,v=1.92-.066*k,y=4.72+k*.305;
  const end=[tx+v*sin(a),y,tz+v*cos(a)];
  for(const s of [-1,1]){
   const fork=[end[0]+.6*sin(a+s),end[1]+.94,end[2]+.61*cos(a+s)];
   beam(end,fork,.024,0x6b634f);
   const [x,h,z]=fork;
   quad([x-.5,h-.68,z-.22],[x+.5,h-.68,z+.22],[x+.5,h+.69,z+.22],[x-.5,h+.69,z-.22],0xbed7a1,tree,.49,.49,.505,.005)
  }
  beam([tx,2.46+k*.335,tz],end,.058,0x75624b);
  for(let j=0;j<3;j++){
   const p=a+j*1.13,l=.84+sin(k*4)*.17,[x,,z]=end;
   const pt=(t,h)=>[x+t*l*sin(p),y+h,z+t*l*cos(p)];
   quad(pt(-1,-.47),pt(1,-.47),pt(1,1.65),pt(-1,1.65),0xb2cfaa,tree,.49,.49,.505,.005)
  }
 }
 bed(4.3,15.29,17.86,1.02,.555,true);
 bed(21.53,15.33,5.95,1.02,.531,true);
 for(const [u,v] of [[4.62,15.24],[7.51,15.31],[11.32,15.27],[20.96,15.31]]){
  const [x,,z]=pt(u,0,v);
  for(let j=0;j<31;j++){
   const a=j*2.4,h=1.14+j*.043,l=.16+.17*sin(1.91*(h-1.05)),rx=x+l*sin(a),rz=z+l*cos(a);
   const q=(s,y)=>[rx+s*.15*cos(a),h+y,rz-s*.15*sin(a)];
   quad(q(-1,-.145),q(1,-.145),q(1,.14),q(-1,.14),j%3?0xb4caa5:0xd4e8b8,tree,.49,.49,.505,.005)
  }
  lathe(x,z,[[.36,.046],[1.54,.054,0x5e4b31]],6);
  lathe(x,z,[[1,.05],[1.29,.21,white],[1.97,.328,white],[2.24,.308,white],[2.41,.253,white],[2.5,0,white]],10,hedge)
 }
 // Narrow freestanding directory by the northern planting strip.
 const [px,,pz]=pt(21.79,0,11.49);
 lathe(px,pz,[[.01,.387],[.4,.39,0x6d7775],[.45,.34,0x949d9a],[2.23,.34,0xb2b8b1],[2.27,.38,0x6a7272],[2.33,.38,trim],[2.33,0,ink]],14);
 stop(21.79,11.49,.74,.74);
 const board=surface('park-events',256,384,(g,w,h,r)=>{
  r(0,0,w,h,'#b4bbba');g.fillStyle='#2f4148';g.textAlign='center';
  g.font='bold 20px Arial,sans-serif';g.fillText('大手町パークビル',128,61,205);
  g.font='13px Arial,sans-serif';g.fillText('OTEMACHI PARK BUILDING',128,87,210);
  for(let k=0;k<4;k++){r(27,113+k*54,204,1,'#656d69');r(40,129+k*54,27,22,'#797f7d');r(88,131+k*54,99,5,'#5b6864');r(88,142+k*54,119,4,'#82918d')}
 });
 print(21.79,1.41,11.84,.668,1.004,white,board);
 const [x,,z]=pt(11.11,0,9.9);
 // Contact shadows under the glass canopy and the metal plinths.
 const [ax,,az]=pt(mid,0,1.1);
 quad([ax-5,.033,az+10],[ax+5,.033,az+10],[ax+5,.033,az-10],[ax-5,.033,az-10],white,shade);
 quad([x-2.5,.061,z+5.6],[x+2.5,.061,z+5.6],[x+2.5,.061,z-5.6],[x-2.5,.061,z-5.6],white,shade)
}
