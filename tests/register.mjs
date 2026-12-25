import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {floorFrame} from '../client/sim/registration.js';
import {registerBuilding,frameSpec} from '../scripts/audit/register.mjs';

const file=path=>fileURLToPath(new URL('../scripts/audit/'+path,import.meta.url));
const cli=file('register.mjs'),example=file('registration.example.json');
const fixture=()=>JSON.parse(readFileSync(example,'utf8'));
function run(input,exit=0){
 const p=spawnSync(process.execPath,[cli,input===undefined?example:'-'],{input,encoding:'utf8'});
 assert.equal(p.status,exit,p.stderr||p.stdout);
 assert.equal(exit===1?p.stdout:p.stderr,'');
 return JSON.parse(exit===1?p.stderr:p.stdout)
}
const near=(v,w)=>assert.ok(Math.abs(v-w)<1e-6,`${v} ≈ ${w}`);
const report=run();
assert.equal(report.status,'pass');assert.equal(report.floors.length,2);
assert.equal(report.planeCrs,'EPSG:6677');
const [ground,basement]=report.floors;
near(ground.transform.scale,2);near(ground.transform.rotationRad,-Math.PI/2);
near(ground.transform.origin.x,-80);near(ground.transform.origin.z,100);
near(ground.controlRmsM,0);near(ground.holdoutMaxM,0);
near(ground.controls[1].x,-80);near(ground.controls[2].z,100);
near(ground.controls[0].plane.east,-6332.374222278366);
assert.equal(ground.holdouts[0].source,fixture().floors[0].holdouts[0].source);
assert.equal(ground.holdouts[0].verification,'synthetic');
assert.equal(basement.relativeHeightM,-4.2);assert.equal(basement.heightVerification,'estimated');
near(basement.transform.scale,1);near(basement.holdoutMaxM,.5);
near(basement.holdouts[0].dxM,.3);near(basement.holdouts[0].dzM,-.4);
const frame=floorFrame(frameSpec(report,3));
const pos=frame.position('B1',70,90,0,0);
near(pos.x,-10);near(pos.z,40);near(pos.elevation,-1.2);
assert.equal(pos.validation,'checked');assert.equal(pos.status,'synthetic');
const noCheck=fixture();
delete noCheck.floors[0].holdouts;
const missing=run(JSON.stringify(noCheck),2);
assert.equal(missing.status,'unverified');
assert.throws(()=>frameSpec(missing,3),/flags/);
assert.throws(()=>frameSpec(report,null),/datum/);
assert.deepEqual(missing.floors[0].flags,['missing_holdout']);
assert.equal(missing.floors[0].holdoutMaxM,null);
assert.equal(missing.floors[1].status,'pass');
const large=fixture(),floor=large.floors[1];
floor.holdouts.push({id:'E',u:40,v:90,x:-11,z:70});
assert.equal(registerBuilding(large).status,'pass'); // exactly 1 m
floor.holdouts[1].x=-11.1;
const review=run(JSON.stringify(large),2);
assert.equal(review.status,'review');
assert.deepEqual(review.floors[1].flags,['holdout_over_1m']);
near(review.floors[1].holdoutMaxM,1.1);
assert.deepEqual(review.floors[1].transform,basement.transform);
assert.equal(review.floors[1].holdouts[1].overLimit,true);
assert.equal(run('{',1).status,'invalid');
const duplicate=fixture();duplicate.floors[1].id='1F';
assert.match(run(JSON.stringify(duplicate),1).error,/Duplicate floor/);
for(const edit of [
 f=>f.controls.pop(),
 f=>delete f.controls[0].z,
 f=>f.controls[1].x=40,
 f=>f.controls[1].north=null,
 f=>f.holdouts[0].id='A',
 f=>f.holdouts[0]={...f.controls[0],id:'E'},
 f=>f.holdouts[0]={id:'F',u:35,v:42,x:-80,z:40},
 f=>f.relativeHeightM='B1',
 f=>f.year='2026',
 f=>f.verification='',
 f=>f.source=''
]){
 const test=fixture();
 edit(test.floors[0]);
 assert.throws(()=>registerBuilding(test),/1F:/)
}
console.log('Registration CLI passed: mixed coordinate frames, separate floors, holdouts, duplicate controls and metadata.');
