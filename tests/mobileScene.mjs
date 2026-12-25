// Geometry and canvas accounting: no browser/GPU or rasterization required.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const quality=process.argv[2]||'mobile';
globalThis.location={search:'?quality='+quality};
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
 const canvas={width:1,height:1};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  getImageData:()=>({data:[]}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  measureText:()=>({width:1}),drawImage:noop},{get:(o,k)=>o[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const {mobile,profile}=await import('../client/render/profile.js');
const T=await import('../client/lib/three.js');
const {realCitySteps}=await import('../client/world/realCity.js');
const {landmarks}=await import('../client/world/landmark.js');
const {avenue}=await import('../client/world/avenue.js');
const {realStreets}=await import('../client/world/realStreets.js');
const {villageMotion}=await import('../client/world/villageEntry.js');
const {traffic}=await import('../client/sim/realTraffic.js');
const scene=new T.Scene(),root=new T.Group(),blocks=[];
// Match game.js. Signal and tree placement queries existing half-extents.
const add=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
scene.add(root);
for(const _ of realCitySteps(root,add,mobile)){}
landmarks(scene,add,true);
avenue(scene,add,mobile,realStreets,blocks);
villageMotion(scene);
const life=traffic(scene,blocks,profile);
const sources=new Set(),geometries=new Set(),materials=new Set();
let instanced=0,meshes=0,triangles=0;
scene.traverse(o=>{
 if(!o.isMesh)return;meshes++;geometries.add(o.geometry);
 if(o.isInstancedMesh)instanced+=o.count;
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
 for(const m of Array.isArray(o.material)?o.material:[o.material]){
  materials.add(m);for(const v of Object.values(m))if(v?.isTexture&&v.image?.width)sources.add(v.image);
  if(m.userData?.skyline?.image)sources.add(m.userData.skyline.image)
 }
});
const texels=[...sources].reduce((a,c)=>a+c.width*c.height,0);
const geoBytes=[...geometries].reduce((a,g)=>a+(g.index?.array.byteLength||0)+Object.values(g.attributes).reduce((n,v)=>n+v.array.byteLength,0),0);
assert(texels>100000);
if(mobile){assert([...sources].every(c=>Math.max(c.width,c.height)<=1024));assert(life.cars.length<35);assert(life.peds.length<=12)}
console.log(JSON.stringify({quality,blocks:blocks.length,blockHash:createHash('sha256').update(JSON.stringify(blocks)).digest('hex'),textures:sources.size,texels,rgbaMiB:texels*4/1048576,geoMiB:geoBytes/1048576,meshes,triangles,instanced,cars:life.cars.length,peds:life.peds.length}));
