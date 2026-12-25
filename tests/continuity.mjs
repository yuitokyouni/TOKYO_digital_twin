// Characterization of the current walk, including known defects. Passing
// means reproducible measurements, not seamless stairs. When fixing a warp,
// turn or bounce, inspect both traces and intentionally update this baseline.
// No external street-block export is required for this repository-only run.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

// Exit, horizontal step at first switch (down/up, metres), yaw (down/up, degrees).
const baseline=[
 [8,4.262,3.709,0,0],
 [9,67.564,67.025,0,0],
 [10,43.983,43.421,0,0],
 [11,14.026,13.297,90,90],
 [12,2.237,1.457,0,180]
];
function step(actual,expected,label){
 // Allow 5 mm for rounding, well below one ordinary walking frame (57.5 mm).
 assert.ok(Math.abs(actual-expected)<=.005,label+' expected '+expected+' m, got '+actual+' m');
}
for(const [n,down,up,downYaw,upYaw] of baseline){
 const exit='stationM'+n;
 const report=JSON.parse(execFileSync(process.execPath,
  ['--expose-gc','scripts/audit/continuity.mjs',exit],
  {cwd:new URL('../',import.meta.url),encoding:'utf8'}));
 assert.equal(report.exit,exit);
 assert.equal(report.hz,60);
 assert.equal(report.heightVerified,false);
 assert.equal(report.descend.start.floor,'ground',exit+' begins above lip');
 assert.equal(report.topReached,n!==12,exit+' return to street lip');
 for(const [direction,metres,yaw] of [['descend',down,downYaw],['ascend',up,upYaw]]){
  const label=exit+' '+direction;
  const leg=report[direction],first=leg?.firstCrossing;
  const descending=direction==='descend',bounce=n===12&&!descending;
  assert.ok(first&&leg.reached,label+' did not reach target scene');
  assert.equal(first.from.room,descending?'street':'stationNorthB1',label);
  assert.equal(first.to.room,descending?'stationNorthB1':'street',label);
  assert.equal(first.heightVerified,false,label);
  step(first.stepM,metres,label+' first crossing');
  assert.equal(first.yawStepDeg,yaw,label+' camera');
  assert.equal(first.arrowStepDeg,yaw,label+' map arrow');
  assert.equal(leg.frames-first.frame,90,label+' frames after switching');
  assert.equal(leg.settleFrames,90,label);
  assert.ok(leg.maxWalkStepM>0&&leg.maxWalkStepM<=.058,label+' within-scene step');
  assert.equal(leg.stationaryFrames,0,label+' unexpected stop');
  assert.equal(leg.transitions.length,bounce?2:1,label);
  assert.equal(leg.reenteredPreviousScene,bounce,label);
  assert.equal(leg.settled,!bounce,label);
  assert.equal(leg.afterRoom,bounce?first.from.room:first.to.room,label);
  if(bounce){
   const reentry=leg.transitions[1];
   assert.equal(reentry.frame-first.frame,13,label);
   assert.equal(leg.reentryAfterFrames,13,label);
   assert.equal(reentry.to,'stationNorthB1',label);
   step(reentry.stepM,2.252,label+' re-entry');
   step(leg.settleMaxStepM,2.252,label+' post-switch maximum');
  }else assert.ok(leg.settleMaxStepM<=.058,label+' post-switch spike');
 }
}
console.log('M8–M12 walk baseline matched (10 legs, 90 frames after each switch). Known M12 bounce reproduced at +13 frames.');
