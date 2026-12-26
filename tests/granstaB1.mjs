// Gransta Tokyo B1: walk mask, seams, belts, gate lines, the menu map and
// the real game loop riding both escalator pairs and walking through both
// gates. Run: node --expose-gc tests/granstaB1.mjs
import assert from 'node:assert/strict';
import * as G from '../client/world/granstaLayout.js';
import {granstaRooms,granstaViews,granstaName} from '../client/world/granstaLevels.js';
import {levels} from '../client/sim/scenes.js';
import {granstaMap} from '../client/ui/granstaMap.js';
import {grid} from '../client/sim/undergroundAtlas.js';
import {runProbe} from '../scripts/audit/continuity.mjs';
const r=.278,H=Math.PI/2,room=granstaRooms.granstaB1;
assert.equal(levels.granstaB1,room);
for(const [id,[dest,x,z]] of Object.entries(granstaViews))assert(levels[dest].contains(x,z,r),'bookmark '+id+' off the floor');
for(const [x,z,name] of [[140,76.5,'デリゾーン'],[195,40,'スイーツ通路'],[153,-43,'スクエア ゼロ'],[151,-116.88,'丸の内地下北口']])
 assert(granstaName(x,z).endsWith(name),'name at '+[x,z]+': '+granstaName(x,z));

// --- One connected floor: flood fill at half-metre steps from the start.
{
 const key=(x,z)=>x.toFixed(1)+','+z.toFixed(1),seen=new Set([key(110,76.5)]),q=[[110,76.5]];
 while(q.length){
  const [x,z]=q.pop();
  for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
   const X=x+dx,Z=z+dz,k=key(X,Z);
   if(seen.has(k)||!room.contains(X,Z,r))continue;
   seen.add(k);q.push([X,Z])
  }
 }
 for(const [x,z] of [[186,77],[195,40],[164,-36.5],[186,-35.5],[153.5,-80],[150,-116.5],[148.5,-117]])
  assert(seen.has(key(x,z)),'not reachable from the start: '+[x,z]);
 assert(seen.size>12000,'floor too small: '+seen.size)
}

// --- Seams: a twin at the same point with the opposite heading, and both
// landings walkable half a metre past the line.
const seams=room.links.filter(l=>l.seam);
assert.equal(seams.length,5);
for(const l of seams){
 const other=levels[l.to],[ax,az]=l.arrive;
 const twin=other.links.find(p=>p.seam&&p.to==='granstaB1'&&Math.abs(p.x-ax)<1e-9&&Math.abs(p.z-az)<1e-9);
 assert(twin,'seam to '+l.to+' without a twin at '+[ax,az]);
 assert(Math.abs(Math.atan2(Math.sin(twin.yaw-l.yaw-Math.PI),Math.cos(twin.yaw-l.yaw-Math.PI)))<1e-9,'twin heading: '+l.to);
 assert(Math.abs(twin.arrive[0]-l.x)<1e-9&&Math.abs(twin.arrive[1]-l.z)<1e-9,'twin arrival: '+l.to);
 if(!l.remote)assert.deepEqual([ax,az],[l.x,l.z]);
 const u=Math.sin(l.yaw),v=Math.cos(l.yaw);
 assert(room.contains(l.x-u*.5,l.z+v*.5,r),'landing blocked on the B1 side: '+l.to);
 assert(other.contains(ax+u*.5,az-v*.5,r),'landing blocked in '+l.to)
}
// The west seam projects, through the underground atlas, onto the same
// street-grid point as the B1 side within a metre and a half.
{
 const west=seams.find(l=>l.to==='tokyoB1'),[gx,gz]=grid('tokyoB1',west.arrive[0],west.arrive[1]);
 assert(Math.hypot(gx-west.x,gz-west.z)<1.5,'west seam drifts: '+Math.hypot(gx-west.x,gz-west.z))
}
// The north gate is a hub door: the hub carries the step through on the same grid point.
{
 const door=levels.stationNorthB1.links.find(p=>p.to==='granstaB1'),back=room.links.find(p=>p.to==='stationNorthB1');
 assert(door&&back&&Math.abs(door.x-back.x)<1e-9&&Math.abs(door.z-back.z)<1e-9&&Math.abs(door.yaw-H)<1e-9&&Math.abs(back.yaw+H)<1e-9,'north gate doors differ')
}

