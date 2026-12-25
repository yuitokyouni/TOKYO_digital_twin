// Developer-only reader. Never imported by the street renderer.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {geoToGrid} from '../../client/sim/survey.js';

const root = new URL('../../', import.meta.url);
const base = 'data/plateau/equipment/';
const read = path => readFileSync(new URL(path, root));
function checked(path, expected) {
  const bytes = path.endsWith('.gz') ? gunzipSync(read(path), {maxOutputLength: 8 << 20})
    : Buffer.from(read(path).toString('utf8').replaceAll('\r\n', '\n'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, path);
  return JSON.parse(bytes);
}
const floors = JSON.parse(read('data/plateau/manifest.json'));
export const catalog = JSON.parse(read(base + 'manifest.json'));
assert.equal(catalog.schema, 1);
assert.equal(catalog.member, floors.memberSuffix);
assert.equal(catalog.crs, floors.crs);
assert.deepEqual(catalog.axes, floors.axes);
const fit = checked(floors.registration, floors.processed[floors.registration]);
const {fit_deg_x_z:[,tx,tz],rotation_for_row_vectors:[[a,b],[c,d]]} = fit;

function release(year) {
  const entry = catalog.releases.find(r => r.year === year);
  const floor = floors.releases.find(r => r.year === year);
  assert(entry && floor, 'Expected year 2023 or 2025');
  assert.equal(entry.gmlSha256, floor.gmlSha256);
  return {entry, floor};
}

// Match check-extract.mjs. Do not apply this transform to already registered x,z.
// Height is the original source ordinate, never the local scene's walk height.
export function toGrid(year, [lat,lon,h]) {
  assert(Number.isFinite(h));
  const {x,z} = geoToGrid(lat,lon);
  if (year === 2025) return [x,z,h];
  assert.equal(year, 2023);
  const u = Math.round(x*1000)/1000 - 1300, v = Math.round(z*1000)/1000 - 700;
  return [tx+u*a+v*c, tz+u*b+v*d, h];
}

export function rooms(year) {
  const {entry,floor} = release(year);
  const meta = checked(base + entry.roomFile, entry.roomSha256);
  const groupFor = new Map();
  for (const {members,...group} of meta.groups) {
    for (const id of members) {
      assert(!groupFor.has(id), id);
      groupFor.set(id,group);
    }
  }
  const result = meta.rooms.map((r,i) => {
    assert.equal(r.index,i);
    assert(groupFor.has(r.id),r.id);
    return {...r,group:groupFor.get(r.id),rings:[]};
  });
  assert.equal(result.length,floor.rooms);
  assert.equal(groupFor.size,floor.rooms);
  let n = 0;
  for (const file of floor.files) {
    for (const {index,id,firstRing,rings} of checked(file.path,file.sha256)) {
      const room = result[index];
      assert.equal(room.id,id);
      assert.equal(room.rings.length,firstRing);
      for (const ring of rings) room.rings.push(ring.map(p => toGrid(year,p)));
      n += rings.length;
    }
  }
  assert.equal(n,floor.rings);
  return result;
}

// In each face the first ring is exterior. Close each ring back to its first index.
// The XML room owner, if present, does not imply a walkable connection.
export function* equipment(year, {raw=false, filter=()=>true}={}) {
  const {entry} = release(year);
  for (const {file,count,jsonSha256} of entry.files) {
    const batch = checked(base + file,jsonSha256);
    assert.equal(batch.length,count,file);
    for (const row of batch) {
      if (!filter(row)) continue;
      if (!raw) row.vertices = row.vertices.map(p => toGrid(year,p));
      yield row;
    }
  }
}

export function bounds(points) {
  if (!points.length) return null;
  const result = [[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
  for (const p of points) for (let i=0; i<3; ++i) {
    result[i][0] = Math.min(result[i][0],p[i]);
    result[i][1] = Math.max(result[i][1],p[i]);
  }
  return result.map(range => range.map(x => +x.toFixed(4)));
}

// ClosureSurface is a virtual boundary. Identical faces support adjacency,
// not a claim that a passage is open, accessible or on this side of a gate.
// Compare *raw* coordinates. Ignore only cyclic start, winding and hole order.
function cycle(ring, vertices) {
  const points = ring.map(i => vertices[i].join(','));
  const keys = [];
  for (const order of [points, [...points].reverse()]) {
    for (let i=0; i<order.length; ++i) keys.push(order.slice(i).concat(order.slice(0,i)).join('|'));
  }
  return keys.sort()[0];
}
export function closurePairs(year) {
  const ids = new Map(rooms(year).map(r => [r.id,r.index]));
  const groups = new Map();
  for (const r of equipment(year,{raw:true,filter:r=>r.kind==='closure' && r.owner !== null})) {
    r.faces.forEach(([outer,...holes],index) => {
      if (r.degenerateFaces?.includes(index)) return;
      const key = JSON.stringify([cycle(outer,r.vertices),holes.map(h=>cycle(h,r.vertices)).sort()]);
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push({room:ids.get(r.owner),id:r.id,face:index});
    });
  }
  const pairs = new Map();
  for (const refs of groups.values()) {
    if (refs.length !== 2 || refs[0].room === refs[1].room) continue;
    refs.sort((a,b)=>a.room-b.room);
    const key = refs.map(x=>x.room).join('-');
    if (!pairs.has(key)) pairs.set(key,{rooms:refs.map(x=>x.room),evidence:'same-closure-face',
      walkable:null,sharedFaces:[]});
    pairs.get(key).sharedFaces.push(refs);
  }
  return [...pairs.values()];
}

// The pinned FloorSurface extract has all rings in XML order but does not
// label voids. Rejoin them and InteriorWallSurface by source room ID.
export const b1ShellFile = '2023-b1-shell.json.gz';
export function b1Shell(floorRooms=rooms(2023)) {
  const group='grp_c9a88138-20bf-4f12-af26-9b588bc38bcc';
  const data=checked(base+b1ShellFile,'351fc5ca7bbbb679192c1e8bfe06b617063d90e62a7b95448cf90bb536dfee7f');
  assert.equal(data.year,2023);
  assert.equal(data.group,group);
  assert.equal(data.gmlSha256,release(data.year).floor.gmlSha256);
  const selected=floorRooms.filter(r=>r.group.id===group);
  assert.deepEqual(data.rooms.map(r=>r.index),selected.map(r=>r.index));
  const features=[];
  const floors=data.rooms.map(({index,id,holes,walls})=>{
    const room=floorRooms[index];
    assert.equal(room.id,id);
    assert(holes.every(k=>Number.isInteger(k)&&k>0&&k<room.rings.length));
    for(const wall of walls){
      const vertices=wall.vertices.map(v=>toGrid(data.year,v));
      assert(vertices.every(v=>v.every(Number.isFinite)));
      assert(wall.faces.every(face=>face.length>0&&face.every(ring=>
        ring.length>=2&&ring.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length))));
      features.push({...wall,owner:id,kind:'shell',vertices});
    }
    return {...room,holes};
  });
  return {group,floors,features};
}
