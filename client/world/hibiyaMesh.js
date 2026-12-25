import {sections,hibRender} from '../sim/hibiyaFrame.js';

// Split long walls, tiles, tactile strips and ceilings at each cross-section.
// Moving only their end vertices would leave the bend floating over a void.
const cuts=sections.map(s=>s[0]);
function project([x,y,z]){
 const [a,b]=hibRender(x,z);
 return [a,y,b]
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const bendHall=emit=>function draw(A,B,C,D,c,m,u=1,v=1,u0=0,v0=0){
 const lo=Math.min(A[2],B[2],C[2],D[2]),hi=Math.max(A[2],B[2],C[2],D[2]);
 if(hi<=280)return emit(A,B,C,D,c,m,u,v,u0,v0);
 const k=cuts.find(t=>lo+1e-6<t&&t<hi-1e-6);
 if(k!==undefined){
  const dz=B[2]-A[2],dv=D[2]-A[2];
  if(Math.abs(dv)<1e-6&&Math.abs(C[2]-B[2])<1e-6){
   const t=(k-A[2])/dz,E=lerp(A,B,t),F=lerp(D,C,t);
   draw(A,E,F,D,c,m,u*t,v,u0,v0);
   return draw(E,B,C,F,c,m,u*(1-t),v,u0+u*t,v0)
  }
  if(Math.abs(dz)<1e-6&&Math.abs(C[2]-D[2])<1e-6){
   const t=(k-A[2])/dv,E=lerp(A,D,t),F=lerp(B,C,t);
   draw(A,B,F,E,c,m,u,v*t,u0,v0);
   return draw(E,F,C,D,c,m,u,v*(1-t),u0,v0+v*t)
  }
 }
 emit(project(A),project(B),project(C),project(D),c,m,u,v,u0,v0)
}
