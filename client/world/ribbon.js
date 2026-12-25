// The guide line on the floor: a white strip with a narrower blue strip on
// top, following the planned polyline and the floor height. Unlit materials
// so the CPU renderer draws it the same way. Rebuilt whenever the leg changes.
import * as T from '../lib/three.js';
const {hypot,sin,cos,atan2}=Math;

const blue=new T.MeshBasicMaterial({color:0x2f7df6,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});

// Resample the polyline every `pitch` metres so the strip follows stairs.
function resample(points,pitch){
 const out=[points[0]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/pitch));
  for(let k=1;k<=n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})
 }
 return out
}

function strip(points,floorY,width,lift,material,order){
 const n=points.length,pos=new Float32Array(n*6),idx=[];
 for(let i=0;i<n;i++){
  const p=points[i],q=points[Math.min(n-1,i+1)],o=points[Math.max(0,i-1)];
  const yaw=atan2(q.x-o.x,q.z-o.z),nx=cos(yaw)*width/2,nz=-sin(yaw)*width/2;
  const y=floorY(p.x,p.z)+lift;
  pos.set([p.x-nx,y,p.z-nz,p.x+nx,y,p.z+nz],i*6);
  if(i)idx.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(pos,3));
 geometry.setIndex(idx);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,material);
 // Opaque meshes sort front-to-back, so the order says which strip is on top.
 mesh.frustumCulled=false;mesh.renderOrder=order;
 return mesh
}

export function makeRibbon(points,floorY){
 const group=new T.Group();
 if(points.length<2)return group;
 const line=resample(points,.6);
 group.add(strip(line,floorY,.66,.03,white,2),strip(line,floorY,.42,.045,blue,3));
 group.userData.guide=true;
 return group
}

export function disposeRibbon(group){
 for(const m of group.children)m.geometry.dispose();
 group.removeFromParent()
}
