// Marunouchi Eiraku Building. Corners and roof levels from PLATEAU LOD2.
// The gate profile, projecting glass bays and paired fins follow the west
// and north elevations in https://www.mjd.co.jp/projects/28238/ .
// Projection depths and the window divisions are estimates in metres.
import {facadeTools,surface} from './marunouchi.js';

function offices(){
 const m=surface('eiraku-office',768,768,(g,w,h,r,R)=>{
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   const x=i*96,y=j*128;
   r(x,y,96,128,'#14202c');
   const sky=g.createLinearGradient(x,y,x+10,y+104);
   sky.addColorStop(0,'#203043');sky.addColorStop(.6,'#526e8a');sky.addColorStop(1,'#93adc6');
   for(const offset of [2,49]){
    const a=x+offset;
    r(a,y+3,45,94,sky);r(a,y+3,45,94,R()<.58?'#13293e33':'#bddbf425');
    if(R()<.33){
     const stop=9+R()*65;
     r(a,y+3,45,stop,'#b8c4cb70');
     for(let q=6;q<stop;q+=3)r(a,y+q,45,1,'#32405653')
    }else if(R()<.37)r(a+4,y+10,36,1.5,'#faebcba6');
    r(a,y+3,1,92,'#d3e3ee9a')
   }
   r(x+1,y+101,94,24,'#364759');
   for(let t=101;t<126;t+=6){
    r(x+2,y+t,92,1.6,'#96a4b0');r(x+2,y+t+2,92,2,'#1b2738')
   }
   r(x,y,1,128,'#9aa8b4')
  }
 });
 m.name='Curtain walls';return m
}

