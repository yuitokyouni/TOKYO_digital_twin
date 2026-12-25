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
assert.equal(t.crossingWalkway,3,'Recheck projected wall against revised passage');
assert.ok(Math.abs(t.distanceToProjectedWall522M-.1076)<.001);
assert.deepEqual(coverage.map(c=>c.forestBoundingBoxCandidates),[[],[]]);
assert.deepEqual(coverage.map(c=>c.walkwayRingIntersections.map(a=>a.map(x=>x.room))),
 [[[],[],[375,697]],[[],[],[]]]);
assert.equal(o.retailFootprint,'estimated');
assert.ok(Math.abs(o.sourceRiseM-3.11)<.001&&Math.abs(o.modelRiseM-o.sourceRiseM)<.01);
assert.deepEqual(h.stairs.map(p=>p.exit),['B1','B2']);
for(const p of h.stairs){
 assert.equal(p.status,'candidate');
 assert.ok(p.horizontalM<8&&p.axisErrorDeg<2&&Math.abs(p.sourceWidthM-p.modelWidthM)<.08);
}
assert.ok(h.onePointTranslationResidualM<.41);
assert.equal(h.axis.axisSamples,115);
assert.ok(h.axis.insideOutline>=8,'I08 candidate floor overlap decreased');
// Move only a map control point in this process. The source floor stays
// fixed. The check must recompute coverage, never report cached counts.
const axis=paths.find(([id,n,p])=>id==='niju3'&&n===1&&p[0][1]===hib.forum&&p.at(-1)[1]===hib.turn)[2];
const x=axis[1][0];
try{
 axis[1][0]=x-9;
 assert.notEqual(stationAlignment().hibiya.axis.insideOutline,h.axis.insideOutline);
}finally{axis[1][0]=x}
console.log('Station comparison computed. I08 candidate outline:',h.axis.insideOutline,'/',h.axis.axisSamples,
 'samples. Source matches remain provisional.');
