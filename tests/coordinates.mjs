// Guards the coordinate inventory (Part A). Model-internal tie closure and
// source deviation are checked as separate budgets; estimated corridors and
// gates must stay labelled. This is a self-consistency audit, not a claim of
// geographic accuracy. See data/plateau/README.md §3.
import assert from 'node:assert/strict';
import {inventory} from '../scripts/audit/coordinate-inventory.mjs';

const r=inventory();
assert.equal(r.planeCrs,'EPSG:6677');

// Every frame carries an evidence class and a status; nothing is silently
// promoted from estimated to surveyed.
assert.ok(r.frames.length>=15,'frame registry too small');
for(const f of r.frames){
 assert.ok(f.id&&f.label&&f.evidence&&f.status,'incomplete frame '+JSON.stringify(f));
 assert.ok(['surveyed','surveyed-fit','plateau-floor','atlas-interp'].includes(f.evidence),f.id);
 if(f.evidence==='atlas-interp')assert.equal(f.status,'estimated',f.id+' atlas not marked estimated');
}
assert.ok(r.counts.surveyed>=6&&r.counts.estimated>=10,JSON.stringify(r.counts));

// Model-internal closure: independent seams within budget; shared-coordinate
// ties must read exactly 0 and be declared (not mistaken for measurements).
const mc=r.modelClosure;
for(const t of mc.ties){
 if(t.closureM==null)continue;
 if(t.independent===false)assert.equal(t.closureM,0,t.name+' shared tie must be 0');
}
assert.ok(mc.maxIndependentSeamM<=5,'independent seam closure over budget: '+mc.maxIndependentSeamM);
assert.ok(mc.maruThresholdsM<1e-6,'Maru thresholds not self-consistent');
assert.ok(mc.maruArrivalM<=.2,'Maru arrival inset over budget');
assert.deepEqual([...mc.sharedCoordinateTies].sort(),['b5','passage/brickWay','passage/yasudaB2'],
 'shared-coordinate tie set changed');
// The seams the README names by number must hold their published values.
const seam=name=>mc.ties.find(t=>t.name===name);
assert.equal(seam('rail/stationNorth').closureM,.4,'station-north seam moved');

// Source deviation is reported apart from model closure and only where a real
// PLATEAU floor exists. Height stays unverified until the datums are matched.
const sd=r.sourceDeviation;
assert.equal(sd.facility,'tokyoOte');
assert.equal(sd.edgeNearestPointM.p50,2.4951);
assert.equal(sd.m12ToV37M.value,4.411);
assert.equal(sd.heightM,null,'rail height must stay unverified');

// Every fare gate is an estimate; PLATEAU carries no gate attribute.
assert.equal(r.gates.length,10);
for(const g of r.gates)assert.equal(g.class,'estimated',g.line+' gate not estimated');

console.log('Coordinate inventory passed:',r.counts.frames,'frames,',mc.ties.length,'ties, max seam',
 mc.maxIndependentSeamM+'m, source p50',sd.edgeNearestPointM.p50+'m, height unverified');
