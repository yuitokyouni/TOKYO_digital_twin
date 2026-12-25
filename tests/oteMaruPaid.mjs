import assert from 'node:assert/strict';
import {bounds,rooms} from '../scripts/plateau/equipment.mjs';
import * as T from '../client/lib/three.js';
import {railRoom} from '../client/world/railHall.js';
import {railContains,railFloor,railName} from '../client/sim/rail.js';
import {maru} from '../client/sim/oteMaruPaid.js';

// The B1 bay abuts 654. Neither this check nor the photo route below
// certifies the platform elevation or the stairs as surveyed geometry.
const source=rooms(2023);
const [[a,b],[z],[h,H]]=bounds(source[433].rings.flat());
assert(Math.abs(a-maru.west)<.1&&Math.abs(b-maru.east)<.3&&Math.abs(z-maru.turn)<.5);
assert.equal(h,H);
assert.equal(h,bounds(source[654].rings.flat())[2][1]);

const noop=()=>{},gradient=()=>({addColorStop:noop});
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>context})};
const scene=new T.Scene(),blocks=[];
railRoom.build(scene,(x,z,w,d)=>blocks.push([x,z,w/2,d/2]));
scene.updateMatrixWorld(true);
const clear=(x,z)=>railContains(x,z,.278)&&!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.278&&Math.abs(z-v)<d+.278);
for(const point of [[9.18,-580.83],[13.7,-572],[10.1,-553.85],[13.25,-553.85],[5,-551.6]])
 assert(!clear(...point),'walkthrough at '+point);
assert.match(railName(12,-582),/1番線/);
assert.match(railName(14.7,-571),/エスカレーター/);
assert.match(railName(8,-555),/二丁目方面改札内/);
for(const x of [12,14.7]){
 const waypoints=[[x,-582],[x,-578],[x,-567],[x,-557],[12,-556],[8.2,-556],[8.2,-549.9875],[2.5,-549.9875]];
 for(let j=1;j<waypoints.length;j++){
  const [u,v]=waypoints[j-1],[s,t]=waypoints[j],n=Math.ceil(Math.hypot(u-s,v-t)/.05);
  for(let i=0;i<=n;i++){
   const p=u+(s-u)*i/n,q=v+(t-v)*i/n;
   assert(clear(p,q),'blocked on transfer '+[p,q])
  }
  // Eye-level geometry must also be open at the former pocket walls.
  const eye=new T.Vector3(u,railFloor(u,v)+1.56,v);
  const dest=new T.Vector3(s,railFloor(s,t)+1.56,t);
  const ray=new T.Raycaster(eye,dest.clone().sub(eye).normalize(),.005,eye.distanceTo(dest));
  assert(!ray.intersectObject(scene,true).length,'obscured path to '+[s,t])
 }
 for(let i=0;i<maru.steps;i++){
  const z=maru.bottom+(maru.top-maru.bottom)*(i+.5)/maru.steps;
  const expected=maru.low+(maru.high-maru.low)*(i+1)/maru.steps+.012;
  const ray=new T.Raycaster(new T.Vector3(x,expected+1.2,z),new T.Vector3(0,-1,0),0,2);
  assert(Math.abs(ray.intersectObject(scene,true)[0].point.y-expected)<.002,'tread mismatch '+[x,z])
 }
}
console.log('M18 platform 1, both flights, ad columns, gate opening and sightlines verified');
