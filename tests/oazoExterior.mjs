import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {buildings,inside,onRoad,outside,onMedian} from '../client/world/realLayout.js';
import {oazoExterior} from '../client/world/oazoExterior.js';
import {oazoDoor,westArc,kitaguchiId,oazoIds,nissayId,oazoRoof} from '../client/world/oazoExteriorLayout.js';
import {places} from '../client/catalogue/places.js';
import {views} from '../client/world/walkViews.js';
import {streetBase} from '../client/world/skyline.js';
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
const oazo=buildings.filter(b=>oazoIds.has(b.id)).map(streetBase);
assert.equal(oazo.length,5);
// Both buildings have "Marunouchi" in their names. Check site placement
// independently of the implementation IDs so a swap cannot pass silently.
for(const [name,id,east,level] of [
 ['丸の内北口ビルディング',kitaguchiId,true,125.48],
 ['日本生命丸の内ビル',nissayId,false,127.84]
]){
 const b=oazo.find(b=>b.id===id);
 assert.ok(b.cutAt);
 assert.deepEqual(places.find(p=>p.name===name).ids,[id]);
 assert.ok(b.p.every(([x,z])=>east ? x>125&&z< -285 : x<108&&z> -240));
 assert.equal(oazoRoof(b).minHeight,level)
}
oazoExterior(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}),oazo);
scene.updateMatrixWorld();
const blocked=(x,z)=>inside(x,z,.28)||outside(x,z,.28)||
 blocks.some(p=>Math.abs(x-p.x)<p.w+.28&&Math.abs(z-p.z)<p.d+.28);
let samples=0;
const {x,z,width,height}=oazoDoor;
for(const [a,b,u,v] of [
 [133,-156,137,-173],[137,-173,115,-195],[115,-195,118,-202],[118,-202,x,z-1],
 [x-width/2+.37,z,x+width/2-.37,z],[111,-198,111,-216],[122,-203,122,-215],
 // Walk down the full arcade, including the narrow space past the
 // revolving door. Approach from the pavement between two stone piers.
 [158,-289,159.39,-357],[170,-333,158.9,-333],[158.9,-333,158.2,-333],
 [163,-288,164.4,-356]
]){
 const n=Math.ceil(Math.hypot(a-u,b-v)/.05);
 for(let i=0;i<=n;i++){
  const X=a+(u-a)*i/n,Z=b+(v-b)*i/n;
  assert.ok(!blocked(X,Z),'Obstructed at '+[X,Z]);samples++
 }
}
for(const [a,b] of [[118,-219],[109,-219],[123,-218],[108.74,-208.7],[124.53,-214.26],[123.45,-208.7],
 [159.58,-290.87],[160.89,-355.38],[157.6,-332.88],[155,-323.3],[165.8,-314]])
 assert.ok(blocked(a,b),'Missing obstacle '+[a,b]);
for(const p of blocks)assert.ok(!onRoad(p.x,p.z)&&!onMedian(p.x,p.z));
for(const [id,{x,z}] of Object.entries(views))if(id.startsWith('oazo'))
 assert.ok(!blocked(x,z)&&!onRoad(x,z),id);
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
// Verify open passage below, closed returns one storey up, and an actual
// roof rather than the empty tower previously visible from above.
for(const z of [-293.7,-313.4,-332.9]){
 assert.ok(hit(162,1.71,z,-1,0,0)?.distance>3.9);
 assert.ok(hit(162,10,z,-1,0,0)?.distance<3)
}
for(const [x,z,dz] of [[158.3,-289,-1],[159.8,-358,1]])
 assert.ok(hit(x,10,z,0,0,dz)?.distance<3.2);
for(const [x,z,y] of [[144,-297,141],[96,-343,121]]){
 const deck=hit(x,y+8,z,0,-1,0);
 assert.equal(deck?.object.material.map?.name,'oazo-helipad');
 assert.ok(Math.abs(deck.point.y-y)<.55)
}
assert.ok(Math.abs(hit(143,103,-263,0,-1,0)?.point.y-89.7)<.1);
console.log('Oazo exterior — '+samples+' walking samples, arc, arcade, entry and both helicopter decks passed.');
