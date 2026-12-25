// Standalone, read-only. No original CityGML, network, server or npm dependencies.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {catalog,rooms,equipment,bounds,closurePairs,toGrid,b1ShellFile,b1Shell} from './equipment.mjs';

const dir = new URL('../../data/plateau/equipment/',import.meta.url);
const json = name => JSON.parse(readFileSync(new URL(name,dir)));
assert.deepEqual(catalog.releases.map(x=>x.year),[2023,2025]);
assert.deepEqual(readdirSync(dir).filter(f=>f.endsWith('.gz')).sort(),
  [...catalog.releases.flatMap(y=>y.files.map(f=>f.file)),b1ShellFile].sort());
const shell=b1Shell();
assert.equal(shell.floors.length,123);
assert.equal(shell.floors.flatMap(r=>r.holes).length,19);
assert.equal(shell.features.length,123);
const expected = {
  2023: [736,47,13013,713804,13,53,292],
  2025: [25,1,80,10509,0,0,0]
};
const bump = (totals,key) => {totals[key] = (totals[key]||0)+1};
for (const entry of catalog.releases) {
  const {year} = entry, lookup = rooms(year);
  const ids = new Set(lookup.map(r=>r.id));
  const meta = json(entry.roomFile);
  assert.equal(new Set(meta.groups.map(g=>g.id)).size,entry.groups);
  assert.equal(ids.size,entry.rooms);
  const types={},kinds={},seen=new Map(),duplicates=[],stairs=[],es=[];
  let faces=0,holes=0,degenerate=0,nearest=Infinity;
  for (const row of equipment(year,{raw:true})) {
    const {id,owner,vertices,type,kind,name} = row;
    assert(id && !seen.has(id),id);
    assert(owner===null || ids.has(owner),id);
    assert(vertices.length && row.faces.length,id);
    bump(types,type);
    bump(kinds,kind);
    if (row.duplicateOf) duplicates.push([id,row.duplicateOf]);
    const vertical = ['run','landing','stair','landingSurface','escalator'].includes(kind);
    for (const point of vertices) {
      assert(point.length===3 && point.every(Number.isFinite),id);
      const [x,z,h] = toGrid(year,point);
      assert(Math.abs(x)<4000 && Math.abs(z)<4000 && h===point[2],id);
      // M9 upper lip in the reference model at PR #3, 32c0a11. Not a surveyed anchor.
      if (vertical) nearest=Math.min(nearest,Math.hypot(x+6.53,z+163.5));
    }
    const short=[], keys=[];
    for (const [index,face] of row.faces.entries()) {
      assert(face.length>0,id);
      ++faces;
      holes+=face.length-1;
      let bad=false;
      for (const ring of face) {
        assert(ring.length>=2 && ring.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length),id);
        if (new Set(ring).size<3) bad=true;
      }
      if (bad) short.push(index);
      // Compare aliases without relying on their face or vertex table ordering.
      keys.push(JSON.stringify(face.map(ring=>ring.map(i=>vertices[i]))));
    }
    assert.deepEqual(short,row.degenerateFaces??[],id);
    degenerate+=short.length;
    const sig=createHash('sha256').update(JSON.stringify([type,keys.sort()])).digest('hex');
    seen.set(id,{sig,duplicate:!!row.duplicateOf});
    if (/:4106535( |$)/.test(name)) stairs.push(row);
    if (name.endsWith(':2245085')) es.push(row);
  }
  for (const [id,source] of duplicates) {
    assert(!seen.get(source)?.duplicate && seen.get(id).sig===seen.get(source)?.sig,id);
  }
  assert.equal(new Set([...seen.values()].map(v=>v.sig)).size,seen.size-duplicates.length);
  const counts=[ids.size,meta.groups.length,seen.size,faces,holes,degenerate,duplicates.length];
  assert.deepEqual(counts,expected[year]);
  assert.deepEqual(counts,[entry.rooms,entry.groups,entry.features,entry.faces,entry.holes,
    entry.degenerateFaces,entry.repeats]);
  assert.deepEqual(types,entry.byType);
  assert.deepEqual(kinds,entry.byKind);
  const pairs = closurePairs(year);
  if (year===2023) {
    assert.deepEqual(lookup.filter(r=>!r.rings.length).map(r=>r.index),[207,291]);
    assert.equal(lookup[143].id,'room_d801db53-41c5-4ce5-aa35-37f5617f4f65');
    assert.deepEqual(bounds(lookup[143].rings.flat()),[[39.8638,57.4239],[-150.0852,-144.0799],[-2.7,2.6914]]);
    // Room 143 specifically: the three horizontal landings delimit four sloping
    // groups. Reconstruct the centre of each high and low edge from all of its
    // triangles, without treating equipment solids as the floor surface.
    const rings=lookup[143].rings;
    const levels=[...new Set([Math.max(...rings.flat().map(p=>p[2])),
      ...rings.filter(r=>r.every(p=>p[2]===r[0][2])).map(r=>r[0][2])])].sort((x,y)=>y-x);
    const runs=levels.slice(1).map((low,i)=>{
      const high=levels[i];
      const band=rings.filter(r=>r.every(p=>p[2]>=low && p[2]<=high)
        && r.some(p=>p[2]!==r[0][2])).flat();
      function midpoint(h) {
        const ends=[...new Map(band.filter(p=>p[2]===h).map(p=>[p.join(','),p])).values()];
        assert.equal(ends.length,2);
        return ends[0].map((v,j)=>(v+ends[1][j])/2);
      }
      const top=midpoint(high),bottom=midpoint(low);
      const [dx,dz]=bottom.map((v,j)=>v-top[j]);
      return {dx,dz,horizontal:Math.hypot(dx,dz)};
    });
    assert.deepEqual(runs.map(r=>+r.horizontal.toFixed(2)),[3.28,3.60,3.30,1.17]);
    assert(runs.slice(0,3).every(r=>r.dx<0 && Math.abs(r.dz)<.10));
    assert(runs[3].dz<0 && Math.abs(runs[3].dx)<.10);
    console.log('Room 143 floor: runs (m)',runs.map(r=>r.horizontal.toFixed(2)).join(' / '),
      'drop (m)',(levels[0]-levels.at(-1)).toFixed(4));
    assert.equal(stairs.length,14);
    const named=stairs.filter(r=>!r.duplicateOf);
    assert.deepEqual(named.map(r=>r.name.split('4106535 ')[1]).sort(),
      ['Landing 1','Landing 2','Landing 3','Run 1','Run 2','Run 3','Run 4']);
    const run4=named.find(r=>r.name.endsWith('Run 4'));
    assert.deepEqual(bounds(run4.vertices.map(p=>toGrid(year,p))),
      [[54.3368,57.4239],[-147.8986,-144.0799],[1.2664,2.8575]]);
    assert.equal(lookup[506].id,'room_0ab67f6b-a3f0-46d1-bcb9-7423d556ae7a');
    assert(es.length===4 && es.every(r=>r.kind==='escalator'));
    assert.equal(es.find(r=>r.id==='inst_f90ad704-7e5f-4836-960a-007730febef9').faces.length,3747);
    assert.deepEqual(pairs,json('2023-pairs.json'));
    assert.equal(pairs.length,192);
    assert.equal(pairs.reduce((s,p)=>s+p.sharedFaces.length,0),358);
    assert(pairs.some(p=>p.rooms[0]===143 && p.rooms[1]===670));
    assert(pairs.every(p=>p.walkable===null));
    assert(nearest>36 && nearest<37);
    console.log('M9 reference to nearest stair/landing/ES vertex:',nearest.toFixed(2),'m (unassigned)');
  } else {
    assert.deepEqual([kinds.EF_35,kinds.EF_80,kinds.door,kinds.window],[22,1,26,2]);
    assert.equal(pairs.length,0);
    // A second application of the 2023 fit to 2025 must fail the reference check.
    assert.deepEqual(bounds(lookup[0].rings.flat()),[[474.2393,487.1698],[-149.1136,-120.0755],[-2.1087,3.2157]]);
  }
  console.log(year,ids.size,'rooms,',seen.size,'records,',faces,'faces,',pairs.length,'candidate room pairs');
}
