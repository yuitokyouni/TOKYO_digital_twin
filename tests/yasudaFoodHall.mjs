// Follow entrances from station to park on a single public B2 walk mask.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {yasudaWing as room,fromYasuda,yasudaPosition} from '../client/world/yasudaLink.js';
import {vendors} from '../client/world/yasudaFoodHall.js';
import {district} from '../client/world/southDistrict.js';
import {yasudaMap} from '../client/ui/yasudaMap.js';
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
room.build(scene,(x,z,w,d)=>blocks.push({x:x-room.x,z:z-room.z,w:w/2,d:d/2}));
const r=.278;
const blocked=(x,z)=>!district.contains(x+room.x,z+room.z,r)||blocks.some(b=>Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r);
for(let i=0;i<=680;i++){
 const x=-68+i*.1;
 assert(!blocked(x,0),'blocked through route at '+x);
 assert(Math.abs(district.floor(x+room.x,room.z)-room.floor(x))<1e-6,'floor mismatch '+x)
}
const key=(x,z)=>Math.round(x*10)*1000+Math.round(z*10);
const queue=[[-66,0]],seen=new Set([key(...queue[0])]);
for(let i=0;i<queue.length;i++){
 const [a,b]=queue[i];
 for(const [x,z] of [[a+.1,b],[a-.1,b],[a,b+.1],[a,b-.1]]){
  if(x< -68||x>3||z>6||z< -14||seen.has(key(x,z))||blocked(x,z))continue;
  seen.add(key(x,z));queue.push([x,z])
 }
}
const edges=vendors.map(([n,a,b,z])=>[(a+b)/2,z+(n>8?-.64:n===2?1.15:.64)]);
assert.equal(edges.length,10);
for(let k=0;k<8;k++){
 const [x,z]=edges[k];assert(z< -3.14&&(!k||x>edges[k-1][0]));
}
assert(edges[8][1]>3&&edges[9][1]>3&&edges[8][0]>edges[9][0]);
for(const [x,z] of [...edges,[-45.5,4.83],[-46.2,-12.37],[-50.87,.61],[-55.3,.81],[-29.4,.2],[-46.2,-3.49],[-66,0],[0,2.3]]){
 assert(!blocked(x,z)&&seen.has(key(x,z)),'unreachable '+[x,z]);
 const p=yasudaPosition(fromYasuda({x,z}));
 assert(Math.abs(p.x-x)+Math.abs(p.z-z)<1e-6);
 for(const zoom of [0,1]){
  let hit;
  yasudaMap(ctx,x,z,zoom,{line:noop,dot:noop,text:noop,marker:(...a)=>hit=a,localYaw:Math.PI/2});
  const [u,v,yaw]=hit;
  assert(u>=19&&u<730&&v>=126&&v<=850&&Math.abs(yaw-Math.PI)<1e-6)
 }
}
console.log('Meiji Yasuda B2: 10 counters, dining room, lift lobby, both map scales and continuous public route passed.',seen.size,'connected samples')
