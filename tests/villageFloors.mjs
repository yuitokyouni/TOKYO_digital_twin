// Meiji Yasuda Village 1F / B1 / 3F: walk masks, links, belts, maps and the
// real game loop riding every escalator both ways. Run: node tests/villageFloors.mjs
import assert from 'node:assert/strict';
import * as V from '../client/world/villageLayout.js';
import {villageRooms,villageViews} from '../client/world/villageLevels.js';
import {streetLinks} from '../client/sim/links.js';
import {levels} from '../client/sim/scenes.js';
import {villageMap} from '../client/ui/villageMap.js';
import {grid} from '../client/sim/undergroundAtlas.js';
import {yasudaWing,yasudaFlight} from '../client/world/yasudaLink.js';
import {runProbe} from '../scripts/audit/continuity.mjs';
const {origin,lobby:L,express:E,seamX,seamE}=V;
const W=(u,v)=>({x:origin.x+u,z:origin.z+v});
const r=.278;

// --- Rooms are registered and every seam has its twin on the other floor.
for(const id of ['village1','villageB1','village3'])assert.equal(levels[id],villageRooms[id]);
for(const [id,room] of Object.entries(villageRooms))for(const link of room.links){
 if(link.remote)continue;
 if(link.seam){
  const twin=villageRooms[link.to].links.find(p=>p.seam&&p.to===id&&Math.abs(p.x-link.x)<1e-9&&Math.abs(p.z-link.z)<1e-9);
  assert(twin&&Math.abs(Math.atan2(Math.sin(twin.yaw-link.yaw-Math.PI),Math.cos(twin.yaw-link.yaw-Math.PI)))<1e-9,id+' seam without a reverse at '+[link.x,link.z]);
  assert.deepEqual(link.arrive.slice(0,2),[link.x,link.z]);
  continue
 }
 const street=streetLinks.find(p=>p.key===link.to);
 assert(street&&street.to===id,id+' threshold '+link.to+' has no street link');
 assert(Math.abs(street.x-link.x)<1e-9&&Math.abs(street.z-link.z)<1e-9&&Math.abs(street.width-link.width)<1e-9,'threshold moved: '+link.to);
 const [ax,az]=street.arrive;
 assert(room.contains(ax,az,r),'street arrival outside '+id+' at '+link.to)
}
for(const [id,[dest,x,z]] of Object.entries(villageViews))assert(villageRooms[dest].contains(x,z,r),'bookmark '+id+' off the floor');
// The B2 pair lives in two scenes. Each side's seam must project, through the
// underground atlas, onto the other side's seam within half a metre.
const remote=villageRooms.villageB1.links.filter(l=>l.remote);
assert.equal(remote.length,2);
for(const l of remote){
 const [ax,az]=l.arrive,[gx,gz]=grid('brickWay',ax,az);
 assert(Math.hypot(gx-l.x,gz-l.z)<.5,'B2 seam drifts from the B1 seam: '+Math.hypot(gx-l.x,gz-l.z));
 const twin=levels.brickWay.links.find(p=>p.remote&&Math.abs(p.x-ax)<1e-9&&Math.abs(p.z-az)<1e-9);
 assert(twin&&twin.to==='villageB1'&&Math.abs(twin.arrive[0]-l.x)<1e-9&&Math.abs(twin.arrive[1]-l.z)<1e-9,'B2 seam without its twin');
 assert(levels.brickWay.contains(ax-.5,az,r)&&villageRooms.villageB1.contains(l.x+.5,l.z,r),'seam landings blocked')
}
assert.deepEqual(levels.brickWay.belt(yasudaWing.x-60,yasudaWing.z+yasudaFlight.laneUp),[yasudaFlight.speed,0]);
assert.deepEqual(levels.brickWay.belt(yasudaWing.x-60,yasudaWing.z+yasudaFlight.laneDown),[-yasudaFlight.speed,0]);

