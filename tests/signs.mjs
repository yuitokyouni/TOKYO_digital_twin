// Visibility of the title panels in three approaches at three distances.
// Exercise actual meshes (including the separate Marucube frontage), without
// traffic, vegetation or text rasterization. render.mjs covers the street view.
import assert from 'node:assert/strict';
import './maruFacade.mjs';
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

// The Nakadori office mark is set back into the portico. A face drawn
// on the front plane would be visible but would misidentify the entrance.
import {mitsubishi,yusen} from '../client/world/hibiyaEast.js';
import {buildings} from '../client/world/realLayout.js';
const targets=[
 [mitsubishi,'bldg_e910fbe9-acc8-4f69-8366-bee646e919e4',{'mc-naka-company':[-121.55,3.66,90.19],'mc-231-lettering':[-121.43,4.15,77.13]}],
 [yusen,'bldg_7a92e54b-cdea-47c4-9683-142a236630a9',{'nyk-rolex-sign':[-115.63,3.90,48.49]}]
];
let lines=0;
for(const [make,id,marks] of targets){
 const scene=new T.Scene(),found=new Set();
 make(scene,noop,buildings.find(b=>b.id===id));
 scene.updateMatrixWorld(true);
 scene.traverse(plate=>{
  const name=plate.material?.map?.name;
  if(!Object.hasOwn(marks,name))return;
  assert(!found.has(name),name);found.add(name);
  const pos=plate.geometry.attributes.position;
  assert.equal(pos.count,4,name);
  const vertex=i=>plate.localToWorld(new T.Vector3().fromBufferAttribute(pos,i));
  const p=vertex(0),u=vertex(1).sub(p),v=vertex(3).sub(p);
  const center=p.clone().addScaledVector(u,.5).addScaledVector(v,.5);
  assert(center.distanceTo(new T.Vector3(...marks[name]))<.12,name+' moved away from doorway');
  for(const height of [1.45,1.8])for(const distance of [10,15]){
   for(const degrees of [-30,-20,-10,0,10,20,30]){
    const eye=new T.Vector3(center.x+distance,height,center.z+distance*Math.tan(degrees*Math.PI/180));
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
     const target=p.clone().addScaledVector(u,(i+.5)/6).addScaledVector(v,(j+.5)/3);
     const d=eye.distanceTo(target);
     const ray=new T.Raycaster(eye,target.sub(eye).normalize(),.05,d+.04);
     const first=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
     assert(first?.object===plate&&Math.abs(first.distance-d)<.01,
      name+' obscured at '+[i,j]+' from '+eye.toArray().map(n=>n.toFixed(2))+' by '+first?.object.material?.map?.name);
     lines++
    }
   }
  }
 });
 assert.deepEqual([...found].sort(),Object.keys(marks).sort())
}
console.log('Nakadori signs passed',lines,'sight lines across 3 doorways.');

// Three panels share one atlas. Check the first opaque hit on each approach,
// including the view under the bistro awning and both sides of the corner.
import {eiraku,eirakuId} from '../client/world/eiraku.js';
{
 const scene=new T.Scene();
 eiraku(scene,noop,buildings.find(b=>b.id===eirakuId));
 scene.updateMatrixWorld(true);
 const base=scene.children[0],world=p=>base.localToWorld(new T.Vector3(...p));
 let rays=0;
 for(const [x,y,z,west] of [[-.108,2.84,-1.66,true],[1.845,2.84,.108,false],[13.9,3.751,.374,false]]){
  for(const shift of [-1.4,0,1.4])for(const h of [1.5,1.8]){
   const eye=world(west?[-5,h,z+shift]:[x+shift,h,5.4]);
   for(const u of [-.83,0,.83])for(const v of [-.18,.18]){
    const target=world(west?[x,y+v,z+u]:[x+u,y+v,z]);
    const d=eye.distanceTo(target);
    const ray=new T.Raycaster(eye,target.sub(eye).normalize(),.05,d+.04);
    const hit=ray.intersectObject(scene,true).find(o=>!o.object.material.transparent);
    assert(hit?.object.material.map?.name==='eiraku-signs'&&Math.abs(hit.distance-d)<.015,
     'obscured Eiraku sign at '+[x,y,z,u,v]+' from '+eye.toArray());
    rays++
   }
  }
 }
 console.log('Eiraku-koji signs passed',rays,'sight lines across 3 shop panels.')
}
