// Five street wells and four B1 branches, both ways, centre and ±1 m.
// No browser or downloaded city required. Optionally include exported outdoor
// blocks (already half-extents). Run from the repository root with:
// node --expose-gc scripts/audit/north-walk.mjs [blocks.json] [--json]
import assert from 'node:assert/strict';
import {runProbe} from './continuity.mjs';

// Runs in game.js scope. The only placement is before starting each trial.
// All travel through and beyond the threshold is by held W, never portal().
function northWalk(assert,obstacleCount){
 const hub='stationNorthB1',hz=60,hold=90;
 const routes=levels[hub].links;
 const expected=['stationM8','stationM9','stationM10','stationM11','stationM12',
  'shinmaruB1','tokyoB1','oazoB1','tokyoOte','granstaB1'];
 const results=[];
 // Check the actual triangles through each opening, including non-colliding
 // textured walls at the end of a disconnected preview strip.
 enter(entrances[hub]);
 scene.updateMatrixWorld(true);
 const occluders=scene.children.filter(obj=>obj!==person);
 let sightlines=0;
 for(const {x,z,yaw,to} of routes){
  const u=Math.sin(yaw),v=Math.cos(yaw);
  for(const h of [1.15,1.65,1.95])for(const lane of [-1,0,1]){
   const eye=new T.Vector3(x-u*1.6+lane*v,h,z+v*1.6+lane*u);
   const ray=new T.Raycaster(eye,new T.Vector3(u,0,-v),0,3.4);
   const hits=ray.intersectObjects(occluders,true);
   assert(!hits.length,to+' obscured at '+[h,lane]+': '+hits[0]?.distance);
   sightlines++;
  }
 }
 const deg=angle=>Math.abs(angle)*180/Math.PI;
 function sample(){
  const p=room?mapPosition(room,human,camYaw):human;
  return {scene:room?.id||'street',x:p.x,z:p.z,yaw:camYaw,arrow:room?p.yaw:camYaw,
   pitch:camera.rotation.x,v:human.v};
 }
 function check(boundary,from,to,door,lane){
  const label=boundary+' '+from+' → '+to+' '+lane+'m';
  const u=Math.sin(door.yaw),v=Math.cos(door.yaw);
  const [cx,cz]=from==='street'?[door.x,door.z]:grid(from,door.x,door.z);
  const start=from==='street'?views[door.key]:{x:door.x-u*1.35,z:door.z+v*1.35};
  const pos={x:start.x+lane*v,z:start.z+lane*u,yaw:door.yaw};
  if(from==='street')visit({...pos,elevation:0});else enter(entrances[from],pos);
  let prev=sample(),first=null,frame=0,maxStepM=0,stoppedFrames=0;
  assert.equal(prev.scene,from,label);
  assert.ok(distance(pos,human)<1e-6,label+' unexpected spawn');
  key.clear();key.add('KeyW');
  while(frame<(first?first.frame+hold:600)){
   frame++;
   walk(1/hz);updateCamera(1/hz);updateUI();
   const p=sample(),stepM=distance(prev,p),offset=(p.x-cx)*v+(p.z-cz)*u;
   assert.ok(key.has('KeyW'),label+' lost key');
   assert.ok(!isBlocked(human.x,human.z,.278),label+' entered obstacle');
   assert.ok(Math.abs(offset-lane)<.001,label+' changed lanes at frame '+frame);
   assert.ok(stepM<=pace/hz+.00001,label+' jumped '+stepM+' m');
   maxStepM=Math.max(maxStepM,stepM);
   if(p.scene!==prev.scene){
    assert.equal(first,null,label+' unexpected second transition');
    assert.equal(p.scene,to,label+' wrong scene');
    const yawDeg=deg(angleDiff(prev.yaw,p.yaw)),arrowDeg=deg(angleDiff(prev.arrow,p.arrow));
    const pitchDeg=deg(p.pitch-prev.pitch);
    assert.ok(yawDeg<.001&&arrowDeg<.001&&pitchDeg<.5,label+' view or map arrow jumped');
    assert.ok(p.v>=prev.v-1e-6&&Math.abs(stepM-p.v/hz)<.00001,label+' lost stride');
    first={frame,stepM,yawDeg,arrowDeg,pitchDeg,speedMps:p.v};
   }
   if(stepM<1e-6){
    // The pillar at (5.9,-21.3) in tokyoB1 physically blocks one lane
    // beyond the opening. Confirm the collision instead of bypassing it.
    const depth=(p.x-cx)*u-(p.z-cz)*v;
    assert.ok(first&&to==='tokyoB1'&&lane===1&&depth>3.3&&depth<3.5&&
     isBlocked(human.x+u*pace/hz,human.z-v*pace/hz,.278),label+' stopped at '+depth);
    stoppedFrames++;
   }
   prev=p;
  }
  key.clear();
  assert.ok(first,label+' never crossed');
  assert.equal(frame-first.frame,hold,label);
  results.push({boundary,from,to,lane,first,maxStepM,hold,stoppedFrames});
 }
 for(const id of expected){
  const door=routes.find(d=>d.to===id);
  assert.ok(door,id+' missing north door');
  const branch=levels[id]?id:'street';
  const reverse=branch==='street'?streetLinks.find(d=>d.key===id):levels[id].links.find(d=>d.to===hub);
  assert.ok(reverse,id+' missing reverse door');
  for(const lane of [-1,0,1]){
   check(id,hub,branch,door,lane);
   check(id,branch,hub,reverse,lane);
  }
 }
 // Continuous itineraries use fixed waypoints distinct from the model
 // definitions. Turn by changing only the camera bearing on the tactile line.
 // Never reposition between a street start and the far lip, or on the way back.
 const journeys=[];
 function through(a,b,points){
  const label='M'+a+'–M'+b;
  visit({...views['stationM'+a],elevation:0});
  const start=sample();
  assert.equal(start.scene,'street');
  const path=[[start.x,start.z],...points];
  const transitions=[];
  let prev=start,frames=0,travel=0;
  key.add('KeyW');
  for(const [x,z] of [...points,...path.slice(0,-1).reverse()]){
   const dx=x-prev.x,dz=z-prev.z;
   assert(Math.min(Math.abs(dx),Math.abs(dz))<.05,label+' off axis');
   camYaw=Math.abs(dx)>Math.abs(dz)?Math.sign(dx)*Math.PI/2:dz<0?0:Math.PI;
   updateCamera(0,true);
   const target={x,z};
   const limit=Math.ceil(distance(target,prev)*hz/pace)+50;
   const along=Math.abs(dx)>Math.abs(dz)?'x':'z';
   for(let i=0;Math.abs(prev[along]-target[along])>pace/(2*hz)+1e-6;i++){
    assert(i<limit,label+' blocked near '+[prev.x,prev.z]+' towards '+[x,z]);
    walk(1/hz);updateCamera(1/hz);updateUI();frames++;
    const p=sample(),delta=distance(p,prev);
    assert(delta<=pace/hz+.00001,label+' jump under W');
    assert(!isBlocked(human.x,human.z,.278),label+' obstruction');
    if(p.scene!==prev.scene)transitions.push(p.scene);
    travel+=delta;prev=p;
   }
  }
  key.clear();
  assert.deepEqual(transitions,[hub,'street',hub,'street'],label);
  journeys.push({label,frames,travelM:+travel.toFixed(2),transitions});
 }
 through(9,8,[[-6.53,-146.8],[-2.1,-146.8],[-2.1,-88],[7.6,-88],[7.6,-123.4],[29.4,-123.4],[29.4,-141]]);
 through(10,11,[[24.45,-177.8],[30.5,-177.8],[30.5,-166.7],[16.1,-166.7],[16.1,-159.2],[41.74,-159.2],[41.74,-144],[56.8,-144]]);
 through(11,12,[[41.74,-144],[41.74,-159.2],[41.74,-168],[90,-168],[90,-138.2],
  [100.5,-138.2],[100.5,-143],[119.6,-143]]);
 // The shared landing now belongs to the station. Restoring each of
 // these old Oazo bookmarks must keep the same point and heading.
 for(const z of [44,55,68,71]){
  restore({version:2,room:'oazoB1',walk:{x:1,z,yaw:.7},elevation:0});
  assert.equal(room.id,hub);assert.equal(human.x,101.5);assert.equal(human.z,z-217);
  assert(Math.abs(angleDiff(camYaw,.7))<.001);
  assert(!isBlocked(human.x,human.z,.278))
 }
 // Old east-connector saves have changed ownership, not location.
 restore({version:2,room:'shinmaruB1',walk:{x:7.5,z:-88,yaw:0},elevation:0});
 assert.equal(room.id,hub);assert.equal(human.x,7.5);assert.equal(human.z,-88);
 restore({version:2,room:hub,walk:{x:39.2,z:-138.4,yaw:0},elevation:0});
 assert.equal(room.id,hub);assert(distance(human,{x:39.2,z:-138.4})<7);
 assert(!isBlocked(human.x,human.z,.278));
 return {hz,hold,obstacleCount,heightVerified:false,results,journeys,sightlines};
}

const args=process.argv.slice(2);
const report=await runProbe(northWalk,args.find(a=>a!=='--json'),assert);
if(args.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 const cases=report.results;
 const stops=cases.filter(c=>c.stoppedFrames);
 console.log('North B1:',cases.length,'crossings,',report.sightlines,'clear sightlines, held',report.hold,'frames, maximum step',
  Math.max(...cases.map(r=>r.maxStepM)).toFixed(4),'m, maximum pitch change',
  Math.max(...cases.map(r=>r.first.pitchDeg)).toFixed(3),'deg, street blocks',report.obstacleCount??'not loaded',
  '— vertical datum unverified.');
 for(const j of report.journeys)console.log(j.label,'round trip',j.travelM,'m',j.frames,'frames');
 for(const r of stops)console.log(r.to,'lane',r.lane,'m: stopped at pillar for',r.stoppedFrames,'frames.');
}
