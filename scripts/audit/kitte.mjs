// Deterministic same-position 1F regression and B1 approach/reverse views.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {kitteRooms} from '../../client/world/kitteFloors.js';
import {kitteGrid} from '../../client/world/kitteFloors.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),f=g.fillText.bind(g);
 g.fillText=(s,...a)=>{const font=g.font; if(/[\u3000-\u30ff\u3400-\u9faf]/.test(s))g.font=font.replace(/px .+$/,'px "Noto Sans CJK JP",sans-serif'); f(s,...a);g.font=font};
 return c
}};
const out=process.argv[2]||'/tmp/kitte-levels',baseline=process.argv.includes('--before');
mkdirSync(out,{recursive:true});
const source=process.argv.indexOf('--source');
if(baseline&&source<0)throw Error('--before requires --source old source root');
const oldInterior=baseline?(await import(pathToFileURL(resolve(process.argv[source+1],'client/world/interiors.js')).href)).interior:null;
const {PI}=Math,H=PI/2,W=1240,L=760;
const views={
 kitte:[
  ['entry',0,8.3,0,.18],['atrium',0,-6.3,-.7,.85],['stairs',2.1,7.5,H,-.035],
  ['lip',4.58,6.85,H,-.32],['oblique',3.3,9.58,1.84,-.18],
  ['mid',8.5,6.85,H,-.25],['return',11.3,8.15,-H,.21],['bottom',13.18,8.15,H,.01]
 ],
 kitteB1:[
  ['stationIn',4.3,10.3,0,0],['stationOut',4.3,9.15,PI,.01],
  ['info',3.65,8.4,-H,.02],['stairsUp',13.91,8.15,-H,.24],
  ['stairsSide',13.92,10.08,0,-.02],['ramen',3.4,1.8,-1.88,.01],
  ['dining',3.72,-5.77,-.84,.01]
 ]
};
const positions=[];
for(const [id,level] of Object.entries(kitteRooms)){
 if(baseline&&id==='kitteB1')continue;
 const scene=new T.Scene(),cb=()=>{};
 scene.add(new T.HemisphereLight(0xfff9f0,0xe6d4c1,2.08));
 const light=new T.DirectionalLight(0xffefd5,1.68);light.position.set(3,12,6);scene.add(light);
 if(baseline)oldInterior(scene,cb,'kitte');else level.build(scene,cb);
 const can=createCanvas(W,L),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(57,W/L,.11,660);
 ren.setPixelRatio(1);ren.setSize(W,L);ren.capture(scene);
 for(const [name,x,z,yaw,pitch] of views[id]){
  if(baseline&&['mid','return','bottom'].includes(name))continue;
  const y=1.65+(baseline?0:level.floor(x,z));
  cam.position.set(x,y,z);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();
  ren.render(scene,cam);
  writeFileSync(join(out,id+'-'+name+'.jpg'),can.toBuffer('image/jpeg',93));
  positions.push({id,name,x,z,y,yaw,pitch,grid:kitteGrid(x,z)})
 }
}
writeFileSync(join(out,'positions.json'),JSON.stringify(positions,null,2))
