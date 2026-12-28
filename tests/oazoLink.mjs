// Unpaid junction from the metro gallery and JR, across the oazo scene cut.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {stationRooms} from '../client/world/stationRooms.js';
import {oazoRooms} from '../client/world/oazo.js';
import {facilityGrid} from '../client/sim/undergroundAtlas.js';
import {northTies} from '../client/sim/northPlan.js';

const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
function build(room){
 const scene=new T.Scene(),mask=[];
 room.build(scene,(x,z,w,d)=>mask.push([x,z,w/2,d/2]));
 scene.updateMatrixWorld(true);
 return {room,mask,scene}
}
const station=build(stationRooms.stationNorthB1),mall=build(oazoRooms.oazoB1);
const a=station.room.links.find(l=>l.to==='oazoB1');
const b=mall.room.links.find(l=>l.to==='stationNorthB1');
const {abs,hypot}=Math;
assert.deepEqual([a.x,a.z],northTies.oazo);
assert(a.z< -168,'the handoff must be north of the cross-passage');
let steps=0,checks=0;
function walk({room,mask,scene},x,z,u,v){
 const n=Math.ceil(hypot(x-u,z-v)*10),r=.278;
 for(let i=0;i<=n;i++){
  const p=x+(u-x)*i/n,q=z+(v-z)*i/n;
  assert(room.contains(p,q,r)&&!mask.some(([a,b,w,d])=>abs(a-p)<w+r&&abs(b-q)<d+r),'blocked at '+[p,q]);
  steps++
 }
 // Detect visible partitions missed by a collision-only test.
 const dir=new T.Vector3(u-x,0,v-z).normalize();
 for(const h of [1.12,1.65,1.94]){
  const ray=new T.Raycaster(new T.Vector3(x,h,z),dir,0,hypot(u-x,v-z));
  assert(!ray.intersectObjects(scene.children,true).length,'wall across '+[x,z,u,v,h]);
  checks++
 }
}
for(const gap of [-1,0,1]){
 // Walk directly east from the gallery, or north from the JR side.
 walk(station,42,-168+gap,a.x,-168+gap);
 walk(station,a.x+gap,-137,a.x+gap,a.z);
 walk(mall,b.x+gap,b.z,b.x+gap,-4);
 // The renderer on either side must leave the next room visible.
 walk(station,a.x+gap,a.z+1,a.x+gap,a.z);
 for(const [scene,x,z] of [[station.scene,a.x+gap,a.z],[mall.scene,b.x+gap,b.z]]){
  const ray=new T.Raycaster(new T.Vector3(x,1.65,z+3),new T.Vector3(0,0,-1),0,6);
  assert.equal(ray.intersectObjects(scene.children,true).length,0);checks++
 }
 for(const t of [0,.25,1,2,3.5,6]){
  const [x,z]=facilityGrid('oazoB1',b.x+gap,b.z-t);
  assert(hypot(x-a.x-gap,z-a.z+t)<1e-5,'position drifts near scene boundary')
 }
}
assert(station.mask.some(([x,z])=>x>93&&x<96&&z> -164&&z< -142),'missing central piers');
assert(mall.mask.some(([x,z])=>x< -3.8&&z>20&&z<31),'missing shopfront');
assert(mall.mask.some(([x,z])=>x>3.4&&z>20&&z<31),'missing side recess');
console.log('Oazo link:',steps,'clear points and',checks,'unobstructed sightlines through the junction and shops');
