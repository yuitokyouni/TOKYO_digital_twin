// Run with node --experimental-sqlite tests/worker.mjs. No hosted records are touched.
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

import {DB,db,source} from '../scripts/local-db.mjs';
let path = 'https://game.example/api/save';
const guest = { 'X-Game-Key': 'aa'.repeat(32) };
const other = { 'X-Game-Key': 'ab'.repeat(32) };
const account = { 'oai-authenticated-user-id': guest['X-Game-Key'] };
const fetchSave = (headers, input, env = { DB }) => worker.fetch(new Request(path, {
  method: input === undefined ? 'GET' : 'PUT', headers: { 'Content-Type': 'application/json', ...headers },
  body: typeof input === 'string' ? input : JSON.stringify(input)
}), env);
async function call(status, headers, input, env) {
  const response = await fetchSave(headers, input, env);
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  assert.match(response.headers.get('cache-control'), /no-store/);
  return data;
}

const empty = { signedIn: false, save: null, best: 0, revision: 0 };
const save = { car: { x: -196, z: 550, yaw: .54 }, walk: { x: 190, z: -190, yaw: -.1 },
  driving: true, room: null, visited: [], stage: 0, timer: 53.4, dest: null };
const inside = { ...save, walk: { x: -14, z: 12, yaw: 0 }, driving: false,
  room: 'kitte', visited: ['kitte', 'palace'], stage: 5, dest: { x: 4.3, z: 155 } };
const first = { save, revision: 0, best: 99.4 };
await call(401, {});
await call(401, { 'X-Game-Key': 'f'.repeat(63) }, first);
await call(403, { ...guest, 'Sec-Fetch-Site': 'cross-site' }, first);
await call(503, guest, undefined, {});
await call(415, { ...guest, 'Content-Type': 'text/plain' }, first);
await call(413, guest, 'x'.repeat(4097));
await call(400, guest, '{');
assert.equal((await worker.fetch(new Request(path, {method: 'POST'}), {DB})).status, 405);
assert.deepEqual(await call(200, guest), empty);
assert.deepEqual(await call(200, guest, { best: 0 }), empty);
assert.deepEqual(await call(409, guest, { ...first, revision: 7 }), empty);
assert.equal(db.prepare('SELECT count(*) AS n FROM progress').get().n, 0);
const saved = { ...empty, save, revision: 1, best: 99.4 };
assert.deepEqual(await call(200, guest, first), saved);
assert.deepEqual(await call(200, guest), saved);
assert.deepEqual(await call(409, guest, { ...first, best: 5 }), saved);
assert.deepEqual(await call(200, other), empty);
assert.deepEqual(await call(200, account), { ...empty, signedIn: true });
assert.deepEqual(await call(200, { ...other, ...account }, { best: 61.2 }), { ...empty, signedIn: true, best: 61.2 });
assert.deepEqual(await call(200, account, first), { ...saved, signedIn: true, best: 61.2 });
assert.deepEqual(await call(200, { ...guest, ...account }), { ...saved, signedIn: true, best: 61.2 });
assert.deepEqual(await call(200, other), empty);
const current = { ...saved, save: inside, revision: 2 };
assert.deepEqual(await call(200, guest, { save: inside, revision: 1, best: 0 }), current);
assert.deepEqual(await call(409, guest, { ...first, revision: 1 }), current);
assert.deepEqual(await call(200, guest, { best: 101 }), current);
assert.deepEqual(await call(200, guest, { best: 92.63 }), { ...current, best: 92.63 });
const attempts = await Promise.all([78, 81].map(best => fetchSave(guest, { save, revision: 2, best })));
assert.deepEqual(attempts.map(r => r.status).sort(), [200, 409]);
const winner = await attempts.find(r => r.status === 200).json();
assert.deepEqual(await attempts.find(r => r.status === 409).json(), winner);
assert.deepEqual(await call(200, guest), winner);
assert.equal(winner.revision, 3);

