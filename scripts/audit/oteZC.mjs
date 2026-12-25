// Render the isolated paid transfer using the same lens and filenames as rail.mjs.
// node scripts/audit/oteZC.mjs [output directory] [view name regexp]
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {walkEye} from '../../client/sim/perspective.js';
import {oteZCRoom as level} from '../../client/world/oteZC.js';
import {indoorMap} from '../../client/ui/indoorMap.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/tokyo-district';
mkdirSync(out,{recursive:true});
globalThis.document={createElement:()=>createCanvas(1,1)};
const room={id:level.id,level};
const W=1024,H=576,scene=new T.Scene(),can=createCanvas(W,H),plan=createCanvas(750,950);
const ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,W/H,.11,660);
level.build(scene,()=>{});ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
for(const [name,[x,z,yaw,elevation=-.02]] of Object.entries({
 oteZC:level.start,
 oteZCStairs:[19.14,.32,-Math.PI/2,.04],
 oteZCTurn:[-15.7,1.45,Math.PI,.036],
 oteZCUpper:[-15.7,20.7,0,-.38],
 oteZCReturn:[-13.7,1.39,Math.PI/2]
})){
 if(process.argv[3]&&!name.match(process.argv[3]))continue;
 cam.position.set(x,walkEye+level.floor(x,z),z);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
 ren.render(scene,cam);writeFileSync(join(out,name+'.jpg'),can.toBuffer('image/jpeg',91));
 // Local map only. No atlas projection or zoom levels exist for this room.
 indoorMap(plan,room,{x,z},yaw);
 writeFileSync(join(out,name+'-map0.jpg'),plan.toBuffer('image/jpeg',90))
}
