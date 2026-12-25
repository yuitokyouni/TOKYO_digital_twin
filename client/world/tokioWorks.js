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
  // The recessed loading bay behind the station entrance is taller
  // than the enclosed section of the first floor.
  if(i===1){
   box(3.5,y,0,75,.41,82,0x515c68);
   box(-37.5,y,13.5,7,.41,55,0x515c68)
  }else box(0,y,0,half*2,.41,half*2,0x515c68)
 }
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  if(Math.max(Math.abs(j),Math.abs(k))!==3)continue;
  // At the north end of the west face the temporary red steel is exposed.
  if(j!==-3||k>-2)box(j*13,6,k*13,2.41,12,2.41,0xb6b9b1);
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
 northReturn(scene,block,x1,z0);
 for(let n=0;n<4;n++){
  const {box,panel,beam,finish}=facadeTools(scene,block,'東京海上本店 建設中',x,z,n*Math.PI/2);
  const edge=(n%2?x1-x0:z1-z0)/2,width=n%2?z1-z0:x1-x0;
  const east=n===1,west=n===3;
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
  if(west)hibiyaFrame({box,panel,beam},out,mesh);
  // Longitudinal beams rest on the exposed piers. The diagonal shores
  // connect the front scaffold deck back to the next slab.
  for(const y of [6.46,10.85]){
   const cut=west&&y<7?27:0;
   box(cut/2,y,39.4,81.97-cut,.38,.52,0x3b5061);
   box(cut/2,y-.19,39.4,81.97-cut,.083,.63,steel)
  }
  for(let a=west?-12:-36;a<=36;a+=6){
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
  const trim=east?26:0;
  panel(-trim/2,1.66,edge,width-trim,3.32,0,white,fence,(width-trim)/4.95,1);
  box(-trim/2,3.32,edge-.06,width-trim,.074,.12,0x8797a6);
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

// Hibiya-dori, looking south from the crossing. November 2026 reference.
// The first two bays have an open steel header behind the white hoarding.
// The west scaffold steps down over the next bay. Fits, not surveyed sizes.
// Local +X is south, with the site fence at local +Z = 43.5.
function hibiyaFrame({box,panel,beam},out,mesh){
 const rust=0xb3522b,lip=0xdd7541,deep=0x6a3323;
 const web=surface('marine-steel-web',128,256,(g,w,h,r,R)=>{
  const c=g.createLinearGradient(0,0,w,0);
  ['#5b291a','#9d4b2c','#a35433','#813616','#572518'].forEach((v,i)=>c.addColorStop(i/4,v));
  r(0,0,w,h,c);
  for(let i=0;i<95;i++)r(R()*w,R()*h,R()*3,12*R(),'#35150624');
  for(const y of [47,162]){
   r(3,y,w-6,29,'#874227');r(3,y+29,w-6,3,'#492119');
   for(const x of [13,34,89,110])for(let i=0;i<2;i++){
    r(x,y+6+12*i,6,6,'#472721');r(x,y+5+12*i,5,4,'#bd7b59')
   }
  }
 });
 for(const x of [-46.5,-39,-32.5,-26,-19.5]){
  box(x,6,39.4,.85,12,.54,deep);
  panel(x,7.15,39.68,.82,8.3,0,white,web,1,2);
  for(const s of [-1,1]){
   box(x+s*.44,6,39.49,.095,12,1.17,rust);
   box(x+s*.44,6,40.08,.11,12,.044,lip)
  }
  box(x,8.35,37,.34,.63,6.25,deep);
  for(const y of [8.01,8.74])box(x,y,37,.56,.085,6.31,rust);
  beam([x,8.77,39.55],[x,10.98,out],.16,grey)
 }
 for(const y of [8.41,10.68]){
  box(-30.56,y,39.8,33.44,.56,.34,deep);
  for(const s of [-1,1])box(-30.56,y+s*.304,39.8,33.44,.084,.87,rust)
 }
 // A narrow work platform turns behind the northern end. The open
 // underside and dark mesh return are visible from the crossing.
 box(-44.3,11.12,36.9,5.75,.21,9.5,0x354354);
 box(-44.3,11.72,36.77,5.75,1.02,9.41,0x414c59);
 box(-44.3,11.43,41.49,5.8,.43,.07,yellow);
 box(-44.34,6.98,33.91,6.16,8.04,.13,0x222f39);
 for(const x of [-46.5,-44,-41.5,-39,-36.5,-34,-31.5,-29,-26.5]){
  box(x,8.76,37.23,.17,.14,6.62,0x48413e);
  box(x,8.634,37.23,.28,.094,6.69,0x955339);
 }
 for(const y of [8.31,10.62])box(-43.13,y,34.08,8.25,.5,.35,deep);
 box(-37.57,8.94,37.2,19.4,.2,6.71,0x27323b);
 // Slender temporary pipes in front of the setback, clear of the stair.
 for(const y of [4.45,5.92,7.76])box(-38.32,y,40.56,18.41,.065,.08,steel);
 for(const y of [4.45,5.92]){
  beam([-47.53,y,40.53],[-29.21,y+1.49,40.53],.052,0xa7a3a0);
  beam([-29.21,y,40.57],[-47.53,y+1.49,40.57],.052,0x929698)
 }
 // Silver scaffold returns project at the joint between successive bays.
 // The raised yellow toeboard sits above the dark blue deck underside.
 for(const [x,w,base,depth] of [[-34.6,3.5,9.9,.46],[-24.2,13.6,7.82,1.2],[-10.95,12.9,9.41,.76]]){
  const z=out+depth,top=22.96,span=top-base,mid=(base+top)/2;
  box(x,mid,z-depth*.5-.105,w,span,depth+.13,0x91a5b4,mesh,10.45,9.54);
  panel(x,mid,z,w,span,0,0xd8e1e7,mesh,w/10.45,span/9.54);
  box(x,base,z-.81,w+.13,.21,1.95,0x376078);
  box(x,base+.46,z+.09,w,.59,.063,0xe4ad42);
  for(const y of [base+.156,base+.85,base+1.26])box(x,y,z+.14,w+.1,.055,.08,0xd7dedc);
  const count=Math.round(w/1.7);
  for(let j=0;j<=count;j++){
   const u=x+w*(j/count-.5);
   box(u,mid,z+.145,.051,span,.061,0xd6dedd);
   if(j%2===0)beam([u,base-1.55,40.26],[u,base-.116,z],.15,steel)
  }
 }
}

// Naka-dori at the north-east corner, November 2026 street reference.
// The temporary return, booth and working platforms have independent
// geometry. Keep the original permanent lot for the other three sides.
function northReturn(scene,block,x,z){
 const {box,beam,quad,panel,solid,finish}=facadeTools(scene,block,'東京海上 新本店工事 仲通り北角',x,z,0);
 const dark=0x3a4751,alm=0x818c92,post=0x9ca7b0,wall=0xd5dbe0;
 const metal=surface('marine-return',512,384,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#ecf0f3');t.addColorStop(.62,'#dbe2e8');t.addColorStop(1,'#cbd2d9');
  r(0,0,w,h,t);
  for(let j=0;j<4;j++){
   r(j*128,0,1.5,h,'#acb5be');r(j*128+2,0,1,h,'#f8fafc');
   for(let i=0;i<64;i++)r(j*128+R()*125,h-41+R()*40,R()*5,1.5,'#606a7416')
  }
  r(0,h-7,w,7,'#8b969d');r(0,0,w,2,'#cad2d8')
 });
 const pane=surface('marine-window',384,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,w,0);
  for(const [k,c] of [[0,'#636f77'],[.33,'#a2afb9'],[.47,'#acb8c2'],[.62,'#91a0ad'],[1,'#78828c']])t.addColorStop(k,c);
  r(0,0,w,h,t);
  for(let k=0;k<10;k++)r(k*41,0,1,h,'#ffffff21');
  r(0,0,w,20,'#28313d45');r(w-19,0,19,h,'#495661')
 });
 const line=[[0,0],[3.05,0],[5.2,2.15],[5.2,7.25],[4.95,21.2],[4.3,21.2],[4.3,26],[0,26]];
 const cap=3.1;
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i];
  const len=Math.hypot(a-u,b-v);
  quad([u,0,v],[a,0,b],[a,cap,b],[u,cap,v],white,metal,Math.ceil(len/3.6),1);
  beam([a,cap,b],[u,cap,v],.052,wall);
  beam([a,.054,b],[u,.054,v],.1,0x9a9fa3);
  if(v===b)continue;
  // Fill the fenced footprint, following the bevel without projecting
  // a large axis-aligned bounding box onto the pedestrian crossing.
  const n=Math.max(1,Math.ceil(Math.abs(u-a)/.12));
  for(let j=0;j<n;j++){
   const w=a+(u-a)*(j+.5)/n;
   solid(w/2,b+(j+.5)*(v-b)/n,w,(v-b)/n)
  }
 }
 // Four frosted leaves wrap the corner. A separate service door further
 // along the run has a jamb, small latch and rain flashing.
 for(const ang of [Math.PI*.75,Math.PI*.5]){
  const diag=ang>Math.PI*.6,dx=Math.cos(ang),dz=-Math.sin(ang);
  const x0=diag?4.125:5.2,z0=diag?1.075:3.43,w=diag?2.86:2.31;
  panel(x0-dz*.02,1.64,z0+dx*.02,w,1.72,ang,white,pane);
  for(let i=-2;i<=2;i++){
   const u=x0+dx*i*w/4-dz*.045,v=z0+dz*i*w/4+dx*.045;
   beam([u,.23,v],[u,3.1,v],.043,i%2?alm:0xc2cbd1)
  }
  for(const h of [.23,.77,2.51])beam([x0-dx*w/2,h,z0-dz*w/2],[x0+dx*w/2,h,z0+dz*w/2],.041,grey)
 }
 box(5.113,1.23,14.4,.084,2.46,1.31,alm);
 box(5.16,1.22,14.4,.056,2.39,1.245,wall);
 box(5.154,2.51,14.4,.19,.061,1.55,grey);
 box(5.225,1.14,14.86,.113,.062,.18,dark);
 // A stacked temporary office inside the fence. The upper windows and
 // corrugated side panels sit behind a projecting silver scaffold.
 const e=4.25,north=11.2,w=5.47,depth=9.42,top=10.65;
 box(e-w/2,top*.5,north+depth/2,w,top,depth,white);
 panel(e-w/2,(top+4.4)/2,north-.005,w,top-4.4,Math.PI,white,metal,1.5,1);
 for(let j=0;j<=4;j++){
  const d=north+j*depth/4;
  box(e+.016,7.35,d,.08,6.61,.087,0xadb9c1);
  if(j===4)break;
  const k=d+depth/8;
  box(e+.094,4.37,k,.38,.19,depth/4-.085,0x717f88);
  beam([e-.08,3.44,d],[e+.33,4.26,d],.092,dark);
  if(j!==2){
   const h=7.65;
   box(e+.068,h,k,.071,.935,1.36,0xb1bcc3);
   box(e+.107,h,k,.039,.811,1.23,0x536774);
   box(e+.139,h,k,.042,.82,.044,alm);
   box(e+.18,h+.46,k,.34,.053,1.43,0x929da5)
  }
 }
 for(const h of [4.47,top]){
  box(e-w/2,h,north+depth/2,w+.16,.091,depth+.15,h===top?alm:0xc1cad3)
 }
 for(const k of [e,e-w])box(k,7.35,north-.045,.076,6.61,.077,grey);
 box(e-w/2,9.58,north-.058,1.97,1.21,.085,0x949ea6);
 box(e-w/2,9.58,north-.11,1.82,1.07,.041,0x536874);
 box(e-w/2,9.58,north-.149,.049,1.12,.045,0xb8c1c5);
 box(e-w/2,10.19,north-.155,2.09,.065,.28,0xa7b5be);
 const edge=north-1.32;
 for(const d of [edge,north-.17]){
  for(let j=0;j<=4;j++){
   const a=e-w+j*w/4;
   beam([a,0,d],[a,8.47,d],.053,alm);
   for(let k=0;k<3;k++){
    const h=3.22+1.96*k;
    if(d===edge)beam([a,h,edge],[a,h,north-.05],.051,dark);
    if(j===4||d!==edge||k===2)continue;
    beam([a,h+.06,d],[a+w/4,h+1.82,d],.031,post);
    beam([a,h+1.8,d],[a+w/4,h+.06,d],.027,alm)
   }
  }
  for(let k=0;k<3;k++){
   const h=3.22+1.96*k;
   for(const m of [0,.55,1.04])beam([e-w,h+m,d],[e,h+m,d],.051,alm);
   if(d===edge)box(e-w/2,h-.064,edge+.55,w+.12,.095,1.15,0x788691)
  }
 }
 // Service access at the end of the temporary run, with green guard
 // rails and steel bracing over the panels.
 for(let j=0;j<=5;j++){
  const d=21.25+j*.932;
  box(4.39,.64,d,.11,1.23,.08,0x4d855e);
  if(j<5)for(const h of [.13,1.02])beam([4.4,h,d],[4.4,1.1-h,d+.93],.057,0x609673)
 }
 box(4.39,1.17,23.58,.12,.083,4.77,0x477653);
 for(let j=0;j<=10;j++){
  const d=2.17+j*1.89;
  box(4.81,2.56,d,.053,5.12,.053,alm);
  if(j===10)break;
  beam([4.81,3.16,d],[4.81,5.05,d+1.89],.034,alm);
  beam([4.81,5.05,d],[4.81,5.05,d+1.89],.049,alm)
 }
 // The north scaffold terminates beside a weather screen between
 // two columns. Darkness behind the mesh is visible over the corner.
 const screen=surface('marine-shade',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#303943');
  for(let i=0;i<w;i+=3)r(i,0,1,h,'#b9c8e227');
  for(let i=0;i<h;i+=3)r(0,i,w,1,'#0a101952')
 });
 for(let j=0;j<3;j++){
  const u=-1.57-3.3*j;
  const h=i=>8.45-.66*Math.sin(Math.PI*i/3);
  quad([u,2.9,8.7],[u-3.3,2.9,8.7],[u-3.3,h(j+1),8.7],[u,h(j),8.7],white,screen,2,6);
  beam([u,h(j),8.7],[u-3.3,h(j+1),8.7],.072,dark)
 }
 for(const u of [-1.57,-11.47])box(u,4.28,8.7,.11,8.56,.11,steel);
 // Scaffold on the north face, tied back to the tower. Leave the
 // timber gallery to the south visible along the east elevation.
 const a=-8.39,d=9.58;
 box(a,16.72,d,7.67,11.3,1.66,white,scaffold(),10.28,10.05);
 box(a,11.23,d,7.92,.33,1.8,steel);
 box(a,11.75,d,7.88,.68,1.76,yellow);
 for(const h of [11.44,12.26])box(a,h,d,7.94,.061,1.89,grey);
 for(let k=-2;k<=2;k++){
  const u=a+k*1.84;
  box(u,16.9,d-.831,.058,11.72,.062,grey);
  beam([u,11.04,d-.81],[u,6.62,12.04],.14,steel)
 }
 finish()
}
