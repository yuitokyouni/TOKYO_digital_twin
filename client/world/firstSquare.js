// Otemachi First Square. PLATEAU Chiyoda 2025 tower rings and heights.
// Geometry estimated from the street reference, 1F plan and the two exterior
// views at https://www.locationbox.metro.tokyo.lg.jp/catalog/7398/ .
// https://www.1st.co.jp/shopinfo/  The hall is visible from the plazas only.
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
import {portals,squareHall,squareEast,stairFront,stairRun} from './firstSquareLayout.js';

const {PI,round,min,max,abs,cos,sin,hypot}=Math;
const white=0xffffff,alloy=0xb4b4ac,trim=0x797d7c,steel=0x7e8e8d,deep=0x232d31;
function stone(paved){
 return surface('ofs-granite-'+paved,512,512,(g,w,h,r,R)=>{
  const n=paved?6:4,m=paved?6:8;
  r(0,0,w,h,paved?'#989692':'#767575');
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const v=(paved?178:157)+(R()*9|0);
   r(i*w/n+1,j*h/m+1,w/n-1.7,h/m-1.6,'rgb('+v+','+(v+1)+','+(v+(paved?0:2))+')');
   r(i*w/n+1,j*h/m+1,w/n-1.7,.94,'#fff8f65c')
  }
  for(let i=0;i<25000;i++)r(R()*w,R()*h,1.6,1.8,R()<.5?'#faf9ec37':'#352f3626')
 })
}
function windows(){
 return surface('ofs-glazing',768,1024,(g,w,h,r,R)=>{
  for(let j=0;j<5;j++)for(let k=0;k<8;k++){
   const x=96*k,y=204.8*j,c=g.createLinearGradient(0,y,0,y+204);
   ['#658394','#537182','#344b5e','#8294a0'].forEach((v,i)=>c.addColorStop(i/3,v));
   r(x,y,96,205,c);r(x,y,96,55,'#34404c9c');
   r(x,y+1,96,197,R()<.48?'#d2dcee19':'#131f2b2c');
   if(R()<.64){
    const h=13+R()*105;r(x,y+60,96,h,'#d7d4c035');
    for(let i=0;i<h;i+=5)r(x,y+60+i,96,1,'#27242e45')
   }
   if(R()<.26)r(x+16,y+63,47,2,'#fffbe2ac');
   r(x,y+52,96,5,'#2c393f');r(x,y,5,205,'#38424a');
   r(x+2,y,4,205,'#929697');r(x,y+199,96,6,'#b4b3aa')
  }
 })
}
function groundGlass(shop){
 return surface('ofs-retail-'+shop,512,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#22232b');
  for(let k=0;k<7;k++){
   const x=74*k;
   if(shop){
    r(x,80,68,265,'#aea17e');r(x,35,56,7,'#fffff1');
    for(let j=0;j<7;j++){
     r(x,123+j*35,69,7,'#574f44');
     for(let i=0;i<6;i++)r(x+i*11+2,101+j*35,8,22,['#fff9ce','#b85332','#bf8c4d','#b5c9ac'][R()*4|0])
    }
   }else{
    r(x,113,64,225,'#373238');r(x+14,68,52,4,'#ffeccd');
    r(x,174,63,135,'#786c59');r(x,189,63,88,'#514c48')
   }
   r(x,0,63,h,'#44677040')
  }
  for(let k=0;k<=4;k++)r(k*128-3,0,7,h,'#141a1b');
  r(0,60,w,7,'#2a3030')
 })
}
function family(){
 return surface('ofs-east-market',768,132,(g,w,h,r)=>{
  r(0,0,w,h,'#fffef6');r(0,0,w,28,'#008756');r(0,107,w,25,'#1172af');
  g.fillStyle='#006fb5';g.font='bold 72px sans-serif';g.textAlign='center';g.fillText('FamilyMart',384,93,651)
 })
}
function tower(scene,block,b){
 const east=b.id===squareEast,p=b.p,cut=east?4:1,top=b.h;
 const kit=facadeTools(scene,block,'大手町ファーストスクエア '+(east?'EAST':'WEST'),0,0,0);
 const {quad,beam}=kit,face=stone(false),glass=windows();
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],len=hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len;
  const inner=i===cut,aft=i===(cut+1)%p.length,before=i===(cut+p.length-1)%p.length;
  const at=(s,y,o=0)=>[x+s*u+v*o,y,z+s*v-u*o];
  const wall=(a,d,lo,hi,o,c,m,r=1,t=1)=>quad(at(d,lo,o),at(a,lo,o),at(a,hi,o),at(d,hi,o),c,m,r,t);
  const band=(a,d,y,o,w,c)=>beam(at(a,y,o),at(d,y,o),w,c);
  const post=(s,lo,hi,o,w,c)=>beam(at(s,lo,o),at(s,hi,o),w,c);
  wall(0,len,0,16,0,white,face,len/6,8/3);
  for(const y of [5.33,10.4,15.89])band(0,len,y,.068,y>15?.24:.076,alloy);
  // Stone returns, recessed windows and shops at the ends adjoining each plaza.
  const cells=max(2,round(len/6.86)),bay=len/cells;
  if(!inner)for(let j=0;j<cells;j++){
   const s=(j+.5)*bay,a=s-1.45,d=s+1.45;
   for(const y of [8.14,13.18]){
    wall(a,d,y-1.31,y+1.31,.018,0x1e252c);
    wall(a+.49,d-.49,y-1.22,y+1.21,.025,0x46515d,glass,.123,.136);
    for(const k of [a+.43,d-.43])post(k,y-1.33,y+1.33,.1,.106,0xd8d6cd);
    band(a,d,y-1.33,.119,.102,alloy)
   }
   const shop=east&&i===5&&j>0;
   const wide=shop?bay*.47:bay*.321;
   wall(s-wide,s+wide,.17,4.5,.034,white,groundGlass(shop));
   for(const k of [-1,1])post(s+k*wide,.1,4.53,.08,.159,trim);
   band(s-wide,s+wide,4.42,.16,.29,trim);
   if(shop)wall(s-wide,s+wide,3.22,4.23,.332,white,family());
   else if(!j||j===cells-1){
    wall(s-wide,s+wide,.07,4.38,.081,0x625951);
    wall(s-wide+.25,s+wide-.25,.11,3.76,.095,0xbfcad0,groundGlass(false));
    band(s-1,s+1,4.09,.145,.063,0xffe8bd)
   }
  }
  const storeys=round((top-17)/4.05),step=(top-17)/storeys;
  const grid=inner?len:before||aft?len*.56:0;
  const left=before?len-grid:0,right=left+grid;
  wall(0,len,16,top-1,0,0xe3ecf7,glass,round(len/1.72)/8,storeys/5);
  if(grid){
   const n=round(grid/1.73);
   for(let k=0;k<=n;k++)post(left+k*grid/n,15.95,top-.55,.08,.203,alloy)
  }
  for(let k=0;k<storeys;k++){
   const y=16+k*step;
   if(k%5===0){
    band(0,len,y+.32,.096,.43,0x9a9c9e);
    band(0,len,y+.64,.118,.18,0xc7c8c2)
   }
   const L=before?0:right,R=before?left:len;
   if(L<R){
    wall(L,R,y+.018,y+1.37,.047,white,face,(R-L)/6,.222);
    band(L,R,y+1.33,.087,.134,alloy);
    const dx=(R-L)/max(1,round((R-L)/8.3));
    for(let t=L+dx*.69;t<R-.47;t+=dx)wall(t-.49,t+.45,y+1.37,y+step,.051,white,face,.159,.458)
   }
  }
  wall(0,len,top-1,top,.018,white,face,len/6,.19);
  const mid=east?[-140,top,-469]:[-176,top,-428];
  quad(mid,[X,top,Z],[x,top,z],mid,trim)
 }
 kit.finish()
}

