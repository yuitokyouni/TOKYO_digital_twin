// Run the actual multi-storey stack: both lanes of all eight banks, free
// approach space, collision masks, eye clearance, map seams and bookmarks.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {oazoRooms,stackOazo} from '../client/world/oazo.js';
import {idFor,banks,oazoViews,oazoStationZ} from '../client/world/oazoLayout.js';
import {streetLinks,nearbyLink} from '../client/sim/links.js';
import {stationRooms} from '../client/world/stationRooms.js';
import {mapPosition} from '../client/sim/undergroundAtlas.js';
import {indoorMap,hasPlan} from '../client/ui/indoorMap.js';
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),use=stackOazo(scene);
const {abs}=Math,r=.278;let samples=0;
function clear(id,x,z){
 const mask=use(id);
 assert(oazoRooms[id].contains(x,z,r)&&!mask.some(b=>abs(b.x-x)<r+b.w&&abs(b.z-z)<r+b.d),'blocked '+[id,x,z]);
 samples++
}
for(const [key,[id,x,z]] of Object.entries(oazoViews))if(oazoRooms[id])clear(id,x,z);
for(const [id,level] of Object.entries(oazoRooms))clear(id,...level.start);
const close=(a,b)=>assert(abs(a-b)<.00001,[a,b]);
const dir=([x,z])=>({x,z});
for(const door of [streetLinks.find(l=>l.to==='oazo1'),stationRooms.stationNorthB1.links.find(l=>l.to==='oazoB1')]){
 const p=oazoRooms[door.to].links[0],a=mapPosition({id:door.to},p,0),b=p.to==='oazoDoor'?door:mapPosition({id:p.to},door,0);
 close(a.x,b.x);assert(abs(a.z-b.z)<=.501)
}
for(const [id,level] of Object.entries(oazoRooms)){
 const [x,z]=level.start,room={id,level},labels=[];
 let fills=0;
 const paint=Object.create(ctx);
 paint.fillRect=()=>fills++;paint.fillText=s=>labels.push(s);
 assert(hasPlan(room));
 indoorMap({width:750,height:950,getContext:()=>paint},room,{x,z},0);
 assert(fills&&labels.some(s=>String(s).includes('オアゾ')),'missing Oazo plan '+id)
}
const steps=[];
scene.traverse(o=>{if(o.material?.userData?.belt)steps.push(o)});
assert.equal(steps.length,2*banks.length);
const positions=steps.map(s=>s.geometry.attributes.position.array.slice());
use.animate(.24);
for(const [i,o] of steps.entries())assert(positions[i].some((v,j)=>v!==o.geometry.attributes.position.array[j]));
for(const b of banks)for(const lane of b.lanes){
 const p=t=>dir([lane.x+t*b.dx,lane.z+t*b.dz]);
 const id=idFor(b.n),to=idFor(b.n+1);
 for(let i=-61;i<=61;i++){
  const t=i*.1,{x,z}=p(t);
  const key=t<0?id:to,level=oazoRooms[key];
  clear(key,x,z);
  close(level.floor(x,z)+(level.n-b.n)*4.8,Math.min(4.8,Math.max(0,(t+4.8)/2)));
  if(abs(t)<=4.8){
   const [dx,dz]=level.belt(x,z);
   close(dx*b.dx+dz*b.dz,lane.travel*.61)
  }
 }
 for(const [from,target,d] of [[id,to,1],[to,id,-1]]){
  const link=nearbyLink(oazoRooms[from].links,p(-.01*d),p(.01*d));
  assert.equal(link?.to,target);
  const a=mapPosition({id:from},p(0),0),c=mapPosition({id:target},p(0),0);
  close(a.x,c.x);close(a.z,c.z)
 }
 assert(!oazoRooms[id].contains(b.mx,b.mz,.278));
 use(id);scene.updateMatrixWorld(true);
 // A decorative slab that accidentally spans the whole well must fail too.
 for(const t of [-4.52,-.1,3.4,4.49]){
  const {x,z}=p(t),y=(t+4.8)*.5;
  const ray=new T.Raycaster(new T.Vector3(x,y+.34,z),new T.Vector3(0,1,0),.02,1.54);
  const head=ray.intersectObjects(scene.children,true).find(q=>!q.object.material.transparent);
  assert(!head,'headroom '+[id,x,z,head?.object.parent.name,head?.point.y])
 }
}
for(let i=-39;i<=10*oazoStationZ;i++)clear('oazoB1',0,i/10);
for(let i=0;i<=562;i++)clear('oazo1',0,-.5-i/10);
for(let j=2;j<=4;j++)for(let i=-60;i<=160;i++)clear(idFor(j),i/10,-40);
console.log('Oazo: '+samples+' public clearance checks, '+steps.length+' moving lanes, return links, sight lines and station thresholds passed')