const sw=[-78.42,-288.34],nw=[-77.14,-347.90],ne=[-7.94,-346.72],se=[-9.84,-286.90];
const base=31.38,crown=146.92,steel=0xb4bcca,edge=0xe6e4d9,shadow=0x485365;
export function eirakuTower(scene){
 const {quad,finish}=facadeTools(scene,()=>{},'丸の内永楽ビルディング 高層部',0,0,0);
 const glass=offices();
 const stone=surface('eiraku-limestone',256,384,(g,w,h,r,R)=>{
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=96){
   r(x,y,64,96,R()<.5?'#e0dcd2':'#d8d5ce');
   r(x,y,1,96,'#b4afa7');r(x,y,64,1,'#b4afa7')
  }
  for(let i=0;i<3800;i++)r(w*R(),h*R(),1.8,1.3,R()<.5?'#7e715921':'#fff8d83a')
 },true);
 const screen=surface('eiraku-roof-screen',128,128,(g,w,h,r)=>{
  r(0,0,w,h,'#313b4b');
  for(let y=0;y<h;y+=8){
   r(0,y,w,2,'#6a717b');r(0,y+2,w,2,'#19212b')
  }
  r(0,0,2,h,'#191e27');r(2,0,2,h,'#707785')
 },true);
 const at=y=>([x,z])=>[x,y,z];
 // The soffit can be seen through the openings in the canopy.
 quad(...[sw,nw,ne,se].map(at(base)),shadow);
 // Span goes left to right as seen from the street. Positive depth points out.
 function face([x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w;
  const p=(a,y,d)=>[x+a*u-d*v,y,z+a*v+d*u];
  function sheet(a,b,y,h,d,c,m,rx,ry){
   quad(p(a,y,d),p(b,y,d),p(b,h,d),p(a,h,d),c,m,rx,ry)
  }
  function rib(a,b,y,h,back,d,c,m,soffit=shadow){
   sheet(a,b,y,h,d,c,m,(b-a)/4.8,(h-y)/6);
   quad(p(a,y,back),p(a,y,d),p(a,h,d),p(a,h,back),c,m,(d-back)/4.8,(h-y)/6);
   quad(p(b,y,d),p(b,y,back),p(b,h,back),p(b,h,d),c,m,(d-back)/4.8,(h-y)/6);
   quad(p(a,y,back),p(b,y,back),p(b,y,d),p(a,y,d),soffit);
   quad(p(a,h,d),p(b,h,d),p(b,h,back),p(a,h,back),steel)
  }
  function panes(a,b,h,d,n){
   sheet(a,b,base,h,d,0xffffff,glass,n/8,22/6)
  }
  return {w,panes,sheet,rib,p}
 }
 // Recess the office plane inside a continuous stone frame. Alternate pairs
 // of blades run up through the open slots under the parapet.
 function portal(a,b){
  const {w,panes,rib,sheet}=face(a,b);
  const side=3.24,pitch=(w-2*side)/16,top=130.14;
  panes(side,w-side,top,-1.4,16);
  sheet(side,w-side,top,crown,-1.4,0xffffff,screen,16,4);
  for(const start of [0,w-side])rib(start,start+side,base,crown,-1.46,0,0xffffff,stone);
  rib(side,w-side,crown-2.2,crown,-1.46,0,0xffffff,stone);
  for(let k=1;k<16;k++){
   const x=side+pitch*k;
   if(k%2)rib(x-.14,x+.14,base,top,-1.4,-.64,steel);
   else{
    rib(x-.42,x+.42,base,crown-2.2,-1.4,-.36,shadow);
    for(const off of [-.42,.1])rib(x+off,x+off+.32,base,crown-2.2,-.38,-.06,edge)
   }
  }
  for(let j=0;j<22;j++){
   const y=base+(top-base)*j/22;
   for(const lift of [.1,.45,.8]){
    rib(side,w-side,y+lift,y+lift+.085,-1.4,-.58,steel,undefined,0x8794a2)
   }
  }
 }
 portal(nw,sw);portal(se,ne);
 // North and south curtain walls stand proud of the stone jambs by 12 m
 // and 3 m respectively. Keep their stepped returns visible from Naka-dori.
 function curtain(a,b,c,d,h,n){
  const front=face(b,c);
  for(const f of [face(a,b),front,face(c,d)]){
   const count=f===front?n:Math.round(f.w/3.3);
   f.panes(0,f.w,h,0,count);
   for(let k=0;k<=count*2;k++){
    const x=f.w*k/(count*2);
    f.rib(x-.052,x+.052,base,h+(k%2 ? .12 : .68),0,k%2 ? .14 : .33,k%2 ? shadow : steel)
   }
   f.rib(0,f.w,h-.28,h,0,.34,shadow)
  }
  quad(...[a,b,c,d].map(at(h)),0x66707d);
  quad(...[d,c,b,a].map(at(base)),shadow);
  return front
 }
 function end(a,b,left,right,h){
  const {w,sheet,rib,p}=face(a,b);
  rib(0,left,base,crown,-1.6,0,0xffffff,stone);
  rib(w-right,w,base,crown,-1.6,0,0xffffff,stone);
  quad(p(left,h,0),p(w-right,h,0),p(w-right,h,-1.6),p(left,h,-1.6),shadow);
  sheet(left,w-right,h,crown,-1.6,0xffffff,screen,16,4);
  rib(left,w-right,crown-1.92,crown,-1.6,.06,0xffffff,stone)
 }
 end(ne,nw,6,12.32,130.48);
 curtain([-13.92,-346.82],[-13.7,-358.82],[-64.6,-359.68],[-64.82,-347.68],130.48,15);
 end(sw,se,5.66,4.98,130.14);
 const south=curtain([-72.76,-288.22],[-72.84,-285.18],[-14.84,-284.04],[-14.82,-287],130.14,17);
 // The central projection above the southern overhang ends at 36.7 m.
 south.rib(21.3,36.1,base,36.7,0,3.01,0x414f5b);
 south.sheet(21.3,36.1,base,36.52,3.02,0xffffff,glass,.5,1/6);
 for(let k=0;k<=8;k++){
  const x=21.3+k*1.85;
  south.rib(x-.045,x+.045,base,36.7,3.01,3.2,steel)
 }
 finish()
}