function reflections(){
 const m=surface('ofs-reflections',768,512,(g,w,h,r,R)=>{
  const c=g.createLinearGradient(0,0,0,h);
  ['#b6d7dc','#8aaeb2','#466767','#183c40','#263638'].forEach((a,i)=>c.addColorStop(i/4,a));r(0,0,w,h,c);
  for(let j=0;j<13;j++){
   const x=j*65-19,t=110+R()*138;
   r(x,t,64,279,'#2d4a4d8f');
   for(let y=t;y<422;y+=24)r(x+3,y,60,17,'#a1b8b05e');
   r(x+6,0,3,h,'#a3bcba59')
  }
  for(let i=0;i<450;i++){
   g.fillStyle=i%2?'#26534060':'#71936463';g.beginPath();
   g.arc(R()*w,310+R()*112,2+R()*13,0,2*PI);g.fill()
  }
 });
 m.transparent=true;m.opacity=.42;m.depthWrite=false;
 return m
}
function crest(){
 const m=surface('ofs-initial',384,256,g=>{
  g.fillStyle='#fffef1';g.font='bold 176px serif';g.textAlign='center';g.fillText('1st',192,190)
 });
 m.alphaTest=.45;return m
}
function barrel(k,b){
 const {length}=portals[0],{box,beam,quad}=k;
 const top=b.h,shell=(x,z)=>[x,top-3.21*(x/8.42)**2,z];
 const glass=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 // A translucent-looking skylight over a deep hall. Angular webs stay
 // visible through the entrance even when viewed from a plaza edge.
 for(let i=0;i<14;i++){
  const l=(i-7)*8.42/7,r=l+8.42/7;
  quad(shell(l,0),shell(r,0),shell(r,-length),shell(l,-length),i%2?0x99b5ba:0x91acb4,glass);
  beam(shell(l,0),shell(l,-length),.115,trim)
 }
 for(let j=0;j<=16;j++){
  const z=-j*length/16;
  for(let i=-5;i<5;i++){
   const l=i*1.681,r=l+1.681;
   const rib=(x,y)=>[x,shell(x,0)[1]-y,z];
   beam(rib(l,.12),rib(r,.12),.127,alloy);
   beam(rib(l,1.34),rib(r,1.34),.115,steel);
   beam(rib(l,i%2?.14:1.33),rib(r,i%2?1.33:.14),.108,steel);
   if(j<16)beam([l,13.07,z],[r,13.07,z-length/16],.068,steel)
  }
  for(const s of [-1,1]){
   box(s*7.63,9.54,z,.33,18.94,.34,alloy);
   beam([s*7.63,13.45,z],[s*5.97,18.83,z],.15,steel)
  }
  box(0,13.047,z,15.4,.108,.114,alloy)
 }
 box(0,-.051,-length/2,16.85,.15,length,0x838178);
 for(const side of [-1,1]){
  box(side*6.8,3.57,-length/2,1.61,.21,length,0x8d9084);
  box(side*6.21,3.415,-length/2,.14,.075,length,0xffebb9);
  box(side*5.53,.56,-length/2,1.5,1.05,15,0x604d40)
 }
}
function entrance(k,f,reflection){
 const {box,quad,panel,beam,solid}=k,{lathe}=frontage(k,surface);
 const base=f.rise+.024,half=8.44;
 const line=(x)=>.73*(1-(x/half)**2);
 const glass=(x,y)=>[x,base+y,line(x)],front=(x,y)=>[x,base+y,line(x)+.09];
 // A shallow bow at the door line and a deeper arc at the lip.
 // Build the soffit, fascia, rounded glass hood and steel diamond grid
 // from the same curves, including the returns visible from the side.
 const rim=x=>6.32-2.15*(x/9.72)**2,arc=x=>14.12-.986*(x/9.72)**2;
 const lip=(x,h,d=0)=>[x,arc(x)+h+base,rim(x)+d];
 const cap=(x,t)=>lip(x,1.26+3.25*sin(t*PI/2),-3.62*(1-cos(t*PI/2)));
 for(let j=-12;j<12;j++){
  const x=j*.81,u=x+.81;
  quad(lip(x,0),lip(x,0,-6.5),lip(u,0,-6.5),lip(u,0),0x827e71);
  quad(lip(x,0),lip(u,0),lip(u,1.26),lip(x,1.26),j%3===0?0xadaca3:0xbab7aa);
  for(const h of [.03,.26,1.25])beam(lip(x,h,.036),lip(u,h,.036),h===1.25?.124:.059,h===.26?trim:alloy);
  if(j%3===0)beam(lip(x,0,.031),lip(x,1.22,.031),.047,trim);
  beam(lip(x,0,-.12),lip(x,0,-6.5),.044,trim);
  for(let i=0;i<8;i++){
   const t=i/8,v=t+.125;
   quad(cap(x,t),cap(u,t),cap(u,v),cap(x,v),i<4?0x9db7bd:0x879ea5);
   if(j%4===0)beam(cap(x,t),cap(x,v),.086,0xe1e3dd);
   if(i%4===0)beam(cap(x,t),cap(u,t),.07,0xd6dedc);
   const a=x+(i%4)*.81,b=a+.81;
   if(j%4===0){
    beam(cap(a,t),cap(b,v),.071,0xd9e1dd);
    beam(cap(x+u+.81*3-a,t),cap(x+u+.81*3-b,v),.071,0xd9e1dd)
   }
  }
  quad(cap(x,1),cap(u,1),[u,arc(u)+4.51+base,-.52],[x,arc(x)+4.51+base,-.52],0x859ba0);
 }
 for(const s of [-1,1]){
  const x=s*9.72;
  for(let k=0;k<8;k++){
   const a=cap(x,k/8),b=cap(x,(k+1)/8),c=lip(x,1.26,-3.62);
   if(s>0)quad(a,c,b,b,alloy);else quad(a,b,c,c,alloy);
   beam(a,b,.136,alloy)
  }
  beam(lip(x,.03),lip(x,.03,-6.5),.18,alloy);
  const foot=s*5.96;
  lathe(foot,4.36,[[base,.39],[base+.13,.59,trim],[base+.44,.68,steel],[base+.69,.64,0xa4a5a3],[base+.91,.49,0xd6d8d5],[base+1.04,.21,alloy],[base+1.05,.01,trim]],20);
  beam([foot,base+.72,4.36],lip(s*9.46,.072,-.24),.288,alloy);
  beam([foot,base+.78,4.36],[foot,base+5.86,4.36],.1,steel);
  box(foot,base+5.94,4.36,.18,.32,.18,alloy);
  solid(foot,4.36,1.26,1.26)
 }
 for(let i=-6;i<6;i++){
  const x=i*half/6,u=(i+1)*half/6;
  const top=a=>22.96-base-3.21*(a/8.42)**2;
  const h=abs((x+u)*.5)<5.8?4.15:0;
  quad(glass(x,h),glass(u,h),glass(u,top(u)),glass(x,top(x)),white,reflection,1/12,1,(i+6)/12);
  beam(front(x,0),front(x,top(x)),i%3===0?.196:.085,i%3===0?alloy:steel);
  for(const y of [2.52,4.14,5.82,7.61,9.36,11.12,12.9,14.71,16.44,18.1]){
   if(y>h)beam(front(x,y),front(u,y),.099,steel)
  }
 }
 beam(front(half,0),front(half,19.38),.183,alloy);
 // Two cylindrical revolving doors with dark thresholds, fixed leaves
 // and separate rounded head drums. Their footprint also drives walking.
 box(0,base+3.57,.57,11.78,1.36,.75,0x949892);
 for(const y of [2.934,3.55,4.22])box(0,y+base,.965,11.79,.046,.065,trim);
 for(let i=-4;i<=4;i++)box(i*1.31,base+3.57,.963,.024,1.3,.042,0x6a7071);
 panel(0,base+5.16,1.07,2.32,1.63,0,white,crest());
 panel(0,base+1.449,.625,11.7,2.895,0,0xb9c9c6,reflection);
 for(let j=-4;j<=4;j++)box(j*1.4,base+1.49,.67,.069,2.98,.111,alloy);
 for(const s of [-1,1]){
  const x=s*3.64,d=.513;
  lathe(x,d,[[base,.02],[base+.01,1.38,deep],[base+.065,1.38,steel],[base+.066,.005,deep]],24);
  lathe(x,d,[[base+2.69,.01],[base+2.697,1.38,trim],[base+2.77,1.38,deep],[base+3.17,1.38,alloy],[base+3.19,.01,steel]],24);
  for(let j=0;j<8;j++){
   const a=j*PI/4,post=[x+sin(a)*1.34,base+.07,d+cos(a)*1.34];
   if(j!==0)beam(post,[post[0],base+2.71,post[2]],.07,alloy);
   if(j%2)beam([x,base+2.6,d],[post[0],base+2.6,post[2]],.068,alloy)
  }
  for(const a of [.63,.63+PI/2])panel(x,base+1.41,d,2.63,2.62,a,0x94aaa6,reflection);
  box(x,base+1.427,d,.105,2.78,.105,steel)
 }
}

