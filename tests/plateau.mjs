import assert from 'node:assert/strict';
import './wadakura.mjs';
import {buildings as source} from '../client/data/tokyo.js';
import {formerMarine,marineSite} from '../client/world/realLayout.js';
import {Scene} from '../client/lib/three.js';
import {makePerson,gait} from '../client/world/models.js';
import {traffic} from '../client/sim/realTraffic.js';
import {nodes,links,inside,onRoad,spawn,scenic,doors,goals,parking,buildings,streets,directions,outside} from '../client/world/realLayout.js';

const seen=new Set([nodes[0]]);
for(const p of seen)for(const [q,d] of p.next){assert(d>0);seen.add(q)}
assert.equal(seen.size,nodes.length);
const sourceIds=new Set(source.map(b=>b.id));
assert(sourceIds.size>550);
assert(streets.length>1000 && new Set(streets.map(s=>s.kind)).size===4);
const testLine=(a,b,check)=>{
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*4);
 for(let i=0;i<=n;i++){
  const f=n?i/n:0,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f;
  if(!check(x,z))assert.fail('Blocked at '+[x,z]);
 }
};
const road=(x,z)=>onRoad(x,z)&&!inside(x,z,.34);
for(const {a,b} of links)testLine(a,b,road);
const length=links.reduce((s,p)=>s+p.len,0);
assert(length>18000);
let last=spawn;
for(const goal of [...goals.slice(0,-1),parking,...Object.values(doors).map(d=>d.curb)]){
 const route=directions(last,goal);
 assert.equal(route.at(-1),goal);
 for(let i=1;i<route.length;i++)testLine(route[i-1],route[i],road);
 last=goal
}
const clear=(x,z)=>!inside(x,z,.28)&&!outside(x,z,.28);
for(const d of Object.values(doors))testLine(d.curb,d,clear);
for(const d of Object.values(scenic)){
 assert(road(d.x,d.z));
 if(d.foot)assert(clear(d.foot.x,d.foot.z));
}
// Walk across the former 32.5 m fin and up to the triangular screen.
// The two wings and the glazed base must still stop the walker.
testLine({x:70,z:-551.7},{x:76,z:-555.8},clear);
for(const [x,z] of [[81,-552],[85,-558],[100,-565],[77,-535]])
 assert(inside(x,z,.28),'Missing facade '+[x,z]);
