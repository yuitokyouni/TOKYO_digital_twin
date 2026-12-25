// The bundle embeds only client files. D1 access and authorization stay on the Worker.
const assets = /*__ASSETS__*/{};
const prefix=/*__PREFIX__*/"";
const mime = {
  html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript',
  json: 'application/json', svg: 'image/svg+xml', txt: 'text/plain', webmanifest: 'application/manifest+json'
};
const stationBounds={oteB1:[59,490],tokyoOte:[225,586],oazoB1:[11,73],oazo1:[55,60],oazo2:[55,50],oazo3:[55,50],oazo4:[55,50],stationNorthB1:[119,184],brickWay:[180,50],yasudaB2:[70,14],stationNorth:[32,17],stationCentral:[11,5],stationConcourse:[205,123],jrSouth:[55,41],southDome:[17,12],tokyoSouth:[13,151],forumB1:[36,36],keiyoGate:[195,35],keiyoB3:[186,40],keiyoB4:[170,32],tokyoB1:[80,55],tokyoMetro:[24,134],maru:[54,55],maruF2:[54,55],maru3:[54,55],maruB2:[16,16]};
const corridors = [...Object.keys(stationBounds),'niju1', 'niju3','nijuPlatform'];
const rooms = ['kitte', 'maru', 'palace', 'hoshinoya'];
const maxBytes = 4096;
const reply = (data, status = 200, extra = {}) => Response.json(data, {
  status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...extra }
});

function serveAsset(request, path) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const versioned=prefix && path.startsWith(prefix+'/');
  const filename = path === '/' ? '/index.html' : versioned ? path.slice(prefix.length) : path;
  // A cached pre-migration document has neither the new HUD nor the
  // correct directory layout. Take it to a fresh document once.
  if(prefix && filename==='/game.js' && !versioned && /^[123]$/.test(new URL(request.url).searchParams.get('rev')||'')){
    return new Response('location.replace("/?release='+prefix.slice(8)+'"+location.hash)', {
      headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}
    });
  }
  if (!Object.hasOwn(assets, filename)) return new Response(null, { status: 404 });
  const type = mime[filename.slice(filename.lastIndexOf('.') + 1)] || 'text/plain';
  return new Response(request.method === 'HEAD' ? null : assets[filename], { headers: {
    'Content-Type': type + '; charset=utf-8',
    'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin'
  }});
}

async function identity(headers, real) {
  // Platform identity always takes precedence. A guest token grants access only
  // to its own guest slot, even if identical to a platform user ID.
  const id = headers.get('oai-authenticated-user-id');
  const key = headers.get('X-Game-Key');
  if (!id && !/^[a-f0-9]{64}$/i.test(key || '')) return null;
  const bytes = new TextEncoder().encode((real ? 'plateau:' : '') + (id ? 'account:' + id : 'guest:' + key.toLowerCase()));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return { signedIn: !!id, owner: Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') };
}

const exact = (v, ...keys) => v !== null && typeof v === 'object' && !Array.isArray(v)
  && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const bounded = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
const outdoors = (p, real) => real ? bounded(p.x, -575, p.z>=610?281:190) && bounded(p.z, -1000, 760) : bounded(p.x, -196, 190) && bounded(p.z, -190, 550);
// Keep the Worker standalone. Tests exercise the same B1 and B2 envelope
// as client/sim/access.js, leaving furniture collision to the renderer.
function subway({x,z},room){
 if(room==='jrSouth'&&(
  bounded(x,53,150)&&bounded(z,-27,-9)||
  bounded(x,133.18,142.79)&&bounded(z,-9,273.12)||
  bounded(x,135.38,140.59)&&bounded(z,273.12,280.12)))return true;
 if(Object.hasOwn(stationBounds,room)){
  const [w,d]=stationBounds[room];
  return bounded(x,-w,w)&&bounded(z,-d,d)
 }
 if(room==='nijuPlatform')return bounded(x,-18,-8)&&bounded(z,-247,-32);
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 if(bounded(x,0,224)&&Math.abs(z+288)<=(x<9.76?3.2:6.4))return true;
 if(bounded(x,162,168)&&bounded(z,-252,-236)||
    bounded(x,162,179.66)&&bounded(z,-252,-244)||
    bounded(x,173.66,179.66)&&bounded(z,-281.6,-244))return true;
 // Same public space as hibBounds in client/sim/hibiya.js.
 if(z>=330)return [
 [-3.25,3.25,330,465],[-10,10,330,342],[-7,-3.25,374,386],
 [10,19.6,330,334],[19.6,127,330,335],[69,86,335,345],
 [127,146,331,346],[155,195,331,346],[146,155,331,335],[146,155,338,346],
 [195,199.64,337.3,342.7],[199.64,226,333,348],[226,284,344.5,349.5],
 [252,261,338.5,344.5],[284,302,338.5,351],
 [3.25,13.25,448,452],[8.75,13.25,452,480],[5,8.75,472,480],
 [-2.25,2.25,465,489],[-6.5,3.25,489,501],[-6.5,-.5,501,526],
 [3.25,6.4,364.4,367.6],[4.6,6.4,367.6,375.8],
 [3.25,15.3,417.385,420.215],
 [9.5,12.5,440,448],[13.25,19.45,455,458],
 [13.25,24,474,478],[20,24,469.8,474],[-15.4,-6.5,494,498]
]
  .some(([l,r,a,b])=>bounded(x,l,r)&&bounded(z,a,b));
 if(!bounded(x,-19,175)||z< -400)return false;
 if(Math.abs(x)<=3.25)return true;
 if(x<0)return Math.abs(z+246)<=7||Math.abs(z+43)<=7||
  (x>=-15&&x<=-11&&((z>=-246&&z<=-216)||(z>=-61&&z<=-43)));
 // Marubiru exterior stairs, including both street landings.
 if(Math.abs(x-141)<=1.96&&bounded(z,-245,-234.95))return true;
 if(Math.abs(x-145.25)<=1.775&&bounded(z,-225.05,-216.55))return true;
 const u=Math.abs(z+230);
 return x<=8&&Math.abs(z)>=45.8&&Math.abs(z)<=50||
  x<=11&&Math.abs(u-5)<=2.051||x>=11&&x<=18&&u<=7.051||
  x>=18&&x<=132&&u<=2.651||x>=132&&u<=6
}
function pose(p, room, real) {
  return exact(p, 'x', 'z', 'yaw') && Number.isFinite(p.yaw)
    && (corridors.includes(room) ? subway(p,room) : room ? bounded(p.x, -14, 14) && bounded(p.z, -12, 12) : outdoors(p, real));
}
function validSave(s, real) {
  return exact(s, 'car', 'walk', 'driving', 'room', 'visited', 'stage', 'timer', 'dest')
    && typeof s.driving === 'boolean' && (s.room === null || (!s.driving && rooms.includes(s.room)))
    && pose(s.car, null, real) && pose(s.walk, s.room, real)
    && Array.isArray(s.visited) && s.visited.length <= rooms.length
    && s.visited.every(v => rooms.includes(v)) && new Set(s.visited).size === s.visited.length
    && Number.isInteger(s.stage) && bounded(s.stage, 0, 5) && bounded(s.timer, 0, 86400)
    && (s.dest === null || (s.stage === 5 && exact(s.dest, 'x', 'z') && outdoors(s.dest, real)));
}
function validWrite(input, real) {
  if(real && exact(input,'save','revision')){
    const {save:s,revision}=input;
    return Number.isSafeInteger(revision) && revision>=0 && exact(s,'version','room','walk','elevation')
      && s.version===2 && (s.room===null||rooms.includes(s.room)||corridors.includes(s.room)) && pose(s.walk,s.room,true)
      && bounded(s.elevation,-1.3,1.3);
  }
  // Keep older clients and stored checkpoints readable.
  const score = exact(input, 'best');
  return (score || (exact(input, 'save', 'revision', 'best') && Number.isSafeInteger(input.revision)
    && input.revision >= 0 && validSave(input.save, real))) && bounded(input.best, 0, 86400);
}

async function readInput(request, real) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return reply({ error: 'json_required' }, 415);
  if (Number(request.headers.get('Content-Length')) > maxBytes) return reply({ error: 'too_large' }, 413);
  if (!request.body) return reply({ error: 'invalid_save' }, 400);
  const reader = request.body.getReader();
  const data = new Uint8Array(maxBytes);
  let used = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (used + value.length > maxBytes) {
      await reader.cancel();
      return reply({ error: 'too_large' }, 413);
    }
    data.set(value, used);
    used += value.length;
  }
  try {
    const input = JSON.parse(new TextDecoder().decode(data.subarray(0, used)));
    if (validWrite(input, real)) return input;
  } catch {}
  return reply({ error: 'invalid_save' }, 400);
}

