// Guards the coordinate inventory (Part A). The audit reads live model link
// coordinates and separates THREE error families. This is a self-consistency
// audit, not a claim of geographic accuracy. See data/plateau/README.md §3 and
// the reverse-direction pairing pattern in tests/underground.mjs 52–75.
import assert from 'node:assert/strict';
import {inventory} from '../scripts/audit/coordinate-inventory.mjs';
import {shinmaruRooms} from '../client/world/shinmaruRooms.js';

const r=inventory();
assert.equal(r.planeCrs,'EPSG:6677');

// 1. Frame registry: every frame carries evidence, status and a height datum
// state. Independence is judged by evidence class, never by a coordinate match.
assert.ok(r.frames.length>=15,'frame registry too small');
for(const f of r.frames){
 assert.ok(f.id&&f.label&&f.evidence&&f.status&&f.heightRef,'incomplete frame '+JSON.stringify(f));
 assert.ok(['plateau-ground','plateau-floor','control-fit','atlas-interp'].includes(f.evidence),f.id);
 if(f.evidence==='atlas-interp')assert.equal(f.status,'estimated',f.id+' atlas not marked estimated');
}
assert.ok(r.frameCounts.surveyedDerived>=6&&r.frameCounts.estimated>=10,JSON.stringify(r.frameCounts));

// 3. Connection census: every declared link is accounted for as audited,
// street-door, Maru joint, or explicitly unverified. Nothing is dropped.
const c=r.connections;
assert.equal(c.audited+c.unverified,c.boundaries,'boundaries not fully classified');
assert.ok(c.total>=140,'connection total too small: '+c.total);
assert.ok(c.sceneSeams>=50&&c.streetDoors>=10&&c.maruJoints===19,JSON.stringify(c));
// The seams the README/user name by number must hold their published values.
const seam=name=>c.records.find(x=>x.boundary===name);
assert.equal(seam('shinmaruB1→stationNorthB1').closureM,0.6,'shinmaru/station-north seam moved');

// 5. Three error families are reported separately and not conflated.
const ef=r.errorFamilies;
assert.ok(ef.yearRegistrationM&&ef.sourceDeviationM&&ef.modelClosureM,'missing an error family');
assert.equal(ef.yearRegistrationM.edgeNearestPointPercentilesM.p50,2.4951);
assert.equal(ef.sourceDeviationM.m12ToV37M,4.411);
assert.equal(ef.sourceDeviationM.heightM,null,'rail height must stay unverified');
// Model closure budget: scene seams are tight; Maru thresholds self-consistent.
assert.ok(ef.modelClosureM.maxSceneSeamM<=1,'scene seam over budget: '+ef.modelClosureM.maxSceneSeamM);
assert.ok(ef.modelClosureM.maruThresholdsM<1e-6,'Maru thresholds not self-consistent');
// Street-door gaps are listed in full and not thresholded away by size.
assert.equal(c.streetDoorGaps.length,c.streetDoors);

// 6. Surveyed vs estimated grading comes from frame evidence. A seam is
// estimated if either side is a hand-interpolated atlas frame.
for(const x of c.records.filter(x=>x.status==='audited'&&x.closureM!=null))
 assert.ok(['surveyed','estimated','mixed'].includes(x.class),x.boundary+' ungraded');

// Every fare gate is an estimate; PLATEAU carries no gate attribute.
assert.equal(r.gates.length,10);
for(const g of r.gates)assert.equal(g.class,'estimated',g.line+' gate not estimated');

// 4. A deliberate 10 m move of a real connection must be detected. The audit
// re-reads the live link, so perturbing it changes that boundary's closure.
const boundaryClosure=inv=>inv.connections.records
 .find(x=>x.boundary==='shinmaruB1→stationNorthB1').closureM;
const before=boundaryClosure(inventory());
const link=shinmaruRooms.shinmaruB1.links.find(l=>l.to==='stationNorthB1');
const original=link.z;
link.z+=10;
try{
 const after=boundaryClosure(inventory());
 assert.ok(Math.abs(after-before)>=8,'10 m move not detected: '+before+' -> '+after);
}finally{link.z=original}
assert.equal(boundaryClosure(inventory()),before,'perturbation not restored');

console.log('Coordinate inventory passed:',r.frameCounts.total,'frames;',
 'connections total',c.total,'audited',c.audited,'unverified',c.unverified,
 '(scene seams',c.sceneSeams+', street doors',c.streetDoors+', Maru',c.maruJoints+');',
 'max scene seam',ef.modelClosureM.maxSceneSeamM+'m; year p50',ef.yearRegistrationM.edgeNearestPointPercentilesM.p50+'m; height unverified');
