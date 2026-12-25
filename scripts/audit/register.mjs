// Check the plan geometry separately from the provenance of its measurements.
// No site data is written. See survey.md for usage and status definitions.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fitSimilarity,gridToPlane,planeToGrid,toPlane} from '../../client/sim/survey.js';

const thresholdM=1;
function requireValue(ok,message){
 if(!ok)throw new Error(message)
}
function label(s,key){
 requireValue(typeof s==='string'&&s.trim(),key+' must be a non-empty string');
 return s.trim()
}
function evidence(o,defaults={}){
 const source=label(o.source??defaults.source,'source');
 const year=Object.hasOwn(o,'year')?o.year:defaults.year;
 requireValue(year===null||Number.isInteger(year)&&year>=1000&&year<=9999,'year must be a four-digit number or null');
 return {source,year,verification:label(o.verification??defaults.verification,'verification')}
}

function control(raw,defaults){
 const id=label(raw.id,'point id'),{u,v}=raw;
 requireValue(Number.isFinite(u)&&Number.isFinite(v),id+': expected numeric u,v');
 const frames=[['x','z'],['east','north'],['lat','lon']]
  .filter(keys=>keys.some(k=>Object.hasOwn(raw,k)));
 requireValue(frames.length===1&&frames[0].every(k=>Number.isFinite(raw[k])),
  id+': use exactly one numeric pair x,z or east,north or lat,lon');
 const input=Object.fromEntries(frames[0].map(k=>[k,raw[k]]));
 let grid,plane;
 if('x' in input){
  grid=input;
  plane=gridToPlane(grid.x,grid.z)
 }else{
  plane='east' in input?input:toPlane(raw.lat,raw.lon);
  grid=planeToGrid(plane.east,plane.north)
 }
 return {id,u,v,...grid,plane,input,...evidence(raw,defaults)}
}

function registerFloor(floor,defaults){
 const id=label(floor.id,'floor id'),meta=evidence(floor,defaults);
 const {relativeHeightM,controls,holdouts=[]}=floor;
 requireValue(relativeHeightM===null||Number.isFinite(relativeHeightM),'relativeHeightM must be a number or null');
 const heightVerification=label(floor.heightVerification??meta.verification,'heightVerification');
 requireValue(Array.isArray(controls)&&Array.isArray(holdouts),'controls and holdouts must be arrays');
 const seen=[];
 function parse(raw){
  const p=control(raw,meta);
  for(const q of seen){
   // Reject repeated observations even if relabelled with a different CRS.
   requireValue(p.id!==q.id&&Math.hypot(p.u-q.u,p.v-q.v)>1e-9&&Math.hypot(p.x-q.x,p.z-q.z)>.0001,
    p.id+': repeated id, source or destination at '+q.id)
  }
  seen.push(p);
  return p
 }
 const points=controls.map(parse),probes=holdouts.map(parse);
 const fit=fitSimilarity(points);
 const residual=p=>{
  const {dx,dz,error}=fit.check(p);
  requireValue(Number.isFinite(error),p.id+': non-finite residual');
  return {...p,dxM:dx,dzM:dz,errorM:error,overLimit:error>thresholdM}
 };
 const used=points.map(residual),checks=probes.map(residual);
 const flags=[];
 if(!checks.length)flags.push('missing_holdout');
 if(used.some(p=>p.overLimit))flags.push('control_over_1m');
 if(checks.some(p=>p.overLimit))flags.push('holdout_over_1m');
 const status=flags.some(f=>f!=='missing_holdout')?'review':flags.length?'unverified':'pass';
 const origin=fit.forward(0,0);
 return {id,...meta,relativeHeightM,heightVerification,status,flags,
  transform:{origin,scale:fit.scale,rotationRad:fit.rotation},
  controlRmsM:fit.rms,controlMaxM:fit.maxError,
  holdoutMaxM:checks.length?checks.reduce((m,p)=>Math.max(m,p.errorM),0):null,
  controls:used,holdouts:checks}
}
export function registerBuilding(data){
 const building=label(data.building,'building'),meta=evidence(data),heightDatum=label(data.heightDatum,'heightDatum');
 requireValue(Array.isArray(data.floors)&&data.floors.length,'floors must be a non-empty array');
 const seen=new Set();
 const floors=data.floors.map(f=>{
  const id=label(f.id,'floor id');
  requireValue(!seen.has(id),'Duplicate floor '+id);seen.add(id);
  try{return registerFloor(f,meta)}
  catch(error){throw new Error(id+': '+error.message)}
 });
 const status=floors.some(f=>f.status==='review')?'review':floors.some(f=>f.status==='unverified')?'unverified':'pass';
 return {building,...meta,heightDatum,status,thresholdM,planeCrs:'EPSG:6677',floors}
}

// Adapter for client/sim/registration.js. Local floor meshes with y=0 at the
// landing use the floor offset as origin. For shared elevation axes the caller
// should supply the corresponding origin, as in the Maru walkthrough.
export function frameSpec(report,datum){
 requireValue(report.status==='pass','Resolve registration flags before exporting');
 requireValue(Number.isFinite(datum),'Expected a numeric floor datum in metres');
 requireValue(Number.isInteger(report.year),'Check the year before exporting');
 const levels=Object.fromEntries(report.floors.map(f=>{
  requireValue(Number.isFinite(f.relativeHeightM),'Missing height for '+f.id);
  return [f.id,{name:f.id,relative:f.relativeHeightM,origin:f.relativeHeightM,
   controls:f.controls,checks:f.holdouts}]
 }));
 return {id:report.building,source:report.source,year:report.year,status:report.verification,datum,levels}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const file=process.argv[2];
  requireValue(file&&process.argv.length===3,'Usage: node scripts/audit/register.mjs <file.json | ->');
  const raw=readFileSync(file==='-'?0:file,'utf8').replace(/^\uFEFF/,'');
  const report=registerBuilding(JSON.parse(raw));
  console.log(JSON.stringify(report,null,2));
  if(report.status!=='pass')process.exitCode=2
 }catch(error){
  console.error(JSON.stringify({status:'invalid',error:error.message}));
  process.exitCode=1
 }
}
