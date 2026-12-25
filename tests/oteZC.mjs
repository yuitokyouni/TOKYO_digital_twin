import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';

// Use actual bookmarks, generated obstacles, floor, camera and walking code.
function passage(assert){
 location.hash='#oteZC';viewFromLink();
 const id='oteZC',level=levels[id],{start}=level;
 assert.equal(room.id,id);assert.equal(room.level,level);
 assert(!scenes.sceneGroups.rail.has(id));
 assert.deepEqual(level.links,[]);
 assert.deepEqual([human.x,human.z,camYaw],start.slice(0,3));
 if(start.length>3)assert.equal(camPitch,-start[3]);
 assert(!isBlocked(human.x,human.z,.278));
 assert(hasPlan(room));assert.equal(mapPosition(room,human,camYaw),null);

 // Local east and south point right and down on the plan. The player must
 // remain on the sheet for both landings in all viewing directions.
 const calls=[],ctx=new Proxy({},{get:(o,k)=>o[k]??((...args)=>{
  if(k==='translate'||k==='rotate')calls.push([k,...args])
 })});
 const canvas={width:750,height:950,getContext:()=>ctx};
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const markers=[[-16,0],[19,0],[-16,21]].map(([x,z])=>{
   calls.length=0;indoorMap(canvas,room,{x,z},yaw);
   const [[,u,v],[,angle]]=calls;
   assert(u>30&&u<720&&v>130&&v<830);assert.equal(angle,yaw);
   return [u,v]
  });
  const [[a,b],[c,d],[e,f]]=markers;
  assert(a<c&&b===d&&a===e&&f>b)
 }

 // Follow the tactile strip up both flights, pass the two posts to the
 // left, then retrace the route without changing levels or teleporting.
 const path=[[19,.46],[-.95,.46],[-.95,2.08],[-15.67,2.08],[-15.67,21]];
 location.hash='#in/oteZC/19/0.46/-1.5708/0.04';viewFromLink();
 assert.deepEqual([human.x,human.z],path[0]);
 assert.match(shareHash(),/^#in\/oteZC\//);
 assert(isBlocked(-8,0,.278)&&isBlocked(-2,0,.278));
 assert(isBlocked(20,.46,.278)&&isBlocked(-16,22,.278));
 const lowerHeight=footY(human.x,human.z),hz=60;
 let frames=0;
 key.add('KeyW');
 for(const [u,v] of [...path.slice(1),...path.slice(0,-1).reverse()]){
  const gap=()=>Math.hypot(u-human.x,v-human.z),limit=Math.ceil(gap()*hz/pace)+50;
  camYaw=Math.atan2(u-human.x,human.z-v);updateCamera(0,true);
  for(let i=0;gap()>pace/hz*.52;i++){
   const {x,z}=human,y=footY(x,z);
   assert(i<limit,'blocked at '+[x,z]+' toward '+[u,v]);
   walk(1/hz);updateCamera(1/hz);updateUI();frames++;
   assert.equal(room.id,id);assert(!isBlocked(human.x,human.z,.278));
   assert(Math.hypot(x-human.x,z-human.z)<=pace/hz+.00001);
   assert(Math.abs(footY(human.x,human.z)-y)<.05)
  }
  if(v===21)assert(footY(human.x,human.z)>lowerHeight+9)
 }
 key.clear();
 assert.equal(footY(human.x,human.z),lowerHeight);
 return frames
}
console.log('Otemachi Z08–C11 local bookmark, map and return walk passed, frames:',await runProbe(passage,null,assert));

// Verify that the arcade and staircase are separate from the local
// Z08 transfer and can both be reached from the public M18 concourse.
function arcade(assert){
 location.hash='#oteStarbucks';viewFromLink();
 assert.equal(room.id,'tokyoOte');
 const path=[[human.x,human.z],[-5.5,-551.65],[-5.5,-556.3],[-21.8,-556.3],
  [-5.5,-556.3],[-5.5,-551.65],[-14.8,-551.65],[-5.5,-551.65],[human.x,human.z]];
 const y0=footY(human.x,human.z),hz=60;
 let frames=0;key.add('KeyW');
 for(const [u,v] of path.slice(1)){
  const gap=()=>Math.hypot(u-human.x,v-human.z),limit=Math.ceil(gap()*hz/pace)+40;
  camYaw=Math.atan2(u-human.x,human.z-v);updateCamera(0,true);
  for(let k=0;gap()>pace/hz*.52;k++){
   assert(k<limit,'blocked at '+[human.x,human.z]+' toward '+[u,v]);
   const y=footY(human.x,human.z);
   walk(1/hz);updateCamera(1/hz);frames++;
   assert.equal(room.id,'tokyoOte');assert(!isBlocked(human.x,human.z,.278));
   assert(Math.abs(footY(human.x,human.z)-y)<.05)
  }
  assert(Math.abs(footY(human.x,human.z)-y0-(u===-14.8?3.06:0))<.01)
 }
 key.clear();return frames
}
console.log('M18–Z08 public landing, B2 aisle and stair return passed, frames:',await runProbe(arcade,null,assert));