// --- Floors: continuous along each lane on both sides, one storey between
// the combs, equal at the seam. Belts carry down on the down lane only.
const C=G.wells.central,S=G.wells.south,toS=(x,z)=>[x-G.southGrid.x,z-G.southGrid.z];
function profile(level,lane,from,to,local=(x,z)=>[x,z]){
 let last=null;
 for(let x=from;x<=to+1e-9;x+=.05){
  const [X,Z]=local(x,lane);
  if(!level.contains(X,Z,r))continue;
  const y=level.floor(X,Z);
  if(last!==null)assert(Math.abs(y-last)<.11,level.label+' floor jumps at '+x.toFixed(2)+': '+last+' → '+y);
  last=y
 }
 return last
}
for(const lane of [C.laneDown,C.laneUp]){
 profile(room,lane,C.seam-G.overlap,C.bottom+1);profile(levels.stationConcourse,lane,C.top-1,C.seam+G.overlap);
 assert(Math.abs(room.floor(C.seam,lane)-levels.stationConcourse.floor(C.seam,lane))<1e-9,'central seam height differs')
}
for(const lane of [S.laneDown,S.laneUp]){
 profile(room,lane,S.seam-G.overlap,S.bottom+1);profile(levels.jrSouth,lane,S.top-1,S.seam+G.overlap,toS);
 assert(Math.abs(room.floor(S.seam,lane)-levels.jrSouth.floor(...toS(S.seam,lane)))<1e-9,'south seam height differs')
}
assert.equal(room.floor(C.bottom+.5,C.laneUp),G.yB1);assert.equal(levels.stationConcourse.floor(C.top-.5,C.laneUp),0);
assert.equal(room.floor(S.bottom+.5,S.laneDown),G.yB1);assert.equal(levels.jrSouth.floor(...toS(S.top-.5,S.laneDown)),0);
assert.deepEqual(room.belt(C.bottom-1,C.laneDown),[G.beltSpeed,0]);assert.deepEqual(room.belt(C.bottom-1,C.laneUp),[-G.beltSpeed,0]);
assert.deepEqual(levels.stationConcourse.belt(C.top+1,C.laneUp),[-G.beltSpeed,0]);
assert.deepEqual(levels.jrSouth.belt(...toS(S.top+1,S.laneDown)),[G.beltSpeed,0]);
assert(!room.belt(150,76.5)&&!levels.stationConcourse.belt(160,C.c)&&!levels.jrSouth.belt(10,-18));
// The 1F rooms keep only the upper half of each well walkable, B1 the lower half.
assert(levels.stationConcourse.contains(C.top+1,C.laneUp,r)&&!levels.stationConcourse.contains(C.bottom-1,C.laneUp,r)&&!levels.stationConcourse.contains(C.top+1,C.c,r));
assert(room.contains(C.bottom-1,C.laneUp,r)&&!room.contains(C.top+1,C.laneUp,r)&&!room.contains(C.bottom-1,C.c,r));
assert(levels.jrSouth.contains(...toS(S.top+1,S.laneUp),r)&&!levels.jrSouth.contains(...toS(S.bottom-1,S.laneUp),r));
assert(room.contains(S.bottom-1,S.laneDown,r)&&!room.contains(S.top+1,S.laneDown,r));

// --- Gate lines: the axis aisle is open, the machines are not; closed gates are solid.
for(const g of Object.values(G.gates)){
 assert.equal(room.contains(g.x,g.z,r),g.open,g.name+' aisle');
 assert(!room.contains(g.x,g.z+G.gateAisle+.6,r)&&!room.contains(g.x,g.z-G.gateAisle-.6,r),g.name+' machines walkable')
}

// --- The menu map draws every frame without throwing and shows floor.
{
 const {createCanvas}=await import('@napi-rs/canvas');
 for(const [x,z] of [[140,76.5],[195,20],[164,-36.26],[153.5,-100]]){
  const can=createCanvas(750,950),c=can.getContext('2d');
  granstaMap(c,{id:'granstaB1',level:room},{x,z},H);
  const d=c.getImageData(0,0,750,950).data;let floor=0;
  for(let i=0;i<d.length;i+=16)if(d[i]===0x46&&d[i+1]===0x65&&d[i+2]===0x76)floor++;
  assert(floor>1500,'map at '+[x,z]+' shows little floor: '+floor)
 }
}

