// Marunouchi Fire Station, Uchibori-dori. The long south edge of the PLATEAU
// footprint defines the front plane. Apparatus are stationary illustrations
// of the fleet, not live information about vehicle or crew availability.
import {surface,facadeTools} from './marunouchi.js';
const white=0xffffff, steel=0xaeb5b3, ink=0x24272a, tile=0xe6e4db, seal=0x484f54;
const {PI,sin,cos}=Math;
function windows(){
 return surface('fire-windows',768,384,(g,w,h,r,R)=>{
  for(let k=0;k<8;k++){
   const x=k*96;
   let a=g.createLinearGradient(0,0,0,h);
   ['#0d202c','#193040','#647f90','#40596b','#252d30'].forEach((c,i)=>a.addColorStop(i/4,c));
   r(x,0,96,h,a);
   for(let t=0;t<5;t++)r(x,27+t*74,96,12,'#17273671');
   if(k%3===0)r(x+27,41,57,4,'#fff9dc');
   const end=R()>.65?320:48+R()*107;
   r(x,0,96,end,'#a6abad88');
   for(let v=0;v<end;v+=10)r(x,v,96,2,'#ebeee638');
   r(x+3,0,12,h,'#0f20294d');r(x,0,3,h,'#586777');
   r(x+4,0,1,h,'#d4e2df');
  }
  r(0,0,w,15,'#171d23');r(0,281,w,6,'#323e45');
  r(0,287,w,2,'#c9d2d7');r(0,369,w,15,'#313c46')
 })
}
function cab(){
 return surface('fire-cab',512,512,(g,w,h,r)=>{
  const grad=(y,h,...stops)=>{
   const t=g.createLinearGradient(0,y,0,y+h);
   stops.forEach((v,i)=>t.addColorStop(i/(stops.length-1),v));return t
  };
  r(0,0,w,h,grad(0,h,'#ff552e','#ec2015','#a9120c','#ed3021'));
  r(7,19,498,229,'#252221');
  r(14,25,484,214,grad(30,209,'#15222b','#5a727f','#263238'));
  for(const x of [67,348]){
   r(x,109,94,134,'#11191f9e');r(x+19,85,54,64,'#141f24aa')
  }
  r(15,195,482,44,'#13191cb8');
  for(const x of [0,1,2]){
   g.strokeStyle='#11171c';g.lineWidth=5;g.beginPath();g.moveTo(78+x*166,237);g.lineTo(54+x*166,211);g.lineTo(151+x*166,198);g.stroke()
  }
  r(15,31,482,13,'#b4cfd04d');r(13,181,487,4,'#d9ddce44');
  g.textAlign='center';g.fillStyle='#fff1c7';g.font='bold 25px sans-serif';g.fillText('東 京 消 防 庁',256,281);
  r(80,298,352,112,'#3a3644');r(85,304,342,101,'#15171b');
  for(let j=0;j<5;j++)r(85,311+20*j,342,7,'#928e81');
  for(const x of [7,439]){
   r(x,314,66,95,'#151614');r(x+4,322,57,21,'#ff9e22');
   r(x+4,348,57,52,grad(348,52,'#c5d4de','#f7f5e5','#84939e'))
  }
  r(0,414,w,96,grad(414,96,'#858d92','#c4c1b9','#515d66','#343b43'));
  r(80,442,352,45,'#18191b');r(214,444,84,42,'#eeeade');
  g.fillStyle='#354c3d';g.font='bold 21px sans-serif';g.fillText('・1 19',256,477);
  for(let x of [30,432])r(x,440,49,25,'#fbdfaa')
 })
}
function truck({box,quad,panel,beam},x,z,type,front,shade,shutter){
 const rescue=type==='aid',small=rescue||type==='van',ladder=type==='ladder';
 const w=small?1.88:2.39,h=small?2.13:2.72,half=w*.5,paint=rescue?0xf8f5ee:0xe42919;
 const length=ladder?9.75:small?5.23:7.34;
 const start=z-(small?.65:.22),stripe=rescue?0xba271e:0xfbf0cd;
 quad([x-w*.9,.199,z+.86],[x+w*.9,.199,z+.86],[x+w*.9,.199,z-length],[x-w*.9,.199,z-length],white,shade);
 box(x,.575,z-length/2,w*.89,.42,length-.21,ink);
 // Shallow glazed cab with splayed windscreen, split headlamps and mirrors.
 box(x,h*.5+.23,start-1.15,w-.12,h-.46,2.23,paint);
 if(!small)panel(x,h*.5+.215,start,w,h-.43,0,white,front);
 else{
  box(x,.82,z-.79,w,.66,1.58,paint);
  quad([x-half,1.12,z-.08],[x+half,1.12,z-.08],[x+half,2.036,z-.596],[x-half,2.036,z-.596],0x344653);
  box(x,.642,z,w,.19,.079,steel);
  box(x,.933,z,1.08,.26,.049,ink);
  for(const s of [-1,1])box(x+s*.73,1.035,z,.316,.197,.083,0xe0e2d9);
  box(x,.646,z+.06,.36,.155,.018,0xefeee4);
  if(rescue)box(x,h*.57+.22,start-2.1,w,.38,3.9,paint)
 }
 const rear=z-length,depth=start-2.23-rear;
 box(x,h*.5+.47,rear+depth*.5,w-.04,h-.38,depth,paint);
 for(let s of [-1,1]){
  const side=x+s*half;
  box(side-s*.019,h*.72,start-.71,.04,h*.324,1.186,0x23343c);
  box(side-s*.021,1.021,z-length*.5,.055,.113,length-.18,stripe);
  box(side-s*.025,1.331,start-1.249,.074,.05,.193,steel);
  if(!small){
   box(side-s*.017,1.721,rear+depth*.5,.033,1.71,depth-.46,0x969da2,shutter,1.52,1.71);
   for(const t of [-1,1])box(side,1.721,rear+depth*.5+t*depth*.16,.044,1.76,.052,seal)
  }else{
   box(side-s*.014,1.646,start-1.772,.028,.581,.871,0x2e3d47);
   if(rescue)box(side-s*.028,1.556,rear+.985,.045,.651,1.52,0x9cabb8)
  }
  beam([side-s*.052,h-.23,start-.43],[side+s*.188,h-.18,start+.154],.036,ink);
  box(side+s*.182,h-.327,start+.154,.151,.313,.115,ink);
  for(const wz of [z-1.06,rear+1.49]){
   const r=small?.328:.427;
   for(let k=0;k<10;k++){
    const a=k*PI/5,b=a+PI/5;
    const p=(t,o)=>[side-s*o,.17+r+r*cos(t),wz+r*sin(t)];
    quad(p(a,0),p(a,.296),p(b,.296),p(b,0),0x131416);
    quad(p(a,.296),p(a,0),p(b,0),p(b,.296),0x131416)
   }
   for(const [size,offset,col] of [[r,-.011,0x1b1c1c],[r*.59,-.031,steel],[r*.285,-.051,seal]]){
    const u=side-s*offset,m=.17+r;
    for(let k=0;k<5;k++){
     const point=t=>[u,m+size*cos(t*PI/5),wz+size*sin(t*PI/5)];
     quad([u,m,wz],point(2*k*s),point((2*k+1)*s),point((2*k+2)*s),col)
    }
   }
  }
 }
 if(!ladder){
  box(x,h+.05,start-.56,w*.89,.087,.396,ink);
  box(x,h+.166,start-.56,w*.87,.165,.356,0xff2419);
  box(x,h+.166,start-.56,w*.34,.169,.36,white)
 }else{
  for(const s of [-1,1]){
   box(x+s*.88,h+.17,start-.56,.471,.214,.38,0xff2011);
   for(let j=0;j<2;j++)box(x+s*.53,3.038+j*.42,z-4.045,.085,.087,9.47,steel);
   for(let j=0;j<11;j++)beam([x+s*.53,3.038,z-j*.85+.36],[x+s*.53,3.461,z-j*.85-.12],.037,steel);
  }
  for(let j=0;j<20;j++)box(x,3.113,z-j*.451,.993,.051,.048,steel);
  box(x,3.054,z+.41,1.86,.121,.955,0x8b8f91);
  for(let k=-3;k<=3;k++)box(x+k*.289,3.469,z+.88,.045,.87,.053,steel);
  for(let k=0;k<3;k++)box(x,3.157+k*.363,z+.88,1.836,.06,.06,steel)
 }
}

