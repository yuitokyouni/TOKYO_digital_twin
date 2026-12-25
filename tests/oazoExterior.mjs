import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {buildings,inside,onRoad,outside,onMedian} from '../client/world/realLayout.js';
import {oazoExterior} from '../client/world/oazoExterior.js';
import {oazoDoor,westArc,kitaguchiId,hotelId} from '../client/world/oazoExteriorLayout.js';
import {streetBase} from '../client/world/skyline.js';
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
const oazo=buildings.filter(b=>b.id===kitaguchiId||b.id===hotelId).map(streetBase);
assert.equal(oazo.length,2);
assert.ok(oazo.find(b=>b.id===kitaguchiId).cutAt);
oazoExterior(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}),oazo);
scene.updateMatrixWorld();
const blocked=(x,z)=>inside(x,z,.28)||outside(x,z,.28)||
 blocks.some(p=>Math.abs(x-p.x)<p.w+.28&&Math.abs(z-p.z)<p.d+.28);
let samples=0;
const {x,z,width,height}=oazoDoor;
for(const [a,b,u,v] of [
 [133,-156,137,-173],[137,-173,115,-195],[115,-195,118,-202],[118,-202,x,z-1],
 [x-width/2+.37,z,x+width/2-.37,z],[111,-198,111,-216],[122,-203,122,-215]
]){
 const n=Math.ceil(Math.hypot(a-u,b-v)/.05);
 for(let i=0;i<=n;i++){
  const X=a+(u-a)*i/n,Z=b+(v-b)*i/n;
  assert.ok(!blocked(X,Z),'Obstructed at '+[X,Z]);samples++
 }
}
for(const [a,b] of [[118,-219],[109,-219],[123,-218],[108.74,-208.7],[124.53,-214.26],[123.45,-208.7]])
 assert.ok(blocked(a,b),'Missing obstacle '+[a,b]);
for(const p of blocks)assert.ok(!onRoad(p.x,p.z)&&!onMedian(p.x,p.z));
function hit(a,y,b,dx=0,dy=0,dz=-1){
 return new T.Raycaster(new T.Vector3(a,y,b),new T.Vector3(dx,dy,dz),0,24).intersectObjects(scene.children)[0]
}
for(const [y,key] of [[7.46,'oazo-white'],[16.53,'oazo-black']])
 assert.equal(hit(x,y,-202)?.object.material.map.name,key);
for(const [a,b] of westArc.slice(1,-1)){
 assert.ok(Math.abs(hit(a,9.7,-215).point.z-b)<.21);
 assert.ok(blocked(a,b))
}
for(const dx of [-3.18,0,3.18]){
 assert.ok(hit(x+dx,1.64,z+3)?.distance>4.6);
 assert.ok(Math.abs(hit(x+dx,1.64,z+.5,0,1,0).point.y-height)<.04)
}
console.log('Oazo exterior — '+samples+' walking samples, both signs, arc, clear vestibule passed.');