// --- Floors: continuous along each lane, one storey between the combs.
function profile(room,v,from,to){
 let last=null;
 for(let u=from;u<=to+1e-9;u+=.05){
  const {x,z}=W(u,v);
  if(!room.contains(x,z,r))continue;
  const y=room.floor(x,z);
  if(last!==null)assert(Math.abs(y-last)<.11,room.label+' floor jumps at '+u+': '+last+' → '+y);
  last=y
 }
 return last
}
assert.equal(+profile(villageRooms.village1,L.laneN,-4.5,L.lip).toFixed(3),.207);
assert(Math.abs(villageRooms.villageB1.floor(W(L.end-.8,L.laneN).x,W(L.end-.8,L.laneN).z)-V.floorB1)<1e-9);
profile(villageRooms.village1,L.laneN,seamX,L.lip);profile(villageRooms.villageB1,L.laneN,L.end-1,seamX);
profile(villageRooms.village1,L.laneS,L.top,seamX);profile(villageRooms.villageB1,L.laneS,seamX,L.lip);
profile(villageRooms.village1,E.laneUp,seamE,E.foot);profile(villageRooms.village3,E.laneUp,E.head,seamE);
profile(villageRooms.villageB1,V.flightB.laneUp,V.seamB-.4,V.flightB.lip);
assert(Math.abs(villageRooms.villageB1.floor(W(V.flightB.start+.3,V.flightB.laneUp).x,W(V.flightB.start+.3,V.flightB.laneUp).z)-V.floorB1)<1e-9);
for(const lane of [L.laneN,L.laneS]){
 const a=villageRooms.village1.floor(W(seamX,lane).x,W(seamX,lane).z),b=villageRooms.villageB1.floor(W(seamX,lane).x,W(seamX,lane).z);
 assert(Math.abs(a-b)<1e-9,'seam height differs on lane '+lane)
}
assert(Math.abs(villageRooms.village1.floor(W(seamE,E.laneUp).x,W(seamE,E.laneUp).z)-villageRooms.village3.floor(W(seamE,E.laneUp).x,W(seamE,E.laneUp).z))<1e-9);
// Belts: the northern X lane descends west, the southern lane rises west; the
// express rises on its northern lane and returns on the southern one.
const belt=(room,u,v)=>room.belt(W(u,v).x,W(u,v).z);
assert.deepEqual(belt(villageRooms.village1,-7,L.laneN),[-V.beltSpeed,0]);
assert.deepEqual(belt(villageRooms.villageB1,-12,L.laneN),[-V.beltSpeed,0]);
assert.deepEqual(belt(villageRooms.villageB1,-7,L.laneS),[-V.beltSpeed,0]);
assert.deepEqual(belt(villageRooms.village1,25,E.laneUp),[-V.beltSpeed,0]);
assert.deepEqual(belt(villageRooms.village3,15,E.laneDown),[V.beltSpeed,0]);
assert.equal(belt(villageRooms.village1,-10,-40.5),null);
assert.equal(belt(villageRooms.village3,20,-10),null);
// Nobody walks under the upper half of a flight from the floor below, and
// the 2F flights stay closed on both floors.
assert(!villageRooms.villageB1.contains(W(-6.2,L.laneN).x,W(-6.2,L.laneN).z,r));
assert(!villageRooms.villageB1.contains(W(-13,L.laneS).x,W(-13,L.laneS).z,r));
assert(!villageRooms.village1.contains(W(-12,L.laneN).x,W(-12,L.laneN).z,r));
assert(!villageRooms.village1.contains(W(-7,L.laneS).x,W(-7,L.laneS).z,r));
// Street collision: the wells and the express flights are closed outdoors,
// the landings, the lift lobby and the comb plates are not.
assert(V.villageStreetBlocked(27,E.laneUp,r)&&V.villageStreetBlocked(30.7,E.laneDown,r));
assert(!V.villageStreetBlocked(-16.5,-40.5,r)&&!V.villageStreetBlocked(-3,-41.7,r)&&!V.villageStreetBlocked(31.3,E.laneUp,r)&&!V.villageStreetBlocked(22,E.laneUp,r));
assert(V.villageStreetBlocked(31,E.laneUp+.625,r)&&!V.villageStreetBlocked(31.4,E.laneUp,r));

// --- Connectivity on a 10 cm grid, per room, from its start point.
function reach(room,limits){
 const [x0,x1,z0,z1]=limits,key=(x,z)=>Math.round(x*10)*100000+Math.round(z*10);
 const start=W(...room.start.slice(0,2).map((n,i)=>n-(i?origin.z:origin.x)));
 const queue=[[start.x,start.z]],seen=new Set([key(start.x,start.z)]);
 assert(room.contains(start.x,start.z,r),room.label+' start blocked');
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i];
  for(const [x,z] of [[a+.1,b],[a-.1,b],[a,b+.1],[a,b-.1]]){
   if(x<x0||x>x1||z<z0||z>z1||seen.has(key(x,z))||!room.contains(x,z,r))continue;
   seen.add(key(x,z));queue.push([x,z])
  }
 }
 return p=>seen.has(key(p.x,p.z))
}
const b1=reach(villageRooms.villageB1,[origin.x-37,origin.x+40,origin.z-50,origin.z-25]);
for(const [u,v,what] of [[-15.9,L.laneN,'down flight landing'],[-4.0,L.laneS,'up flight comb'],[-15.6,-30.3,'Century Court doors'],[-1.2,-28.2,'restrooms'],[9.5,-39.5,'corridor'],[33,-39.5,'east end'],[29.1,-38.0,'B2 stair head'],[-23.5,V.flightB.laneDown,'B2 escalator comb'],[-33,-30.6,'west hall nook']])
 assert(b1(W(u,v)),'B1 cannot reach '+what);
