// Local-only. Evidence from the registered FloorSurface and equipment
// extracts stays separate from gameplay seams and station-plan topology.
import {pathToFileURL} from 'node:url';
import {rooms,equipment,bounds} from '../plateau/equipment.mjs';
import {grid,paths} from '../../client/sim/undergroundAtlas.js';
import {sections} from '../../client/sim/hibiyaFrame.js';
import {hib,hibSpurs,hibFloor,flights} from '../../client/sim/hibiya.js';
import {forestFloors,railFloor} from '../../client/sim/rail.js';
import {walkways,walkLength,walkwayOffset,southEnd,connection} from '../../client/world/keiyoTransfer.js';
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
 const branch=hibSpurs.find(s=>s.id===number);
 const at=branch.points.at(-1)[axis==='x'?1:0];
 const foot=flights.filter(f=>f.axis===axis&&f.at===at&&f.s===1&&f.y===0);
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
 const [u,v]=diff(project(f.start+f.step*f.n),model);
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
// Sample in *projected walking metres*, not the original rectified chart.
// Include every change of direction in the polyline and both endpoints.
function sampleAxis(points){
 const sample=[points[0]];
 let lengthM=0,next=1;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],delta=diff(b,a),len=norm(delta);
  while(next<lengthM+len){
   sample.push(delta.map((d,j)=>a[j]+d*(next-lengthM)/len));
   next++;
  }
  lengthM+=len;
 }
 sample.push(points.at(-1));
 return {lengthM,sample};
}
const inside=(ring,[x,z])=>intervals(ring,x).some(([a,b])=>a<=z&&b>=z);
const project=p=>grid('niju3',...p);
function corridorCheck(room){
 const axis=paths.find(([id,n,p])=>id==='niju3'&&n===1&&p[0][1]===hib.forum&&p.at(-1)[1]===hib.turn)?.[2];
 if(!axis)throw Error('I08 longitudinal route not found');
 const knots=new Set([...axis.map(p=>p[1]),...sections.map(p=>p[0])]);
 const points=[...knots].filter(v=>v>=hib.forum&&v<=hib.turn).sort((a,b)=>a-b).map(v=>{
  const i=axis.findIndex((p,j)=>j>0&&p[1]>=v);
  const [a,b]=axis[i-1],[c,d]=axis[i];
  return project([a+(v-b)*(c-a)/(d-b),v]);
 });
 // Room 258 has a planar outer ring and four internal outlines. Exclude
 // all four; an in-floor sample does not establish a clear walking width.
 const [outer,...holes]=room.rings;
 const coverage=path=>{
  const {lengthM,sample}=sampleAxis(path);
  const inOutline=sample.filter(p=>inside(outer,p));
  return {lengthM,axisSamples:sample.length,insideOutline:inOutline.length,
   insideFloor:inOutline.filter(p=>!holes.some(h=>inside(h,p))).length};
 };
 // Freeze the old straight section from PR #11 for comparison only.
 return {room:room.index,id:room.id,status:'candidate',excludedRings:holes.length,
  before:coverage([[-222,638],[-222,752]]),...coverage(points),
  sections:[hib.forum,hib.park,hib.turn].map(v=>({v,point:project([0,v])}))};
}

