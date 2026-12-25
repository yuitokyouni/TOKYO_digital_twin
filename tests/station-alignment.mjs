// Internal connectivity, source coverage and physical station identity
// are distinct. Do not turn an apparent XY match into a verified fixture.
import assert from 'node:assert/strict';
import {stationAlignment} from '../scripts/audit/station-alignment.mjs';
import {paths} from '../client/sim/undergroundAtlas.js';
import {hib} from '../client/sim/hibiya.js';
const {hibiya:h,tokyo:t,otemachi:o,coverage,heightDatumVerified,applied}=stationAlignment();
assert.equal(heightDatumVerified,false);
assert.equal(applied,false);
assert.equal(t.equipmentPosition,'unverified');
assert.ok(t.internalSeamM<.001);
assert.ok(Math.abs(t.walkwayX-t.connection[0]+1.84)<.001);
assert.equal(t.projectedWall697Z,null);
assert.equal(t.crossingWalkway,0);
assert.equal(t.eastLane.walkwayX,t.connection[0]);
assert.ok(Math.abs(t.eastLane.projectedWall697Z-325.6726)<.001);
assert.equal(t.eastLane.crossingWalkway,3,'Recheck projected wall against east belt');
assert.ok(Math.abs(t.distanceToProjectedWall522M-.1076)<.001);
assert.deepEqual(coverage.map(c=>c.forestBoundingBoxCandidates),[[],[]]);
assert.deepEqual(coverage.map(c=>c.walkwayRingIntersections.map(a=>a.map(x=>x.room))),
 [[[],[],[375]],[[],[],[]]]);
assert.deepEqual(coverage.map(c=>c.eastLaneRingIntersections.map(a=>a.map(x=>x.room))),
 [[[],[],[375,697]],[[],[],[]]]);
assert.equal(o.retailFootprint,'estimated');
assert.ok(Math.abs(o.sourceRiseM-3.11)<.001&&Math.abs(o.modelRiseM-o.sourceRiseM)<.01);
assert.deepEqual(h.stairs.map(p=>p.exit),['B1','B2']);
for(const p of h.stairs){
 assert.equal(p.status,'candidate');
 assert.ok(p.horizontalM<.01&&p.axisErrorDeg<.1&&Math.abs(p.sourceWidthM-p.modelWidthM)<.08);
}
assert.ok(h.onePointTranslationResidualM<.01);
assert.equal(h.axis.status,'candidate');
assert.equal(h.axis.excludedRings,4);
assert.deepEqual(h.axis.before,{lengthM:114,axisSamples:115,insideOutline:8,insideFloor:7});
assert.ok(Math.abs(h.axis.lengthM-130.5)<1);
assert.equal(h.axis.axisSamples,Math.ceil(h.axis.lengthM)+1);
assert.equal(h.axis.insideFloor,h.axis.axisSamples,'I08 route leaves candidate floor or crosses a void');
const {h08,c09,status}=h.south;
assert.equal(status,'candidate');
assert.deepEqual(c09.rooms,[55,599,383]);
assert.equal(c09.flights.length,4);
// The first tread begins before the slope of room 398. Keep separate
// tolerances for the tread solid and the underlying floor slab.
assert.ok(h08.slab.startErrorM<.4&&h08.slab.endErrorM<.05&&h08.slab.axisErrorDeg<.2);
assert.ok(Math.abs(h08.slab.modelRiseM-h08.slab.sourceRiseM)<.19);
assert.ok(Math.abs(h08.sourceRiseM-1.11)<.001);
assert.ok(Math.abs(h08.modelRiseM-h08.sourceRiseM)<.01);
for(const f of [h08,...c09.flights]){
 assert.ok(f.startErrorM<.05&&f.endErrorM<.05&&f.centreErrorM<.04,'Flight shifted away from reference');
 assert.ok(f.axisErrorDeg<.2,'Stair heading differs from candidate');
}
// The stair slabs at the two ends stop short of the adjoining floor
// surfaces by 22 cm. Only those two flights absorb the mismatch.
for(const [i,f] of c09.flights.entries()){
 const limit=(i===0||i===3) ? .23 : .01;
 assert.ok(Math.abs(f.sourceRiseM-f.modelRiseM)<limit);
}
const p=c09.passage;
assert.ok(Math.abs(p.lengthM-19.39)<.1);
assert.equal(p.insideChain,p.samples);
assert.ok(p.inside599>=p.samples-3);
assert.ok(Math.abs(p.sourceRiseM+3.46)<.001&&Math.abs(p.modelRiseM-p.sourceRiseM)<.01);
// Move only a map control point in this process. The source floor stays
// fixed. The check must recompute coverage, never report cached counts.
const axis=paths.find(([id,n,p])=>id==='niju3'&&n===1&&p[0][1]===hib.forum&&p.at(-1)[1]===hib.turn)[2];
const x=axis[1][0];
try{
 axis[1][0]=x-9;
 const moved=stationAlignment().hibiya.axis;
 assert.ok(moved.insideFloor<moved.axisSamples);
}finally{axis[1][0]=x}
console.log('Station comparison computed. I08 candidate floor:',h.axis.insideFloor,'/',h.axis.axisSamples,
 'samples. Source matches remain provisional.');
