import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';

// The direction board in the first reference photo reads 西改札. Starting
// inside that gate gives a right turn towards the tower, then a left uphill.
// Keep these estimates independent of the authored railPaths and tower links.
function photoRoute(assert){
 const gate=-7.46,shops=-4.35,gallery=.44;
 const route=[
  ['T09 West (inside)',-23.88,-378.85,gate],
  ['ticket lane',-23.88,-382.255,gate],['exit',-23.88,-385,gate],
  ['right from West Gate',-23.88,-389.38,gate],['tower fork',-8.5,-389.2,gate],
  ['stair foot',-7.4,-402,gate],['right at landing',-7.4,-413.2,shops],
  ['left towards plaza',3.6,-413.2,shops],['COSTA sign',3.6,-419.2,shops],
  ['turn into plaza',3.6,-468,shops],['escalator B',-5.2,-468,shops],
  ['B1 landing',-23,-468,gallery],['right along glass',-32,-468,gallery],
  ['north passage',-32,-480,gallery],['clinic side',-46,-480,gallery]
 ];
 location.hash='#oteWestEntry';viewFromLink();
 assert.equal(room.id,'tokyoOte');
 assert.deepEqual([human.x,human.z,footY(human.x,human.z)],route[0].slice(1));
 const hall=scene,dt=1/60,stride=pace*dt;
 hall.updateMatrixWorld(true);
 const meshes=hall.children.filter(child=>child!==person);
 const costa=hall.getObjectByName('COSTA COFFEE');
 assert(costa,'missing COSTA frontage');
 let sign;
 costa.traverse(m=>{if(m.material?.map?.name==='ote-bay-COSTA COFFEE')sign=m});
 assert(sign,'missing COSTA sign');
 const signCentre=new T.Box3().setFromObject(sign).getCenter(new T.Vector3());
 const round=n=>+n.toFixed(4),crossings=[],path=[];
 let frames=0,metres=0,maxStep=0,maxRise=0;
 key.add('KeyW');
 for(const [name,u,v,height] of [...route,...route.slice(0,-1).reverse()]){
  const distance=()=>Math.hypot(human.x-u,human.z-v);
  const limit=Math.ceil(distance()/stride)+10;
  camYaw=Math.atan2(u-human.x,human.z-v);updateCamera(0,true);
  for(let i=0;distance()>stride*.52;i++){
   const {x:a,z:b}=human,y=footY(a,b),before=room.id,yaw=camYaw;
   assert(i<limit,'blocked at '+[a,b]+' towards '+name);
   walk(dt);updateCamera(dt);updateUI();frames++;
   const {x,z}=human,foot=footY(x,z),step=Math.hypot(x-a,z-b),rise=Math.abs(foot-y);
   assert(step<=stride+.00001&&rise<=.05,'jump at '+[x,z,step,rise]);
   assert(scene===hall&&roomBlocks===hall.userData.railBlocks[room.id],'wrong collision layer');
   const eye=camera.position;
   assert(Math.hypot(eye.x-x,eye.y-foot-walkEye,eye.z-z)<1e-5,'camera moved away from player');
   assert(!isBlocked(x,z,.278),'blocked at '+[x,z]);
   assert.equal(room.id,x< -14.5&&z<=-467?'oteB1':'tokyoOte');
   const p=mapPosition(room,human,camYaw);
   assert(Math.hypot(p.x-x,p.z-z)<1e-5&&Math.cos(p.yaw-yaw)>.99999,'map or heading at '+[x,z]);
   if(before!==room.id)crossings.push(room.id);
   maxStep=Math.max(maxStep,step);maxRise=Math.max(maxRise,rise);metres+=step
  }
  const {x,z}=human,y=footY(x,z);
  assert(Math.abs(y-height)<.001,name+' floor height '+y);
  const eye=camera.position;
  const floor=new T.Raycaster(eye,new T.Vector3(0,-1,0),0,walkEye+.01).intersectObjects(meshes,true)[0];
  // Tactile strips can be 24 mm above the walking surface.
  assert(floor&&Math.abs(floor.point.y-y)<.026,name+' floor mesh');
  if(name==='COSTA sign'||name==='left towards plaza'){
   const toSign=signCentre.clone().sub(eye);
   assert(toSign.x>0&&toSign.x<3,'COSTA on right when heading north');
   if(name==='COSTA sign')assert(Math.abs(toSign.z)<1,'beside COSTA frontage');
   const first=new T.Raycaster(eye,toSign.normalize(),.02,9).intersectObjects(meshes,true)[0];
   assert(first?.object===sign,'obscured COSTA sign')
  }
  if(name==='right along glass'){
   // Check the B1 collision layer with a standing player's clearance. Keep
   // the through aisle and both ends of the window bench accessible.
   for(let z=-465.25;z<=-458.75;z+=.25){
    for(const x of [-34.5,-33.8,-33.4])assert(isBlocked(x,z,.278),'B1 furniture '+[x,z]);
    assert(!isBlocked(-33,z,.278),'narrow B1 aisle at '+z)
   }
   for(const z of [-466,-458])assert(!isBlocked(-34,z,.278),'blocked B1 bench end '+z)
  }
  path.push([name,round(x),round(z),round(y)])
 }
 key.clear();
 assert.deepEqual(crossings,['oteB1','tokyoOte']);
 return {frames,metres:round(metres),maxStep:round(maxStep),maxRise:round(maxRise),path}
}
const {path,...stats}=await runProbe(photoRoute,null,assert);
console.log('OOTEMORI West Gate → B2 → B1 and back',stats);
if(process.argv.includes('--path'))console.table(path.map(([name,x,z,y])=>({name,x,z,y})));
