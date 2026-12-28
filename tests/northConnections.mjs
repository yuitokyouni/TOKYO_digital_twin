// One held-W return trip. No teleport, scene reload or waypoint button is used
// to pass a door, change floor, cross a gate or make a turn.
import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';
import {rooms} from '../scripts/plateau/equipment.mjs';
import {oazoFloor,jaFloor} from '../client/sim/northPassages.js';
import {railName} from '../client/sim/rail.js';
const data=rooms(2023);
for(const [id,delta] of [[603,oazoFloor(-371)-oazoFloor(-365)],[288,jaFloor(-251,-737)-jaFloor(-246,-737)]]){
 const heights=data[id].rings.flat().map(p=>p[2]);
 assert(Math.abs(Math.max(...heights)-Math.min(...heights)-Math.abs(delta))<.01);
}
assert(oazoFloor(-371)<oazoFloor(-365)&&jaFloor(-251,-737)>jaFloor(-246,-737));
assert.match(railName(118,-312),/オアゾ/);
assert.match(railName(-325,-722),/JAビル/);
function audit(assert){
 const start='stationNorthB1',mall='oazoB1',metro='tokyoOte';
 const switches=[],hz=60;
 let frames=0,metres=0;
 const check=(msg)=>msg+' '+[room.id,human.x,human.z];
 const p=()=>grid(room.id,human.x,human.z);
 const y=()=>footY(human.x,human.z)+(room.id===metro?4.7683:0);
 function step(yaw){
  const [x,z]=p(),h=y(),prev=room.id;
  camYaw=yaw;updateCamera(0,true);walk(1/hz);updateCamera(1/hz);updateUI();
  const [u,v]=p(),distance=Math.hypot(u-x,v-z);
  if(prev!==room.id)switches.push(room.id);
  assert(distance<pace/hz*1.16,check('plan jump'));
  assert(Math.abs(y()-h)<.05,check('height jump'));
  assert(!isBlocked(human.x,human.z,.278),check('blocked'));
  frames++;metres+=distance
 }
 function follow(x,z){
  const distance=()=>Math.hypot(x-human.x,z-human.z);
  const limit=Math.ceil(distance()*hz/pace)+35;
  const id=room.id,dir=Math.atan2(x-human.x,human.z-z);
  for(let i=0;distance()>pace/hz*.55;i++){
   assert(i<limit,check('stuck toward '+[x,z]));
   step(dir);assert.equal(room.id,id)
  }
 }
 function cross(dest,dir){
  for(let i=0;room.id!==dest;i++){
   assert(i<160,check('failed transition into '+dest));step(dir);
  }
 }
 enter(entrances[start],{x:100.5,z:-138.2,yaw:0});key.clear();key.add('KeyW');
 follow(100.5,-172);cross(mall,0);
 const gallery=[[0,1],[-2.68,-3],[-2.68,-13],[0,-21],[0,-32]];
 for(const a of gallery)follow(...a);
 cross(metro,0);
 const way=[
  [118,-254],[116.48,-282],[116.48,-375],[116.5,-382],[117,-390.9],[80,-392.8],
  [33,-393.5],[32.9,-388.4],[25,-388.4],[7,-389.1],[-3,-389.1],[-3,-411.5],[1,-411.5],[1,-500],
  [0,-502],[-1,-502],[-1,-523.5],[0,-523.5],[.15,-527],[-.65,-544],[-.65,-551],[2.5,-552],[2.5,-564],[-2.45,-568],[-2.45,-573],
  [-16,-573],[-52.3,-572.2],[-132,-569],[-182.5,-566.7],[-213.35,-566.7],
  [-213.35,-579],[-214.3,-603],[-218.5,-613],[-218.5,-653],[-229,-653],[-229,-736.35],
  [-253,-736.35],[-320,-736.35],[-320,-722],[-325.9,-722]
 ];
 // Inspect the actual new meshes at the replaced T09 end and both C2 joins.
 const ray=new T.Raycaster();
 for(const [x,z,dx,dz,n] of [[116.16,-354,0,-.32,107],[119.12,-363,0,-.24,43],
  [-213.4,-570,0,-.4,22],[-218.5,-653,-.18,0,56],[-229,-653,0,-.66,126],
  [-229,-736.2,-.3,0,300],[-245,-739.22,-.21,0,38],[-320,-736.2,0,.32,44]]){
  for(let i=0;i<n;i++){
   const a=x+dx*i,b=z+dz*i,h=footY(a,b);
   ray.set(new T.Vector3(a,h+1.46,b),new T.Vector3(0,-1,0));ray.far=2;
   const hit=ray.intersectObject(scene,true)[0];
   assert(Math.abs(hit?.point.y-h)<.2,'tread or floor missing at '+[a,b,h,hit?.point.y])
  }
 }
 for(const a of way)follow(...a);
 assert.match(locationName(),/JAビル/);
 for(const a of way.slice(0,-1).reverse())follow(...a);
 cross(mall,Math.PI);
 for(const a of [...gallery].reverse())follow(...a);
 follow(0,42);cross(start,Math.PI);follow(100.5,-138.2);
 assert.deepEqual(switches,[mall,metro,mall,start]);key.clear();
 return {frames,metres:Math.round(metres),switches}
}
console.log('Tokyo B1 → OAZO → T09 → C2b → JA round trip',await runProbe(audit,null,assert));
