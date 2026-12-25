import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {streetWells,wellHeight,wellDrop} from '../client/sim/streetWells.js';
import {stairsRise} from '../client/sim/access.js';
import {lots} from '../client/world/realCity.js';
import {marunouchi} from '../client/world/marunouchi.js';
import {sideEntrances} from '../client/world/sideEntrances.js';
import {concourse} from '../client/world/underground.js';
import {avenue} from '../client/world/avenue.js';
import {realStreets} from '../client/world/realStreets.js';

const noop=()=>{},gradient=()=>({addColorStop:noop}),pixels=()=>({data:[]});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*12}),getImageData:pixels,createImageData:pixels},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene();
avenue(scene,noop,true,realStreets);
scene.updateMatrixWorld();
const ground=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.type!=='SphereGeometry');
const sample=(x,z)=>new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0),0,2).intersectObjects(ground);
const near=(a,b)=>Math.abs(a-b)<1e-5;

// Test real street, curb, lot and baked shadow triangles. A downward ray
// alone would miss a vertical curb spanning the Naka-dori stair opening.
const matrix=new T.Matrix4(),box=new T.Box3(),tri=new T.Triangle();
for(const {x,z,width,length,sign} of streetWells){
 const end=z+sign*length;
 const shaft=new T.Box3(new T.Vector3(x-width/2+.001,-1,Math.min(z,end)+.001),
                         new T.Vector3(x+width/2-.001,2,Math.max(z,end)-.001));
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,p=g.attributes.position,idx=g.index;
  if(!g.boundingBox)g.computeBoundingBox();
  for(let id=0;id<(mesh.isInstancedMesh?mesh.count:1);id++){
   if(mesh.isInstancedMesh){mesh.getMatrixAt(id,matrix);matrix.premultiply(mesh.matrixWorld)}
   else matrix.copy(mesh.matrixWorld);
   if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(shaft))continue;
   const vertex=(v,i)=>v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(matrix);
   for(let i=0;i<(idx?.count??p.count);i+=3){
    vertex(tri.a,i);vertex(tri.b,i+1);vertex(tri.c,i+2);
    assert.ok(!shaft.intersectsTriangle(tri),'Street mesh '+mesh.id+' intersects shaft at '+[x,z])
   }
  }
 });
 // A 5 mm strip outside each edge still has upward-facing textured paving.
 for(const [u,d] of [[0,-.005],[0,length+.005],[-width/2-.005,length*.5],[width/2+.005,length*.5]]){
  const a=x+u,b=z+sign*d,hits=sample(a,b),base=hits.find(hit=>near(hit.point.y,-.015));
  assert.ok(base&&near(base.uv.x,(a+248)/1002)&&near(base.uv.y,(784-b)/960),'Lot UV at '+[a,b]);
  if(d>length)assert.ok(hits.some(hit=>near(hit.point.y,.009)&&hit.object.material.transparent),'Missing shadow behind stairwell');
  if(sign===1&&u<0){
   const curb=hits.find(hit=>near(hit.point.y,.141));
   assert.ok(curb&&near(curb.uv.x,a/8)&&near(curb.uv.y,-b/8),'Raised pavement UV')
  }
 }
}
console.log('Street wells clear through street surfaces, curbs and shadows. Paving UVs retained.');

// Use the actual scaled Marubiru facade over the 2nd Street stair and
// reconstruct the entire passage separately at its B1 registration.
const outside=new T.Scene(),below=new T.Scene(),lot=new T.Group();
const [id,cx,cz,sx,sz,turn,sy]=lots.find(([kind])=>kind==='maru');
lot.scale.set(sx,sy,sz);lot.position.set(cx,0,cz);outside.add(lot);
marunouchi(lot,noop,id,0,0,turn*Math.PI/2,-.009);
sideEntrances(outside,noop);concourse(below,noop);
outside.updateMatrixWorld();below.updateMatrixWorld();
const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0);
for(const [i,w] of streetWells.entries()){
 const {x,z,u,v,sign,flights,length}=w;
 const count=flights.reduce((n,f)=>n+f.n,0),back=new T.Vector3(0,0,-sign);
 assert.equal(count,[24,22][i]);
 for(const [objects,a,b,top] of [[[...outside.children,...ground],x,z,.152],[below.children,u,v,stairsRise+wellHeight]]){
  const where=d=>' at '+[a,b]+' + '+d+' m';
  // Offset a little from the central tile joint to sample the actual stone.
  const point=(d,h)=>new T.Vector3(a+.44,top+h,b+sign*d);
  const cast=(d,h,dir,max)=>new T.Raycaster(point(d,h),dir,0,max).intersectObjects(objects)[0];
  function check(d,drop){
   const floor=cast(d,.32-drop,down,.6);
   assert.ok(floor&&floor.face.normal.y>.999&&Math.abs(floor.distance-.32)<.008,'Missing or uneven tread'+where(d));
   assert.ok(!cast(d,.1-drop,up,1.7),'Headroom below 1.8 m'+where(d));
  }
  check(flights[0].start*.5,0);
  check((flights[0].end+flights[1].start)*.5,wellHeight/2);
  check(length-.18,wellHeight);
  let n=0;
  for(const f of flights)for(let j=1;j<=f.n;j++){
   const d=f.start+j*f.tread,drop=++n*wellHeight/count;
   check(d,drop);
   // Probe back towards the riser halfway up. A texture or sloping
   // polygon alone cannot satisfy both this and the tread normal check.
   const riser=cast(d-f.tread/2+.06,f.rise/2-drop,back,.1);
   assert.ok(riser&&Math.abs(riser.face.normal.z)>.999&&Math.abs(riser.distance-.06)<.01,'Missing riser'+where(d))
  }
  // Follow the continuous camera path beneath the canopy and shopfront in
  // both directions, also testing the boundary between stairs and passage.
  const route=[-.1,...flights.flatMap(f=>[f.start,f.end]),length+.3].map(d=>point(d,1.8-wellDrop(w,d)));
  for(let k=1;k<route.length;k++)for(const [p,q] of [[route[k-1],route[k]],[route[k],route[k-1]]]){
   const ray=new T.Raycaster(p,q.clone().sub(p).normalize(),0,p.distanceTo(q));
   assert.equal(ray.intersectObjects(objects).length,0,'Obstruction on stair run '+[a,b,k])
  }
 }
}
console.log('Both scenes have 24 + 22 solid risers, matching treads and landings, and clear overhead paths.');
