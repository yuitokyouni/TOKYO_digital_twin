import {walkEye} from "../../client/sim/perspective.js";
// First-person reference views for junctions and sightlines; no account or network.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {indoorMap} from '../../client/ui/indoorMap.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/tokyo-district';
mkdirSync(out,{recursive:true});
globalThis.document={createElement:()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),original=g.fillText.bind(g);
 g.fillText=(s,...rest)=>{
  const f=g.font;
  if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=f.replace(/px .+$/,'px "Noto Sans CJK JP"');
  original(s,...rest);g.font=f
 };
 return c
}};
const plan=createCanvas(750,950);
import {railViews} from '../../client/sim/rail.js';
import {railRoom,towerRoom} from '../../client/world/railHall.js';
const W=1024,H=576,scene=new T.Scene(),can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,W/H,.11,660);
const blocks=[];
railRoom.build(scene,(...part)=>blocks.push(part));ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
for(const [name,[id,x,z,yaw,elevation=0]] of Object.entries({...railViews,
 towerB1:['oteB1',-23,-468,-Math.PI/2],towerB1Door:['oteB1',-29,-469,Math.PI/2,-.12],
 towerB1Hall:['oteB1',-31.35,-464,Math.PI],towerB1Down:['oteB1',-21.52,-468,Math.PI/2,-.39],
 forestSouth:['tokyoOte',0,-420,0],forestNorth:['tokyoOte',1.3,-492,Math.PI],
 forestPlaza:['tokyoOte',-6,-474.5,-1.34,.28],forestBack:['tokyoOte',-24,-475,1.68,.18],
 forestAisle:['tokyoOte',-5,-428,-Math.PI/2],forestTransfer:['tokyoOte',0,-410,Math.PI,-.06],
 cafeNear:['tokyoOte',-212.8,-353.47,Math.PI/2,.09],
 cafeSide:['tokyoOte',-213.7,-347,.48],cafeNorth:['tokyoOte',-214.3,-359,2.56],
 railReturn:['tokyoOte',112,-138.2,-Math.PI/2],eastSide:['tokyoOte',185,-376.4,1.32],
 tower:['tokyoOte',0,-414,0],steps:['tokyoOte',32,-388.7,-Math.PI/2,-.24],
 stairsUp:['tokyoOte',196.4,-364,Math.PI+.18,.25],change:['tokyoOte',-1,-551,1.57],
 eastToCentral:['tokyoOte',173,-389,-1.56],junction:['tokyoOte',191,-373,-1.1],
 westApproach:['tokyoOte',-138,-377.5,-1.57],entrance:['tokyoOte',117,-138.2,.59]
})){
 if(process.argv[3]&&!name.match(process.argv[3]))continue;
 const level=id==='oteB1'?towerRoom:railRoom;
 cam.position.set(x,walkEye+level.floor(x,z),z);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
 ren.render(scene,cam);writeFileSync(join(out,name+'.jpg'),can.toBuffer('image/jpeg',91));
 for(const zoom of [0,1,2]){
  indoorMap(plan,{id,level},{x,z},yaw,zoom);
  writeFileSync(join(out,name+'-map'+zoom+'.jpg'),plan.toBuffer('image/jpeg',90))
 }
}
