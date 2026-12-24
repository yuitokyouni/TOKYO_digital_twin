// Deterministic first-person ground and B1 inspection with the same CPU renderer
// as the city. The free passage runs north (3) to south (1), both returns east.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {platform} from '../../client/world/chiyoda.js';
import {gates} from '../../client/sim/access.js';
import {concourse,disposeHall} from '../../client/world/underground.js';
import {roomLimit,crossing,roomStart,endId,actionAt,transfer,b1Floor,undergroundViews} from '../../client/sim/access.js';
import {metroExits} from '../../client/world/nijubashi.js';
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
for(const p of metroExits.map(v=>({...v,metro:true}))){
 const scene=new T.Scene(),blocks=[],block=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
 concourse(scene,block);
 const {x,z,yaw}=roomStart(p);
 const step={x:p.x,z:p.z};
 for(let j=0;j<80;j++){
  const nx=step.x+.05*Math.sin(p.yaw),nz=step.z-.05*Math.cos(p.yaw);
  if(crossing(null,step,nx,nz)===p.id)break;
  Object.assign(step,{x:nx,z:nz});assert(j<79)
 }
 const sign=Math.sign(z);
 const path=[[x,z],[x,-z],[7.14,-sign*47.9]];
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
 if(p.id==='niju3'){
  let count=0;
  function sample(path){
   for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],N=Math.ceil(20*Math.hypot(u-a,v-b));
    for(let j=0;j<=N;j++){
     const x=a+(u-a)*j/N,z=b+(v-b)*j/N;
     count++;
     assert(!roomLimit(true,x,z,.278),'envelope '+[x,z]);
     assert(!blocks.some(k=>Math.abs(x-k.x)<k.w+.278&&Math.abs(z-k.z)<k.d+.278),'block '+[x,z])
    }
   }
  }
  for(const x of [-.5,.55,1.45]){
   sample([[x,-396],[x,348]]);
   sample([[x,-288],[222.85,-288]]);
   sample([[x,336],[146.7,336]])
  }
  for(const v of [-225,-235]){
   const path=[[1.18,47.7],[1.18,v],[14,v],[14,-230],[169.65,-230]];
   sample(path);sample(path.reverse())
  }
  for(const [z,l] of [[-246,-216],[-43,-61]]){
   const sign=Math.sign(l-z);
   const path=[[.3,-111],[.3,z+.875],[-13,z+.875],[-13,l-.46*sign]];
   sample(path);sample(path.reverse());
   const pos={x:-13,z:l-sign};
   assert.equal(actionAt(p,pos),'down');
   const [to,landing]=transfer('down',pos);
   assert.equal(to,'nijuPlatform');assert.equal(actionAt({platform:true,metro:true},landing),'up')
  }
  assert.equal(crossing(p,{x:169.53,z:-230},169.68,-230),null);
  for(const [id,[,x,z]] of Object.entries(undergroundViews)){
   if(id!=='nijuPlatform')sample([[x,z],[x+.01,z]])
  }
  console.log('Extended B1',count,'samples clear')
 }
 const can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(57,W/H,.11,660);
 ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [name,a,b,angle,pitch] of
   [['start',x,z,yaw,-.02],['turn',0,-sign*38,yaw,.02],['exit',1.07,-sign*47.86,pi/2,.02],['wall',-.75,sign*17.63,sign*pi/2,-.04],
   ...(p.id==='niju3'?[['gate',1.15,-246,-pi/2,.005],['outbound',-10,-245.6,pi/2,0],['steps',-13,-236,pi,-.095],
    ['hall',.55,-193,pi,-.02],['gallery',.65,-188,pi,-.02],['north',.33,-136,0,.014],['forkA',-1.62,-225,pi/2,.045],['forkB',-.3,-235,pi/2,.02],
    ['landing',8,-225,pi/2,0],['entrance',12.11,-230,pi/2,0],['lawson',19,-231.4,2.03,.03],
    ['mcDoor',20,-228.9,.744,0],['jackpot',96,-231.66,2.22,0],
    ['mcReturn',29,-230,-1.19,0],['jpReturn',104,-230,-2.12,0],['maruJR',154,-228,0,0],
    ['mc',30,-229.65,pi/2,0],['east',94,-229.8,pi/2,0],['west',119,-230,-pi/2,0],
    ['nakaDown',141,-244.1,pi,-.34],['nakaUp',141,-232,0,.24],
    ['maruB',129.1,-230,pi/2,0],['maruUp',149.5,-230,0,0],['eastSign',164.25,-230,pi/2,0],['ev',141.5,-230,pi,0],['reverse',15.4,-232,-pi/2,0]]:[])]){
  cam.position.set(a,1.65+(p.metro?b1Floor(a,b):0),b);cam.rotation.set(pitch,-angle,0,'YXZ');cam.updateMatrixWorld();ren.render(scene,cam);
  writeFileSync(join(out,p.id+'-'+name+'.jpg'),can.toBuffer('image/jpeg',94))
 }
 disposeHall(scene);console.log(p.id,'walk and exit OK')
}

// A return trip from each gate to both sides of the B2 island.
{
 const pi=Math.PI;
const scene=new T.Scene(),blocks=[],block=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});

platform(scene,block);

const room={id:'nijuPlatform',metro:true,platform:true};
let tests=0;
function open(x,z){
  assert(!roomLimit(true,x,z,.278,true));
  const hit=blocks.find(k=>Math.abs(x-k.x)<k.w+.278&&Math.abs(z-k.z)<k.d+.278)
  assert(!hit,'blocked '+[x,z]+' '+JSON.stringify(hit));tests++
}
for(const x of [-16,-10.2]){
 for(let z=-246.6;z<=-32.4;z+=.05)open(x,z)
 for(const gate of gates){
  const [k,{z}]=transfer('down',{z:gate.step});
  assert.equal(k,'nijuPlatform');
  for(let a=0;a<=1;a+=.01)open(-13+(x+13)*a,z);
  assert.equal(actionAt(room,{x:-13,z}),'up');
  let up=false;
  for(let d=0;d<1.86;d+=.04){
   const a=z-d*gate.side;
   open(-13,a);
   if(crossing(room,{x:-13,z:a},-13,a-gate.side*.04)==='up')up=true
  }
  assert(up)
 }
}
console.log('Walk samples',tests,'blocks',blocks.length,'meshes',scene.children[0].children.length,'tris',scene.children[0].children.reduce((t,m)=>t+m.geometry.index.array.length/3,0))
const can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(57,W/H,.11,660);
ren.setPixelRatio(1);ren.setSize(W,H);console.time('capture');ren.capture(scene);console.timeEnd('capture');
for(const [name,a,b,angle,pitch] of [
 ['start',-16.2,-210,pi-.12,-.02],['seats',-11.8,-205.4,pi+.59,.02],['up',-13,-211,0,.035],['down',-13,-213.85,pi,-.02],['south',-13,-63.15,0,-.02],['southup',-13,-64,pi,.02],['wall',-15.6,-209.5,-pi/2,-.1],['void',-13,-197,pi,.22],['n',-9.8,-193,-.07,-.02],['r',-16.13,-191.44,1.84,.23],['end',-9.8,-238,-.12,-.02]]){
  if(process.argv.length>3&&!process.argv.slice(3).includes(name))continue;
  cam.position.set(a,1.65,b);cam.rotation.set(pitch,-angle,0,'YXZ');cam.updateMatrixWorld();ren.render(scene,cam);
  writeFileSync(join(out,'b2-'+name+'.jpg'),can.toBuffer('image/jpeg',94))
 }

 disposeHall(scene);
}
