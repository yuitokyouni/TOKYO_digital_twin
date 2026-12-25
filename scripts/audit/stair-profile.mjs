// Node 24. Read-only profile of the four flights in PLATEAU room 143.
// Positions are [street grid x, street grid z, source h] in metres.
// Bearings are clockwise from grid -z, not from geographic north.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {rooms,equipment,closurePairs,bounds} from '../plateau/equipment.mjs';

const round = x => +x.toFixed(4);
const mix = (p,q,t) => p.map((v,i)=>v+(q[i]-v)*t);
const flat = ring => ring.every(p=>p[2]===ring[0][2]);
function inside([u,v],ring) {
  let hit=false;
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [x,z]=ring[i], [a,b]=ring[j];
    if ((z>v)!==(b>v) && u<x+(a-x)*(v-z)/(b-z)) hit=!hit;
  }
  return hit;
}

// The room and installations are separate GML objects. Match by projected
// faces at floor samples and vertical range, never by Run number or file order.
function match(solids,samples) {
  const hits=solids.filter(({vertices,faces})=>{
    const [lo,hi]=bounds(vertices)[2];
    return samples.every(p=>p[2]>=lo && p[2]<=hi && faces.some(([outer,...holes])=>{
      const covers=ring=>inside(p,ring.map(i=>vertices[i]));
      return covers(outer) && !holes.some(covers);
    }));
  });
  assert.equal(hits.length,1,'Ambiguous floor to installation match');
  const [solid]=hits;
  return {part:solid.name.split('4106535 ')[1],id:solid.id,solidRangeH:bounds(solid.vertices)[2]};
}

function sharedBoundary(floorRooms,refs,features) {
  const ref=refs[0], source=features.find(f=>f.id===ref.id);
  assert(source && source.owner===floorRooms[143].id);
  const face=source.faces[ref.face][0].map(i=>source.vertices[i]);
  const bottom=Math.min(...face.map(p=>p[2]));
  const ends=face.filter(p=>p[2]===bottom);
  assert.equal(ends.length,2);
  const [a,b]=ends;
  // Sample both ends of the actual common edge. A room's global min/max
  // may come from another level. No snapping across different heights.
  const floorH=refs.map(({room})=>{
    const matches=(p,q)=>p[0]===q[0] && p[1]===q[1];
    const hits=[];
    for (const ring of floorRooms[room].rings) {
      for (let i=1;i<ring.length;i++) {
        const p=ring[i-1],q=ring[i];
        if ((matches(p,a)&&matches(q,b)) || (matches(p,b)&&matches(q,a))) {
          assert.equal(p[2],q[2]);
          hits.push(p[2]);
        }
      }
    }
    assert.equal(hits.length,1,'Expected one horizontal floor edge per room');
    return round(hits[0]);
  });
  return {rooms:refs.map(r=>r.room),refs,closureBottomH:round(bottom),
    widthM:round(Math.hypot(a[0]-b[0],a[1]-b[1])),floorH,
    deltaM:round(floorH[1]-floorH[0]),walkable:null};
}

export function profile143({floorRooms=rooms(2023),pairs=closurePairs(2023)}={}) {
  const boundary=pairs.find(p=>p.rooms[0]===143 && p.rooms[1]===670);
  assert.equal(boundary?.sharedFaces.length,1);
  const refs=boundary.sharedFaces[0];
  const features=[...equipment(2023,{filter:f=>f.id===refs[0].id ||
    (!f.duplicateOf && /:4106535 (Run|Landing) \d+$/.test(f.name))})];
  const solids=features.filter(f=>f.kind==='run'||f.kind==='landing');
  assert.equal(solids.length,7);
  const {rings,id}=floorRooms[143];
  const flats=rings.filter(flat).sort((a,b)=>b[0][2]-a[0][2]);
  // Three intermediate landings and a fourth horizontal apron at the bottom.
  assert.equal(flats.length,4);
  const levels=[Math.max(...rings.flat().map(p=>p[2])),...flats.map(r=>r[0][2])];
  const runs=levels.slice(1).map((low,i)=>{
    const high=levels[i];
    const band=rings.filter(r=>!flat(r)&&r.every(p=>p[2]>=low && p[2]<=high)).flat();
    function midpoint(h) {
      const ends=[...new Map(band.filter(p=>p[2]===h).map(p=>[p.join(),p])).values()];
      assert.equal(ends.length,2);
      return mix(...ends,.5);
    }
    const top=midpoint(high),bottom=midpoint(low);
    const dx=bottom[0]-top[0],dz=bottom[1]-top[1];
    return {...match(solids,[.25,.5,.75].map(t=>mix(top,bottom,t))),
      top:top.map(round),bottom:bottom.map(round),horizontalM:round(Math.hypot(dx,dz)),
      bearingDeg:round((Math.atan2(dx,-dz)*180/Math.PI+360)%360)};
  });
  const landings=flats.slice(0,-1).map(r=>{
    const center=bounds(r).map(([a,b])=>(a+b)/2);
    assert(inside(center,r));
    return {...match(solids,[center]),floorH:round(r[0][2]),floorRing:rings.indexOf(r)};
  });
  assert.deepEqual(runs.map(r=>r.part),['Run 4','Run 3','Run 2','Run 1']);
  assert.deepEqual(landings.map(l=>l.part),['Landing 3','Landing 2','Landing 1']);
  return {year:2023,room:143,id,equipment:'4106535',candidateExit:'M11',exitConfirmed:false,
    heightDatumVerified:false,bearingReference:'clockwise from grid -z',
    dropM:round(levels[0]-levels.at(-1)),runs,landings,
    turnDeg:round((runs[3].bearingDeg-runs[2].bearingDeg+540)%360-180),
    boundary:sharedBoundary(floorRooms,refs,features)};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(profile143(),null,2));
