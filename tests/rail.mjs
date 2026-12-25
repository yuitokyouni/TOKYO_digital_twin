import assert from 'node:assert/strict';
import {railPaths,railViews,railContains,railFloor,railGates} from '../client/sim/rail.js';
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
for(const [x,z] of railGates)assert(!railContains(x,z,.28));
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
console.log('JR, T09, M18, Z08, C11 and I09 public concourses verified',n,'samples');
