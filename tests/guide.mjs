// The walking guide must lead the real walker (walk(), links, gates) from
// the Marunouchi South Gate hall to the Keiyo Line platform by following
// its own floor line, pressing F only at the gate it names.
import assert from 'node:assert/strict';
import {runProbe} from '../scripts/audit/continuity.mjs';

async function guideWalk(assert){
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
 assert.ok(await startGuide('keiyoB4','京葉線　ホーム B4','Keiyo Line · Platform'));
 const firstPlanMs=performance.now()-t0;
 assert.ok(guide.leg&&!guide.leg.lost&&guide.leg.points.length>=2,'first leg has a path');
 const visited=[room.id],legs=[],presses=[];
 let frames=0,replans=0,lastLeg=guide.leg,maxPlanMs=firstPlanMs;
 key.clear();key.add('KeyW');
 while(frames<150*hz&&guide){
  frames++;
  const leg=guide.leg;
  if(leg!==lastLeg){replans++;lastLeg=leg;if(leg)legs.push({scene:leg.scene,points:leg.points.length,lost:!!leg.lost,final:!!leg.final})}
  if(leg&&!leg.lost&&leg.points.length>1){
   const near=nearestOnPath(leg.points,human);
   let k=near.index+1;
   while(k<leg.points.length-1&&Math.hypot(leg.points[k].x-human.x,leg.points[k].z-human.z)<.7)k++;
   const t=leg.points[k];
   camYaw=human.yaw=Math.atan2(t.x-human.x,-(t.z-human.z));
   if(leg.link?.manual&&Math.hypot(leg.link.x-human.x,leg.link.z-human.z)<1.3){
    presses.push(room.id+'→'+leg.link.to);portal()
   }
  }
  const t1=performance.now();
  walk(1/hz);updateCamera(1/hz);guideFrame(1/hz);updateUI();
  maxPlanMs=Math.max(maxPlanMs,performance.now()-t1);
  if(visited[visited.length-1]!==room?.id)visited.push(room?.id)
 }
 key.clear();
 return {plan:scenes,visited,legs,presses,frames,seconds:+(frames/hz).toFixed(1),arrived:!guide,room:room?.id,
  x:+human.x.toFixed(2),z:+human.z.toFixed(2),replans,firstPlanMs:+firstPlanMs.toFixed(1),maxPlanMs:+maxPlanMs.toFixed(1)}
}

const r=await runProbe(guideWalk,null,assert);
console.log(JSON.stringify(r));
assert.equal(r.visited[0],'southDome');
assert.deepEqual(r.visited.slice(-2),['keiyoB3','keiyoB4'],'walked down to the platform via B3: '+r.visited);
assert.ok(r.arrived,'guide ended at the platform');
assert.equal(r.room,'keiyoB4');
assert.ok(r.presses.every(p=>p==='southDome→jrSouth'),'F pressed only at the gate: '+r.presses);
assert.ok(r.legs.every(l=>!l.lost),'no leg without a path');
assert.ok(r.seconds<150,'reached within the time cap');
console.log('Guide walked the Keiyo transfer in',r.seconds,'s of walking,',r.replans,'legs, first plan',r.firstPlanMs,'ms, slowest frame',r.maxPlanMs,'ms');
