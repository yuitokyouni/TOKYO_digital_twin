import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {meiji} from '../client/world/meiji.js';
import {inside,outside,onRoad} from '../client/world/realLayout.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,key)=>o[key]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
meiji(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}),'walk',-161.5,182,89,104);
scene.updateMatrixWorld(true);
const blocked=(x,z,r=.278)=>inside(x,z,r)||outside(x,z,r)||
 blocks.some(b=>Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r);
const ray=(x,y,z,dx,dy,dz,len)=>new T.Raycaster(new T.Vector3(x,y,z),
 new T.Vector3(dx,dy,dz),0,len).intersectObject(scene,true);

// Keep the previous spawn and both bollard gaps usable in both directions.
for(let j=0;j<=2110;j++){
 const z=127+j*.05;
 assert(!blocked(-157.7,z,.45)&&!onRoad(-157.7,z),'blocked WALK at '+z)
}
for(const y of [.28,.88,1.76])for(const offset of [-.25,0,.25])for(const sign of [-1,1]){
 const hits=ray(-157.7+offset,y,179.75-sign*52.75,0,0,sign,105.5);
 assert.equal(hits.length,0,'rendered obstacle on WALK at '+hits[0]?.point.z)
}
for(const [z,...xs] of [[132.66,-157.06,-155.57,-154.08],[230.21,-158.78,-157.01,-155.38]]){
 for(const x of xs){
  assert(blocked(x,z,.05),'missing bollard at '+[x,z]);
  assert(ray(x,.61,z-1,0,0,1,1.5).length>0)
 }
 for(let j=1;j<xs.length;j++)assert(!blocked((xs[j]+xs[j-1])/2,z,.45))
}
// Bridge above head height only. Both driveways are closed to walkers but
// have real depth, with no piers or shop displays filling their openings.
const soffit=ray(-157.7,1,214.3,0,1,0,25)[0];
assert(soffit&&soffit.point.y>16&&soffit.point.y<19);
for(const [x,z,s,w] of [[-148.57,131.248,1,3.4],[-152.07,232.44,-1,1.7]]){
 const floor=ray(x,1.2,z+s*2,0,-1,0,2)[0];
 assert(floor&&floor.point.y<.25&&floor.point.y>.22,'shop floor covering ramp');
 for(const u of [-w,0,w]){
  const first=ray(x+u,1.65,z-s,0,0,s,10)[0];
  assert(first&&first.distance>4,'garage obstructed at '+[x+u,z,first?.distance]);
  assert(blocked(x+u,z+s))
 }
}
for(let i=0;i<=63;i++)assert(!blocked(-157.7+.1*i,186.06),'terrace door blocked');
for(let i=0;i<=53;i++)assert(!blocked(-141.3,235-.1*i),'south lobby blocked');
console.log('Marunaka WALK, both entrances, six bollards, elevated link, garages, terrace and lobby passed.');
