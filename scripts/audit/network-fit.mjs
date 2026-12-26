// Offline sensitivity test. No change to the atlas, geometry or walking code.
// A tie constrains relative layout only. A street door offset may include a
// deliberate setback, so treating it as a residual is a trial, not ground truth.
import {pathToFileURL} from 'node:url';
import {inventory} from './coordinate-inventory.mjs';

// Do not split aliases, floors or wings that use one projection in undergroundAtlas.
const groups=[
 ['brickWay','tokyoSouth','keiyoGate','keiyoB3','keiyoB4','yasudaB2'],
 ['niju3','niju1'],['oazoB1','oazo1','oazo2','oazo3','oazo4'],
 ['shinmaruB1','shinmaru'],['kitteB1','kitte']
];
const frame=id=>groups.find(g=>g.includes(id))?.[0]??id;
const norm=([x,z])=>Math.hypot(x,z);
const summary=values=>({count:values.length,maxM:Math.max(0,...values),
 rmsM:values.length?Math.sqrt(values.reduce((s,v)=>s+v*v,0)/values.length):null});

// Minimise sum ||aGrid + t[a] - bGrid - t[b]||². A reduced graph Laplacian
// has full rank only in components with a fixed frame. Solve both axes at once.
function shifts(ids,edges){
 const n=ids.length;
 const rows=ids.map(()=>Array(n+2).fill(0));
 for(const {a,b,delta} of edges){
  if(a===b)continue;
  for(const [u,v,sign] of [[a,b,-1],[b,a,1]]){
   const i=ids.indexOf(u),j=ids.indexOf(v);
   if(i<0)continue;
   rows[i][i]++;
   if(j>=0)rows[i][j]--;
   rows[i][n]+=sign*delta[0];rows[i][n+1]+=sign*delta[1];
  }
 }
 for(let i=0;i<n;i++){
  const pivot=rows[i][i];
  if(!(pivot>1e-12))throw Error('Unanchored network at '+ids[i]);
  for(let j=i;j<n+2;j++)rows[i][j]/=pivot;
  for(let k=0;k<n;k++)if(i!==k){
   const ratio=rows[k][i];
   for(let j=i;j<n+2;j++)rows[k][j]-=ratio*rows[i][j];
  }
 }
 return Object.fromEntries(ids.map((id,i)=>[id,rows[i].slice(n)]));
}

export function networkFit({connections,frames}=inventory()){
 const fixed=new Set(['street','tokyoOte','niju3','stationNorthB1','shinmaruB1','oazoB1','tokyoB1','granstaB1']);
 // niju3 shares the Maru basement registration on its adjoining branches.
 for(const f of frames)if(f.id.startsWith('maru:'))fixed.add(f.id.slice(5));
 const excluded=[],edges=[];
 for(const row of connections.records){
  const {id,boundary,aScene,bScene,aGrid,bGrid}=row;
  if(row.status!=='audited'){
   excluded.push({id,boundary,reason:row.reason});continue;
  }
  if(![aGrid,bGrid].every(p=>p?.length===2&&p.every(Number.isFinite)))throw Error('Invalid grid pair '+id);
  const a=frame(aScene),b=frame(bScene),north=[aScene,bScene].includes('stationNorthB1');
  const delta=[aGrid[0]-bGrid[0],aGrid[1]-bGrid[1]];
  edges.push({id,boundary,a,b,north,ground:b==='street',delta,independentSource:false,
   sameProjection:a===b,structuralZero:a===b&&norm(delta)<1e-9});
 }
 const remaining=new Set(edges.flatMap(e=>[e.a,e.b]));
 const unsupported=[],free=[];
 while(remaining.size){
  const component=new Set([remaining.values().next().value]);
  for(const u of component){
   remaining.delete(u);
   for(const {a,b} of edges)if(a===u||b===u)component.add(a===u?b:a);
  }
  if([...component].some(id=>fixed.has(id)))free.push(...[...component].filter(id=>!fixed.has(id)));
  else unsupported.push([...component]);
 }
 const floating=new Set(unsupported.flat());
 const active=edges.filter(e=>!floating.has(e.a));
 const translationM=shifts(free,active);
 const t=id=>translationM[id]??[0,0];
 for(const e of edges){
  e.beforeM=norm(e.delta);
  if(floating.has(e.a)){
   e.afterM=null;excluded.push({id:e.id,boundary:e.boundary,reason:'No fixed frame in component'});
   continue;
  }
  e.afterM=norm(e.delta.map((v,i)=>v+t(e.a)[i]-t(e.b)[i]));
 }
 const stats=rows=>({before:summary(rows.map(e=>e.beforeM)),after:summary(rows.map(e=>e.afterM))});
 const north=edges.filter(e=>e.north);
 const northLocked=north.length===10&&north.every(e=>fixed.has(e.a)&&fixed.has(e.b)&&e.beforeM<1e-9&&e.afterM<1e-9);
 const worsened=active.filter(e=>e.afterM>e.beforeM+1e-8).map(e=>e.id);
 return {
  scope:'Horizontal model ties only. One squared penalty per movable boundary, including possible door setbacks. Counts are not independent observations.',
  applied:false,heightVerified:false,absoluteAccuracyM:null,
  fixed:[...fixed],groups,translationM,unsupported,excluded,
  maruJointsHeldSeparately:connections.maruJoints,
  structuralZeros:edges.filter(e=>e.structuralZero).length,
  all:stats(active),movable:stats(active.filter(e=>e.a!==e.b&&(free.includes(e.a)||free.includes(e.b)))),
  seams:stats(active.filter(e=>!e.ground)),ground:stats(active.filter(e=>e.ground)),
  northLocked,
  decision:!northLocked?'reject-north':worsened.length?'reject-regressions':'review-only',worsened,edges
 };
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(networkFit(),null,2));