const f3=reach(villageRooms.village3,[origin.x,origin.x+40,origin.z-25,origin.z+6]);
for(const [u,v,what] of [[8.9,-16.1,'door'],[9.3,E.laneDown,'down lane comb'],[7,-18.3,'landing'],[18,-11,'lounge'],[31.4,-5.8,'Lawson doorway'],[31.4,-11.7,'café doorway'],[8,-11.6,'clinic door'],[19,-4.4,'gate line']])
 assert(f3(W(u,v)),'3F cannot reach '+what);
assert(!f3(W(19,-2.5)),'3F gate line should stop the walk');
const f1=reach(villageRooms.village1,[origin.x-20,origin.x+8,origin.z-48,origin.z-36]);
for(const [u,v,what] of [[-4.6,L.laneN,'down comb'],[-15.0,L.laneS,'up flight exit'],[-16.9,-40.5,'west pocket'],[-5.5,-39.6,'lift doors'],[-2.9,L.S-.2,'opening to the atrium']])
 assert(f1(W(u,v)),'1F cannot reach '+what);

// --- The B2 pair in the Park Building scene is driven by the shared animator
// and stays apart from the Keiyo belts, which keep their own key and count.
{
 const T=await import('../client/lib/three.js');
 const {stackStation}=await import('../client/world/southDistrict.js');
 const {escalatorMotion}=await import('../client/world/villageFloors.js');
 // The continuity harness already provides the stub document the builders need.
 const scene=new T.Scene();stackStation(scene)('brickWay');
 const lanes=[];scene.traverse(o=>{if(o.material?.userData?.escalator)lanes.push(o)});
 assert.equal(lanes.length,2,'B2 pair should be the only village-style escalators in the station stack');
 const before=lanes.map(o=>o.geometry.attributes.position.array.slice());
 const animate=escalatorMotion(scene,V.beltSpeed);animate(.37);
 lanes.forEach((o,i)=>{
  const now=o.geometry.attributes.position.array;
  let moved=0;for(let j=0;j<now.length;j+=3)if(Math.abs(now[j]-before[i][j])>1e-6)moved++;
  assert(moved>now.length/6,'B2 treads did not move');
  for(let j=0;j<now.length;j+=3)assert(Number.isFinite(now[j])&&Number.isFinite(now[j+1]),'tread vertex is not finite')
 })
}

// --- Menu diagrams draw for every floor with a stub context.
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({canvas:{width:750,height:950},createLinearGradient:gradient,createRadialGradient:gradient,measureText:s=>({width:s.length*12})},{get:(o,k)=>k in o?o[k]:noop});
for(const [id,[dest,x,z,yaw]] of Object.entries(villageViews))villageMap(ctx,{id:dest,level:villageRooms[dest]},{x,z},yaw);

