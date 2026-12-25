// Raycast the same scaled building and street-level additions as realCity.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {lots} from '../client/world/realCity.js';
import {marunouchi} from '../client/world/marunouchi.js';
import {sideEntrances} from '../client/world/sideEntrances.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,getImageData:()=>({data:[]}),measureText:()=>({width:1})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};

const [kind,x,z,sx,sz,turn,sy]=lots.find(([id])=>id==='maru');
const scene=new T.Scene(),root=new T.Group();
root.scale.set(sx,sy,sz);root.position.set(x,0,z);scene.add(root);
marunouchi(root,noop,kind,0,0,turn*Math.PI/2,-.009);
sideEntrances(scene,noop);
scene.updateMatrixWorld(true);
// Horizontal coordinates in facade space, vertical dimensions in metres.
const point=(u,h,v)=>root.children[0].localToWorld(new T.Vector3(u,h/sy,v));
function first(eye,target){
 const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize());
 const hit=ray.intersectObject(scene,true).find(h=>!h.object.material.transparent);
 assert(hit,'Missing surface towards '+target.toArray());
 return hit
}
const near=(a,b,t,msg)=>assert(Math.abs(a-b)<t,msg+' expected '+b+', got '+a);
near(new T.Box3().setFromObject(root,true).max.y,179.02,.35,'Tower height');
near(first(point(23,50,19),point(23,0,19)).point.y,31,.5,'Podium eaves');

// The northeast corner is curved below the setback, with no box poking through.
const r=3.85,u=25-r,v=24.25-r;
for(const deg of [24,45,66]){
 const angle=deg*Math.PI/180;
 const hit=first(point(u+8*Math.cos(angle),11,v+8*Math.sin(angle)),point(u,11,v));
 const p=root.children[0].worldToLocal(hit.point);
 near(Math.hypot(p.x-u,p.z-v),r,.28,'Podium radius at '+deg+'°')
}

// Look up close to both sides of the sharp glass return. Allow for mullions.
for(const [a,b,du,dv] of [[19.7,14,32,0],[19.5,14.2,0,32]]){
 const eye=point(a+du,1.66,b+dv);
 const clear=[89,105,127,148].filter(h=>{
  const target=point(a,h,b),hit=first(eye,target);
  return hit.object.material.map?.name==='maru-corner-sky'&&hit.point.distanceTo(target)<.25
 });
 assert(clear.length>=2,'Corner glazing obscured near '+[a,b])
}

// Look above the display doors, away from the working Marucube entrance.
for(const Z of [35.6,62.9]){
 const hit=first(new T.Vector3(-103,1.66,Z),new T.Vector3(-89.3,6.1,Z));
 assert.equal(hit.object.material.map?.name,'maru-naka-glass','Naka-dori glazing at z='+Z)
}
console.log('Maru Building passed: heights, curved podium, glass tower corners and Naka-dori frontage.');
