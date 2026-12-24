// Visibility of the title panels in three approaches at three distances.
// Exercise actual meshes (including the separate Marucube frontage), without
// traffic, vegetation or text rasterization. render.mjs covers the street view.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {lots} from '../client/world/realCity.js';
import {marunouchi} from '../client/world/marunouchi.js';
import {sideEntrances} from '../client/world/sideEntrances.js';

// Texture painters don't affect the placement of the sign or its occluders.
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};

const expected={'plate-maru':2,'maru-station-mark':1,'maru-letter-sw':2,'shin-bay-title':4};
let rays=0;
for(const [kind,x,z,sx,sz,turn,sy] of lots){
 if(!['maru','shin'].includes(kind))continue;
 const scene=new T.Scene(),root=new T.Group();
 root.scale.set(sx,sy,sz);root.position.set(x,0,z);scene.add(root);
 marunouchi(root,noop,kind,0,0,turn*Math.PI/2,-.009);
 if(kind==='maru')sideEntrances(scene,noop);
 scene.updateMatrixWorld(true);
 scene.traverse(plate=>{
  const name=plate.material?.map?.name;
  if(!Object.hasOwn(expected,name))return;
  const pos=plate.geometry.attributes.position;
  for(let q=0;q<pos.count;q+=4){
   expected[name]--;
   const vertex=i=>plate.localToWorld(new T.Vector3().fromBufferAttribute(pos,q+i));
   const p=vertex(0),u=vertex(1).sub(p),v=vertex(3).sub(p);
   const normal=u.clone().cross(v).normalize(),right=u.clone().normalize();
   for(const distance of [5,10,16])for(const angle of [-.35,0,.35]){
    const eye=p.clone().addScaledVector(u,.5).addScaledVector(normal,distance).addScaledVector(right,angle*distance);
    eye.y=1.66;
    for(let i=0;i<12;i++)for(let j=0;j<4;j++){
     const target=p.clone().addScaledVector(u,(i+.5)/12).addScaledVector(v,(j+.5)/4);
     const d=eye.distanceTo(target);
     const ray=new T.Raycaster(eye,target.sub(eye).normalize(),.05,d+.04);
     const first=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
     assert(first?.object===plate&&Math.abs(first.distance-d)<.01,
       name+' obscured at '+[i,j]+' from '+eye.toArray().map(n=>n.toFixed(2)));
     rays++
    }
   }
  }
 })
}
for(const [name,left] of Object.entries(expected))assert.equal(left,0,'Check panel count for '+name);
console.log('Building signs passed',rays,'sight lines across 9 panels.');
