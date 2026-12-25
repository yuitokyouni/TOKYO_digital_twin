// Run against all actual shelf collisions, including an approach and an
// arrival apron for both sides of every bank.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {maruzen} from '../client/world/maruzen.js';
import {storeBounds,storeFlights} from '../client/world/maruzenLayout.js';
import {oazoLevel} from '../client/world/oazoLayout.js';
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const spots={
 1:[[11.12,-31.41],[23.79,-24.76],[39,-31.56],[48,-25],[13,-43]],
 2:[[39.9,-41.01],[14,-40],[40,-32]],
 3:[[42,-41],[45,-9],[19,-9.97],[14,-40],[50,-20.45]],
 4:[[11,-2.64],[18,-38.03],[14,-40],[24,-4.95]]
};
let count=0;
for(let n=1;n<=4;n++){
 const scene=new T.Scene(),blocks=[],o=oazoLevel(n);
 maruzen(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}),n);
 const mats=new Set();
 scene.traverse(obj=>{if(obj.isMesh)mats.add(obj.material.map?.name)});
 const sign=[null,'M','EHONS','cafe 1869','ギャラリー'][n];
 assert(mats.has('丸善 '+sign),sign);
 const blocked=(x,z)=>!o.contains(x,z,.278)||blocks.some(b=>Math.abs(b.x-x)<b.w+.278&&Math.abs(b.z-z)<b.d+.278);
 const entry=n===1?-31.4:-40;
 for(let i=0;i<=93;i++)assert(!blocked(9+i*.1,entry),'doorway '+[n,9+i*.1,entry]);
 for(const b of o.wells.filter(b=>b.dx))for(const l of b.lanes)for(let i=-15;i<=48;i++){
  const [x,z]=[b.n===n?b.x+i*.1:b.x1-i*.1,l.z];count++;
  assert(!blocked(x,z),'landing '+[n,x,z])
 }
 // Validate the floor as a connected bookshop, not as independent views.
 const key=(x,z)=>Math.round(x*4)*1000+Math.round(z*4);
 const [[x1,z1,x2,z2]]=storeBounds[n];
 const start=[12,Math.round(entry)],queue=[start],seen=new Set([key(...start)]);
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i];
  for(const [x,z] of [[a+.25,b],[a-.25,b],[a,b+.25],[a,b-.25]]){
   if(x<x1||x>x2||z<z1||z>z2||seen.has(key(x,z))||blocked(x,z))continue;
   seen.add(key(x,z));queue.push([x,z])
  }
 }
 const landings=o.wells.filter(b=>b.dx).flatMap(b=>b.lanes.map(l=>[n===b.n?b.x-1:b.x1+1,l.z]));
 for(const [x,z] of [...landings,...spots[n]])assert(!blocked(x,z)&&seen.has(key(x,z)),'inaccessible '+[n,x,z]);
 count+=seen.size
}
assert.equal(storeFlights.length,4);
console.log('MARUZEN entrances, escalator mouths and public floor routes passed',count,'samples')
