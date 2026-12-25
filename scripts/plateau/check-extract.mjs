// Offline source checks. This tool does not load the game or edit its coordinates.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {geoToGrid} from '../../client/sim/survey.js';
import {buildings,streets,graph} from '../../client/data/tokyo.js';
import {skylines} from '../../client/data/skylines.js';
import {railLoops,railFaces,railVertices,railGates} from '../../client/data/rail.js';

const root=new URL('../../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n');
const json=path=>JSON.parse(read(path));
const manifest=json('data/plateau/manifest.json');
function verify(path,sha){
  assert.equal(createHash('sha256').update(read(path)).digest('hex'),sha,path);
}
for(const [path,sha] of Object.entries(manifest.processed))verify(path,sha);
assert.deepEqual(railGates,json('scripts/plateau/gates.json'));
assert.deepEqual([buildings.length,new Set(buildings.map(b=>b.id)).size,streets.length,graph.length,
  Object.keys(skylines).length,railLoops.length,railVertices.length,railFaces.length/3,railGates.length],
  [609,608,1069,304,26,5,470,478,11]);
const expected=manifest.releases.flatMap(r=>r.files.map(f=>f.path));
assert.deepEqual(readdirSync(new URL('data/plateau/floors/',root)).filter(p=>p.endsWith('.json'))
  .sort().map(p=>'data/plateau/floors/'+p),expected);

// Same row-vector transform as register_rail.py. The original h is never a JR B1 offset.
const {fit_deg_x_z:[,tx,tz],rotation_for_row_vectors:[[a,b],[c,d]]}=json(manifest.registration);
function bounds(year,room){
  const points=room.rings.flat().map(([lat,lon,h])=>{
    const {x,z}=geoToGrid(lat,lon);
    if(year===2025)return [x,z,h];
    const u=Math.round(x*1000)/1000-1300,v=Math.round(z*1000)/1000-700;
    return [tx+u*a+v*c,tz+u*b+v*d,h];
  });
  if(!points.length)return null;
  return [0,1,2].map(i=>{
    const values=points.map(p=>p[i]);
    return [Math.min(...values),Math.max(...values)].map(n=>Number(n.toFixed(3)));
  });
}

const args=process.argv.slice(2);
assert(args.length===0||args.length===2,'usage: npm run plateau:check [-- YEAR ROOM_INDEX]');
let match;
for(const release of manifest.releases){
  const {year,files}=release,rooms=[],ids=new Set();
  let rings=0,points=0;
  for(const {path,firstRoom,lastRoom,sha256} of files){
    verify(path,sha256);
    const parts=json(path);
    assert.deepEqual([parts[0].index,parts.at(-1).index],[firstRoom,lastRoom]);
    for(const {index,id,firstRing,rings:part} of parts){
      if(index===rooms.length){
        assert(id&&!ids.has(id),id);
        ids.add(id);
        rooms.push({index,id,rings:[]});
      }
      const room=rooms.at(-1);
      assert.deepEqual([index,id,firstRing],[room.index,room.id,room.rings.length],path);
      for(const ring of part){
        assert(ring.length>=4&&ring.every(p=>p.length===3&&p.every(Number.isFinite)),id);
        assert.deepEqual(ring[0],ring.at(-1),id);
        points+=ring.length;
        rings++;
      }
      room.rings.push(...part);
    }
  }
  assert.deepEqual([rooms.length,rings,points],[release.rooms,release.rings,release.points],String(year));
  if(!args.length)console.log(year,rooms.length,'rooms,',rings,'rings,',points,'points');
  if(String(year)===args[0]&&/^\d+$/.test(args[1])){
    const room=rooms[Number(args[1])];
    if(room)match={year,index:room.index,id:room.id,rings:room.rings.length,
      ranges_gridX_gridZ_sourceH_m:bounds(year,room)};
  }
}
if(args.length){
  assert(match,'No matching release and room index');
  console.log(JSON.stringify(match,null,2));
}else console.log('v'+manifest.version+' ground, underground and estimated gates match the recorded files.');
