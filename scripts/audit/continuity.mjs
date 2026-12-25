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
function sample(){
 const p=worldPoint();
 return {room:room?.id||'street',x:p.x,z:p.z,y:footY(human.x,human.z),
  yaw:Math.atan2(Math.sin(camYaw),Math.cos(camYaw))};
}
const w9=northExits.find(w=>w.n==='${exit}'.replace('stationM',''))||northExits.find(w=>w.key==='${exit}');
assert(w9,'exit not found: ${exit}');

// Place the walker outdoors just outside the fixed street lip, facing in,
// using the real outdoor placement path (visit), which leaves any hall first.
function startOutside(){
 const s=w9.street,back=2.0;
 visit({x:s.x-back*Math.sin(s.yaw),z:s.z+back*Math.cos(s.yaw),yaw:s.yaw,elevation:0});
}

// Walk forward N steps, recording each frame, crossing whatever doors arise.
function record(steps){
 const log=[];
 for(let i=0;i<steps;i++){
  key.clear();key.add('KeyW');
  walk(1/60);updateCamera(1/60);updateUI();
  // The walker auto-crosses at a threshold via portal() on the door action.
  if(!$('doorAction').hidden){const before=room?.id;portal();if(room?.id!==before){/* crossed */}}
  log.push(sample());
 }
 key.clear();
 return log;
}

function jumps(log){
 let maxH=0,maxV=0,maxYaw=0,at=null;
 for(let i=1;i<log.length;i++){
  const a=log[i-1],b=log[i];
  const h=Math.hypot(b.x-a.x,b.z-a.z);
  const v=Math.abs(b.y-a.y);
  const yaw=Math.abs(Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)))*180/Math.PI;
  if(h>maxH){maxH=h;at={from:a,to:b}}
  maxV=Math.max(maxV,v);maxYaw=Math.max(maxYaw,yaw);
 }
 return {maxStepM:+maxH.toFixed(3),maxHeightStepM:+maxV.toFixed(3),maxYawStepDeg:+maxYaw.toFixed(1),at};
}

startOutside();
const down=record(900);
const descend=jumps(down);
const up=record(900);
const ascend=jumps(up);
const report={exit:'${exit}',
 descend:{maxStepM:descend.maxStepM,maxHeightStepM:descend.maxHeightStepM,maxYawStepDeg:descend.maxYawStepDeg,
  rooms:[...new Set(down.map(s=>s.room))]},
 ascend:{maxStepM:ascend.maxStepM,maxHeightStepM:ascend.maxHeightStepM,maxYawStepDeg:ascend.maxYawStepDeg,
  rooms:[...new Set(up.map(s=>s.room))]}};
if(descend.at)report.descend.spike=descend.at;
if(ascend.at)report.ascend.spike=ascend.at;
console.log(JSON.stringify(report,null,2));
globalThis.__continuity=report;
`;
await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64'));
