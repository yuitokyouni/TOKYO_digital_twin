// NTT Urban Development, Otemachi 2-2-2.
// https://www.nttud.co.jp/business/office/detail/id/69.html
// ud069-03 (north-west elevation), ud069-04 (typical floor, 70.4 m square).
// PLATEAU fixes the cut corner and tower height. Mullions, band dimensions
// and the low triangular screen's depth and height are estimates.
import * as T from '../lib/three.js';
import {Batch} from './city.js';
import {surface,plain} from './marunouchi.js';
import {urbanScreen} from './realLayout.js';

function panels(){
 return surface('urban-ribbon',1024,768,(g,w,h,r,rand)=>{
  for(let f=0;f<4;f++){
   const y=f*192;
   for(let j=0;j<8;j++){
    const x=j*128;
    r(x,y,128,192,'#8e979c');
    for(let n=0;n<3;n++){
     const b=y+n*40;
     r(x+1,b+1,126,39,rand()<.5?'#dee3e6':'#e1e5e8');
     r(x+1,b+1,126,1.6,'#f4f7f9');
    }
    r(x,y+120,128,72,'#182536');
    const t=g.createLinearGradient(0,y+125,0,y+188);
    t.addColorStop(0,'#1c2a3a');t.addColorStop(1,'#465b70');
    r(x+2,y+125,124,61,t);r(x+2,y+126,2,59,'#bac1cb');
    if(rand()<.35)r(x+5,y+129,117,8+rand()*35,'#a3acb443');
    if(rand()<.27)r(x+18,y+171,46,2,'#e5dcc99c');
    r(x,y+189,128,3,'#bac6ca');
   }
  }
 })
}
function baseGlass(){
 return surface('urban-skylight',512,512,(g,w,h,r,rand)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#517088','#a1bbca','#8aa7b9','#485f70','#657e8c'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let j=0;j<8;j++){
   const x=j*64,y=155+rand()*156;
   r(x,0,64,h,rand()<.55?'#20354a1c':'#daeaff17');
   r(x,y,64,h-y,'#0c1f3033');
   for(let i=y;i<h;i+=41)r(x,i,64,3,'#c4d4dc2b');
   r(x,0,2,h,'#314c5e');r(x+2,0,1,h,'#dce6ed');
  }
 })
}

export function urbanNet(scene,block,{id,p,h}){
 const wall=new Batch(),top=new Batch(),glass=new Batch();
 const screen=id===urbanScreen;
 const silver=0xe4e5df,steel=0x8695a0,dark=0x293846;
 // Two floors behind the colonnade, then 20 rows of ribbon windows.
 const base=screen?h:9.6;
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=Math.hypot(u-x,v-z);
  const nx=(v-z)/w,nz=(x-u)/w;
  const pt=(a,y,d)=>[x-a*nz+d*nx,y,z+a*nx+d*nz];
  function strip(batch,a,b,y,Y,d,col,k=1,U=1,V=1){
   const [cx,,cz]=pt((a+b)*.5,0,d);
   batch.wall(cx,cz,nx,nz,b-a,y,Y,col,k,0,0,U,V);
  }
  function bar(a,b,y,Y,d,col,k){strip(wall,a,b,y,Y,d,col,k)}
  const light=.9+.16*nx+.11*nz;
  bar(0,w,0,.5,0,steel);
  glass.wall((x+u)/2,(z+v)/2,nx,nz,w,.5,base-.34,0xffffff,light,0,0,w/11,1);
  bar(0,w,base-.34,base,0,silver);
  if(screen){
   if(i===1)continue; // back rests against the main building
   const n=Math.max(1,Math.round(w/3.23)),pitch=w/n;
   const rail=(a,y,b,Y)=>{
    const t=.087;
    wall.face(...pt(a+t,y,.057),...pt(a-t,y,.057),...pt(b-t,Y,.057),...pt(b+t,Y,.057),nx,0,nz,0xfbfaf4,1.15);
   };
   for(let j=0;j<n;j++){
    const a=pitch*j,b=a+pitch,m=(a+b)/2;
    for(const end of [a,b]){
     rail(end,.51,m,base/2);rail(m,base/2,end,base-.34)
    }
   }
   for(const y of [.48,base/2,base-.4])bar(0,w,y,y+.13,.065,silver);
  }else{
   strip(top,0,w,base,h-1.3,0,0xffffff,light,Math.max(1,Math.round(w/3.1))/8,5);
   bar(0,w,h-1.3,h,0,silver);
   if(w<3)continue;
   bar(0,w,4.7,4.95,.04,steel);
   bar(0,w,base-.8,base-.35,.04,dark);
   const n=Math.round(w/5.9);
   for(let j=0;j<n;j++){
    const mid=(j+.5)*w/n;
    if(i===0)continue;
    bar(mid-.51,mid+.51,.13,base-.34,.08,steel);
    bar(mid-.42,mid+.42,.33,base-.34,.1,silver);
    bar(mid-.4,mid-.3,.33,base-.34,.11,0xffffff);
   }
   for(let j=0;j<20;j++){
    const y=base+(h-base-1.3)*j/20;
    bar(0,w,y,y+.095,.055,dark);
   }
  }
 }
 const floor=p.map(([x,z])=>new T.Vector2(x,z));
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(floor,[])){
  const q=i=>[p[i][0],h,p[i][1]];
  wall.face(...q(a),...q(c),...q(b),...q(b),0,1,0,steel)
 }
 wall.flush(scene,plain);glass.flush(scene,baseGlass());
 if(!screen)top.flush(scene,panels())
}
