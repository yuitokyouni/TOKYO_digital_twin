// Deterministic first-person ground and B1 inspection with the same CPU renderer
// as the city. The free passage runs north (3) to south (1), both returns east.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {interior} from '../../client/world/interiors.js';
import {concourse,disposeHall} from '../../client/world/underground.js';
import {roomLimit,crossing,roomStart,endId} from '../../client/sim/access.js';
import {metroExits} from '../../client/world/nijubashi.js';
import {doors} from '../../client/world/realLayout.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/indoor-audit';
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
const W=1120,H=630;
const pi=Math.PI;
for(const p of [doors.maru,...metroExits.map(v=>({...v,metro:true}))]){
 const scene=new T.Scene(),blocks=[],block=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
 if(p.metro)concourse(scene,block);else interior(scene,block,'maru');
 const {x,z,yaw}=roomStart(p);
 const step={x:p.x,z:p.z};
 for(let j=0;j<80;j++){
  const nx=step.x+.05*Math.sin(p.yaw),nz=step.z-.05*Math.cos(p.yaw);
  if(crossing(null,step,nx,nz)===p.id)break;
  Object.assign(step,{x:nx,z:nz});assert(j<79)
 }
 const sign=Math.sign(z);
 const path=p.metro?[[x,z],[x,-z],[7.14,-sign*47.9]]:[[x,z],[0,-6],[-4,-6],[-4,7],[0,8.3],[0,11.1]];
 let prev={},didExit=false;
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],N=Math.ceil(20*Math.hypot(u-a,v-b));
  for(let j=0;j<=N;j++){
   const x=a+(u-a)*j/N,z=b+(v-b)*j/N;
   assert(!roomLimit(p.metro,x,z,.278));
   assert(!blocks.some(k=>Math.abs(x-k.x)<k.w+.278&&Math.abs(z-k.z)<k.d+.278));
   if(crossing(p,prev,x,z)==='out'){
    didExit=true;
    if(p.metro)assert.notEqual(endId(z),p.id)
   }
   prev={x,z}
  }
 }
 assert(didExit);
 const can=createCanvas(W,H),ren=new CPU(can),cam=new T.PerspectiveCamera(57,W/H,.11,660);
 ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [name,a,b,angle,pitch] of p.metro?
   [['start',x,z,yaw,-.02],['turn',0,-sign*38,yaw,.02],['exit',1.07,-sign*47.86,pi/2,.02],['wall',-.75,sign*17.63,sign*pi/2,-.04]]:
   [['start',x,z,yaw,.052],['exit',0,5,pi,.09]]){
  cam.position.set(a,1.65,b);cam.rotation.set(pitch,-angle,0,'YXZ');cam.updateMatrixWorld();ren.render(scene,cam);
  writeFileSync(join(out,p.id+'-'+name+'.jpg'),can.toBuffer('image/jpeg',94))
 }
 disposeHall(scene);console.log(p.id,'walk and exit OK')
}