// --- The game loop: ride both pairs both ways, walk through both gates.
const P={yB1:G.yB1,south:S,southLocal:G.southWellLocal,southGrid:G.southGrid,central:C,north:G.north};
const report=await runProbe(ride,null,assert,P);
console.log('Gransta Tokyo B1: mask, seams, belts, gates, map and',report.frames,'frames of escalator rides and gate crossings passed');
function ride(assert,P){
 const hz=60,dt=1/hz,H=Math.PI/2,PI=Math.PI;
 let frames=0;
 function hold(until,limit,what){
  const trail=[];let stuck=0;
  key.clear();key.add('KeyW');
  for(let i=0;i<limit;i++){
   const before={x:human.x,z:human.z,room:room?.id||'street'};
   walk(dt);updateCamera(dt);updateUI();frames++;
   const after=room?.id||'street';
   const step=after===before.room?Math.hypot(human.x-before.x,human.z-before.z):pace/hz;
   assert(step<=(pace+.62)/hz+1e-6,what+': jumped '+step+' m at '+[human.x.toFixed(2),human.z.toFixed(2)]);
   assert(!isBlocked(human.x,human.z,.278),what+': inside an obstacle at '+[human.x.toFixed(2),human.z.toFixed(2)]+' in '+after);
   if(after!==before.room)trail.push(after);
   if(step<1e-6)stuck++;else stuck=0;
   assert(stuck<12,what+': stalled at '+[human.x.toFixed(2),human.z.toFixed(2)]+' in '+after);
   if(until())break
  }
  key.clear();
  assert(until(),what+': target not reached, at '+[human.x.toFixed(2),human.z.toFixed(2)]+' in '+(room?.id||'street'));
  return trail
 }
 const face=yaw=>{camYaw=yaw;updateCamera(0,true);updateUI()};
 const level=()=>footY(human.x,human.z);
 // Deli zone to the Silver Bell, then up the south pair to the 1F south passage.
 location.hash='#granstaGate';viewFromLink();
 assert.equal(room.id,'granstaB1');assert(Math.abs(level()-P.yB1)<1e-6,'start off the B1 floor');
 face(H);hold(()=>human.x>186.5,4500,'east to the Silver Bell');
 face(PI);hold(()=>human.z>P.south.laneUp-.02,400,'to the up lane');
 face(-H);let trail=hold(()=>room?.id==='jrSouth'&&human.x<P.south.top-P.southGrid.x-1.5,1500,'up to the south passage');
 assert.deepEqual(trail,['jrSouth']);assert(Math.abs(level())<1e-6,'did not arrive on the 1F floor');
 face(PI);hold(()=>human.z>P.southLocal.laneDown-.02,300,'to the down lane');
 face(H);trail=hold(()=>room?.id==='granstaB1'&&human.x>P.south.bottom+1.3,1500,'down to the deli zone');
 assert.deepEqual(trail,['granstaB1']);assert(Math.abs(level()-P.yB1)<1e-6,'did not arrive on the B1 floor');
 // North through the sweets passage to Square Zero, up the central pair.
 face(0);hold(()=>human.z<77.2,400,'to the hall axis');
 face(H);hold(()=>human.x>195,900,'to the Silver Bell');
 face(0);hold(()=>human.z<P.central.laneUp+.02,6500,'north to Square Zero');
 face(-H);trail=hold(()=>room?.id==='stationConcourse'&&human.x<P.central.top-1.5,1500,'up to the central passage');
 assert.deepEqual(trail,['stationConcourse']);assert(Math.abs(level())<1e-6,'did not arrive on the 1F floor');
 face(PI);hold(()=>human.z>P.central.laneDown-.02,300,'to the down lane');
 face(H);trail=hold(()=>room?.id==='granstaB1'&&human.x>P.central.bottom+1.3,1500,'down to Square Zero');
 assert.deepEqual(trail,['granstaB1']);assert(Math.abs(level()-P.yB1)<1e-6,'did not arrive on the B1 floor');
 // Out through the Marunouchi Underground North Gate and back in.
 face(0);hold(()=>human.z<-43,600,'to the north wall');
 face(-H);hold(()=>human.x<153.5,2200,'west to the link');
 face(0);hold(()=>human.z<P.north+.02,4500,'north to the gate hall');
 face(-H);trail=hold(()=>room?.id==='stationNorthB1'&&human.x<146.5,600,'out through the north gate');
 assert.deepEqual(trail,['stationNorthB1']);
 face(H);trail=hold(()=>room?.id==='granstaB1'&&human.x>150.5,600,'back in through the north gate');
 assert.deepEqual(trail,['granstaB1']);
 // West end: into the Marunouchi Underground Central Gate hall and back.
 location.hash='#granstaGate';viewFromLink();
 face(-H);trail=hold(()=>room?.id==='tokyoB1'&&human.x<51,600,'west into the central gate hall');
 assert.deepEqual(trail,['tokyoB1']);
 face(H);trail=hold(()=>room?.id==='granstaB1'&&human.x>109.5,600,'east back into Gransta');
 assert.deepEqual(trail,['granstaB1']);
 return {frames}
}
