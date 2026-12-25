// The KITTE scene keeps the old local entrance/return but reorders 1F's
// tenant displays from the operator plan. No unsupported shops or upper
// stairs may be traversed; render.mjs checks their visible appearance.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {kitteShops,diagonalShop} from '../client/world/kitteShops.js';
import {interior} from '../client/world/interiors.js';
import {roomLimit,roomStart,crossing} from '../client/sim/access.js';
import {kitteGate,kitteReturn} from '../client/world/kitteLayout.js';
import {streetLinks,streetReturn} from '../client/sim/links.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,getImageData:()=>({data:[]}),measureText:()=>({width:1})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
assert.deepEqual(kitteShops.map(s=>s.n),Array.from({length:13},(_,i)=>i+1));
assert.deepEqual([.06,.18,.29,.4,.52,.7,.93].map(x=>diagonalShop(x).n),[1,2,3,4,5,6,7]);
assert.equal(streetLinks.filter(p=>p.to==='kitte').length,1);
const gate=streetLinks.find(p=>p.to==='kitte');
assert.equal(gate.x,kitteGate.x);assert.equal(gate.z,kitteGate.z);
const back=streetReturn('kitteEntry');assert(Math.hypot(back.x-kitteReturn.x,back.z-kitteReturn.z)<1e-8);

const scene=new T.Scene(),blocks=[];
interior(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}),'kitte');
scene.updateMatrixWorld(true);
const room={id:'kitte'},start=roomStart(room),r=.278;
assert.deepEqual(start,{x:0,z:8.3,yaw:0});
const blocked=(x,z)=>roomLimit(false,x,z,r)||blocks.some(b=>Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r);
const path=[[0,8.3],[0,-7],[-7,-7],[-7,-8.2],[-3,-8.2],[0,-8.2],[0,8.3],[0,11]];
let samples=0;
for(const route of [path,[...path].reverse()])for(let k=1;k<route.length;k++){
 const [sx,sz]=route[k-1],[ex,ez]=route[k],n=Math.ceil(30*Math.hypot(ex-sx,ez-sz));
 for(let j=0;j<=n;j++){
  const x=sx+(ex-sx)*j/n,z=sz+(ez-sz)*j/n;
  assert(!blocked(x,z),'blocked path '+[x,z]);samples++
 }
}
for(const [x,z] of path){
 const ray=new T.Raycaster(new T.Vector3(x,.18,z),new T.Vector3(0,-1,0),.001,.23);
 assert(ray.intersectObject(scene,true).some(hit=>Math.abs(hit.point.y)<.04),'floor absent '+[x,z]);
}
assert(blocked(-10,6),'diagonal tenant rear walkable');
assert(blocked(7.03,1.48),'schematic escalator walkable');
assert.equal(crossing(room,{x:7,z:1.5},7,1.3),null,'nonexistent stairs link');
assert(blocked(4,-12),'southern connection unsupported');
console.log('KITTE 1F: '+samples+' route samples + floor and non-traversable shop/upper stair checks passed.');
