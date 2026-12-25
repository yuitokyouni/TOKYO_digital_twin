import assert from 'node:assert/strict';
import {railPaths,railViews,railContains,railFloor,railGates,oteShops,railName,paidWalk,kokyoWalk,hanzomonWalk,westEntry} from '../client/sim/rail.js';
import {railVertices,railFaces} from '../client/data/rail.js';
import {grid} from '../client/sim/undergroundAtlas.js';
let n=0,errors=[];
for(const [id,[room,x,z]] of Object.entries(railViews)){
 assert(railContains(x,z,.32),id);
 assert.deepEqual(grid(room,x,z),[x,z])
}
for(const p of railPaths)for(let i=1;i<p.length;i++){
 const [x,z]=p[i-1],[u,v]=p[i],len=Math.ceil(Math.hypot(u-x,v-z)/.05);
 let prev=railFloor(x,z);
 for(let k=0;k<=len;k++){
  const a=x+(u-x)*k/len,b=z+(v-z)*k/len,h=railFloor(a,b);
  if(!railContains(a,b,.33)||Math.abs(h-prev)>.04){errors.push([a,b,h,prev]);break}
  n++;prev=h
 }
}
assert.equal(errors.length,0,JSON.stringify(errors));
// Sweep the entire fare line, including the returns beyond both end posts.
// Only the three newly connected banks have a walkable wide lane.
for(const [x,z,yaw,w,id,jp] of railGates){
 const lane=id==='C11' ? -.95 : (jp==='皇居方面改札'||jp==='西改札') ? .72 : null;
 for(let i=-Math.ceil(w*10)-8;i<=Math.ceil(w*10)+8;i++){
  const a=i*.05,open=railContains(x+a*Math.cos(yaw),z-a*Math.sin(yaw),.278);
  if(open)assert(lane!==null&&Math.abs(a-lane)<.4,jp+' bypass '+a);
  if(lane!==null&&Math.abs(a-lane)<.18)assert(open,jp+' lane blocked '+a)
 }
}
for(const p of [paidWalk,kokyoWalk,hanzomonWalk,westEntry])assert(railPaths.includes(p));
assert.match(railName(...paidWalk.at(-1)),/T09/);
assert.match(railName(...kokyoWalk[0]),/皇居方面改札内/);
assert.match(railName(...hanzomonWalk.at(-1)),/サンケイ/);
assert.match(railName(...westEntry.at(-1)),/西改札内/);
assert.equal(railFloor(197,-370),-7.46);
assert.equal(railFloor(20,-388),-10.33);
// The drawn surface must agree with the collision height on the slope
// through each triangle. Unwalkable pockets are for visual depth only.
for(let i=0;i<railFaces.length;i+=3){
 const tri=railFaces.slice(i,i+3).map(j=>railVertices[j]);
 const mean=f=>tri.reduce((sum,v)=>sum+f(...v),0)/3;
 const x=mean(a=>a),z=mean((a,b)=>b);
 if(railContains(x,z))assert(Math.abs(mean(railFloor)-railFloor(x,z))<.012,'floor '+[x,z])
}
// Toei layout A is on the opposite concourse edge, slightly to the
// right as one leaves the Otemachi gate. Neither shop is a shortcut.
const [gx,gz,heading]=railGates.find(g=>g[4]==='I09'&&g[5]==='大手町方面改札');
const dx=-210.46-gx,dz=-353.45-gz;
assert(dx*Math.sin(heading)+dz*Math.cos(heading)>0);
assert(-dx*Math.cos(heading)+dz*Math.sin(heading)>0);
for(const [,x,z,yaw] of [railViews.oteMitaExit,railViews.oteDoutor]){
 const bearing=Math.atan2(-210.46-x,z+353.45);
 assert(Math.abs(yaw-bearing)<.2);
 for(let i=0;i<=100;i++)assert(railContains(x+(-211-x)*i/100,z+(-353.45-z)*i/100,.32))
}
assert(!railContains(-209,-353.45));
assert(!railContains(-207,-357.4));
console.log('JR, T09, M18, Z08, C11 and I09 concourses and paid transfers verified',n,'samples');

// Probe the built shopfronts, including the overhead light and exit sign.
import * as T from '../client/lib/three.js';
import {railRoom} from '../client/world/railHall.js';
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
railRoom.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
const blocked=(x,z)=>!railContains(x,z,.278)||blocks.some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
// The public aisle to Sankei passes alongside the paid Z08 landing.
// A gap here would bypass the Imperial Palace gate.
for(let i=0;i<=90;i++)assert(blocked(-182.35+i*.05,-570),'Z08 side bypass '+i);
for(let i=0;i<=100;i++)assert(blocked(-177.9,-575+i*.05),'Z08 end bypass '+i);
for(let i=0;i<=90;i++)assert(blocked(-221.1,-482.5+i*.1),'Hibiya-dori gate '+i);
scene.updateMatrixWorld(true);
const [ax,az]=oteShops.cafe,[fx,fz]=oteShops.minit;
assert(fz<az&&fx>ax,'F on left, recessed from A');
assert.match(railName(...railViews.oteMinit.slice(1,3)),/ミスターミニット/);
assert.match(railName(...railViews.oteDoutor.slice(1,3)),/ドトール/);
let sightLines=0;
for(const [name,front,centre,height,view] of [
 ['ote-coffee-sign',ax-.109,az+.397,2.956,'oteDoutor'],
 ['ote-minit-sign',fx-.04,fz+.059,2.455,'oteMinit']
]){
 for(const pose of ['oteMitaExit','oteShops',view]){
  const [,x,z,yaw]=railViews[pose],eye=new T.Vector3(x,railFloor(x,z)+1.65,z);
  for(const side of [-.72,-.36,0,.36,.72])for(const dy of [-.075,.075]){
   const point=new T.Vector3(front,railFloor(front,centre)+height+dy,centre+side);
   const d=eye.distanceTo(point);
   assert(Math.abs(yaw-Math.atan2(point.x-x,z-point.z))<.94,pose+' field of view');
   const ray=new T.Raycaster(eye,point.sub(eye).normalize(),.05,d+.02);
   const hit=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
   assert.equal(hit?.object.material.map?.name,name,pose+' obscured '+name+' '+[side,dy]);
   sightLines++
  }
 }
}
console.log('Otemachi storefronts verified',sightLines,'sight lines');

// A near-corner obstruction hid the left arrow on the inside face.
// Check the arrow, the outermost line emblems and both sign ends.
for(const [pose,name,x,z,y,span] of [
 ['oteChiyoda','ote-c11-entrance',-212.78,-383.871,2.683,8.76],
 ['oteChiyodaInside','ote-c11-transfer',-212.98,-394.069,2.725,7.12]
]){
 const [,a,b]=railViews[pose],eye=new T.Vector3(a,railFloor(a,b)+1.65,b);
 for(const f of [-.47,-.26,0,.29,.46]){
  const p=new T.Vector3(x+span*f,-4.028+y,z);
  const ray=new T.Raycaster(eye,p.sub(eye).normalize(),.06,12);
  const hit=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
  assert.equal(hit?.object.material.map?.name,name,pose+' at '+f)
 }
}
console.log('C11 inside / outside signs visible')
