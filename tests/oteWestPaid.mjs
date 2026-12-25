// Printable route evidence for the Tozai West Gate. Only the upper
// concourse is checked against PLATEAU. The stairs and deck are estimates.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {rooms} from '../scripts/plateau/equipment.mjs';
import {railRoom} from '../client/world/railHall.js';
import {railFloor,railContains,railName,westEntry,railPaths} from '../client/sim/rail.js';
import {westPaid,westPaidWalk,westObstacles,westPaidViews} from '../client/sim/oteWestPaid.js';

const {axis,top,first,second,bottom,deck,north,south}=westPaid;
const [ring]=rooms(2023)[327].rings;
function within(x,z){
 let inside=false;
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[u,v]=ring[i];
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
 }
 return inside
}
assert(ring.every(([,,h])=>Math.abs(h+10.58)<.001));
for(let x=-20.5;x<=top;x+=.2)for(const z of [north,south])
 assert(within(x,z),'upper concourse leaves room 327 at '+[x,z]);

assert(railPaths.includes(westPaidWalk));
assert.deepEqual(westEntry.at(-1),westPaidWalk[0]);
assert.equal(railFloor(top,axis),railFloor(...westEntry.at(-1)));
assert.equal(railFloor(first,axis),railFloor(second,axis));
assert(Math.abs(railFloor(bottom,axis)-railFloor(-110,-387))<.001);
assert.match(railName(17,axis),/3・4番線/);

const noop=()=>{};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
railRoom.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
scene.updateMatrixWorld(true);
const blocked=(x,z)=>!railContains(x,z,.278)||blocks.some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
for(const [,x,z] of Object.values(westPaidViews))assert(!blocked(x,z));
for(const [x,z] of westObstacles)assert(blocked(x,z));
for(const s of [-1,1])assert(blocked(17,axis+s*(deck-.5)));
// The former paid/unpaid divider stays impassable even at the glass wall.
for(let x=-20.29;x<-6.99;x+=.1)assert(blocked(x,-380.10),'gate bypass at '+x);

const down=new T.Vector3(0,-1,0),start=new T.Vector3();
let rays=0;
for(let i=1;i<westPaidWalk.length;i++){
 const [x,z]=westPaidWalk[i-1],[u,v]=westPaidWalk[i],d=Math.hypot(u-x,v-z);
 const count=Math.ceil(d/.12),direction=new T.Vector3((u-x)/d,0,(v-z)/d);
 for(let j=0;j<count;j++){
  const a=x+(u-x)*j/count,b=z+(v-z)*j/count,y=railFloor(a,b);
  assert(!blocked(a,b),'T09 paid corridor blocked at '+[a,b]);
  start.set(a,y+1.5,b);
  const floor=new T.Raycaster(start,down,0,1.7).intersectObject(scene,true)[0];
  assert(Math.abs(floor?.point.y-y)<.094,'T09 missing floor or tread at '+[a,b]);
  // Catch a stale end wall at the former blind spur, even when it has
  // no physical collider and a simulated character can walk through it.
  const wall=new T.Raycaster(start,direction,0,d/count+.004).intersectObject(scene,true)[0];
  assert(!wall,'T09 divider across walkway at '+[a,b]);
  rays+=2
 }
}
console.log('T09 West Gate, room 327, estimated stairs and platform verified',rays,'rays')
