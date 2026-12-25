import assert from 'node:assert/strict';
import {maruReport} from '../scripts/audit/landing-report.mjs';
import {maruRooms} from '../client/world/marucube.js';
import {maruFrame,maruPose,chika} from '../client/sim/maruFrame.js';
import {roomLimit,b1Floor} from '../client/sim/access.js';
import {connections,step,naka,second} from '../client/sim/maruLinks.js';
import {streetLinks,passageLinks,streetReturn} from '../client/sim/links.js';
import {planeToGrid} from '../client/sim/survey.js';

const {abs,hypot,sin,cos}=Math;
const {building,directions,summary}=maruReport();
assert.equal(building,maruFrame.id);
assert.equal(summary.joints,connections.length);
assert.equal(directions.length,2*summary.joints);
const byId=new Map(directions.map(row=>[row.id,row]));
assert.equal(byId.size,directions.length);
const expected=['front','west','south','westB1','southB1','lift','beams','lower','east',
 'eastEsc-0','eastEsc-1','cube-0','cube-1','turn-0','turn-1','rear-0','rear-1','upper-0','upper-1'];
for(const id of expected)assert.equal(directions.filter(d=>d.joint===id).length,2,id);
const finite=(items,id)=>assert.ok(items.every(Number.isFinite),id+' non-finite');
for(const d of directions){
 const {joint,id,arrival,target,source}=d;
 const reverse=byId.get(joint+'/'+d.to);
 assert.equal(reverse.to,d.from,id);
 assert.equal(reverse.kind,d.kind,id);
 assert.ok(d.label&&d.widthM>0&&d.targetWidthM>0,id);
 assert.equal(d.targetWidthM,reverse.widthM,id);
 finite([d.widthM,d.targetWidthM,d.expectedRiseM],id);
 const links=source.street?streetLinks:d.from==='maruB1'?passageLinks:maruRooms[d.from].links;
 const active=links.find(p=>p.joint===joint&&p.to===d.to);
 assert.ok(active,id+' missing from walker');
 assert.deepEqual([source.local.x,source.local.z,source.local.yaw],[active.x,active.z,active.yaw],id);
 if(d.kind==='door')finite([d.leaf.x,d.leaf.z,d.leaf.lat,d.leaf.lon,d.leaf.east,d.leaf.north],id);
 for(const p of [source,target,arrival]){
  const {local,grid}=p;
  finite([local.x,local.y,local.z,local.yaw,grid.x,grid.z,grid.east,grid.north,grid.lat,grid.lon,
   grid.yaw,p.elevationM,p.floorOffsetM,p.year],id);
  assert.ok(p.floor&&p.source&&p.status&&p.validation,id);
  const reverseGrid=planeToGrid(grid.east,grid.north);
  assert.ok(hypot(grid.x-reverseGrid.x,grid.z-reverseGrid.z)<1e-5,id);
 }
 // The old metro aliases and direct B1 address represent the same point.
 const {x,z,yaw}=arrival.local;
 if(d.to==='maruB1'){
  assert.ok(!roomLimit(true,x,z,.278),id);
  for(const alias of ['niju1','niju3']){
   const pos=maruPose(alias,{x,z},yaw,b1Floor(x,z));
   assert.ok(pos&&pos.x===arrival.grid.x&&pos.z===arrival.grid.z&&pos.elevation===arrival.elevationM,id)
  }
 }else if(!arrival.street)assert.ok(maruRooms[d.to].contains(x,z,.278),id+' outside floor');
 // The arrival must point away from the receiving boundary. Safety insets
 // are real motion and must not be counted as registration error.
 assert.ok(cos(yaw-target.local.yaw)>.9986,id+' reverse arrival');
 const dx=x-target.local.x,dz=z-target.local.z;
 assert.ok(dx*sin(target.local.yaw)-dz*cos(target.local.yaw)>=-1e-8,id+' wrong side');
 assert.ok(abs(dx*cos(target.local.yaw)+dz*sin(target.local.yaw))<d.targetWidthM/2,id);
 assert.ok(d.closure.horizontalM<=.2,id+' horizontal closure');
 assert.ok(d.closure.heightErrorM<=.05&&d.movement.heightErrorM<=.05,id+' vertical closure');
 assert.equal(d.verticalTransfer,joint==='lift',id);
 if(d.verticalTransfer)assert.ok(abs(abs(d.expectedRiseM)-step)<1e-8,id);
 else assert.equal(d.expectedRiseM,0,id);
 assert.ok(abs(d.closure.riseM+reverse.closure.riseM)<1e-8,id);
 assert.ok(abs(d.inset.headingChangeDeg)<=3,id+' arrival orientation');
 assert.ok(d.movement.horizontalM<=.2,id+' excessive arrival offset');
 if(arrival.street){
  const street=streetReturn(d.to);
  assert.ok(street&&hypot(street.x-x,street.z-z)<1e-7,id+' street placement');
  assert.ok(cos(street.yaw+Math.PI-yaw)>.999999,id+' street heading')
 }
 // These are changes in travel direction, separate from the camera yaw.
 for(const leg of [d.closure,d.movement]){
  const angle=abs(leg.headingChangeDeg);
  if(joint==='lift')assert.ok(d.deliberateTurn&&angle>=150,id);
  else assert.ok(!d.deliberateTurn&&angle<=3,id+' unexpected turn')
 }
}
assert.equal(summary.turns.length,2);
assert.equal(summary.verticalTransfers,2);
// Neither entrance jumps a storey. Check both lanes and the centre on the
// common street grid, including the intermediate and lower landings.
for(const [well,X,Z,V,yaw] of [[naka,-94.2,76.5,-234.95,Math.PI],[second,-67,100.05,-225.05,0]]){
 const radius=.278,edge=well.half-.25-radius;
 for(const dx of [-edge+.01,0,edge-.01]){
  let prev=0;
  for(let i=0;i<=100;i++){
   const t=well.length*i/100,x=well.u+dx,z=well.v+well.sign*t;
   assert.ok(!roomLimit(true,x,z,radius),'blocked street stairs '+x+','+z);
   const p=maruPose('niju3',{x,z},yaw,b1Floor(x,z));
   assert.ok(hypot(p.x-X-dx,p.z-Z-well.sign*(t-well.length))<.001&&cos(p.yaw-yaw)>.998);
   assert.ok(p.relative<=prev+.0001&&prev-p.relative<.08);
   if(i===0||i===100)assert.ok(abs(p.relative+(i?step:0))<1e-8);
   prev=p.relative
  }
  const start=well.flights[0].end,end=well.flights[1].start;
  for(const t of [start,(start+end)/2,end]){
   const x=well.u+dx,z=well.v+well.sign*t;
   assert.ok(abs(maruPose('niju1',{x,z},yaw,b1Floor(x,z)).relative+step/2)<1e-8);
  }
 }
 assert.ok(abs(well.v+well.sign*well.length-V)<1e-8);
 for(const side of [-1,1]){
  const z=well.v+well.sign*well.length/2;
  for(const d of [edge+.01,well.half+.1])assert.ok(roomLimit(true,well.u+side*d,z,radius),'rail bypass');
  // Just outside the landing, the adjoining hall must not jump in plan.
  const u=well.u+side*(well.half+.3),a=chika(u,V-.001),b=chika(u,V+.001);
  assert.ok(hypot(a.x-b.x,a.z-b.z)<.01,'shaft edge discontinuity')
 }
}
console.log('Landing centres (model only):',JSON.stringify(summary,(_,v)=>typeof v==='number'?+v.toFixed(6):v))
import {walkThrough} from '../client/sim/maruFrame.js'
import {projectYaw} from '../client/sim/survey.js'
// Sample the usable part of the opening, including the sides of both lanes.
let sampled=0,maxHorizontal=0,maxYaw=0,maxHeight=0;
const project=id=>maruFrame.frames.get(id)?.project||((x,z)=>({x,z}));
const h=(id,x,z)=>{
 const f=maruFrame.frames.get(id);
 return f?f.origin+(id==='maruB1'?b1Floor(x,z):maruRooms[id].floor(x,z)):0
};
for(const pair of connections)for(const p of pair)for(let i=-10;i<=10;i++){
 const d=i/10*(p.width/2-.29),x=p.x+cos(p.yaw)*d,z=p.z+sin(p.yaw)*d;
 const a=project(p.room),b=project(p.to),entry=a(x,z);
 const q=walkThrough(p,{x,z},p.yaw),exit=b(q.x,q.z);
 const gap=hypot(entry.x-exit.x,entry.z-exit.z),ref=byId.get(p.joint+'/'+p.room);
 const angle=projectYaw(a,x,z,p.yaw)-projectYaw(b,q.x,q.z,q.yaw);
 const degrees=abs(Math.atan2(sin(angle),cos(angle))*180/Math.PI);
 const delta=abs(h(p.to,q.x,q.z)-h(p.room,x,z)-ref.expectedRiseM);
 sampled++;
 maxHorizontal=Math.max(maxHorizontal,gap);
 maxHeight=Math.max(maxHeight,delta);
 if(!ref.deliberateTurn)maxYaw=Math.max(maxYaw,degrees);
 assert.ok(gap<=.2&&delta<=.05&&(ref.deliberateTurn||degrees<=3),ref.id+' lane '+i)
}
console.log({sampled,maxHorizontal,maxHeight,maxYaw});
