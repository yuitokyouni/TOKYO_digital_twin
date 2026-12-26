// Guards the coordinate inventory (Part A). The audit reads live model link
// coordinates, enumerates connections from the shared scene registry, pairs
// them by stable boundary ids (never by distance), and separates THREE error
// families. Self-consistency audit, not geographic accuracy. See
// data/plateau/README.md §3 and tests/underground.mjs 52-75.
import assert from 'node:assert/strict';
import {inventory} from '../scripts/audit/coordinate-inventory.mjs';
import {levels} from '../client/sim/scenes.js';
import {stationRooms} from '../client/world/stationRooms.js';
import {tokyoRooms} from '../client/world/tokyoMetro.js';

const r=inventory();
assert.equal(r.planeCrs,'EPSG:6677');

// 1+6. Frame registry. Independence comes from evidence, not a coordinate
// match. A control-fit frame with zero held-out checks is 'unverified'.
assert.ok(r.frames.length>=20,'frame registry too small');
for(const f of r.frames){
 assert.ok(f.id&&f.label&&f.evidence&&f.status&&f.heightRef,'incomplete frame '+JSON.stringify(f));
 assert.ok(['plateau-ground','plateau-floor','control-fit','atlas-interp'].includes(f.evidence),f.id);
 if(f.evidence==='atlas-interp')assert.equal(f.status,'estimated',f.id+' atlas not estimated');
 if(f.evidence==='control-fit'&&f.independentChecks===0)
  assert.equal(f.status,'unverified',f.id+' zero-check fit not unverified');
}
assert.ok(r.frameCounts.surveyedDerived>=2,JSON.stringify(r.frameCounts));

// 1. Completeness: scenes come from the shared registry, so every walkable
// scene (oazo floors, southDome, jrSouth, tokyoOte, stationConcourse) is covered.
for(const id of ['oazo1','oazo2','oazo3','oazo4','southDome','jrSouth','tokyoOte','stationConcourse'])
 assert.ok(r.frames.some(f=>f.id==='atlas:'+id||f.id==='tokyoOte'&&id==='tokyoOte'),'frame missing for scene '+id);

// 2+3. Connection census. Every declared link is classified; the total counts
// links across the registry. The keiyo alias double-count is gone.
const c=r.connections;
// One physical door. Its brickWay alias must not add a second boundary.
const join=c.records.filter(t=>[t.aScene,t.bScene].includes('jrSouth')&&
 [t.aScene,t.bScene].some(id=>id==='keiyoGate'||id==='brickWay'));
assert.equal(join.length,1);
assert.equal(join[0].class,'estimated');
assert.ok(join[0].closureM<.001&&join[0].headingDeg<.001);
assert.equal(c.audited+c.unverified,c.boundaries,'boundaries not fully classified');
assert.ok(c.total>=185,'connection total too small: '+c.total);
assert.ok(c.sceneSeams>=60&&c.groundExits>=15&&c.maruJoints===19,JSON.stringify(c));

// 5. Every north B1 port must close on its independently enumerated partner.
const north=c.records.filter(r=>[r.aScene,r.bScene].includes('stationNorthB1'));
assert.equal(north.length,10);
for(const row of north){
 assert.equal(row.closureM??row.offsetM,0,row.boundary);
 assert.equal(row.headingDeg,0,row.boundary);
}
for(const n of [8,9,10,11,12]){
 const name='stationNorthB1→stationM'+n;
 const link=stationRooms.stationNorthB1.links.find(p=>p.to==='stationM'+n);
 const old=link.z;
 try{
  link.z+=10;
  const ranked=inventory().connections.positionRanking.find(p=>p.boundary===name);
  assert.equal(ranked?.distanceM,10,name);
 }finally{link.z=old}
}