// --- Real game loop: ride down, back up, out to the street, up to 3F and down.
function rideVillage(assert){
 const hz=60,dt=1/hz;
 const ox=-164.5,oz=313,u=()=>human.x-ox,v=()=>human.z-oz;
 let frames=0;
 function hold(until,limit,what){
  const trail=[];let stuck=0;
  key.clear();key.add('KeyW');
  for(let i=0;i<limit;i++){
   const before={x:human.x,z:human.z,room:room?.id||'street',y:footY(human.x,human.z)};
   walk(dt);updateCamera(dt);updateUI();frames++;
   const after=room?.id||'street';
   // A seam into another scene changes the coordinate frame; the walker's
   // step is only comparable while the scene stays the same.
   const step=after===before.room?Math.hypot(human.x-before.x,human.z-before.z):pace/hz;
   assert(step<=(pace+.62)/hz+1e-6,what+': jumped '+step+' m at '+[u().toFixed(2),v().toFixed(2)]);
   assert(!isBlocked(human.x,human.z,.278),what+': inside an obstacle at '+[u().toFixed(2),v().toFixed(2)]);
   if(after!==before.room)trail.push(after);
   if(step<1e-6)stuck++;else stuck=0;
   assert(stuck<12,what+': stalled at '+[u().toFixed(2),v().toFixed(2)]+' in '+after);
   if(until())break
  }
  key.clear();
  assert(until(),what+': target not reached, at '+[u().toFixed(2),v().toFixed(2)]+' in '+(room?.id||'street'));
  return trail
 }
 const face=yaw=>{camYaw=yaw;updateCamera(0,true);updateUI()};
 const H=Math.PI/2,PI=Math.PI;
 // Down the northern lane of the X into B1.
 location.hash='#yasudaDown';viewFromLink();
 assert.equal(room.id,'village1');
 const topY=footY(human.x,human.z);
 let trail=hold(()=>room?.id==='villageB1'&&u()<-16.4,900,'down to B1');
 assert.deepEqual(trail,['villageB1']);
 assert(Math.abs(footY(human.x,human.z)+4.888)<1e-6&&topY>0,'did not arrive on the B1 floor');
 const save=snapshot();restore(save);assert.equal(room.id,'villageB1');
 // Around the hall to the foot of the southern lane, then up to 1F.
 face(PI);hold(()=>v()>-40.3,300,'B1 south');
 face(H);hold(()=>u()>-3.9,900,'B1 east');
 face(0);hold(()=>v()<L_laneS()+.02,300,'B1 to the up comb');
 face(-H);trail=hold(()=>room?.id==='village1'&&u()<-16.6,900,'up to 1F');
 assert.deepEqual(trail,['village1']);
 assert(Math.abs(footY(human.x,human.z)-.207)<1e-6,'did not arrive on the 1F floor');
 // Out through the lift lobby into the passage, and back in.
 face(PI);hold(()=>v()>-40.6,300,'1F south');
 face(H);trail=hold(()=>!room&&u()>-.5,900,'out to the passage');
 assert.deepEqual(trail,['street']);
 assert(Math.abs(footY(human.x,human.z)-.207)<1e-6);
 face(-H);trail=hold(()=>room?.id==='village1'&&u()<-6,500,'back into the lobby');
 assert.deepEqual(trail,['village1']);
 // Street side of the express foot, up to the 3F lobby.
 location.hash='#villageExpress';viewFromLink();
 assert.equal(room,null);
 trail=hold(()=>room?.id==='village3'&&u()<8.95,1500,'up to 3F');
 assert.deepEqual(trail,['village1','village3']);
 assert(Math.abs(footY(human.x,human.z)-10.45)<1e-6,'did not arrive on the 3F landing');
 face(PI);hold(()=>v()>-9,600,'into the office lobby');
 assert.equal(room.id,'village3');
 // Down the southern lane and out to the atrium floor.
 location.hash='#yasuda3FDown';viewFromLink();
 assert.equal(room.id,'village3');
 trail=hold(()=>!room&&u()>31.3,1500,'down to the atrium');
 assert.deepEqual(trail,['village1','street']);
 assert(Math.abs(footY(human.x,human.z)-.207)<1e-6);
 // From the B1 west hall down to B2 (Park Building scene), into the
 // passage, and back up the northern lane into B1.
 const bx=()=>human.x+90,bz=()=>human.z+43.3;
 location.hash='#yasudaB1West';viewFromLink();
 assert.equal(room.id,'villageB1');
 face(PI);hold(()=>v()>-32.71,200,'to the down lane');
 face(-H);trail=hold(()=>room?.id==='brickWay'&&bx()< -61.6,900,'down to B2');
 assert.deepEqual(trail,['brickWay']);
 assert(Math.abs(footY(human.x,human.z)-.24)<1e-6,'did not arrive on the B2 floor');
 const b2=snapshot();assert.equal(b2.room,'yasudaB2');restore(b2);assert.equal(room.id,'brickWay');
 face(0);hold(()=>bz()<2.5,300,'B2 out to the passage');
 face(PI);hold(()=>bz()>4.08,300,'B2 to the up lane');
 face(H);trail=hold(()=>room?.id==='villageB1'&&u()>-23.6,900,'up to B1');
 assert.deepEqual(trail,['villageB1']);
 assert(Math.abs(footY(human.x,human.z)+4.888)<1e-6,'did not arrive on the B1 floor');
 return {frames};
 function L_laneS(){return -44.29+.73}
}
const report=await runProbe(rideVillage,null,assert);
console.log('Meiji Yasuda Village: masks, seams, belts, maps and',report.frames,'frames of escalator rides passed');
