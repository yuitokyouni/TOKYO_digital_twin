// Marunouchi 1-2-1. December 2026, floors 14–15 under construction.
// https://www.tokiomarine-nichido.co.jp/company/news/shinhonten.html
// The plate, perimeter and scaffold bays are fitted to the surrounding
// streets. The site boundary, equipment and timber screen are estimates.
import {facadeTools,surface} from './marunouchi.js';
const white=0xffffff,steel=0x7f8d98,grey=0xacb2b2,yellow=0xd6a245;
function scaffold(){
 return surface('marine-scaffold',768,640,(g,w,h,r,R)=>{
  const line=(a,b,x,y,c,s)=>{
   g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()
  };
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const x=i*128,y=j*128;
   r(x,y,128,128,['#556577','#526779','#475865','#6c7b87'][Math.floor(R()*4)]);
   for(let a=0;a<128;a+=4){
    r(x+a,y,1,128,'#ecf4f82e');r(x,y+a,128,1,'#0a2a414a')
   }
   r(x,y+111,128,12,'#2a3c49');r(x,y+110,128,4,'#889099');
   line(x,y+118,x+128,y+6,'#c4c8c8',2.6);line(x,y+6,x+128,y+118,'#95a3a9',2.5);
   if(R()<.19)r(x+5,y+3,122,104,'#b5c4c9ae');
   r(x,y,128,3,'#ccd4db');r(x,y,4,128,'#c6d0d3');r(x+4,y,2,128,'#344655');
   r(x,y+69,128,2,'#adc1c7')
  }
 })
}
function hoarding(){
 return surface('marine-hoarding',512,384,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#e4e9ea');t.addColorStop(.8,'#c9d3dc');t.addColorStop(1,'#b2bdca');
  r(0,0,w,h,t);
  for(let x=0;x<w;x+=64){r(x,0,2,h,'#929fae');r(x+2,0,2,h,'#f7fbff')}
  r(0,0,w,6,'#b5c3d0');r(0,h-13,w,13,'#75818a')
 })
}
function board(){
 return surface('marine-site-notice',768,352,(g,w,h,r)=>{
  r(0,0,w,h,'#f6f6f3');r(0,0,w,10,'#526d84');
  g.fillStyle='#2f4455';g.font='bold 45px sans-serif';g.textAlign='center';
  g.fillText('東京海上グループ 新本店ビル',384,72,696);
  g.font='36px sans-serif';g.fillText('新築工事',384,130);
  for(let i=0;i<6;i++){
   r(28,156+i*32,712,2,'#879398');r(46,168+i*32,86,7,'#86929d');
   r(184,168+i*32,i%2?218:323,5,'#a5b0b6')
  }
  r(156,156,2,160,'#778692')
 })
}

