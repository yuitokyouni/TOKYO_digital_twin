import {onRoad,onPaving,inside,outside} from '../../client/world/realLayout.js';
export const valid=(x,z)=>onPaving(x,z)&&!onRoad(x,z)&&!outside(x,z,.34)&&!inside(x,z,.38);
// Sample both edge normals. Reject approaches through other buildings.
// These are inspection requests, not assertions of a physical difference.
export function facade(b){
 let best;
 for(let i=0;i<b.p.length;i++){
  const [a,c]=b.p[i],[u,v]=b.p[(i+1)%b.p.length],L=Math.hypot(a-u,c-v);
  if(L<2)continue;
  for(const t of [.5,.27,.73])for(const sign of [-1,1]){
   const dx=(v-c)/L*sign,dz=(a-u)/L*sign,tx=a+(u-a)*t,tz=c+(v-c)*t;
   if(inside(tx+dx*.45,tz+dz*.45,0))continue;
   for(const d of [24,18,32,14,11,38,9,7,5,3]){
    const x=+(tx+dx*d).toFixed(2),z=+(tz+dz*d).toFixed(2);
    if(!valid(x,z))continue;
    let clear=true;
    for(let j=1;j<d;j+=1)if(inside(tx+dx*j,tz+dz*j,.1)){clear=false;break}
    if(!clear)continue;
    const score=Math.min(70,L)-Math.abs(22-d)*.72-12*Math.abs(.5-t);
    if(!best||score>best.score)best={x,z,yaw:+Math.atan2(-dx,dz).toFixed(5),elevation:.19,score};
   }
  }
 }
 return best
}
