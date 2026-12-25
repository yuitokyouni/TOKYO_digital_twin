// Independent bridge and wall checks. The missing section is not evidence
// of a direct path: require a turn, with no through route under the ATM.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {rooms,equipment,bounds} from '../scripts/plateau/equipment.mjs';
import {railRoom} from '../client/world/railHall.js';
import {railFloor,railContains,railGates} from '../client/sim/rail.js';
const data=rooms(2023),limit=i=>bounds(data[i].rings.flat());
const a=limit(328),b=limit(636);
assert.equal(+(a[1][0]-b[1][1]).toFixed(3),98.490);
assert(Math.abs((b[2][0]-a[2][0])-(railFloor(-7,-411)-railFloor(-7,-400)))<.001);
const [gateX,gateZ,,w]=railGates.find(g=>g[4]==='T09'&&g[5]==='西改札');
// Check the common clear span, accounting for the 20 cm return on the paid side.
const openings=[327,328].map(i=>data[i].rings.flat()
 .filter(([x,z])=>x>-26&&x< -20&&z> -382.4&&z< -382).sort(([x],[y])=>x-y));
for(const jambs of openings){
 assert.equal(jambs.length,2);
 assert(jambs[0][0]<=gateX-w/2&&jambs[1][0]>=gateX+w/2);
 for(const [x,z] of jambs)assert(Math.abs(z-gateZ-(x-gateX)*Math.tan(.035))<.025)
}
const span=Math.min(...openings.map(j=>j[1][0]))-Math.max(...openings.map(j=>j[0][0]));
assert(span-w<.03);
const intersects=([[x,X],[z,Z]])=>X> -56&&x<10.4&&Z>b[1][1]+.0001&&z<a[1][0]-.0001;
for(const year of [2023,2025]){
 const floors=year===2023?data:rooms(year);
 assert(!floors.some(r=>r.rings.length&&intersects(bounds(r.rings.flat()))));
 const walls=[];
 for(const item of equipment(year)){
  const xyz=bounds(item.vertices);
  assert(!intersects(xyz),'new tower record: revisit the estimated bank');
  if(item.name?.endsWith(':2472249'))walls.push(xyz)
 }
 if(year===2023){
  assert.equal(walls.length,2);
  for(const [[x,X]] of walls)assert(x< -67&&X> -67&&gateX-w/2>X)
 }
}
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
railRoom.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
scene.updateMatrixWorld(true);
const blocked=(x,z)=>!railContains(x,z,.278)||blocks.some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
assert(blocked(-11.4,-415.4),'menu board');
assert(blocked(-67,-380),'old gate still open');
assert(!blocked(-23.88,-382.255),'replacement gate closed');
for(let x=-2;x<5.8;x+=.1)assert(blocked(x,-408),'shortcut behind ATM');
for(const x of [-11.73,-8.5,-5.27])assert(blocked(x,-405),'stair partition');
let n=0;
const ray=(x,z,dir,far)=>new T.Raycaster(new T.Vector3(x,railFloor(x,z)+1.57,z),dir,.001,far).intersectObject(scene,true)[0];
for(const x of [-13.62,-9.6,-7.4,-3.38])for(let j=0;j<18;j++){
 const z=-408.5+(j+.5)*5.5/18;
 assert(!blocked(x,z),'lane blocked '+[x,z]);
 const p=ray(x,z,new T.Vector3(0,-1,0),1.79);
 assert(p&&Math.abs(p.point.y-railFloor(x,z))<.025,'missing south tread '+[x,z]);
 assert(!ray(x,z,new T.Vector3(0,0,1),.58),'obstruction '+[x,z]);n++
}
for(const x of [-9.6,-7.4,-3.38])assert(!ray(x,-402,new T.Vector3(0,0,1),6),'former wall '+x);
console.log('T09: gap between registered floors, west gate returns, wall 2472249 and',n,'treads checked');