export function fireStation(scene,block,b){
 const right=b.p[6],left=b.p[7],ang=Math.atan2(left[1]-right[1],right[0]-left[0]);
 const X=right[0]-16.51*cos(ang),Z=right[1]+16.51*sin(ang);
 const kit=facadeTools(scene,block,b.name,X,Z,ang);
 const {box,panel,beam,solid,finish}=kit;
 const pane=windows(),front=cab();
 const shutter=surface('fire-shutter',128,128,(g,w,h,r)=>{
  r(0,0,w,h,'#c2c7c8');
  for(let i=0;i<h;i+=6){r(0,i,w,1,'#818991');r(0,i+1,w,1,'#e6eaef')}
  r(0,0,5,h,'#595d5f');r(46,117,42,6,'#3c4244')
 },true);
 const shade=surface('fire-shadow',128,128,(g,w,h,r)=>{
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#090909');grad.addColorStop(.78,'#141210c7');grad.addColorStop(1,'#15151500');
  r(0,0,w,h,grad)
 });
 shade.transparent=true;shade.depthWrite=false;

 const name=surface('fire-name',1024,100,(g,w,h,r)=>{
  r(0,0,w,h,'#c9c7bb');g.fillStyle='#20262b';g.font='bold 60px serif';g.textAlign='center';
  g.fillText('東 京 消 防 庁    丸 の 内 消 防 署',512,72,991)
 });
 const stone=surface('fire-stone',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#cecfc7');
  for(let i=0;i<22000;i++)r(R()*w,R()*h,1,1,R()>.45?'#68665b42':'#fffefa88');
  r(0,0,w,2,'#979a97');r(0,0,2,h,'#b2b1a7')
 },true);
 box(0,11.643,-7.26,32.61,12.13,12.89,white,stone,4.07,3.688);
 // Three rows of deeply recessed windows bracketed by horizontal masonry bands.
 for(const [x,w,d] of [[-4.06,24.76,0],[12.44,8.02,-.735]]){
  for(let j=0;j<3;j++){
   const y=7.265+3.718*j;
   box(x,y,d-.58,w,2.67,1.1,ink);
   panel(x,y,d,w-.66,2.564,0,white,pane,w/8.2,1);
   for(const s of [-1,1])box(x+s*(w/2-.16),y,d-.16,.32,3.73,1.2,white,stone,1.6,3.72);
   box(x,y+1.86,d-.23,w,1.18,1.71,white,stone,4.13,1.2);
   box(x,y-1.318,d+.285,w-.26,.078,.56,steel)
  }
  box(x,17.875,d-6.38,w,.36,13.565,0xa09f95)
 }
 for(const x of [-8.31,.196])box(x,11.7,-.174,.456,12.22,1.334,white,stone,2,3.73);
 for(let s of [-1,1])for(let j=0;j<3;j++){
  panel(s*16.34,7.26+j*3.718,-7.4,9.7,2.52,s*PI/2,white,pane,1.32,1)
 }
 box(-4.05,5.294,-.424,25.045,1.356,2.45,white,stone,4.14,1.356);
 panel(-3.932,5.255,.817,10.81,1.039,0,white,name);
 box(-4.045,4.702,.46,25.192,.168,1.177,seal);
 // Three double bays along the street; no public access through the apron.
 box(0,.132,-6.12,33.24,.083,14.06,0x706e6a);
 box(-4,.179,.387,24.81,.009,.922,0x898782);
 box(0,4.735,-6.81,32.92,.318,13.742,0x4e4f4f);
 box(0,2.388,-12.955,33,4.68,.993,0x323332);
 const piers=[-16.26,-8.19,.147,8.12];
 for(const x of piers){
  box(x,2.354,-6.32,.451,4.695,13.386,0x56595a);
  box(x,2.436,.07,.696,4.52,1.087,white,stone,2,2.26);
  box(x,.471,.082,.725,.607,1.096,0x434a4e);
  box(x,1.417,.628,.263,.357,.039,0xb82d23)
 }
 for(let k=0;k<3;k++){
  const x=(piers[k]+piers[k+1])*.5;
  for(let t=0;t<4;t++)box(x,4.522,-.816-t*3.064,4.2,.033,.137,0xf4ecd7);
  for(const s of [-1,1])box(x+s*3.61,.181,-5.61,.108,.015,12.59,white)
 }
 for(const [x,z,kind] of [[-14.04,-1.103,'ladder'],[-10.285,-1.23,'engine'],[-6.041,-1.04,'engine'],[-2.047,-1.11,'engine'],[2.134,-1.293,'van'],[6.004,-1.018,'aid']])truck(kit,x,z,kind,front,shade,shutter);
 // Recessed glazed pedestrian entrance at the eastern end.
 box(12.281,2.522,-7.52,8.303,5.013,11.32,0x4d5253);
 panel(12.298,2.292,-1.751,7.832,4.184,0,white,pane,1,1);
 for(let k=-3;k<=3;k++)box(12.273+k*1.17,2.126,-1.647,.078,3.98,.134,steel);
 for(let s of [-1,1]){
  box(12.28+s*.24,1.194,-1.517,.029,.78,.054,steel);
  box(12.28+s*3.65,2.578,-.661,.51,4.986,2.44,white,stone,3,2.5)
 }
 box(12.22,4.74,.166,8.77,1.26,2.31,white,stone,4.31,1.26);
 box(12.22,4.10,.112,8.52,.092,2.458,seal);
 box(12.22,.206,-.452,6.93,.163,2.358,tile);
 box(12.22,.18,.918,6.92,.11,.734,0xbfbeb4);
 // The stepped equipment floor stays inside the measured height envelope.
 box(-4.034,(b.h+18)/2,-7.65,16.84,b.h-18,7.73,white,stone,3.91,2.692);
 for(let j=0;j<8;j++)box(-5,19.574+j*.239,-3.761,9,.132,.233,seal);
 for(let j=0;j<=10;j++)box(-16+j*3.134,18.534,.138,.053,1.016,.053,steel);
 for(let j=0;j<2;j++)beam([-16,18.547+j*.453,.138],[15.34,18.547+j*.453,.138],.05,steel);
 for(let i=-16;i<=16;i++)solid(i,.104,1.04,1.035);
 finish()
}
