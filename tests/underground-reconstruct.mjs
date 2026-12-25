import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {contactsFor,components} from '../scripts/audit/floor-contacts.mjs';
import {reconstruct} from '../scripts/audit/underground-reconstruct.mjs';
import {renderNorth} from '../scripts/audit/north-contacts.mjs';

const rect=(index,x,z,w=2,d=2,h=0)=>({index,rings:[
  [[x,z,h],[x+w,z,h],[x+w,z+d,h],[x,z+d,h],[x,z,h]]
]});
const a=rect(1,0,0),b=rect(2,2,0);
const wall=(kind,z,end,h=0)=>({kind,id:kind,vertices:[
  [2,z,h],[2,end,h],[2,end,h+2],[2,z,h+2]
],faces:[[[0,1,2,3]]]});
const contact=(r,...obs)=>contactsFor([r,a],obs)[0];
assert.equal(contact(b).status,'candidate');
assert.equal(contact(b).clearM,2);
assert.equal(contact(rect(2,2.1,0)).gapM,.1);
assert.equal(contact(rect(2,2.2,0)),undefined);
assert.equal(contact(rect(2,1.95,0)),undefined); // overlapping plan
assert.equal(contact(rect(2,2,2)),undefined);    // single corner
assert.equal(contact(rect(2,0,0)),undefined);    // same footprint
assert.equal(contact(rect(2,2,1.2)).status,'narrow');
assert.equal(contact(rect(2,2,0,2,2,.27)).status,'height-review');
const slope=rect(2,2,0);
slope.rings[0][3][2]=.08;
assert.equal(contact(slope).heightDeltaM,.08);
assert.equal(contact(b,wall('wall',0,2)).status,'blocked');
assert.equal(contact(b,wall('shell',0,2)).status,'shell-review');
assert.equal(contact(b,wall('column',.8,1.2)).status,'blocked'); // 2 x .8 m
assert.equal(contact(b,wall('shell',0,.65),wall('wall',1.35,2)).status,'shell-review');
assert.equal(contact(b,wall('shell',0,.65)).clearM,1.35);
assert.equal(contact(b,wall('wall',0,2,2.5)).status,'candidate');
assert.equal(contact(b,wall('wall',0,2,-3)).clearM,2);
const ring=rect(3,-1,-1,4,4);
ring.rings.push(a.rings[0]);
ring.holes=[1];
assert.equal(contact(ring).status,'candidate'); // annulus abuts its inset
assert.equal(contact({...ring,holes:[]}),undefined);
assert.deepEqual(components([7,4,1,3],[{rooms:[3,4]},{rooms:[4,1]}]),[[1,3,4],[7]]);
assert.throws(()=>components([1,3],[{rooms:[1,5]}]),/outside/);

const report=reconstruct();
const {closureGraph:raw,candidateGraph:screened,contacts,regionOfInterest:roi,stair,exits}=report;
assert.deepEqual([report.roomPairs.total,report.roomPairs.sharedFaces],[192,358]);
assert.deepEqual([roi.rooms.length,raw.pairs,raw.nontrivial,raw.isolates],[123,45,12,67]);
assert.deepEqual(raw.groups.filter(g=>g.length>1).map(g=>g.length),[14,10,8,7,3,2,2,2,2,2,2,2]);
assert.deepEqual(raw.groups.find(g=>g.includes(143)),[143,670]);
assert(!roi.rooms.includes(503));
assert.deepEqual([screened.pairs,screened.nontrivial,screened.isolates],[21,10,92]);
assert.deepEqual(screened.groups.find(g=>g.includes(143)),[143]);
assert.equal(report.extraFloorPairs.length,47);
assert.deepEqual(report.additionalPairs,[]);
assert.equal(report.roiRoomEdges.filter(p=>!p.contactIndices.length).length,4);
assert([...contacts,...report.roiRoomEdges,...report.extraFloorPairs,...exits].every(e=>e.walkable===null));
assert(contacts.every(c=>c.rooms.every(i=>roi.rooms.includes(i))));
assert.deepEqual(stair.runs.map(r=>r.part),['Run 4','Run 3','Run 2','Run 1']);
assert.deepEqual(stair.runs.map(r=>r.horizontalM),[3.2825,3.6007,3.2997,1.1685]);
assert(stair.runs.slice(0,3).every(r=>r.bottom[0]<r.top[0]&&Math.abs(r.bearingDeg-270)<2));
assert(stair.runs[3].bottom[1]<stair.runs[3].top[1]);
assert.deepEqual([stair.dropM,stair.turnDeg,stair.landings.length],[5.3914,89.805,3]);
assert.deepEqual(stair.boundary.floorH,[-2.7,-2.43]);
assert.equal(stair.exitConfirmed,false);
assert.equal(stair.heightDatumVerified,false);
const between=(a,b)=>contacts.filter(c=>c.rooms[0]===a&&c.rooms[1]===b).sort((u,v)=>v.widthM-u.widthM);
for(const [a,b] of [[74,117],[505,506],[174,670]]){
  const [c]=between(a,b);
  assert.equal(c.status,'shell-review');
  assert(c.shellIds.length>=2&&c.clearM===0);
}
assert.equal(between(143,670)[0].status,'height-review');
assert.equal(between(143,670)[0].heightDeltaM,.27);
assert.equal(between(174,670)[0].heightDeltaM,.27);
assert.equal(between(174,505)[0].status,'candidate');
assert.equal(between(506,670).length,0);
const es=report.escalator2245085;
assert.equal(es.minFloorEdgeGapM,8.8383);
assert.equal(es.parts.length,4);
assert(es.parts.every(f=>f.owner===null));
const exit=name=>exits.find(e=>e.exit===name);
assert(exits.length===5&&exits.every(e=>e.exitConfirmed===false));
assert.deepEqual(exit('M9').lip,[-6.53,-163.5]);
assert.equal(exit('M9').candidate,null);
assert.equal(exit('M9').nearestEquipmentVertex.horizontalM,36.1706);
assert.equal(exit('M10').candidate.bottomContacts[0].status,'shell-review');
assert.equal(exit('M11').candidate.bottomContacts[0].status,'height-review');
assert.equal(exit('M12').candidate.inRegion,false);
assert.equal(renderNorth(report),readFileSync(new URL('../scripts/audit/north-contacts.svg',import.meta.url),'utf8').replaceAll('\r\n','\n'));
console.log('B1: 123 rooms, 45 shared-boundary pairs, 21 screened pairs. No walkability or exit assignment inferred.');
