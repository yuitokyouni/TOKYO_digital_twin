// An address is a building, floor and local (u,v) pair. Keep the local
// address stable for saved walks. Survey coordinates are derived, never saved
// as another independently editable copy of the player's location.
import {fitSimilarity,gridToGeo,gridToPlane,projectYaw} from './survey.js';

export function floorFrame({id,datum,levels,source,year,status}){
 if(!id||!Number.isFinite(datum)||!source||!year||!status)throw Error('Incomplete building metadata');
 const frames=new Map();
 for(const [level,spec] of Object.entries(levels)){
  const {name,origin=0,relative,controls,checks=[],adjust}=spec;
  if(!name||![relative,origin].every(Number.isFinite))throw Error('Missing floor or height '+level);
  const fit=fitSimilarity(controls);
  // Only use a separately documented reconstruction where the underlying
  // room geometry is compressed. Ordinary surveyed plans use the fit.
  const project=adjust||fit.forward;
  const residual=({u,v,x,z,id})=>{
   const p=project(u,v);
   return {id,error:Math.hypot(p.x-x,p.z-z)}
  };
  const held=checks.map(residual);
  frames.set(level,{project,fit,name,relative,origin,held,controls:controls.map(residual),
   validation:held.length?held.every(p=>p.error<=1)?'checked':'review':'unverified'})
 }
 function position(level,u,v,yaw,localY){
  const f=frames.get(level);
  if(!f||!Number.isFinite(localY))throw Error('Missing floor or walker height '+level);
  const {x,z}=f.project(u,v),height=f.origin+localY;
  return {id,level,floor:f.name,x,z,yaw:projectYaw(f.project,u,v,yaw),relative:height,
   elevation:datum+height,...gridToPlane(x,z),...gridToGeo(x,z),source,year,status,validation:f.validation}
 }
 return {id,frames,position}
}

// Piecewise linear stationing between identified cross-sections of a
// shortened passage. Extrapolate the last segment across the threshold.
export function stationing(samples){
 for(let i=0;i<samples.length;i++){
  const [t,n]=samples[i];
  if(!Number.isFinite(t)||!Number.isFinite(n)||i&&t<=samples[i-1][0])throw Error('Invalid stationing')
 }
 if(samples.length<2)throw Error('Two stations required');
 return (t)=>{
  let i=1;
  while(i<samples.length-1&&t>samples[i][0])i++;
  const [a,b]=samples[i-1],[c,d]=samples[i];
  return b+(d-b)*(t-a)/(c-a)
 }
}

// Both directions refer to one physical boundary. Distinct normals let a
// stair end at a right-angle turn without reversing a walker on a round trip.
export function connect(id,a,b,kind='door'){
 const edges=[a,b].map((p,i)=>{
  const q=i?a:b,offset=q.inset??.04;
  const arrive=[q.x-offset*Math.sin(q.yaw),q.z+offset*Math.cos(q.yaw),Math.atan2(-Math.sin(q.yaw),-Math.cos(q.yaw))];
  return {...p,joint:id,kind,to:q.room,arrive,label:q.label}
 });
 return edges
}
