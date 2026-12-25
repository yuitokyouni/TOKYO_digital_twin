// Local-only. Evidence from the registered FloorSurface and equipment
// extracts stays separate from gameplay seams and station-plan topology.
import {pathToFileURL} from 'node:url';
import {rooms,equipment,bounds} from '../plateau/equipment.mjs';
import {grid,paths} from '../../client/sim/undergroundAtlas.js';
import {hib,flights} from '../../client/sim/hibiya.js';
import {forestFloors,railFloor} from '../../client/sim/rail.js';
import {walkways,walkLength,connection} from '../../client/world/keiyoTransfer.js';
import {transferDoor} from '../../client/world/keiyoLayout.js';

const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const norm=p=>Math.hypot(...p);
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const round=n=>Math.round(n*1e4)/1e4;

// Clip a north-south centreline against the projections of individual
// source rings. A match is a screening result only: floor, holes,
// openings and whether the surfaces are connected remain unresolved.
function intervals(ring,x){
 const hits=[];
 for(let i=0;i<ring.length;i++){
  const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
  if((a>x)!==(c>x))hits.push(b+(x-a)*(d-b)/(c-a));
 }
 hits.sort((a,b)=>a-b);
 const out=[];
 for(let i=1;i<hits.length;i+=2)out.push([hits[i-1],hits[i]]);
 return out;
}
function flatHeight(room,x,z){
 const face=room.rings.find(r=>intervals(r,x).some(([a,b])=>z>=a&&z<=b)
  &&r.every(p=>Math.abs(p[2]-r[0][2])<.001));
 if(!face)throw Error('Missing level floor at reference sample in room '+room.index);
 return face[0][2];
}
function hibiyaCandidate(room,axis,number){
 const foot=flights.filter(f=>f.axis===axis&&f.s===1&&f.y===0&&f.step);
 if(foot.length!==1)throw Error('Expected one lower exit flight on '+axis);
 const f=foot[0],minH=Math.min(...room.rings.flat().map(p=>p[2]));
 // Ignore horizontal slabs. Use the two endpoints of the low edge
 // of the inclined surface, not the centroid of the whole staircase.
 const pairs=[];
 for(const r of room.rings){
  const higher=r.find(p=>p[2]>minH+.01);
  if(!higher)continue;
  for(let i=1;i<r.length;i++){
   const a=r[i-1],b=r[i];
   if(a[2]===minH&&b[2]===minH)pairs.push([a,b,higher])
  }
 }
 if(pairs.length!==1)throw Error('Ambiguous stair edge '+room.id);
 const [a,b,up]=pairs[0],source=mid(a,b).slice(0,2);
 const project=t=>grid('niju3',...(axis==='x'?[t,f.at]:[f.at,t]));
 const model=project(f.start),offset=diff(model,source);
 const [dx,dz]=diff(b,a);
 // The signed normal points toward the higher end of the slope.
 const sign=Math.sign(-dz*(up[0]-a[0])+dx*(up[1]-a[1]));
 const [u,v]=diff(project(f.start+1),model);
 const yaw=Math.atan2(-dz*sign,dx*sign)-Math.atan2(u,v);
 return {exit:number,room:room.index,id:room.id,name:room.name,status:'candidate',
  source,model,offset,horizontalM:norm(offset),axisErrorDeg:Math.acos(Math.cos(yaw))*180/Math.PI,
  sourceWidthM:Math.hypot(dx,dz),modelWidthM:f.w};
}
function projectedWall(w){
 const p=w.vertices[0],q=w.vertices.reduce((a,b)=>norm(diff(a,p))>norm(diff(b,p))?a:b);
 const [u,v]=diff(q,p);
 return {
  distance([x,z]){
   const t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v)));
   return Math.hypot(p[0]+t*u-x,p[1]+t*v-z);
  },
  cross(x){
   const t=(x-p[0])/u;
   return t>=0&&t<=1?p[1]+t*v:null;
  }
 };
}
// The I08 concourse is a separate source feature. Screen the model axis
// along its full length so that a good fit at two stairs cannot hide a bend.
// The outer ring only is used here. Inclusion is not proof of walkability.
function corridorCheck(room,offset){
 const outer=room.rings[0],crossSection=outer.map(([x,z])=>[z,x]);
 const inside=([x,z])=>intervals(outer,x).some(([a,b])=>a<=z&&b>=z);
 const axis=paths.find(([id,n,p])=>id==='niju3'&&n===1&&p[0][1]===hib.forum&&p.at(-1)[1]===hib.turn)?.[2];
 if(!axis)throw Error('I08 longitudinal route not found');
 const sample=[];
 for(let v=hib.forum;v<=hib.turn;v++){
  const i=axis.findIndex((p,j)=>j>0&&p[1]>=v);
  const [a,b]=axis[i-1],[c,d]=axis[i];
  if(d<=b)throw Error('Recheck section sampling after a turn');
  const point=grid('niju3',a+(v-b)*(c-a)/(d-b),v),translated=diff(point,offset);
  sample.push({v,point,translated,inOutline:inside(point),translatedInOutline:inside(translated),
   spans:intervals(crossSection,point[1])});
 }
 return {room:room.index,id:room.id,axisSamples:sample.length,
  insideOutline:sample.filter(s=>s.inOutline).length,
  insideAfterB1Translation:sample.filter(s=>s.translatedInOutline).length,
  sections:sample.filter(s=>[hib.forum,hib.park,hib.turn].includes(s.v))}
}
export function stationAlignment(){
 const sources=[2023,2025].map(year=>({year,rows:rooms(year)})),r=sources[0].rows;
 const b1=hibiyaCandidate(r[136],'x','B1'),b2=hibiyaCandidate(r[89],'z','B2');
 // Translate by one candidate only and predict the second. Never feed
 // this two-point diagnostic into the operational grid or vertical datum.
 const residual=norm(diff(b1.offset,b2.offset));
 const south=[-66,-390],north=[0,-508];
 const sourceRise=flatHeight(r[636],...north)-flatHeight(r[328],...south);
 const modelRise=railFloor(...north)-railFloor(...south);
 const join=grid('jrSouth',connection.x,connection.z);
 const other=grid('keiyoGate',transferDoor.x,transferDoor.z);
 const walls=[...equipment(2023,{filter:e=>e.kind==='wall'&&/:(8479488|8479534)$/.test(e.name)})];
 const wallAt=index=>{
  const w=walls.filter(e=>e.owner===r[index].id);
  if(w.length!==1)throw Error('Missing reference wall for room '+index);
  return projectedWall(w[0]);
 };
 const crossing=wallAt(697).cross(join[0]);
 const belts=walkways.map(z=>[z,z+walkLength].map(t=>grid('jrSouth',connection.x,t)[1]));
 const coverage=sources.map(({year,rows})=>{
  const area=[],hits=belts.map(()=>[]);
  for(const room of rows){
   const b=bounds(room.rings.flat());
   if(!b)continue;
   if(forestFloors.some(([l,h,n,s])=>l<b[0][1]&&h>b[0][0]&&n<b[1][1]&&s>b[1][0]))area.push(room.index);
   for(const ring of room.rings)for(const [lo,hi] of intervals(ring,join[0])){
    belts.forEach(([a,b],i)=>{
     const start=Math.max(a,lo),end=Math.min(b,hi);
     if(end>start)hits[i].push({room:room.index,z:[start,end]})
    })
   }
  }
  return {year,forestBoundingBoxCandidates:area,walkwayRingIntersections:hits}
 });
 return {heightDatumVerified:false,applied:false,
  hibiya:{stairs:[b1,b2],onePointTranslationResidualM:residual,axis:corridorCheck(r[258],b1.offset)},
  otemachi:{rooms:[328,636],sourceRiseM:sourceRise,modelRiseM:modelRise,retailFootprint:'estimated'},
  tokyo:{connection:join,internalSeamM:norm(diff(join,other)),equipmentPosition:'unverified',
   distanceToProjectedWall522M:wallAt(522).distance(join),projectedWall697Z:crossing,
   crossingWalkway:belts.findIndex(([a,b])=>crossing!=null&&a<=crossing&&crossing<=b)+1},
  coverage};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(stationAlignment(),(_,n)=>typeof n==='number'?round(n):n,2));
