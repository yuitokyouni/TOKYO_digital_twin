// Registered KITTE stair, reciprocal landing and station-vestibule checks.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {kitteRooms,kitteGrid} from '../client/world/kitteFloors.js';
import {flight,kitteDepth} from '../client/world/kitteFlight.js';
import {kitteB1Shops} from '../client/world/kitteB1.js';
import {kitteShops} from '../client/world/kitteShops.js';
import {kitteGate} from '../client/world/kitteLayout.js';
import {nearbyLink} from '../client/sim/links.js';
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,getImageData:()=>({data:[]}),measureText:()=>({width:1})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const r=.278,{PI,sin,cos,hypot,abs}=Math,{last,first,portal,lanes,z}=flight;
const rooms={};
for(const [id,level] of Object.entries(kitteRooms)){
 const scene=new T.Scene(),blocks=[];
 level.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));scene.updateMatrixWorld(true);
 rooms[id]={level,scene,blocks}
}
function can(id,x,z){
 const {level,blocks}=rooms[id];
 return level.contains(x,z,r)&&!blocks.some(b=>abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)
}
let samples=0;
function walk(id,path){
 for(let k=1;k<path.length;k++){
  const [a,b]=path[k-1],[u,v]=path[k],n=Math.ceil(16*hypot(u-a,v-b));
  for(let j=0;j<=n;j++){
   const x=a+(u-a)*j/n,z=b+(v-b)*j/n;
   assert(can(id,x,z),'blocked '+id+' '+[x,z]);samples++
  }
 }
}
function floorVisible(id,x,z,tolerance=.12){
 const {level,scene}=rooms[id],y=level.floor(x,z);
 const ray=new T.Raycaster(new T.Vector3(x,y+.17,z),new T.Vector3(0,-1,0),.001,.36);
 const hit=ray.intersectObject(scene,true).some(p=>abs(p.point.y-y)<=tolerance);
 assert(hit,'floor mesh absent '+id+' '+[x,z,y])
}
assert.equal(kitteShops.length,13);
assert.deepEqual(kitteB1Shops.map(v=>v[0]),[1,2,3,4,5,6,7,8,9,10,11,12,13,14,18,19]);
for(const [x,z] of [[0,11.6]]){
 const [u,v]=kitteGrid(x,z);
 assert(hypot(u-kitteGate.x,v-kitteGate.z)<1e-6)
}
const gate=kitteRooms.kitteB1.links.find(l=>l.to==='tokyoSouth');
assert.deepEqual(kitteRooms.kitteB1.anchor,{x:kitteGrid(gate.x,gate.z)[0],z:kitteGrid(gate.x,gate.z)[1],yaw:kitteGate.yaw});
assert(gate.arrive[0]>0&&gate.arrive[2]===-PI/2,'station branch should run east from Art Road');
const pathB1=[[4.3,11.55],[4.3,10.3],[4.3,4.1],[4.3,2.45]];
walk('kitteB1',pathB1);walk('kitteB1',pathB1.reverse());
// The diagonal and transverse restaurant aisles are reached from the
// station vestibule without a secondary teleport.
const ramen=[[4.3,10.3],[4.3,2.25],[1.5,2.25],[-.5,1.70],[-1.5,.55],[-3,-1.25],[-5.4,-3.9],[-7.3,-6.7],[-8.7,-7.6],[3.7,-7.6],[3.7,2.25]];
walk('kitteB1',ramen);walk('kitteB1',ramen.reverse());
for(const lane of lanes){
 const out=kitteRooms.kitte.links.find(l=>l.to==='kitteB1'&&l.z===lane);
 const back=kitteRooms.kitteB1.links.find(l=>l.to==='kitte'&&l.z===lane);
 const before=[[0,8.3],[4.08,8.3],[4.08,lane],[portal-.07,lane]];
 const after=[[out.arrive[0],lane],[13.90,9.9],[4.3,9.9],[4.3,11.55]];
 walk('kitte',before);walk('kitte',before.reverse());
 walk('kitteB1',after);walk('kitteB1',after.reverse());
 walk('kitteB1',[[13.9,lane],[portal+.07,lane]]);
 walk('kitte',[[back.arrive[0],lane],[portal-.2,lane]]);
 assert.equal(nearbyLink(kitteRooms.kitte.links,{x:portal-.05,z:lane},{x:portal+.05,z:lane}),out);
 assert.equal(nearbyLink(kitteRooms.kitteB1.links,{x:portal+.05,z:lane},{x:portal-.05,z:lane}),back);
 assert.equal(nearbyLink(kitteRooms.kitte.links,{x:portal-.05,z:lane},{x:portal-.20,z:lane}),undefined);
 assert.equal(nearbyLink(kitteRooms.kitteB1.links,{x:portal+.05,z:lane},{x:portal+.20,z:lane}),undefined);
 for(let i=1;i<=24;i++)floorVisible('kitte',first+(last-first)*(i-.5)/24,lane);
 assert(abs(kitteRooms.kitte.floor(back.arrive[0],lane)+kitteDepth)<1e-6);
 floorVisible('kitte',back.arrive[0],lane);floorVisible('kitteB1',out.arrive[0],lane)
}
// 1F hole cannot be entered from the sides; the visible-only upper bank
// and the lower flight underside also stay non-traversable.
assert(!can('kitte',9,flight.z-flight.half));
assert(!can('kitte',7.03,1.48));
assert(!can('kitteB1',9,flight.z));
assert.equal(nearbyLink(kitteRooms.kitteB1.links,{x:4.3,z:11.55},{x:4.3,z:11.65}),gate);
for(const p of [[4.3,10.3],[4.3,11.5],[4.3,4.1],[13.9,9.9]])floorVisible('kitteB1',...p);
console.log('KITTE: '+samples+' samples, both stair lanes and directions, station door, restaurant aisles, 16 listed B1 retail names OK');
