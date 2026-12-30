// The walking guide must lead the real walker (walk(), links, gates) from
// the Marunouchi South Gate hall to the Keiyo Line platform by following
// its own floor line with the autopilot, the same steering a shared
// ?guide=…&auto=1 link uses.
import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';

async function guideWalk(assert){
 english=true;
 const cues=new Set();
 const hz=60,H=Math.PI/2;
 enter(entrances.southDome,{x:-9,z:0,yaw:H});
 assert.equal(room.id,'southDome');
 const dest=guideTarget('keiyoB4');
 assert.equal(dest.scene,'keiyoB4');
 const plan=sceneRoute(guideEdges,{scene:'southDome',point:{x:human.x,z:human.z}},dest);
 // Two real routes exist: the paid south passage (via jrSouth) and the
 // Marunouchi underground passage (B1 plaza → Keiyo Marunouchi gate, which
 // shares the brickWay frame). Either must end on the platform via B3.
 const scenes=plan.map(s=>s.scene);
 assert.equal(scenes[0],'southDome');
 assert.deepEqual(scenes.slice(-2),['keiyoB3','keiyoB4']);
 assert.ok(scenes.includes('jrSouth')||scenes.includes('brickWay'),scenes.join('>'));
 const t0=performance.now();
 assert.ok(await startGuide('keiyoB4','京葉線　ホーム B4','Keiyo Line · Platform',true));
 const firstPlanMs=performance.now()-t0;
 assert.ok(guide.leg&&!guide.leg.lost&&guide.leg.points.length>=2,'first leg has a path');
 assert.ok(guide.auto,'autopilot on');
 const first=guide.leg.points[1];
 assert.ok(Math.abs(angleDiff(camYaw,Math.atan2(first.x-human.x,human.z-first.z)))<.01,"face the first waypoint");
 const visited=[room.id],legs=[],stalls=[];
 let frames=0,replans=0,lastLeg=guide.leg,maxPlanMs=firstPlanMs,maxTurn=0,slow=null,prev={x:human.x,z:human.z},prevYaw=camYaw;
 // No key is held: the autopilot steers and steps by itself.
 key.clear();
 while(frames<150*hz&&guide){
  frames++;
  if(room.id==="brickWay"&&human.z> -95&&human.z< -8)assert.ok(Math.abs(human.x-art.x)<.15,"Art Road centre");
  if(room.id==="brickWay"&&human.x> -7&&human.x<28&&human.z> -6)assert.ok(Math.abs(human.z+1.5)<.15,"Babasaki centre");
  cues.add($('guideNext').textContent);
  const leg=guide.leg;
  if(leg!==lastLeg){replans++;lastLeg=leg;if(leg)legs.push({scene:leg.scene,points:leg.points.length,lost:!!leg.lost,final:!!leg.final})}
  const t1=performance.now();
  walk(1/hz);updateCamera(1/hz);guideFrame(1/hz);updateUI();
  maxPlanMs=Math.max(maxPlanMs,performance.now()-t1);
  if(visited[visited.length-1]!==room?.id)visited.push(room?.id);
  // A guided walker must not stop between the first turn and arrival, and
  // must turn no faster than a person does.
  const t=frames/hz,speed=Math.hypot(human.x-prev.x,human.z-prev.z)*hz;
  const turning=Math.abs(Math.atan2(Math.sin(camYaw-prevYaw),Math.cos(camYaw-prevYaw)))*hz;
  if(t>1.5&&guide)maxTurn=Math.max(maxTurn,turning);
  const atGoal=leg?.final&&leg.points.length>1&&nearestOnPath(leg.points,human).ahead<2;
  if(t>1.5&&speed<.6&&!atGoal){slow??={from:+t.toFixed(2),scene:room?.id,x:+human.x.toFixed(1),z:+human.z.toFixed(1)}}
  else if(slow){slow.seconds=+(t-slow.from).toFixed(2);if(slow.seconds>=.25)stalls.push(slow);slow=null}
  prev={x:human.x,z:human.z};prevYaw=camYaw
 }
 key.clear();
 for(const text of cues)assert.ok(text&&!/[ぁ-龯]/u.test(text),String(text));
 if(scenes.includes('brickWay')){
  for(const landmark of ['Dorin no Hiroba','Enter the Keiyo Underground Marunouchi Gate','mezzanine','Turn left','Double back','B4','Maihama']){
   assert.ok([...cues].some(c=>c.includes(landmark)),landmark)
  }
 }
 return {plan:scenes,visited,legs,stalls,maxTurn:+maxTurn.toFixed(2),frames,seconds:+(frames/hz).toFixed(1),arrived:!guide,room:room?.id,
  x:+human.x.toFixed(2),z:+human.z.toFixed(2),replans,firstPlanMs:+firstPlanMs.toFixed(1),maxPlanMs:+maxPlanMs.toFixed(1)}
}

const r=await runProbe(guideWalk,null,assert);
console.log(JSON.stringify(r));
assert.equal(r.visited[0],'southDome');
assert.deepEqual(r.visited.slice(-2),['keiyoB3','keiyoB4'],'walked down to the platform via B3: '+r.visited);
assert.ok(r.arrived,'guide ended at the platform');
assert.equal(r.room,'keiyoB4');
assert.ok(r.x< -81,"finish clear of the last flight");
assert.ok(r.legs.every(l=>!l.lost),'no leg without a path');
assert.deepEqual(r.stalls,[],'the guided walker stalled');
assert.ok(r.maxTurn<=3,'turned faster than a person: '+r.maxTurn+' rad/s');
assert.ok(r.seconds<150,'reached within the time cap');
console.log('Guide walked the Keiyo transfer in',r.seconds,'s of walking,',r.replans,'legs, first plan',r.firstPlanMs,'ms, slowest frame',r.maxPlanMs,'ms');

import {turns,upcoming,turnText} from '../client/ui/turns.js';
const path=[[0,0],[0,24],[20,24],[20,26],[5,26]].map(([x,z])=>({x,z}));
const bends=turns(path);
assert.equal(bends.length,2);
assert.equal(upcoming(bends,61),undefined);
assert.equal(turnText(upcoming(bends,45),false),'左に曲がる');
assert.equal(turnText(upcoming(bends,23),true),'Double back to the right');
assert.equal(upcoming(bends,10),undefined);

import {centerRuns} from '../client/sim/route.js';
const straight=[{x:0,z:2},{x:30,z:2}];
const walls=(x,z,r)=>Math.abs(z)+r>3;
assert.equal(centerRuns(walls,straight)[2].z,0);
assert.deepEqual(centerRuns((x,z,r)=>walls(x,z,r)||(Math.abs(x-10)<1&&Math.abs(z)<1),straight),straight);

// Even a long approach must keep the visible line inside the turn.
import {makeRibbon,disposeRibbon} from '../client/world/ribbon.js';
const ribbon=makeRibbon([{x:0,z:-100},{x:0,z:0},{x:45,z:0}],()=>0);
for(const mesh of ribbon.children){
 const p=mesh.geometry.getAttribute('position');
 assert.ok(p.count>0);
 for(let i=0;i<p.count;i++){
  assert.ok(Math.min(Math.abs(p.getX(i)),Math.abs(p.getZ(i)))<.3,'line cut the corner')
 }
}
disposeRibbon(ribbon);
