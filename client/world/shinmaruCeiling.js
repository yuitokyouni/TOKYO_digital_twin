// 1F only. The central coffer field, the warm perimeter trough, the suspended
// milk-glass cylinders and the inlaid diamonds follow the supplied MaruWalk
// interior photo. Spacings and sections are approximate. No light sources
// are added to the scene; the recessed surfaces carry their own colour.
import {shinCenterZ,shinGroundY,upperFlight,shinGallery} from './shinmaruLayout.js';

export function stoneInlay(g,r,R){
 const N=768;
 r(0,0,N,N,'#d7c6a6');
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const d=(R()*11)|0;r(i*96,j*96,95.25,95.25,'rgb('+(216+d)+','+(199+d)+','+(165+d)+')')
 }
 const stroke=(x,z,a,b,w,c)=>{
  g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,z);g.lineTo(a,b);g.stroke()
 };
 // Two distinct strips lap one another. Shared tile origin in the hall
 // keeps the diamonds continuous across the retail and lift junctions.
 for(let i=-4;i<=4;i++){
  const z=i*192;
  stroke(0,z,N,z+N,18,'#bfa883');stroke(0,z,N,z+N,15,'#f9efda');
  stroke(0,z,N,z-N,18,'#ae9368');stroke(0,z,N,z-N,14,'#846443')
 }
 for(let j=-1;j<9;j++)for(let i=-1;i<9;i++)if((i+j)%2===0)stroke(i*96-8,j*96-8,i*96+8,j*96+8,15,'#f9efda');
 for(let i=0;i<15968;i++)r(R()*N,R()*N,1.4,1.46,i%2?'#60472f20':'#fffae538')
}

export function shinCeiling({box,beam,quad,cylinder,lit,light,bronze,brass}){
 const ground=shinGroundY,low=ground+4,high=ground+8.6,Z=shinCenterZ;
 // A rectangular sweep avoids invisible box backs per moulding. Alternating
 // treads, risers and shadow lines preserve the section at a shallow angle.
 function mould(x,z,w,d,y,section){
  let prev;
  for(const [i,h,col] of section){
   const a=w/2-i,b=d/2-i;
   const next=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+u,y+h,z+v]);
   if(prev)for(let k=0;k<4;k++)quad(prev[k],prev[(k+1)%4],next[(k+1)%4],next[k],col,lit);
   prev=next
  }
 }
 const cove=[[0,-.018],[.12,-.028,0xbaa87e],[.14,-.12,0x93764d],[.22,-.12,0xf1d9a3],[.245,-.205,0xb6996c],[.295,-.205,0xf9e0a3],[.31,-.086,0xdec18a],[.405,-.027,0xffe6a4],[.49,-.021,0xfff4cc]];
 const field=[[0,-.049],[.028,-.096,0x867254],[.068,-.096,0xe2c9a3],[.095,-.135,0x9d845f],[.142,-.135,0xffe9ba],[.156,-.081,0x9d8259],[.192,-.081,0xe5cea8],[.211,-.036,0xb29971],[.24,-.033,0xf6e5c7]];
 function bay(x,z,w,d,y,pendants){
  mould(x,z,w,d,y,cove);
  const nx=Math.max(1,Math.round((w-1)/1.29)),nz=Math.max(1,Math.round((d-1)/1.29));
  const dx=(w-1)/nx,dz=(d-1)/nz;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const X=x+(i-(nx-1)/2)*dx,V=z+(j-(nz-1)/2)*dz;
   mould(X,V,dx,dz,y,field);
   const hanging=pendants&&j===Math.floor(nz/2)&&i===Math.floor(nx/2);
   if(hanging){
    box(X,y-.088,V,.38,.09,.38,0x9b8057,lit);
    box(X,y-.15,V,.155,.12,.155,bronze,lit);
    beam([X,y-.17,V],[X,y-.59,V],.027,bronze);
    cylinder(X,y-.88,V,.127,.55,0xfff2cb);
    box(X,y-1.254,V,.128,.017,.128,0xfff5d8,light)
   }else if((i+j)%3===0){
    box(X,y-.04,V,.137,.045,.137,0x766242,lit);
    box(X,y-.07,V,.082,.025,.082,0xfff1c7,light)
   }
  }
 }
 // Separate contiguous bays so the elevated flight is never crossed by
 // a lower ceiling, and the retail aisle and lift lobby read as one route.
 function row(x0,x1,z0,z1,n,m,lamps=false){
  const w=(x1-x0)/n,d=(z1-z0)/m;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)bay(x0+(i+.5)*w,z0+(j+.5)*d,w-.065,d-.065,low,lamps)
 }
 row(-85.92,-76,-108.1,-96.1,2,2,true);
 row(shinGallery.west,shinGallery.east,-145.1,Z-3.75,1,7,true);
 row(shinGallery.west,-63.9,shinGallery.end,-145.1,2,2,true);
 row(-19.5,-10.1,-143,-108.1,2,6,true);
 row(-35,-9.98,-108.1,Z+3.75,4,2,true);
 row(-51.5,-16.4,Z+3.75,upperFlight[2],6,1);
 row(-38.05,-16.4,upperFlight[2],-88.25,4,1);
 for(let i=0;i<2;i++)bay(upperFlight[0]+(i+.5)*5.9,-92.1,5.78,4.62,ground+6.25,false);
 // The main carpet of stone crosses the shop axis. Narrow marble bands
 // terminate at the glazed thresholds rather than continuing into the street.
 for(const s of [-1,1]){
  box(-47.95,ground+.004,Z+s*2.81,75.22,.006,.145,0x6b5138,lit);
  box(-47.95,ground+.004,Z+s*2.71,75.22,.006,.031,0xf9ebcc,lit)
 }
 // High arcade units are bounded by the existing bronze arch frames.
 for(let i=0;i<6;i++)bay(-74.2+(i+.5)*6.3,Z,6.08,6.82,high,false);
 // The low arches are suspended beneath the heads of the existing portals.
 // No extra jamb is placed in the walking line.
 for(const x of [-76,-35]){
  const at=(i,w)=>[x,ground+2.46+(1.39+w)*Math.sin(i*Math.PI/24),Z+(3.59+w)*Math.cos(i*Math.PI/24)];
  for(let i=0;i<24;i++){
   beam(at(i,0),at(i+1,0),.15,bronze);beam(at(i,.102),at(i+1,.102),.046,brass);
   const p=at(i,.098),q=at(i+1,.098);
   quad(p,q,[x,low,q[2]],[x,low,p[2]],0x514531,lit)
  }
 }
}
