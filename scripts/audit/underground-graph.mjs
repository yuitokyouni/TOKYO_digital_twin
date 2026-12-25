// Underground connection graph (B1c step 1-2, visualization).
//
// Builds one topology of the north-west underground — stationNorthB1 and its
// neighbours (new Marunouchi, oazo, Tokyo Station, Otemachi, Marubiru,
// Nijubashimae) — from the SAME audited connections as coordinate-inventory.
// Nodes are scenes (walkable spaces); edges are physical boundaries. Every node
// and edge is tagged with its provenance so PLATEAU-derived shape, confirmed
// ground exits, and estimated corridors are distinguished (B1c step 2). It does
// not change geometry; it only reports what the model declares.
//
//   node provenance:  plateau-floor | control-fit | plateau-ground | estimated
//   edge provenance:  from the connection class + how its reverse resolves
//
// Output: a JSON graph, and a Mermaid diagram (renders on GitHub) when called
// with `mermaid`. Scope defaults to the north-west cluster; `all` emits every
// audited scene.
import {pathToFileURL} from 'node:url';
import {inventory} from './coordinate-inventory.mjs';

// The north-west underground cluster the task targets (plus the scenes directly
// wired to it). 'all' overrides this to the whole audited graph.
const CLUSTER=new Set([
 'stationNorthB1','stationNorth','stationCentral','stationConcourse','tokyoOte',
 'shinmaru','shinmaruB1','oazoB1','oazo1','oazo2','oazo3','oazo4',
 'tokyoB1','niju3','brickWay','jrSouth','southDome','street'
]);

// Node provenance from the frame registry (coordinate-inventory frames).
function nodeProvenance(frames){
 const by=new Map();
 for(const f of frames){
  const id=f.id.startsWith('atlas:')?f.id.slice(6):f.id.startsWith('maru:')?f.id.slice(5):f.id;
  by.set(id,{evidence:f.evidence,status:f.status,heightRef:f.heightRef});
 }
 return id=>by.get(id)||{evidence:'estimated',status:'estimated',heightRef:'estimated'};
}

export function graph(scope='cluster'){
 const inv=inventory();
 const prov=nodeProvenance(inv.frames);
 const keep=id=>scope==='all'||CLUSTER.has(id);
 const nodes=new Map();
 const touch=id=>{if(id&&keep(id)&&!nodes.has(id))nodes.set(id,{id,...prov(id)})};
 const edges=[];
 for(const r of inv.connections.records){
  const a=r.aScene,b=r.bScene;
  if(!a||!b)continue;
  if(!keep(a)||!keep(b))continue;
  touch(a);touch(b);
  edges.push({
   from:a,to:b,label:r.label,
   kind:r.class,                                   // estimated | mixed | surveyed | ground-exit
   reverseVia:r.reverseVia,                         // link | street | metro
   status:r.status,
   distanceM:r.closureM??r.offsetM??null,
   headingDeg:r.headingDeg??null,
   door:r.door??null});
 }
 // Unverified boundaries matter for topology completeness, so include them as
 // dashed edges with the reason.
 for(const u of inv.connections.unverifiedList){
  const [from,to]=u.boundary.split('→');
  if(!keep(from)||!keep(to))continue;
  touch(from);touch(to);
  edges.push({from,to,status:'unverified',reason:u.reason,kind:'unverified'});
 }
 return {scope,nodes:[...nodes.values()],edges};
}

// --- Mermaid rendering -------------------------------------------------------
const nodeClass=p=>p.evidence==='plateau-floor'?'plateau':p.evidence==='plateau-ground'?'ground':
 p.evidence==='control-fit'?(p.status==='unverified'?'estimated':'fit'):'estimated';
const edgeStyle=e=>e.status==='unverified'?'-. ?.->':e.kind==='ground-exit'?'==>':'-->';
function mermaid(g){
 const safe=s=>s.replace(/[^\w]/g,'_');
 const lines=['```mermaid','graph LR'];
 for(const n of g.nodes){
  const cls=nodeClass(n);
  lines.push('  '+safe(n.id)+'["'+n.id+'<br/>'+n.evidence+'"]:::'+cls);
 }
 const seen=new Set();
 for(const e of g.edges){
  // Key on the specific opening (label/door), so each M-exit of a multi-exit
  // scene is drawn on its own edge — the M9 66 m gap must not hide behind M8.
  const key=[e.from,e.to].sort().join('~')+e.kind+(e.door??'')+(e.label??'');
  if(seen.has(key))continue;seen.add(key);
  const m=e.kind==='ground-exit'&&e.label&&e.label.match(/^M\d+/);
  const name=m?m[0]+' ':e.door!=null?'扉'+(e.door+1)+' ':'';
  const tag=e.status==='unverified'?'未検証':
   name+(e.distanceM!=null?e.distanceM.toFixed(1)+'m':'')+(e.headingDeg?' '+e.headingDeg+'°':'');
  lines.push('  '+safe(e.from)+' '+edgeStyle(e)+(tag?'|"'+tag+'"|':'')+' '+safe(e.to));
 }
 lines.push('  classDef plateau fill:#bfe3c0,stroke:#2d7d33;');
 lines.push('  classDef ground fill:#cfe0ff,stroke:#2d5ba6;');
 lines.push('  classDef fit fill:#fff2c0,stroke:#b58b00;');
 lines.push('  classDef estimated fill:#eee,stroke:#999,stroke-dasharray:3 3;');
 lines.push('```');
 return lines.join('\n');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const scope=process.argv.includes('all')?'all':'cluster';
 const g=graph(scope);
 if(process.argv.includes('mermaid'))console.log(mermaid(g));
 else console.log(JSON.stringify(g,null,2));
}