function plaza(k,f){
 const {quad,box,beam,solid}=k,shade=shadows(surface),plants=leaves(surface),stonework=stone(false),paving=stone(true);
 const top=.024+f.rise,side=f.rise?1:-1;
 const patch=(x,y,z,w,d,m,c=white,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 const strip=(x,z,d,w)=>{
  for(let i=0,n=Math.ceil(d/.6);i<n;i++)solid(x,z-d/2+d*(i+.5)/n,w,d/n)
 };
 patch(0,.024,12.93,32,25.86,paving,white,8,6.465);
 if(f.rise){
  const back=stairFront-stairRun;
  box(0,top/2,back*.5,19.1,top,back,0x8f9193);
  patch(0,top+.002,back*.5,19.1,back,paving,white,4.775,back/4);
  for(let j=0;j<4;j++){
   const d=stairRun/4,h=.024+(j+1)*f.rise/4,z=stairFront-(j+.5)*d;
   box(0,h/2,z,18.71-j*.53,h,d,0x696c6a);
   box(0,h-.022,z,18.75-j*.53,.044,d+.03,0xc6c7c7);
   box(0,h-.061,z+d*.5,.001+18.62-j*.53,.034,.029,0x3e4344)
  }
  for(const s of [-1,1]){
   box(s*9.3,.407,7.33,.71,.81,14.6,white,stonework,4,4);
   box(s*9.3,.826,7.34,.77,.064,14.66,0x989995);
   strip(s*9.3,7.33,14.6,.71);
   for(let i=0;i<4;i++){
    const z=stairFront-.24-i*.48,h=.024+(i+1)*.135;
    box(s*(8.7-i*.22),h+.142,z,.372,.284,.4,0x91634a);
    box(s*(8.7-i*.22),h+.294,z,.414,.072,.416,0xbc8865);
    for(let j=0;j<3;j++)panelAt(s*(8.7-i*.22),h+.43,z,.59,.58,j*1.06,1);
    solid(s*(8.7-i*.22),z,.39,.4)
   }
  }
 }
 patch(0,top+.009,2.8,f.rise?18.96:23,13.6,shade);
 for(const s of [-1,1])patch(s*5.96,top+.014,4.36,2.71,1.83,shade);
 function panelAt(x,y,z,w,h,a,index,col=white){
  const dx=w*.5*cos(a),dz=w*.5*sin(a);
  quad([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],col,plants,.493,.493,index%2?.504:.004,index<2?.504:.004)
 }
 // The grove is at the east tower, to the left from Hibiya and to
 // the right from Eitai. Keep the entire centreline of each plaza free.
 for(const s of [-1,1]){
  const large=s===side,w=large?3.62:1.15,d=large?11.51:8.24,x=s*(large?11.72:10.4),z=large?13.4:10.8;
  box(x,.204,z,w,.397,d,white,stonework,4.41,3.4);
  box(x,.395,z,w+.062,.108,d+.085,0x9b9c97);
  box(x,.447,z,w-.24,.081,d-.27,0x443b30);
  strip(x,z,d,w);patch(x,.036,z,w+2,d+2,shade);
  for(let j=0;j<d/.5;j++){
   const u=x-s*(w/2-.43),v=z-d/2+.32+j*.5;
   for(let r=0;r<3;r++)panelAt(u,.684,v,1.09,.676,r*1.047+j*.41,0,0xd3ecac)
  }
  if(large)for(let j=0;j<7;j++){
   const u=x+s*(j%2?.85:-.5),v=z-d/2+.92+j*1.583,h=5.7+.58*sin(j*2);
   beam([u,.42,v],[u,h-.57,v],.182,0x59483c);
   for(let m=0;m<5;m++){
    const a=2.4*m+j,xx=u+cos(a)*1.11,zz=v+sin(a)*1.06,y=h+sin(a*3)*.43;
    beam([u,2.82+.21*m,v],[xx,y,zz],.089,0x50443a);
    for(let k=0;k<2;k++)panelAt(xx,y,zz,3.14,2.53,a+k*1.42,3,m%2?0xa8c096:0xc3dba7)
   }
   patch(u-1,.038,v-1.4,7.3,5.7,shade)
  }
 }
}
export function firstSquare(scene,block,b){
 if(b.id!==squareHall)return tower(scene,block,b);
 const reflection=reflections();
 for(const f of portals){
  const k=facadeTools(scene,block,'大手町ファーストスクエア '+(f.rise?'永代通り':'日比谷通り'),f.x,f.z,f.rotation);
  if(!f.rise)barrel(k,b);
  entrance(k,f,reflection);
  plaza(k,f);k.finish()
 }
}
