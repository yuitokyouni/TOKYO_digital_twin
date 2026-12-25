// Per-frame (1/60 s) continuity probe for a ground<->underground transition.
// Drives the REAL game loop (same movement, link and camera code as the
// browser) through an exit and back, and records the walker's shared-grid
// position, foot height and gaze each step. A continuous space shows ~6 cm of
// travel per frame; a scene teleport shows a metre-scale spike. This measures;
// it never edits a coordinate. Run: node scripts/audit/continuity.mjs [exit]
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const cwd=process.cwd();
// No pixels are produced here, so a stub canvas replaces @napi-rs/canvas.
function stubCanvas(w=1,h=1){
 const canvas={width:w,height:h,clientWidth:w,clientHeight:h};
 const pixels=(a,b)=>({data:new Uint8ClampedArray(4*a*b),width:a,height:b});
 const gradient=()=>({addColorStop(){}});
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*12}),getImageData:(x,y,a,b)=>pixels(a,b),createImageData:pixels},
  {get:(g,k)=>k in g?g[k]:()=>{}});
 canvas.getContext=()=>ctx;return canvas;
}
const elements={screen:stubCanvas(320,180)};
globalThis.document={createElement:()=>stubCanvas(),getElementById:id=>(elements[id]??={classList:{add(){},remove(){}},style:{},lastElementChild:{}})};
globalThis.HTMLElement=class{};
globalThis.matchMedia=()=>({matches:false});
globalThis.devicePixelRatio=1;
globalThis.location=new URL('https://example.com/#club');
globalThis.history={replaceState(o,t,url){globalThis.location=url}};

const exit=process.argv[2]||'stationM9';
let app=readFileSync('client/game.js','utf8').split('\ninit().catch')[0]
 .replaceAll("from './","from '"+pathToFileURL(cwd+'/client/')+'');
