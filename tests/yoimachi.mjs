import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';
import {yoiPaths,yoiViews,lobbyPoint} from '../client/sim/yoimachi.js';

// Follow both approaches with the generated handrails and door leaves in place.
function walkYoimachi(assert,paths,views,display){
 for(const name of Object.keys(views)){
  location.hash='#'+name;viewFromLink();
  assert.equal(room.id,'tokyoOte');
  assert(!isBlocked(human.x,human.z,.32),name);
  assert.deepEqual([human.x,human.z],views[name].slice(1,3));
  assert.match(railName(human.x,human.z),/C6a|パークビル|よいまち/)
 }
 assert.match(railName(human.x,human.z),/タリーズコーヒー/);
 // No shortcut into the counter, over the rails, or onto the 1F flight.
 for(const [x,z] of display)assert(isBlocked(x,z,.278),'escaped at '+[x,z]);
 let frames=0;
 for(const points of paths){
  const [x,z]=points[0];
  enter(entrances.tokyoOte,{x,z,yaw:-Math.PI/2});
  const start=footY(x,z),hz=60;
  key.clear();key.add('KeyW');
  for(const [u,v] of [...points.slice(1),...points.slice(0,-1).reverse()]){
   const distance=()=>Math.hypot(human.x-u,human.z-v),limit=Math.ceil(distance()*hz/pace)+35;
   camYaw=Math.atan2(u-human.x,human.z-v);updateCamera(0,true);
   for(let j=0;distance()>pace/hz*.52;j++){
    const {x,z}=human,y=footY(x,z);
    assert(j<limit,'blocked at '+[x,z]+' towards '+[u,v]);
    walk(1/hz);updateCamera(1/hz);updateUI();frames++;
    assert.equal(room.id,'tokyoOte');
    assert(Math.abs(footY(human.x,human.z)-y)<.05);
    assert(Math.hypot(human.x-x,human.z-z)<=pace/hz+.00001);
    assert(!isBlocked(human.x,human.z,.278))
   }
   if(u===-248.1&&v===-561.85)assert(Math.abs(footY(u,v)-start-3)<.01);
   if(v> -550)assert(Math.abs(footY(u,v)-start-6)<.01)
  }
  key.clear();assert.equal(footY(human.x,human.z),start)
 }
 return frames
}
const display=[[-242,-564.1],[-248.4,-555],lobbyPoint(6,-.4),lobbyPoint(4.5,4.1)];
console.log('C6a, Yoimachi and return frames',await runProbe(walkYoimachi,null,assert,yoiPaths,yoiViews,display));