assert(buildings.includes(marineSite));
for(const id of formerMarine)assert(sourceIds.has(id)&&!buildings.some(b=>b.id===id));
testLine({x:-108.4,z:-174},{x:-108.4,z:-70},clear);
testLine({x:-199.5,z:-174},{x:-199.5,z:-70},clear);
testLine({x:-197,z:-125},{x:-111.1,z:-125},(x,z)=>inside(x,z,.28));
testLine(parking,goals.at(-1),clear);
testLine({x:-157.7,z:126},{x:-157.7,z:240},clear);
testLine({x:-161.8,z:241},{x:-161.8,z:384},clear);
testLine({x:-213,z:282.1},{x:-111,z:282.1},clear);
assert(!onRoad(-157.7,183));
assert(!onRoad(-161.8,285));
assert(!onRoad(-73,-453));
const scene=new Scene(),life=traffic(scene);
assert.equal(life.cars.length,72);
for(let i=0;i<160;i++){
 life.update(.05,i*.05,spawn,spawn,true);
 for(const car of life.cars)assert(road(car.x,car.z));
}
assert(life.peds.some(p=>p.model.visible));
for(let i=0;i<8;i++){
 const p=makePerson(i),mesh=p.children[0];
 assert(mesh.isSkinnedMesh);
 for(const [distance,speed] of [[1,0],[1,1.4],[1,6.65],[60,1.2],[1,0]]){
  gait(p,1.4,speed?1:0,distance,speed);p.updateMatrixWorld();
  assert(mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
  if(!i)assert(mesh.geometry.index.count/3>=8000);
  else if(distance>11)assert(mesh.geometry.index.count/3<1200);
 }
}
console.log('PLATEAU passed',sourceIds.size,'IDs,',streets.length,'surfaces,',Math.round(length),'m of routes, 8 characters');

// Check the entire 2 cm mesh against the building records. This also guards
// against accidentally using two tiles for a single tower or a custom lobby.
import {skylines} from '../client/data/skylines.js';
import {streetBase,skyline} from '../client/world/skyline.js';
import {MeshLambertMaterial} from '../client/lib/three.js';
const podiums=source.filter(b=>!b.custom).map(streetBase).filter(b=>b.cutAt);
const features=new Map(podiums.map(b=>[b.id,b]));
assert.equal(features.size,Object.keys(skylines).length);
assert.equal(features.size,26);
let triangles=0;
for(const b of features.values()){
 const [x,z,cut,s]=skylines[b.id],data=Buffer.from(s,'base64');
 assert(data.length>0 && data.length%21===0);
 assert(b.p.some(([u,v])=>Math.hypot(x-u,z-v)<160));
 triangles+=data.length/21;
 let low=Infinity,high=0;
 for(let i=0;i<data.length;i+=21)for(const at of [2,8,14]){
  const y=data.readInt16LE(i+at)/50;
  low=Math.min(low,y);high=Math.max(high,y)
 }
 assert.equal(low,cut);
 assert(Math.abs(high-b.h)<.04)
}
const meshScene=new Scene(),finish=new MeshLambertMaterial();
skyline(meshScene,podiums,{upper:Array(4).fill(finish),metal:finish});
assert.equal(meshScene.children.length,9); // four generic glazings, three dedicated skins, bronze grid and roof
assert.equal(meshScene.children.reduce((n,m)=>n+m.geometry.index.count/3,0),triangles);
for(const mesh of meshScene.children){
 for(const attrib of Object.values(mesh.geometry.attributes)){
  assert(attrib.array.every(Number.isFinite));
  assert.equal(attrib.count,mesh.geometry.attributes.position.count)
 }
}
console.log('PLATEAU LOD2',features.size,'buildings,',triangles,'triangles.');

// Both halves of the museum garden can be crossed on foot. Test the
// player radius against the same installation coordinates as realCity.
import {bedBlocks,islands} from '../client/world/museumGarden.js';
const gardenBlocks=[];
bedBlocks((x,z,w,d)=>gardenBlocks.push({x:-36.5+.89*x,z:353+.84*z,w:.89*w/2,d:.84*d/2}));
const throughGarden=(x,z)=>clear(x,z)&&gardenBlocks.every(b=>Math.abs(x-b.x)>=b.w+.278||Math.abs(z-b.z)>=b.d+.278);
for(const [x,z] of islands)assert(!throughGarden(-36.5+.89*x,353+.84*z));
testLine({x:-73,z:346.28},{x:-33,z:346.28},throughGarden);
testLine({x:-46,z:339.1},{x:-46,z:359},throughGarden);
import {brickWalk} from '../client/world/brickLayout.js';
for(let i=1;i<brickWalk.length;i++){
 const [x,z]=brickWalk[i-1],[u,v]=brickWalk[i];
 testLine({x,z},{x:u,z:v},throughGarden)
}
assert(!throughGarden(-94.8,352)&&!throughGarden(-78,369),'brick shop interiors are closed');
const entry=scenic.garden.foot;
testLine(entry,{x:entry.x+9*Math.sin(entry.yaw),z:entry.z-9*Math.cos(entry.yaw)},throughGarden);
console.log('Museum garden passed',islands.length,'beds, central paths and walk-in view.');

// The north door is part of the outdoor world. Check both directions with
// the same range of frame lengths allowed by the browser's simulation.
import {threshold,villageMotion,villageEntry} from '../client/world/villageEntry.js';
import {villageFront} from '../client/world/villageFront.js';
import {villageHall} from '../client/world/villageHall.js';
import {villageStairs} from '../client/world/villageStairs.js';
import {nakadori} from '../client/world/nakadori.js';
const noOp=()=>{};
const solids=[];
const kit=(x0,z0)=>({
 box:noOp,panel:noOp,quad:noOp,beam:noOp,paving:noOp,shade:noOp,door:noOp,display:noOp,planter:noOp,lathe:noOp,slab:noOp,
 surface:()=>({}),solid:(x,z,w,d)=>solids.push({x:x+x0,z:z+z0,w:w/2,d:d/2})
});
const lot={west:-41.76,east:42.108,north:-58.56,left:-2.0415,right:7.4415,laneX:2.7,A:-37.548};
for(const piece of [villageFront,villageEntry,villageHall,villageStairs])piece(kit(-164.5,313),lot);
nakadori(kit(-161.5,182),{north:-50.752,south:50.44,right:8.6505,east:43.076});
const pass=(x,z)=>clear(x,z)&&!solids.some(o=>Math.abs(x-o.x)<o.w+.278&&Math.abs(z-o.z)<o.d+.278);
assert(!pass(-141,254.4),'Vehicle entrance is scenery');
assert(!pass(-160,threshold.z),'Fixed glass does not open');
testLine(scenic.meiji.foot,{x:threshold.x,z:279},pass);
testLine({x:-141.3,z:235},{x:-141.3,z:229.5},pass);
assert(!pass(-141.3,228.8),'End of the vestibule');
for(const id of ['meiji','nakadori','startup','escalator','garage']){
 const {x,z}=scenic[id].foot;assert(pass(x,z));assert(!onRoad(x,z))
}
assert(scenic.startup.foot.z<scenic.escalator.foot.z);
// From the north passage, head west between the north escalator glass
// and the south bank of lift doors, then turn toward the atrium.
testLine({x:-166.3,z:272.69},{x:-176.98,z:272.69},pass);
for(const x of [-176.855,-174.765,-171.535,-169.445]){
 testLine({x,z:272.69},{x,z:274.19},pass);
 assert(!pass(x,274.93),'lift doors must face north');
 assert(!pass(x,270.20),'glazing along the escalators must stop walkers')
}
assert(!pass(-177.59,275),'no gap behind the lift bank');
testLine({x:-167.4,z:272.86},{x:-167.4,z:282.1},pass);
for(const dt of [.16,.1,1/30,1/60])for(const sign of [-1,1])for(const speed of [3.58,6.65]){
 const motion=villageMotion(new Scene()),x=threshold.x;
 assert(motion.blocked(x,threshold.z,.278));
 let z=threshold.z-sign*6.1;
 while((z-threshold.z)*sign<13.5){
  motion.update({x,z},{x,z:z-sign*5.9},dt);
  z+=dt*speed*sign;
  assert(!motion.blocked(x,z,.278),'Pass through at normal or running speed');
  if((z-threshold.z)*sign>1&&(z-threshold.z)*sign<5.9)assert(!motion.blocked(x,threshold.z,.278),'Camera clearance');
 }
 for(let i=0;i<2/dt;i++)motion.update({x,z},{x,z:z-sign*5.9},dt);
 assert(motion.blocked(x,threshold.z,.278),'Closes after passing');
 motion.update(threshold,null,0,true);
 assert(!motion.blocked(x,threshold.z,.278),'Restoring at the door');
}
console.log('Marunouchi 3rd Street passed: both entrances, sidelights, camera and automatic door.');

import {crossableArm} from '../client/world/realStreets.js';
const niju=nodes.find(n=>n.x===-219.2&&n.z===239.2);
assert.equal(niju.next.length,3);
for(const [other] of niju.next){
 const dz=(other.z-niju.z)/Math.hypot(other.z-niju.z,other.x-niju.x);
 assert.equal(crossableArm(niju,dz),other.x> -200)
}
