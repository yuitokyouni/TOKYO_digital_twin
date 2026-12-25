import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {avenue} from '../client/world/avenue.js';
import {realStreets} from '../client/world/realStreets.js';
import {inside,outside,onRoad} from '../client/world/realLayout.js';
import {oteC10,oteFloor,oteCamera,oteLanding} from '../client/world/oteC10.js';

const noop=()=>{},gradient=()=>({addColorStop:noop}),pixels=()=>({data:[]});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*12}),getImageData:pixels,createImageData:pixels},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const stairs=new T.Scene(),street=new T.Scene(),blocks=[];
const block=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
const blocked=(x,z)=>inside(x,z,.278)||outside(x,z,.278)||
 blocks.some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
oteC10(stairs,block);avenue(street,block,true,realStreets);
stairs.updateMatrixWorld(true);street.updateMatrixWorld(true);
const terrain=street.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.type!=='SphereGeometry');
const cast=(objects,x,y,z,dy,len)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,dy,0),0,len).intersectObjects(objects)[0]?.point.y;
// From Ote-mon towards Hibiya-dori, the descent runs east. The dimensions
// here exercise the constructed model, not a claim of surveyed riser count.
const X=-284.72,Z=-407.09;
for(let x=-294;x<=-264;x+=.1)for(const z of [-410.2,-402,-401]){
 assert.ok(!blocked(x,z)&&!onRoad(x,z),'C10 obscures sidewalk at '+[x,z])
}
for(const u of [-.74,0,.74]){
 const z=Z+u;
 let last=0,step=0,prev=0;
 for(let i=1;i<=182;i++){
  const x=X+i*.05,h=oteFloor(x,z);
  assert.ok(!blocked(x,z)&&!onRoad(x,z)&&Number.isFinite(h),'C10 access at '+[x,z]);
  assert.ok(Math.abs(h-prev)<.03&&h<=prev+.006,'Discontinuous floor');prev=h;
  assert.equal(cast(terrain,x,.35,z,-1,4.5),undefined,'Lot or street shadow across C10 at '+[x,z]);
  const y=cast(stairs.children,x,.35,z,-1,4.5);
  assert.ok(Math.abs(y-h)<.10,'Tread misses walking height '+[x,z,y,h]);
  assert.equal(cast(stairs.children,x,h+.12,z,1,1.94),undefined,'Headroom at '+[x,z]);
  if(last-y>.12)step++;last=y
 }
 assert.equal(step,21);
 assert.ok(oteLanding(X+8.7,z)&&prev< -3.3);
 assert.ok(blocked(X+9.48,z),'Can walk beyond C10 landing');
 assert.ok(!oteLanding(X+3,z));
}
for(const s of [-1,1]){
 assert.ok(blocked(X+5,Z+s*1.22),'Can pass through retaining wall');
 assert.equal(oteFloor(X+5,Z+s*1.7),null);
 assert.ok(oteCamera(X+4,Z,0,s,5)<1.15);
 assert.ok(oteCamera(X+4,Z,s,0,5)<1.1)
}
const roof=u=>cast(stairs.children,X+.4,1.6,Z+u,1,2);
assert.ok(roof(0)>2.83&&roof(.9)<roof(0)-.34&&roof(-.9)<roof(0)-.34);
assert.equal(oteCamera(-180,15,1,0,5),null);
console.log('Otemachi C10: 21 risers clear to a bounded landing, parapets, arched roof and both paths verified.');
