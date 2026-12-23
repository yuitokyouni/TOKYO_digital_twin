// Run with node tests/layout.mjs. No browser or network required.
import assert from 'node:assert/strict';
import { Scene } from '../client/lib/three.js';
import { traffic } from '../client/sim/traffic.js';
import {
  nodes, links, onRoad, roadAt, directions, goals, parking, viewTarget, lots, doors
} from '../client/world/layout.js';

const start = { x: 0, z: 177.6, yaw: Math.PI / 2 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const point = p => [p.x, p.z];
const lot = id => lots.find(l => l.id === id);
const reached = new Set([nodes[0]]);
for (const a of reached) {
  for (const b of a.next) {
    assert.ok(b.next.includes(a), 'Roads must work in both directions');
    assert.ok(links.some(e => e.a === a && e.b === b || e.b === a && e.a === b));
    reached.add(b);
  }
}
assert.equal(reached.size, nodes.length, 'Disconnected road network');
for (const {a, b} of links) {
  assert.ok(a.next.includes(b) && b.next.includes(a));
  assert.ok(a.x === b.x || a.z === b.z);
  assert.equal(distance(a, b), 90);
}

// No former grid street may cross Tokyo Station or the garden west of Hibiya-dori.
for (const z of [90, 270, 360]) {
  for (let x = -165; x <= -105; x += 5) assert.ok(!onRoad(x, z));
}
for (let z = 105; z <= 255; z += 5) {
  for (let x = 105; x <= 180; x += 5) assert.ok(!onRoad(x, z));
}
for (const [x, z] of [[-135, 180], [-135, 450], [135, 270], [45, 540]]) {
  assert.ok(onRoad(x, z), 'Missing road at ' + [x, z]);
}

// The station faces west across Gyoko-dori. Shin-Maru is north of Maru.
const [station, kitte, moat, forest] = goals;
assert.deepEqual(point(station), [90, 180]);
assert.ok(lot('shin').x < station.x && lot('shin').z < station.z);
assert.ok(lot('maru').x === lot('shin').x && lot('maru').z > station.z);
assert.ok(lot('kitte').x > station.x && lot('kitte').z > station.z);
assert.ok(kitte.z > station.z && kitte.z < lot('kitte').z);
assert.ok(lot('museum').z > lot('kitte').z && lot('forum').z > lot('museum').z);
assert.ok(moat.x < -90 && moat.z === station.z);
assert.ok(lot('palace').x < -90 && lot('palace').z < moat.z);
assert.ok(lot('hoshinoya').z < forest.z && forest.z < 0);
assert.ok(forest.foot && !onRoad(...point(forest)));
assert.equal(viewTarget(forest, true), parking);
assert.equal(viewTarget(forest, false), forest);
assert.ok(distance(forest, parking) < 50);

function checkDrive(a, b) {
  const path = directions(a, b);
  assert.deepEqual(point(path[0]), point(a));
  assert.deepEqual(point(path.at(-1)), point(b));
  assert.deepEqual(point(path[1]), point(roadAt(a)));
  assert.deepEqual(point(path.at(-2)), point(roadAt(b)));
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1], q = path[i];
    const n = Math.max(1, Math.ceil(distance(p, q) / 2));
    for (let j = 0; j <= n; j++) {
      const x = p.x + (q.x - p.x) * j / n;
      const z = p.z + (q.z - p.z) * j / n;
      assert.ok(onRoad(x, z), 'Route leaves road at ' + [x, z]);
    }
  }
}
let previous = start;
for (const goal of goals) {
  const target = viewTarget(goal, true);
  checkDrive(previous, target);
  checkDrive(start, target);
  previous = target;
}
for (const id of ['hoshinoya', 'palace', 'maru', 'kitte']) {
  const door = doors[id];
  assert.ok(door && !onRoad(...point(door)), 'Entrance missing or on roadway at ' + id);
  checkDrive(start, door.curb);
  assert.deepEqual(point(door.curb), point(roadAt(door)));
}

// Two full signal cycles with the player stationary. Use the actual Three.js
// models without a renderer so broken imports and model interfaces fail here.
const obstacle = { x: 13.75, z: 135, w: 1, d: 3 };
const sim = traffic(new Scene(), [obstacle]);
assert.ok(sim.cars.length > 0 && sim.peds.length > 0);
const next = sim.cars.map(c => c.next);
let crossings = 0;
for (let tick = 1; tick <= 760; tick++) {
  const t = tick / 20;
  sim.update(.05, t, start, start, true);
  for (const c of sim.cars) {
    assert.ok(onRoad(c.x, c.z), 'Off-road NPC ' + c.id);
    assert.ok(Number.isFinite(c.yaw + c.speed));
    assert.ok(distance(c, start) > 2, 'Parked car overlap');
    if (c.next === next[c.id]) continue;
    const stop = c.rt.stops[next[c.id]];
    const phase = (t + (stop.ns ? 0 : 9.5)) % 19;
    assert.ok(phase < 9.5, 'Red-light entry at ' + stop.id);
    next[c.id] = c.next;
    crossings++;
  }
  for (const p of sim.peds) {
    const x = p.x + p.dx * p.u, z = p.z + p.dz * p.u;
    assert.ok(!onRoad(x, z) && Number.isFinite(x + z));
    assert.ok(Math.abs(x - obstacle.x) > obstacle.w || Math.abs(z - obstacle.z) > obstacle.d);
  }
}
assert.ok(crossings >= sim.cars.length, 'Traffic is stalled');
const {x, z} = sim.cars[0];
sim.clear(x, z);
assert.ok(sim.cars.every(c => distance({x, z}, c) > 9), 'Spawn area still occupied');
console.log(`Layout passed (${nodes.length} junctions, ${links.length} roads, ${goals.length} goals, ${crossings} NPC crossings)`);
