// Inspect centre-line transfers in both directions. Use each side's own
// transformation and floor geometry, even if its target was a control point.
// Threshold closure is not an independent measurement of geographic accuracy.
import {pathToFileURL} from 'node:url';
import {gridToGeo,gridToPlane} from '../../client/sim/survey.js';
import {connections} from '../../client/sim/maruLinks.js';
import {maruFrame,maruPose} from '../../client/sim/maruFrame.js';
import {maruRooms} from '../../client/world/marucube.js';
import {b1Floor} from '../../client/sim/access.js';

const {PI,sin,cos,hypot,abs}=Math;
const angle=(a,b)=>Math.atan2(sin(b-a),cos(b-a))*180/PI;
const gridPoint=(x,z)=>({x,z,...gridToPlane(x,z),...gridToGeo(x,z)});
function difference(a,b,expectedRiseM){
 const riseM=b.elevationM-a.elevationM;
 return {
  horizontalM:hypot(b.grid.x-a.grid.x,b.grid.z-a.grid.z),
  riseM,heightErrorM:abs(riseM-expectedRiseM),headingChangeDeg:angle(a.grid.yaw,b.grid.yaw)
 }
}

// A new facility supplies paired edges, a floor sampler, and any explicit
// turns/vertical transfers. Never classify a change by its measured size.
export function landingReport({building,pairs,sample,arrival,turns={},transfers=[],evidence}){
 const directions=[];
 for(const pair of pairs)for(const [index,p] of pair.entries()){
  const q=pair[1-index];
  if(pair.length!==2||q.joint!==p.joint||q.room!==p.to||p.room!==q.to||p.kind!==q.kind)
   throw Error('Unpaired boundary '+p.joint);
  const source=sample(p,p.x,p.z,p.yaw);
  const target=sample(q,q.x,q.z,q.yaw+PI);
  const placed=sample(q,...(arrival?arrival(p,q):p.arrive));
  const leaf=p.leaf||q.leaf;
  const vertical=transfers.includes(p.kind);
  const expectedRiseM=vertical?target.floorOffsetM-source.floorOffsetM:0;
  directions.push({
   id:p.joint+'/'+p.room,joint:p.joint,kind:p.kind,label:p.label,
   widthM:p.width,targetWidthM:q.width,from:p.room,to:q.room,
   leaf:leaf?gridPoint(...leaf):null,
   deliberateTurn:turns[p.joint]??null,verticalTransfer:vertical,expectedRiseM,
   source,target,arrival:placed,
   closure:difference(source,target,expectedRiseM),
   movement:difference(source,placed,expectedRiseM),
   inset:difference(target,placed,0)
  })
 }
 const maximum=(key,metric,select=()=>true)=>Math.max(0,...directions.filter(select).map(d=>abs(d[key][metric])));
 const straight=d=>!d.deliberateTurn;
 const maxima=key=>({
  horizontalM:maximum(key,'horizontalM'),
  heightErrorM:maximum(key,'heightErrorM'),
  straightHeadingDeg:maximum(key,'headingChangeDeg',straight)
 });
 return {
  building,planeCrs:'EPSG:6677',evidence,
  scope:'Centre of each threshold, normal travel. Local and projected yaw in radians. The leaf is the separate model door position.',
  summary:{joints:pairs.length,directions:directions.length,
   closure:maxima('closure'),movement:maxima('movement'),
   indoorMovementM:maximum('movement','horizontalM',d=>!d.target.street),
   verticalTransfers:directions.filter(d=>d.verticalTransfer).length,
   deliberateTurns:directions.filter(d=>d.deliberateTurn).length,
   turns:directions.filter(d=>d.deliberateTurn).map(d=>({
    id:d.id,thresholdDeg:d.closure.headingChangeDeg,arrivalDeg:d.movement.headingChangeDeg
   }))},
  directions
 }
}

export function maruReport(){
 const datum=maruPose('maru',{x:0,z:0},0,0);
 function sample(edge,x,z,yaw){
  const level=edge.room,street=Boolean(edge.key);
  const floor=street?null:maruFrame.frames.get(level);
  const y=street?0:level==='maruB1'?b1Floor(x,z):maruRooms[level].floor(x,z);
  // The street-side datum is the common estimated first-floor reference,
  // not a separate sidewalk measurement at each approach.
  const p=street?{...datum,x,z,yaw,...gridPoint(x,z)}:maruPose(level,{x,z},yaw,y);
  return {street,floor:street?'street':p.floor,floorOffsetM:floor?.relative??0,
   local:{x,z,yaw,y},grid:{x:p.x,z:p.z,yaw:p.yaw,east:p.east,north:p.north,lat:p.lat,lon:p.lon},
   elevationM:p.elevation,source:p.source,year:p.year,status:p.status,validation:p.validation}
 }
 return landingReport({building:maruFrame.id,pairs:connections,sample,
  evidence:{datum:'EPSG:6697 sidewalk elevation, transferred to the model entrance',
   heightM:datum.elevation,source:datum.source,year:datum.year,
   geometry:'PLATEAU footprint and model transfer points aligned to supplied floor diagrams. Interior dimensions and storey heights estimated.',
   independentValidation:Object.fromEntries([...maruFrame.frames].map(([k,f])=>[k,f.validation]))},
  turns:{lift:'leave lift into passage'},
  transfers:['outside-stairs','lift']})
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(maruReport(),null,2))
