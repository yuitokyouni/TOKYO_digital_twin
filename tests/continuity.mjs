// Measure both directions independently. An exit must preserve the entire
// horizontal step, camera, map heading and continued walking after crossing.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

for(const n of [8,9,10,11,12]){
 const exit='stationM'+n;
 const report=JSON.parse(execFileSync(process.execPath,
  ['--expose-gc','scripts/audit/continuity.mjs',exit],
  {cwd:new URL('../',import.meta.url),encoding:'utf8'}));
 assert.equal(report.exit,exit);
 assert.equal(report.hz,60);
 assert.equal(report.heightVerified,false);
 assert.equal(report.descend.start.floor,'ground',exit+' begins above lip');
 assert.equal(report.topReached,true,exit+' return to street lip');
 for(const direction of ['descend','ascend']){
  const label=exit+' '+direction;
  const leg=report[direction],first=leg?.firstCrossing;
  const descending=direction==='descend';
  assert.ok(first&&leg.reached,label+' did not reach target scene');
  assert.equal(first.from.room,descending?'street':'stationNorthB1',label);
  assert.equal(first.to.room,descending?'stationNorthB1':'street',label);
  assert.equal(first.heightVerified,false,label);
  assert(Math.abs(first.stepM-report.nominalStepM)<.001,label+' first crossing');
  assert.equal(first.yawStepDeg,0,label+' camera');
  assert.equal(first.arrowStepDeg,0,label+' map arrow');
  assert.equal(leg.frames-first.frame,90,label+' frames after switching');
  assert.equal(leg.settleFrames,90,label);
  assert.ok(leg.maxWalkStepM>0&&leg.maxWalkStepM<=.058,label+' within-scene step');
  assert.equal(leg.stationaryFrames,0,label+' unexpected stop');
  assert.equal(leg.transitions.length,1,label);
  assert.equal(leg.reenteredPreviousScene,false,label);
  assert.equal(leg.settled,true,label);
  assert.equal(leg.afterRoom,first.to.room,label);
  assert.ok(leg.settleMaxStepM<=.058,label+' post-switch spike');
 }
}
console.log('M8–M12: 10 legs, 90 frames each way, no horizontal jumps, turns or re-entry.');