export function tokioWorks(scene,block,{p,h}){
 const [[x0,z0],,[x1,z1]]=p,x=(x0+x1)/2,z=(z0+z1)/2;
 const half=41,mesh=scaffold(),fence=hoarding();
 const {box,finish,beam}=facadeTools(scene,block,'東京海上本店 躯体',x,z,0);
 // Floor plates show through the open lower frame and the top storey.
 box(0,h*.5-1,0,57,h-2,58,0x273039);
 for(let i=0;i<15;i++){
  const y=i===0?.17:6.6+(i-1)*(h-6.6)/13;
  box(0,y,0,half*2,.41,half*2,0x515c68)
 }
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  if(Math.max(Math.abs(j),Math.abs(k))!==3)continue;
  box(j*13,6,k*13,2.41,12,2.41,0xb6b9b1);
  box(j*13,h/2+6,k*13,1.8,h-12,1.8,0xad7d56)
 }
 // Silhouettes of two luffing jibs behind the leading line of columns.
 for(const s of [-1,1]){
  const a=s*18,b=s*9,t=h+12+(s+1)*2.8;
  box(a,(h+t)/2,b,1.2,t-h,1.2,steel);
  for(let i=h;i<t;i+=2)box(a,i,b,1.42,.33,1.42,0xb64230);
  box(a,t,b,3.8,1.8,2.18,0xb54432);box(a+s*1.75,t+.47,b,1.4,1.52,1.69,white);
  const at=(i,k)=>[a+s*(.43*i+k),t+1+.94*i,b+i*.3];
  for(const k of [-.56,.56])beam(at(0,k),at(31,k),.24,0xb73b29);
  for(let i=0;i<31;i++)beam(at(i,i%2?.56:-.56),at(i+1,i%2?-.56:.56),.097,0xe0dad5);
  beam(at(31,0),[a+s*13.33,t+11,b+9.3],.056,0x41434b)
 }
 finish();
 for(let n=0;n<4;n++){
  const {box,panel,beam,finish}=facadeTools(scene,block,'東京海上本店 建設中',x,z,n*Math.PI/2);
  const edge=(n%2?x1-x0:z1-z0)/2,width=n%2?z1-z0:x1-x0;
  const east=n===1;
  const out=half+.69;
  // Dark netting between the exposed warm vertical members.
  panel(0,(h+21)/2,half+.009,82,h-21,0,white,
   surface('marine-mesh',512,512,(g,w,h,r,R)=>{
    r(0,0,w,h,'#354553');
    for(let y=0;y<h;y+=4)r(0,y,w,1,'#c0d3e025');
    for(let i=0;i<4;i++){
     r(i*128,0,2,512,'#8594a0');
     for(let j=0;j<4;j++){
      r(i*128,j*128,128,124,R()>.45?'#94b6cd17':'#1316271a');
      r(i*128,j*128,128,9,'#222735');r(i*128,j*128+9,128,2,'#788996')
     }
    }
   }),6.4,2.5);
  for(let i=-3;i<=3;i++){
   const a=i*13;
   box(a,(h+21)/2,half+.06,2.22,h-21,.41,0xa88464);
   box(a-.93,h/2+12,half+.275,.1,h-24,.09,0xcfad85);
   box(a,h-3,half+.46,3.65,7.66,1.08,0xcac9bd);
   box(a,h-6.37,half+.57,3.95,.51,1.28,steel);
   if(i%2===0)panel(a,25.4,out+.11,3.7,7.5,0,0xe6e4dd,mesh,.34,.79)
  }
  panel(0,17.15,out,83.4,11.7,0,white,mesh,7.5,1.27);
  for(let j=-20;j<=20;j+=2)box(j*2,17.3,out+.04,.07,12.55,.09,0xbac3cb);
  box(0,11.15,out-.28,83.5,.34,1.45,0x496073);
  box(0,11.74,out+.48,83.5,.78,.074,yellow);
  for(const y of [11.23,12.23,12.46,22.96])box(0,y,out+.56,83.56,.07,.095,grey);
  for(let a=-41;a<42;a+=2)box(a,11.91,out+.62,.06,1.16,.085,steel);
  // Longitudinal beams rest on the exposed piers. The diagonal shores
  // connect the front scaffold deck back to the next slab.
  for(const y of [6.46,10.85]){
   box(0,y,39.4,81.97,.38,.52,0x3b5061);
   box(0,y-.19,39.4,81.97,.083,.63,steel)
  }
  for(let a=-36;a<=36;a+=6){
   box(a,8.82,half-.3,.23,4.57,.23,steel);
   box(a,6.77,39.47,.24,.27,3.14,steel);
   beam([a,6.83,40.48],[a+5.94,10.94,40.48],.094,0xa7b6be);
   box(a,6.18,39.47,.66,.061,.16,0xffedb7);
   beam([a,8.42,half-.7],[a,10.98,out],.2,steel)
  }
  if(east){
   // Slatted projection on the north (right when facing west).
   for(const a of [1,11,21,31,38]){
    box(a,5,41.82,.31,5.9,.36,steel);
    beam([a,5.4,41.73],[a+2.38,7.64,41.87],.18,steel)
   }
   box(19,7.63,40.25,40,.45,4.13,0x566271);
   box(19,8.63,40.24,40,1.58,4,0x4b3927);
   for(let j=0;j<9;j++)box(19,7.96+.087*j,42.31,40,.073,.12,0xe3be8f);
   for(let j=0;j<201;j++)if(j%40<36)box(j*.2-1,9.14,42.32,.106,1.15,.129,0xeacda1);
   box(19,9.76,42.31,40,.125,.19,0xe5c8a1)
  }
  // The collision polygon extends to the hoarding, never across the street.
  panel(0,1.66,edge,width,3.32,0,white,fence,width/4.95,1);
  box(0,3.32,edge-.06,width,.074,.12,0x8797a6);
  for(const m of [-1,1]){
   const a=m*12.2;
   box(a,2.05,edge-.034,15.45,4.08,.061,grey);
   panel(a,1.67,edge+.006,15.4,3.3,0,0xcdd6db,fence,2.55,1);
   for(let k=-9;k<=9;k++)box(a+k*.84,2.04,edge+.05,.064,4.05,.08,steel);
   for(const y of [3.32,4.06])box(a,y,edge+.04,15.4,.069,.11,steel);
   panel(a,3.68,edge+.017,15.42,.66,0,0xb5c4cc,mesh,1.2,.066)
  }
  for(let k=-1;k<=1;k+=2){
   box(k*1.03,1.9,edge+.02,.09,3.8,.09,steel);
   box(k*1.03,3.89,edge+.065,.26,.36,.04,0x4e81a1)
  }
  box(0,1.38,edge+.042,1.93,2.76,.108,white);
  panel(0,1.38,edge+.11,1.82,2.59,0,white,fence,.36,.91);
  box(.64,1.1,edge+.15,.23,.07,.097,steel);
  panel(2.8,1.76,edge+.075,2.15,1.08,0,white,board());
  finish()
 }
}
