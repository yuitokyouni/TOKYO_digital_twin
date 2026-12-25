// Independent source comparison and geometry probes for the M18 landing.
import assert from 'node:assert/strict';
import {equipment,bounds} from '../scripts/plateau/equipment.mjs';
import {northWalk,northEscWalk,northFlights} from '../client/sim/oteNorthBank.js';
import {railContains,railFloor} from '../client/sim/rail.js';
import {railRoom} from '../client/world/railHall.js';
import * as T from '../client/lib/three.js';
// Search by run: restricting to room 636 omits the topmost five parts.
const parts=Array.from(equipment(2023,{filter:r=>r.name==='Cast-In-Place Stair:Stair:2345095 Run 1'}),r=>bounds(r.vertices));
const treads=parts.filter(([, , [lo,hi]])=>Math.abs(hi-lo-.03)<.001);
const risers=parts.filter(([, , [lo,hi]])=>Math.abs(hi-lo-.17)<.001);
assert.equal(risers.length,30);assert.equal(treads.length,30);
assert.equal(northFlights.reduce((n,a)=>n+a.count,0),risers.length);
const top=Math.min(...treads.map(a=>a[1][0])),bottom=Math.max(...treads.map(a=>a[1][1]));
const dt=northFlights[0].top-top,db=northFlights.at(-1).bottom-bottom;
assert(dt<0&&db>0&&Math.max(-dt,db)<2.8&&Math.abs((dt+db)/2)<.05);
const range=Math.max(...parts.map(a=>a[2][1]))-Math.min(...parts.map(a=>a[2][0]));
assert.equal(railFloor(0,-530)-railFloor(0,-514.5),range);
console.log('PLATEAU 2023 run 2345095: 30 rises,',range,'m. Model minus source z extent (m), including two estimated landings:',{top:+dt.toFixed(3),bottom:+db.toFixed(3)});
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene();
railRoom.build(scene,()=>{});scene.updateMatrixWorld(true);
const probe=(x,z,dx,dy,dz,above,far)=>new T.Raycaster(new T.Vector3(x,railFloor(x,z)+above,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(scene,true)[0];
let count=0;
function floor(x,z,tol){
 const y=railFloor(x,z);
 const hit=probe(x,z,0,-1,0,1.55,1.75);
 assert(hit&&Math.abs(hit.point.y-y)<tol,'floor mesh '+[x,z,y,hit?.point.y]);count++
}
for(const {top,bottom,count} of northFlights){
 const paired=bottom===-514.5;
 for(let i=0;i<count;i++){
  const z=top+(i+.5)*(bottom-top)/count;
  for(const x of paired?[-3.05,-1.15,.55,2.05]:[0]){
   assert(railContains(x,z,.33));floor(x,z,.01)
  }
  if(paired)for(const x of [-2.1,-.2,1.3,2.8])assert(!railContains(x,z,.278));
 }
}
for(const [x,z] of [[0,-526.35],[0,-524.14],[-1.15,-521.92],[.55,-520.25],[.55,-514.02],[-1,-508],[1.55,-502]])floor(x,z,.025);
assert(!railContains(.5,-521.82,.278));
assert(probe(.5,-524,0,0,1,1.52,1.4),'missing pillar across old line of travel');
for(const path of [northWalk,northEscWalk]){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/.04);
  for(let j=0;j<=n;j++)assert(railContains(x+(u-x)*j/n,z+(v-z)*j/n,.33),'path '+[x,z,u,v,j]);
 }
}
console.log('M18: offset landing, lobby column, stair lanes and both escalators verified by',count,'floor rays')