// 6. Three families, separated. The legacy v37 record is apart from a
// recomputed source deviation (not yet implemented → null). Height unverified.
const ef=r.errorFamilies;
assert.ok(ef.yearRegistrationM&&ef.sourceDeviationM&&ef.legacyV37M&&ef.modelClosureM,'missing a family');
assert.equal(ef.yearRegistrationM.edgeNearestPointPercentilesM.p50,2.4951);
assert.equal(ef.legacyV37M.m12ToV37M,4.411);
assert.equal(ef.sourceDeviationM.recomputedM,null);
assert.equal(ef.sourceDeviationM.heightM,null,'rail height must stay unverified');

for(const x of c.records.filter(x=>x.status==='audited'&&x.closureM!=null))
 assert.ok(['surveyed','estimated','mixed'].includes(x.class),x.boundary+' ungraded');
assert.equal(r.gates.length,11);
for(const g of r.gates)assert.equal(g.class,'estimated',g.line+' gate not estimated');

// 3+4. A deliberate 10 m move of either previously-missed connection MUST be
// caught. The pairing is id-based, so the boundary cannot slip to unverified
// and pass: the move surfaces as a large audited closure (max scene seam).
const baselineMax=ef.modelClosureM.maxSceneSeamM;
assert.ok(baselineMax<3,'baseline max scene seam unexpectedly large: '+baselineMax);
function tenMetreMove(link,axis){
 const original=link[axis];
 link[axis]+=10;
 try{
  const moved=inventory();
  const seams=moved.connections.records.filter(x=>x.status==='audited'&&x.closureM!=null);
  return Math.max(0,...seams.map(x=>x.closureM));
 }finally{link[axis]=original}
}
// 東京駅地下北側 ↔ 大手町連絡通路
const caseA=tenMetreMove(stationRooms.stationNorthB1.links.find(l=>l.to==='tokyoB1'),'x');
assert.ok(caseA>=9,'10 m move of stationNorthB1↔tokyoB1 not detected: max seam '+caseA);
// 丸ビルB1 ↔ 東京駅地下中央口 (the case that previously escaped to unverified)
const caseB=tenMetreMove(tokyoRooms.tokyoB1.links.find(l=>l.to==='maruB1'),'x');
assert.ok(caseB>=9,'10 m move of tokyoB1↔maruB1 not detected: max seam '+caseB);
// Restored.
assert.equal(inventory().errorFamilies.modelClosureM.maxSceneSeamM,baselineMax,'perturbation not restored');

// 6. Multi-door exits are audited per door (stable per-door id), so moving ONE
// door of a two-door exit is caught on its own record — not hidden behind its
// sibling. 東京駅南口 (southDome↔stationDoor) is the flagged case.
const doorOffset=(inv,door)=>inv.connections.records
 .find(x=>x.boundary==='southDome→stationDoor'&&x.door===door)?.offsetM;
assert.ok(doorOffset(r,0)!=null&&doorOffset(r,1)!=null,'southDome doors not audited separately');
const southDome=levels.southDome.links.filter(l=>l.to==='stationDoor');
assert.equal(southDome.length,2,'expected two southDome doors');
const d0=southDome[0],ox=d0.x;
d0.x+=10;
try{
 const moved=doorOffset(inventory(),0);
 assert.ok(Math.abs(moved-doorOffset(r,0))>=5,'10 m move of one southDome door not detected: '+moved);
}finally{d0.x=ox}

console.log('Coordinate inventory passed:',r.frameCounts.total,'frames',
 '(surveyed',r.frameCounts.surveyedDerived+', estimated',r.frameCounts.estimated+', unverified',r.frameCounts.unverified+');',
 'connections total',c.total,'audited',c.audited,'unverified',c.unverified,
 '(scene seams',c.sceneSeams+', ground exits',c.groundExits+', Maru',c.maruJoints+');',
 'max scene seam',ef.modelClosureM.maxSceneSeamM+'m; 10 m moves detected ('+caseA.toFixed(1)+'m,',caseB.toFixed(1)+'m)');