// Heading clockwise from street-grid north. Relative rises retain the
// difference between slab end elevations and the model's walking surface.
function compareFlight(f,[a,b]){
 const point=t=>{
  const p=f.axis==='x'?[t,f.at]:[f.at,t];
  return [...project(p),hibFloor(...p)];
 };
 const u=point(f.start),v=point(f.start+f.step*f.n);
 const heading=([x,z])=>(Math.atan2(x,-z)*180/Math.PI+360)%360;
 const sourceBearingDeg=heading(diff(b,a)),modelBearingDeg=heading(diff(v,u));
 return {source:[a,b],model:[u,v],startErrorM:norm(diff(a,u)),endErrorM:norm(diff(b,v)),
  centreErrorM:norm(diff(mid(a,b),mid(u,v))),sourceBearingDeg,modelBearingDeg,
  axisErrorDeg:Math.abs((modelBearingDeg-sourceBearingDeg+540)%360-180),
  sourceRiseM:b[2]-a[2],modelRiseM:v[2]-u[2]};
}
// On each stair candidate, keep the level edges of inclined
// FloorSurface faces. Flat platforms occur separately in the extract.
function inclinedEdges(room,expected=4,axis=1){
 const centres=[];
 for(const ring of room.rings){
  if(ring.every(p=>p[2]===ring[0][2]))continue;
  for(let i=1;i<ring.length;i++){
   const a=ring[i-1],b=ring[i];
   if(a[2]===b[2]&&norm(diff(a,b))>1)centres.push(mid(a,b));
  }
 }
 if(centres.length!==expected)throw Error('Recheck flights of room '+room.index);
 return centres.sort((a,b)=>a[axis]-b[axis]);
}
function southernCheck(r,run){
 const c=flights.filter(f=>f.axis==='z'&&f.at===0).sort((a,b)=>a.start-b.start);
 const ends=[...inclinedEdges(r[55]),...inclinedEdges(r[383])];
 if(c.length!==4)throw Error('Recheck C09 stair layout');
 const legs=c.map((f,i)=>compareFlight(f,ends.slice(i*2,i*2+2)));
 const from=c[1].start+c[1].n*c[1].step,to=c[2].start;
 const through=sampleAxis([from,...sections.map(s=>s[0]).filter(z=>z>from&&z<to),to].map(z=>project([0,z])));
 const floor=r[599].rings[0];
 // The endpoints of this level walk are on stair edges. Their 2D
 // projections can lie outside room 599, on the adjoining stair slabs.
 const chain=[...r[55].rings,floor,...r[383].rings];
 // Room 398's sloped slab ends below the last tread. Use the Run solid
 // adjacent to it, selecting the outermost full-width edges of its ends.
 const edges=[];
 const heights=run.vertices.map(p=>p[2]),bottom=Math.min(...heights),top=Math.max(...heights);
 for(const [face] of run.faces)for(let i=0;i<face.length;i++){
  const p=run.vertices[face[i]],q=run.vertices[face[(i+1)%face.length]];
  if(p[2]===q[2]&&Math.abs(p[1]-q[1])>4)edges.push(mid(p,q));
 }
 edges.sort((a,b)=>a[0]-b[0]);
 const east=flights.find(f=>f.axis==='x'&&f.at===hib.turn);
 return {status:'candidate',
  h08:{room:398,run:run.name,slab:compareFlight(east,inclinedEdges(r[398],2,0)),
   ...compareFlight(east,[edges.find(p=>p[2]===bottom),edges.findLast(p=>p[2]===top)])},
  c09:{rooms:[55,599,383],flights:legs,passage:{lengthM:through.lengthM,
   samples:through.sample.length,inside599:through.sample.filter(p=>inside(floor,p)).length,
   insideChain:through.sample.filter(p=>chain.some(ring=>inside(ring,p))).length,
   sourceRiseM:floor[0][2]-r[258].rings[0][0][2],modelRiseM:hibFloor(0,(from+to)/2)-hibFloor(0,c[0].start)}}};
}
export function stationAlignment(){
 const sources=[2023,2025].map(year=>({year,rows:rooms(year)})),r=sources[0].rows;
 const b1=hibiyaCandidate(r[136],'x','B1'),b2=hibiyaCandidate(r[89],'z','B2');
 // The exit candidates informed the fit. This differential residual
 // checks internal reproduction only, not an independent holdout.
 const residual=norm(diff(b1.offset,b2.offset));
 const south=[-66,-390],north=[0,-508];
 const sourceRise=flatHeight(r[636],...north)-flatHeight(r[328],...south);
 const modelRise=railFloor(...north)-railFloor(...south);
 const join=grid('jrSouth',connection.x,connection.z);
 const other=grid('keiyoGate',transferDoor.x,transferDoor.z);
 const features=[...equipment(2023,{filter:e=>(e.kind==='wall'&&/:(8479488|8479534)$/.test(e.name))
  ||(e.kind==='run'&&e.name.endsWith(':2768169 Run 1'))})];
 const walls=features.filter(e=>e.kind==='wall');
 const run=features.filter(e=>e.kind==='run').sort((a,b)=>b.vertices.length-a.vertices.length)[0];
 const wallAt=index=>{
  const w=walls.filter(e=>e.owner===r[index].id);
  if(w.length!==1)throw Error('Missing reference wall for room '+index);
  return projectedWall(w[0]);
 };
 // The B2 door stayed fixed. Its former B1 axis now follows the east belt.
 const wall697=wallAt(697);
 function beltAxis(x){
  const walkwayX=grid('jrSouth',x,walkways[0])[0];
  const belts=walkways.map(z=>[z,z+walkLength].map(t=>grid('jrSouth',x,t)[1]));
  const crossing=wall697.cross(walkwayX);
  const report={walkwayX,projectedWall697Z:crossing,
   crossingWalkway:belts.findIndex(([a,b])=>crossing!=null&&a<=crossing&&crossing<=b)+1};
  function intersections(rows){
   const hits=belts.map(()=>[]);
   for(const room of rows)for(const ring of room.rings)for(const [lo,hi] of intervals(ring,walkwayX)){
    belts.forEach(([a,b],i)=>{
     const start=Math.max(a,lo),end=Math.min(b,hi);
     if(end>start)hits[i].push({room:room.index,z:[start,end]})
    })
   }
   return hits
  }
  return {report,intersections}
 }
 const centre=beltAxis(southEnd.x+walkwayOffset),east=beltAxis(southEnd.x);
 const coverage=sources.map(({year,rows})=>{
  const area=[];
  for(const room of rows){
   const b=bounds(room.rings.flat());
   if(!b)continue;
   if(forestFloors.some(([l,h,n,s])=>l<b[0][1]&&h>b[0][0]&&n<b[1][1]&&s>b[1][0]))area.push(room.index);
  }
  return {year,forestBoundingBoxCandidates:area,walkwayRingIntersections:centre.intersections(rows),
   eastLaneRingIntersections:east.intersections(rows)}
 });
 return {heightDatumVerified:false,applied:false,
  hibiya:{stairs:[b1,b2],onePointTranslationResidualM:residual,axis:corridorCheck(r[258]),south:southernCheck(r,run)},
  otemachi:{rooms:[328,636],sourceRiseM:sourceRise,modelRiseM:modelRise,retailFootprint:'estimated'},
  tokyo:{connection:join,internalSeamM:norm(diff(join,other)),equipmentPosition:'unverified',
   distanceToProjectedWall522M:wallAt(522).distance(join),...centre.report,eastLane:east.report},
  coverage};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(stationAlignment(),(_,n)=>typeof n==='number'?round(n):n,2));