for (const delta of [
  {owner: 'x'}, {stage: 6}, {stage: 1.1}, {driving: 1}, {timer: 86401}, {timer: -1},
  {timer: '17'}, {room: 'other'}, {room: 'maru', driving: false}, {room: 'kitte'},
  {visited: ['maru', 'maru']}, {visited: ['tokyo']}, {visited: {}},
  {car: {...save.car, x: -197}}, {walk: {...save.walk, yaw: null}}, {car: {...save.car, name: 'x'}},
  {stage: 5, dest: {x: 0, z: -191}}, {stage: 5, dest: {x: 0, z: 1, more: 1}}
]) await call(400, guest, { save: {...save, ...delta}, revision: 3, best: 0 });
for (const bad of [null, [], 'null', {best: -1}, {best: '42'}, {best: 1, extra: 0}, {...first, revision: 1.5},
  {...first, revision: -1}, {...first, save: null}, {...first, user: 'someone'}]) await call(400, guest, bad);
assert.deepEqual(await call(200, guest), winner);
for (const {owner, checkpoint} of db.prepare('SELECT owner, checkpoint FROM progress').all()) {
  assert.match(owner, /^[a-f0-9]{64}$/);
  assert.notEqual(owner, guest['X-Game-Key']);
  assert.deepEqual(JSON.parse(checkpoint), save);
}
// Same device, two independent maps and best times.
path = 'https://game.example/api/plateau';
assert.deepEqual(await call(200, guest), empty);
const district = {...save, car:{x:-108.4,z:-657.2,yaw:-1.4}, walk:{x:-110.1,z:-689,yaw:0},driving:false};
const next = {...first,save:district};
assert.deepEqual(await call(200, guest,next),{...saved,save:district});
assert.deepEqual(await call(200, other),empty);
await call(400, guest, {...next,save:{...district,walk:{x:0,z:-1001,yaw:0}}});
const walk={version:2,walk:{x:-29.6,z:-172.45,yaw:.016},room:null,elevation:.365};
const update={revision:1,save:walk};
assert.deepEqual((await call(200,guest,update)).save,walk);
assert.deepEqual((await call(409,guest,update)).save,walk);
await call(400,guest,{revision:2,save:{...walk,elevation:80}});
await call(400,guest,{revision:2,save:{...walk,room:'club'}});
const passage={...walk,room:'niju3',walk:{x:1.2,z:-47.5,yaw:Math.PI}};
await call(400,guest,{revision:2,save:{...passage,walk:{x:5,z:10,yaw:0}}});
await call(400,guest,{revision:2,save:{...passage,walk:{x:5,z:51,yaw:0}}});
assert.deepEqual((await call(200,guest,{revision:2,save:passage})).save,passage);
assert.deepEqual((await call(200,guest)).save,passage);
let revision=3;
for(const [room,x,z,code] of [['niju3',1,51,200],['niju1',1,-399,200],['niju3',1,-401,400],
 ['oteB1',-32,-470,200],['oteB1',-32,-495,400],
 ['tokyoOte',196,-368,200],['tokyoOte',-215,-334,200],['tokyoOte',-214,-597,400],['niju3',291,347,200],['niju3',91,332,200],['niju3',291,367,400],
 ['niju1',-9,336,200],['niju3',9,336,200],['niju1',-13,336,400],['niju1',13,336,400],
 ['niju1',148,336,400],['niju1',151,336,400],['niju3',-6.5,380,200],['niju3',0,450,200],
 ['niju1',11,450,200],['niju1',11,468,200],['niju3',5.7,476,200],['niju1',6,468,400],
 ['niju3',0,475,200],['niju3',3.5,476,400],['niju1',-3.5,525.5,200],['niju3',-3.5,540,400],
 ['niju3',165,-240,200],['niju3',171,-248,200],['niju3',176.66,-263,200],['niju3',172,-263,400],
 ['niju3',124,-293,200],['niju3',124,-295,400],['stationNorthB1',38.4,-142,200],['stationNorthB1',24.45,-182.95,200],['stationNorthB1',24.45,-185,400],
 ['niju3',220,-288,200],['niju3',212,-300,400],['niju1',4,221,400],
 [null,193.84,648.25,200],[null,228,642.64,200],[null,228,590,400],[null,300,655,400],
 ['niju3',145.25,-217.14,200],['niju3',146.23,-220,200],['niju3',143.4,-220,400],['niju3',145.25,-216.3,400],
 ['niju3',141,-244.41,200],['niju1',142.45,-240,200],['niju3',143.04,-240,400],['niju3',141,-245.1,400],
 ['maru',0,47,200],['maruF2',1,15,200],['maruB2',0,0,200],['maruB2',220,0,400],['niju3',7,-230,400],['niju1',93,-230,200],['niju3',131,-250,400],['niju3',-13,-218,200],['nijuPlatform',3,-216,400],['nijuPlatform',-16,-145,200],['niju1',170,-230,200],
 ['stationNorth',7,-4,200],['stationCentral',9,1,200],['stationConcourse',158,-116.88,200],
 ['jrSouth',129,-15,200],['jrSouth',138,111,200],['jrSouth',137.98,279,200],['jrSouth',138,286,400],
 ['niju3',5.5,375,200],['niju3',14.5,418.8,200],['niju3',11,440.8,200],['niju3',18.7,456.5,200],
 ['niju3',22,470.6,200],['niju3',-14.6,496,200],['niju3',-14.6,499,400],
 ['jrSouth',46,-25,200],['jrSouth',60,-2,400],['southDome',-14,0,200],['tokyoSouth',-11,143,200],['tokyoSouth',-11,164,400],
 ['maru3',4,6.24,200],['forumB1',0,5.2,200],['keiyoGate',-14,6.2,200],
 ['brickWay',-89,-42,200],['brickWay',-151.5,17.7,200],['brickWay',-181,26,400],['brickWay',-400,1,400],['yasudaB2',-44,-5,200],['yasudaB2',-60,-12,200],['yasudaB2',0,29,400],
 ['oazoB1',0,71,200],['oazoB1',0,80,400],['stationNorthB1',100.5,-145,200],
 ['oazo1',0,-57,200],['oazo2',39.9,-41,200],['oazo3',45,-9,200],['oazo4',11,-2,200],['oazo4',80,-9,400],
 ['keiyoB3',-9,0,200],['keiyoGate',192,11,200],['keiyoB3',178,-13,200],['keiyoB4',94,9.6,200],['keiyoB3',300,0,400],['keiyoB4',-76,9.6,200],['tokyoB1',-38,0,200],
 ['tokyoMetro',3.2,18,200],['tokyoB1',1000,0,400],['keiyoB4',0,300,400]]){
 const save={...walk,room,walk:{x,z,yaw:0}};
 const r=await call(code,guest,{revision,save});
 if(code===200){assert.deepEqual(r.save,save);revision++}
}
assert.deepEqual(await call(200,other),empty);
path = 'https://game.example/api/save';
assert.deepEqual(await call(200, guest),winner);
db.close();

// Insert three text fixtures in memory, without touching the build output.
const fixtures = {'/index.html':'<main>東京</main>', '/game.js':'export {}', '/ui.css':'body{}'};
const code = source('worker/index.js').replace('/*__ASSETS__*/{}', () => JSON.stringify(fixtures));
const { default: site } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
async function get(path, method = 'GET') {
  return site.fetch(new Request('https://game.example' + path, {method}), {});
}
for (const [url, file, mime] of [['/', '/index.html', 'text/html'], ['/game.js?rev=4', '/game.js', 'text/javascript'], ['/ui.css', '/ui.css', 'text/css']]) {
  const response = await get(url);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), mime + '; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'no-cache');
  assert.equal(await response.text(), fixtures[file]);
  const head = await get(url, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
}
assert.equal((await get('/worker/index.js')).status, 404);
assert.equal((await get('/index.html', 'POST')).status, 405);
console.log('Worker tests passed: static content, validation, isolated saves, revision conflicts and best times.');