const select = 'SELECT checkpoint, revision, best FROM progress WHERE owner = ?';
const faster = 'CASE WHEN ?3 > 0 AND (best = 0 OR ?3 < best) THEN ?3 ELSE best END';
const firstSave = `INSERT INTO progress (owner, checkpoint, best, revision) VALUES (?1, ?2, ?3, 1)
  ON CONFLICT(owner) DO UPDATE SET checkpoint = excluded.checkpoint, revision = 1,
    best = ${faster} WHERE progress.revision = 0`;
const nextSave = `UPDATE progress SET checkpoint = ?2, revision = revision + 1,
  best = ${faster} WHERE owner = ?1 AND revision = ?4`;
const scoreOnly = `INSERT INTO progress (owner, best) VALUES (?1, ?2)
  ON CONFLICT(owner) DO UPDATE SET best = excluded.best
  WHERE progress.best = 0 OR excluded.best < progress.best`;

function state(signedIn, row) {
  return { signedIn, save: row?.checkpoint ? JSON.parse(row.checkpoint) : null,
    best: row?.best ?? 0, revision: row?.revision ?? 0 };
}
async function progress(request, db, real) {
  if (!['GET', 'PUT'].includes(request.method)) return reply({ error: 'method' }, 405, { Allow: 'GET, PUT' });
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return reply({ error: 'forbidden' }, 403);
  const player = await identity(request.headers, real);
  if (!player) return reply({ error: 'missing_key' }, 401);
  const { owner, signedIn } = player;
  const read = db.prepare(select).bind(owner);
  if (request.method === 'GET') return reply(state(signedIn, await read.first()));
  const input = await readInput(request, real);
  if (input instanceof Response) return input;
  const { save, revision, best=0 } = input;
  if (!save && best === 0) return reply(state(signedIn, await read.first()));
  const change = !save ? db.prepare(scoreOnly).bind(owner, best)
    : revision === 0 ? db.prepare(firstSave).bind(owner, JSON.stringify(save), best)
    : db.prepare(nextSave).bind(owner, JSON.stringify(save), best, revision);
  // Batch is transactional. A stale checkpoint changes neither position nor time.
  // A score-only update never invalidates the open game's checkpoint revision.
  const [write, latest] = await db.batch([change, read]);
  const conflict = save && write.meta.changes === 0;
  return reply(state(signedIn, latest.results[0]), conflict ? 409 : 200);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path !== '/api/save' && path !== '/api/plateau') return serveAsset(request, path);
    try { return await progress(request, env.DB, path === '/api/plateau'); }
    catch { return reply({ error: 'save_unavailable' }, 503); }
  }
};
