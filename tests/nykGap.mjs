// The west entrance between the NYK and Mitsubishi Corporation buildings
// should lead all the way to Nakadori, through the gap in the row of posts.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {buildings,inside,outside} from '../client/world/realLayout.js';
import {mitsubishi,yusen} from '../client/world/hibiyaEast.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,key)=>o[key]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
const block=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
for(const [make,id] of [
 [yusen,'bldg_7a92e54b-cdea-47c4-9683-142a236630a9'],
 [mitsubishi,'bldg_e910fbe9-acc8-4f69-8366-bee646e919e4']
])make(scene,block,buildings.find(b=>b.id===id));
scene.updateMatrixWorld(true);
const blocked=(x,z,r=.28)=>inside(x,z,r)||outside(x,z,r)||
 blocks.some(b=>Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r);
const start=new T.Vector3(-205.25,0,61.5),end=new T.Vector3(-112,0,62.5);
for(let i=0;i<=1000;i++){
 const {x,z}=start.clone().lerp(end,i/1000);
 assert(!blocked(x,z,.47),'insufficient clearance across lane at '+[x,z]);
 const streetZ=46+i*.027;
 assert(!blocked(-205.25,streetZ),'west pavement obstructed at '+streetZ)
}
// Cast in both directions to catch one-sided obstacles missing from the walk mask.
for(const [a,b] of [[start,end],[end,start]]){
 const direction=b.clone().sub(a).normalize();
 for(const y of [.3,.72,1.63])for(const offset of [-.25,0,.25]){
  const p=a.clone().add(new T.Vector3(0,y,offset));
  const ray=new T.Raycaster(p,direction,0,a.distanceTo(b));
  assert.equal(ray.intersectObject(scene,true).length,0,'lane occluded at height '+y)
 }
}
for(const [x,z] of [[-201.08,60.63],[-201.08,62.46],[-199.66,56.98],[-180,57.65],[-197,64.76]]){
 assert(blocked(x,z,.02),'street furniture missing collision at '+[x,z])
}
console.log('NYK / Mitsubishi passage, kerbside pavement and entrance posts passed.');
