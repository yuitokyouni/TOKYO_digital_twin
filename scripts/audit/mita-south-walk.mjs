// I09 to C10 via the unpaid B1 passage. Run in a fresh Node process:
// node --expose-gc scripts/audit/mita-south-walk.mjs [--mobile]
import assert from 'node:assert/strict';
import {runProbe} from './continuity.mjs';

const handheld=process.argv.includes('--mobile');
location.search=handheld?'?quality=mobile':'?quality=desktop';
if(handheld)globalThis.matchMedia=q=>({matches:q==='(pointer:coarse)'});

// Embedded in game.js by runProbe. Fixed checkpoints are independent of the
// authored landings. Only the initial point of each trial is set directly.
function walkMita(assert,handheld){
 assert.equal(mobile,handheld);
 camera.aspect=handheld?390/844:16/9;
 camera.updateProjectionMatrix();
 const hz=60,dt=1/hz,rail='tokyoOte',metro='niju3',radius=.278;
 // Report heights relative to the floor. Scene-local origins are not
 // survey elevations and must not be interpreted as a 4 m stair.
 const sample=()=>{
  const {x,z}=human,p=mapPosition(room,human,camYaw);
  assert(!isBlocked(x,z,radius),'Obstacle at '+[room.id,x,z]);
  assert(p&&[p.x,p.z,p.yaw].every(Number.isFinite),'Missing map position');
  return {id:room.id,x,z,p,yaw:camYaw,pitch:camera.rotation.x,
   eye:camera.position.y-footY(x,z),v:human.v}
 };
 let frames=0,metres=0,steps=0,maxMapStep=0,maxArrow=0,rays=0;
 const section=[];
 function tick(){
  const b=sample();
  walk(dt);updateCamera(dt);updateUI();frames++;
  const a=sample();
  assert(key.has('KeyW'),'Lost forward input');
  const flip=a.id!==b.id;
  if(flip){
   const mapStep=distance(a.p,b.p),angle=Math.abs(angleDiff(a.p.yaw,b.p.yaw));
   assert(Math.abs(angleDiff(a.yaw,b.yaw))<1e-5&&Math.abs(a.pitch-b.pitch)<.01,'Camera reset');
   assert(Math.abs(a.eye-1.58)<.001&&Math.abs(a.eye-b.eye)<.001,'Eye height changed');
   assert(a.v>=b.v-1e-6,'Speed reset at link');
   assert(Math.abs(mapStep-a.v*dt)<.002,'Map jumped '+mapStep+' m');
   assert(angle<.01,'Map arrow turned '+angle+' rad');
   const centre=a.id===rail?-209:0;
   for(const side of [-1,1])
    assert(isBlocked(centre+side*3.1,a.z,radius),'Open wall at '+[a.id,side,a.z]);
   maxMapStep=Math.max(maxMapStep,mapStep);
   maxArrow=Math.max(maxArrow,angle);
   steps++;
  }
  const step=flip?distance(a.p,b.p):distance(a,b);
  assert(step>0&&step<=pace*dt+.002,'Bad stride at '+[a.id,a.x,a.z,step]);
  metres+=step;
  return a
 }
 function face(yaw){
  camYaw=yaw;updateCamera(0,true);key.clear();key.add('KeyW')
 }
 function go(id,x,z){
  assert.equal(room.id,id);
  const target={x,z},limit=Math.ceil(distance(human,target)*hz/pace)+30;
  face(Math.atan2(x-human.x,human.z-z));
  for(let i=0;distance(human,target)>pace*dt*.52;i++){
   assert(i<limit,'Missed '+[id,x,z]);assert.equal(tick().id,id)
  }
 }
 function cross(south){
  const from=south?rail:room.id,to=south?metro:rail;
  const lane=human.x+(south?209:0);
  tiltBy(south?.12:-.12);face(south?Math.PI:0);
  let after=0;
  for(let i=0;after<90;i++){
   assert(i<350,'Missed threshold from '+from);
   const a=tick();
   if(a.id===to)after++;
   else assert(a.id===from&&!after,'Immediate re-entry from '+to);
   const offset=a.x+(a.id===rail?209:0);
   assert(Math.abs(offset-lane)<1e-5,'Lost lane '+lane);
  }
 }
 function sight(south){
  // Include noncolliding triangles at and beyond the junction. A board
  // over the walking line has to clear the head, not just the camera.
  scene.updateMatrixWorld(true);
  const objects=scene.children.filter(o=>o!==person);
  const [x,z]=south?[-209,-126.7]:[0,-390];
  const direction=new T.Vector3(0,0,south?1:-1);
  for(const lane of [-1.4,0,1.4])for(const h of [1.2,1.58,1.95]){
   const origin=new T.Vector3(x+lane,footY(x+lane,z)+h,z);
   const ray=new T.Raycaster(origin,direction,.001,south?11:16);
   const [hit]=ray.intersectObjects(objects,true);
   assert(!hit,'Sightline obstructed from '+[x+lane,z,h]+' at '+hit?.distance);
   rays++
  }
  // The neighbouring scene is drawn on both sides. Compare the floor,
  // ceiling and walls by sampling the same sections in both local frames.
  const seam=south?-122.3:-399.2,eye=footY(x,seam)+1.58;
  let i=0;
  for(const dz of [-6,-1,-.05,.05,.68,.72,1,6]){
   for(const lane of [-2.65,0,2.65]){
    const origin=new T.Vector3(x+lane,eye,seam+dz);
    const dirs=lane?[ [0,1],[0,-1] ]:[ [0,1],[0,-1],[1,0],[-1,0] ];
    for(const [u,v] of dirs){
     const ray=new T.Raycaster(origin,new T.Vector3(u,v,0),.001,10);
     const [hit]=ray.intersectObjects(objects,true);
     assert(hit,'Gap in passage at '+[room.id,dz,lane,u,v]);
     if(south)section.push(hit.distance);
     else assert(Math.abs(section[i++]-hit.distance)<.002,'Discontinuous passage at '+[dz,lane,u,v])
    }
   }
  }
 }
 location.hash='#oteMita';viewFromLink();
 assert.equal(room.id,rail);
 assert.match(locationName(),/I09|三田線/);
 const start=[human.x,human.z];
 const publicWay=[[-213,-356.5],[-214.7,-339],[-215.45,-318],[-214.4,-269],
  [-213.9,-253],[-214.7,-238],[-214.7,-187],[-210,-178],[-209,-159],[-208.45,-126.7]];
 for(const p of publicWay)go(rail,...p);
 assert.match(locationName(),/行幸/);
 sight(true);
 cross(true);
 go(metro,.55,-288);
 assert.match(locationName(),/7番|行幸/);
 go(metro,.55,-245.125);go(metro,-4.12,-245.125);
 assert.match(locationName(),/東京駅方面改札/);
 go(metro,.55,-245.125);go(metro,.55,-288);go(metro,.55,-390);
 sight(false);
 cross(false);
 for(const p of publicWay.slice(0,-1).reverse())go(rail,...p);
 go(rail,...start);key.clear();
 assert.equal(steps,2,'Expected one transition each way');
 const roundTrip=metres;
 // Two edge lanes and the centre. Include a saved C10 southern entrance
 // alias and leave W down for 1.5 s after every crossing in both directions.
 for(const lane of [-2.65,0,2.65]){
  const source=lane===0?'niju1':metro;
  enter(entrances[source],{x:lane,z:-393,yaw:0});
  assert.equal(room.id,source);assert(Math.abs(human.x-lane)<1e-6);
  cross(false);cross(true);key.clear();
  const saved=shareHash(),before=sample();
  location.hash=saved;viewFromLink();
  const after=sample();
  assert.equal(after.id,metro);
  assert(distance(before.p,after.p)<.02&&Math.abs(angleDiff(before.p.yaw,after.p.yaw))<.002)
 }
 assert.equal(steps,8);
 // Push into a solid wall. Crossing the portal must not disable collision.
 face(Math.PI/2);
 for(let i=0;i<60;i++){walk(dt);updateCamera(dt);assert.equal(room.id,metro)}
 assert(human.x<3.25&&human.x>2.65&&isBlocked(human.x+.07,human.z,radius));
 key.clear();
 const round=n=>+n.toFixed(5);
 return {profile:mobile?'mobile':'desktop',roundTripM:round(roundTrip),frames,
  crossings:steps,maxMapStepM:round(maxMapStep),maxArrowChangeRad:round(maxArrow),rays,
  matchingSurfaces:section.length}
}
console.log('I09 – C10',await runProbe(walkMita,null,assert,handheld));