app=app.replace('disposeHall(scene);','disposeHall(scene);globalThis.gc?.();');
app+=`
import assert from 'node:assert/strict';
import {grid as atlasGrid,facilityGrid,facilityMapped} from '${pathToFileURL(cwd+'/client/sim/undergroundAtlas.js')}';
import {streetLinks as allStreetLinks} from '${pathToFileURL(cwd+'/client/sim/links.js')}';
// northExits and mapped are already in scope from game.js.
scene=new T.Scene();camera=new T.PerspectiveCamera(57,1,.11,660);
sun=new T.DirectionalLight(0xfff1d4,2.1);
streets={update(){}};
renderer={setSize(){},setPixelRatio(){}};
life={cars:[],clear(){},update(){}};
person=makePerson(0);scene.add(person);
villageDoor={blocked(){return false},update(){}};

// World-grid position of the walker, whichever scene is active. Outdoors the
// human coordinates already ARE grid; indoors we project through the scene's
// own atlas frame, the same transform the live map/arrow uses.
function worldPoint(){
 const id=room?.id;
 if(!id)return {x:human.x,z:human.z};
 if(mapped(id)||facilityMapped(id)){const g=atlasGrid(id,human.x,human.z);return {x:g[0],z:g[1]}}
 return {x:human.x,z:human.z};
}
// Resolve the exit's street-side link, whether or not it is a north well.
const northWell=northExits.find(w=>w.n==='${exit}'.replace('stationM',''))||northExits.find(w=>w.key==='${exit}');
const streetLink=northWell?.street||allStreetLinks.find(g=>g.key==='${exit}');
assert(streetLink,'exit not found: ${exit}');
const w9={street:streetLink};

// Common vertical datum. Street heights sit on the PLATEAU ground (metres above
// the sidewalk). An underground scene reports footY in its OWN local frame whose
// origin may not be the same datum; until that origin is reconciled with the
// street datum, the cross-scene height step is UNVERIFIED, not a real drop.
// We mark a transition's height comparison unverified whenever it crosses from a
// scene with a known street datum to one without (or vice versa).
function hasStreetDatum(id){return !id}            // outdoors only, for now
function sample(){
 const p=worldPoint();
 return {room:room?.id||'street',x:p.x,z:p.z,y:footY(human.x,human.z),datum:hasStreetDatum(room?.id),
  yaw:Math.atan2(Math.sin(camYaw),Math.cos(camYaw))};
}

// Place the walker outdoors just outside the fixed street lip, facing in,
// using the real outdoor placement path (visit), which leaves any hall first.
function placeOutside(){
 const s=w9.street,back=2.0;
 visit({x:s.x-back*Math.sin(s.yaw),z:s.z+back*Math.cos(s.yaw),yaw:s.yaw,elevation:0});
}

// Walk straight forward for a bounded number of frames, letting the REAL game
// loop cross any threshold on physical contact (walk() calls passDoor itself).
// No manual portal() — that was the measurement bug that teleported every frame.
// Returns the per-frame log and the recorded room transitions with their index.
function walkForward(frames){
 const log=[],transitions=[];
 let prev=room?.id||'street';
 for(let i=0;i<frames;i++){
  key.clear();key.add('KeyW');
  walk(1/60);updateCamera(1/60);updateUI();
  const now=room?.id||'street';
  if(now!==prev){transitions.push({frame:i,from:prev,to:now});prev=now}
  log.push(sample());
 }
 key.clear();
 return {log,transitions};
}

// Biggest single-frame change, and whether the height step is across an
// unverified datum boundary (then height is reported but flagged).
function jumps(log){
 let maxH=0,maxV=0,maxYaw=0,at=null,datumCrossed=false;
 for(let i=1;i<log.length;i++){
  const a=log[i-1],b=log[i];
  const h=Math.hypot(b.x-a.x,b.z-a.z);
  const v=Math.abs(b.y-a.y);
  const yaw=Math.abs(Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)))*180/Math.PI;
  if(h>maxH){maxH=h;at={from:a,to:b}}
  if(v>maxV){maxV=v;if(a.datum!==b.datum)datumCrossed=true}
  maxYaw=Math.max(maxYaw,yaw);
 }
 return {maxStepM:+maxH.toFixed(3),maxHeightStepM:+maxV.toFixed(3),
  heightVerified:!datumCrossed,maxYawStepDeg:+maxYaw.toFixed(1),at};
}

// Drive one explicit leg (descend or ascend): walk forward until the room
// changes (the crossing) or a cap, then continue >=1 s and check the walker
// does NOT bounce back into the previous scene. Returns measurements.
function leg(name){
 const startRoom=room?.id||'street';
 const approach=walkForward(600);                 // up to 10 s of forward walking
 const crossed=approach.transitions.length>0;
 const afterRoom=room?.id||'street';
 // Continue >=1 s (90 frames) past the first crossing and watch for a bounce:
 // either returning to the leg's start scene, or any extra transition after the
 // first (a stable continuous crossing settles into exactly one transition).
 const settle=walkForward(90);
 const all=[...approach.log,...settle.log];
 const allTransitions=approach.transitions.concat(settle.transitions);
 const reentered=settle.transitions.some(t=>t.to===startRoom)||allTransitions.length>1;
 const j=jumps(all);
 return {name,startRoom,afterRoom,crossed,transitions:allTransitions,
  reenteredPreviousScene:reentered,
  maxStepM:j.maxStepM,maxHeightStepM:j.maxHeightStepM,heightVerified:j.heightVerified,
  maxYawStepDeg:j.maxYawStepDeg,spike:j.at};
}

placeOutside();
const descend=leg('descend');
placeOutside();
// For ascend, first go underground, then turn around and walk back up.
walkForward(600);
camYaw=camYaw+Math.PI;human.yaw=human.yaw+Math.PI;updateCamera(0,true);
const ascend=leg('ascend');

const report={exit:'${exit}',note:'通常歩行のみ。portal()の毎フレーム呼び出しは撤去。',descend,ascend};
console.log(JSON.stringify(report,null,2));
globalThis.__continuity=report;
`;
await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64'));
