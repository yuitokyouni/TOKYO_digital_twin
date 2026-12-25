// Read-only B1 comparison. Source topology, candidate contacts and the
// game's scene graph have different meanings. Never import into the game.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {rooms,closurePairs,equipment,b1Shell} from '../plateau/equipment.mjs';
import {northExits} from '../../client/sim/northExits.js';
import {m12Cut} from '../../client/world/stationM12.js';
import {streetLinks} from '../../client/sim/links.js';
import {grid} from '../../client/sim/undergroundAtlas.js';
import {graph} from './underground-graph.mjs';
import {components,contactsFor,screen} from './floor-contacts.mjs';
import {profile143} from './stair-profile.mjs';

const key=p=>p.rooms.join('-');
const round=n=>+n.toFixed(4);
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const vertical=new Set(['run','landing','stair','landingSurface','escalator']);
const unique=edges=>[...new Map(edges.map(e=>[key(e),e])).values()];

function vertexGap(point,items){
  let distance=Infinity,nearest=null;
  for(const item of items)for(const [i,p] of item.vertices.entries()){
    const d=dist(point,p);
    if(d<distance){
      distance=d;
      nearest={vertex:i,id:item.id,kind:item.kind,xzh:p.map(round),horizontalM:round(d)};
    }
  }
  return nearest;
}

// Minimum distance from a vertex to an opposite boundary segment. For
// disjoint plan polygons (506/670) this is their minimum plan gap.
function edgeGap(a,b){
  let best=Infinity;
  for(const [src,dst] of [[a,b],[b,a]])for(const p of src.rings.flat()){
    for(const ring of dst.rings)for(let i=1;i<ring.length;i++){
      const [x,z]=ring[i-1],dx=ring[i][0]-x,dz=ring[i][1]-z;
      const t=Math.min(1,Math.max(0,((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz||1)));
      best=Math.min(best,dist(p,[x+t*dx,z+t*dz]));
    }
  }
  return round(best);
}

// These reference hypotheses come from the comparison plan, not a search
// over room names or the nearest vertex. Neither end is a survey anchor.
function compareExits(rm,features,sceneGraph,ids,contacts){
  const proposed=new Map([[8,117],[10,506],[11,143],[12,503]]);
  const items=features.filter(f=>vertical.has(f.kind));
  return [...northExits,{...m12Cut,n:12}].map(({n,x,z})=>{
    const exit='M'+n,lip=[x,z],link=streetLinks.find(s=>s.key==='station'+exit);
    const scene=link.to;
    const model=sceneGraph.edges.filter(e=>e.from===scene && e.to==='street' &&
      e.label.split(/\s/)[0]===exit);
    assert.equal(model.length,1,exit);
    const arrival=grid(scene,...link.arrive.slice(0,2));
    const index=proposed.get(n),room=rm[index];
    const info={exit,scene,lip,switchXZ:[link.x,link.z],arrivalXZ:arrival,
      graphOffsetM:model[0].distanceM,headingDeg:model[0].headingDeg,
      nearestEquipmentVertex:vertexGap(lip,items),exitConfirmed:false,walkable:null};
    if(!room)return {...info,candidate:null};
    const points=room.rings.flat(),heights=points.map(p=>p[2]);
    const topH=Math.max(...heights),bottomH=Math.min(...heights);
    const gap=(at,h)=>round(Math.min(...points.filter(p=>p[2]===h).map(p=>dist(at,p))));
    const contactIndices=contacts.flatMap((c,i)=>c.rooms.includes(index)?[i]:[]);
    // Closest point on each measured bottom seam, even when a shell
    // intervenes. These are discrepancies, never proposed walking links.
    const bottomContacts=contactIndices.flatMap(i=>{
      const c=contacts[i],h=c.floorH[c.rooms.indexOf(index)];
      if(h.some(x=>Math.abs(x-bottomH)>.001))return [];
      const [[x,z],[u,v]]=c.edge,dx=u-x,dz=v-z;
      const t=Math.max(0,Math.min(1,((arrival[0]-x)*dx+(arrival[1]-z)*dz)/(dx*dx+dz*dz)));
      const at=[x+t*dx,z+t*dz];
      return [{contactIndex:i,status:c.status,closestXZ:at.map(round),arrivalGapM:round(dist(at,arrival))}];
    }).sort((a,b)=>a.arrivalGapM-b.arrivalGapM);
    return {...info,candidate:{room:index,id:room.id,group:room.group.name,inRegion:ids.has(index),
      topH,bottomH,lipToTopVertexM:gap(lip,topH),arrivalToBottomVertexM:gap(arrival,bottomH),
      contactIndices,bottomContacts}};
  });
}

function census(indices,edges){
  const groups=components(indices,edges);
  return {pairs:unique(edges).length,nontrivial:groups.filter(g=>g.length>1).length,
    isolates:groups.filter(g=>g.length===1).length,groups};
}
export function reconstruct(){
  const rm=rooms(2023),pairs=closurePairs(2023);
  const shell=b1Shell(rm),indices=shell.floors.map(f=>f.index),ids=new Set(indices);
  const exact=pairs.filter(p=>p.rooms.every(i=>ids.has(i)));
  const known=new Set(exact.map(key));
  const adjacent=pairs.filter(p=>p.rooms.filter(i=>ids.has(i)).length===1);
  const features=[...equipment(2023,{filter:f=>vertical.has(f.kind)||['wall','column'].includes(f.kind)})];
  const contacts=contactsFor(shell.floors,[...features,...shell.features])
    .map(c=>({...c,pairAlsoHasClosure:known.has(key(c))}));
  const candidates=contacts.filter(c=>c.status==='candidate');
  const extra=unique(contacts.filter(c=>!c.pairAlsoHasClosure&&c.status!=='narrow'));
  const sceneGraph=graph('cluster');
  const exits=compareExits(rm,features,sceneGraph,ids,contacts);
  const correspondence=exits.filter(e=>e.candidate).map(({exit,scene,candidate:c})=>
    ({room:c.room,scene,group:c.group,exit,confidence:'candidate',exitConfirmed:false}));
  const sceneOf=new Map(correspondence.map(r=>[r.room,r.scene]));
  const escalator=features.filter(f=>f.kind==='escalator'&&f.name?.includes('2245085'));
  return {
    note:'閉鎖面・床縁の比較。通行可否は全件未判定。室番号は2023年度版の順序。高さは原典値。',
    year:2023,screen,roomPairs:{total:pairs.length,sharedFaces:pairs.reduce((s,p)=>s+p.sharedFaces.length,0),
      inRegionOfInterest:exact.length,crossGroup:adjacent.map(p=>p.rooms)},
    regionOfInterest:{id:shell.group,group:shell.floors[0].group.name,rooms:indices},
    closureGraph:census(indices,exact),candidateGraph:census(indices,candidates),
    extraFloorPairs:extra.map(p=>({rooms:p.rooms,walkable:null,
      contactIndices:contacts.flatMap((c,i)=>key(p)===key(c)?[i]:[])})),
    additionalPairs:unique(candidates.filter(c=>!c.pairAlsoHasClosure)).map(c=>c.rooms),
    contacts,exits,stair:profile143({floorRooms:rm,pairs}),
    escalator2245085:{parts:escalator.map(f=>({id:f.id,owner:f.owner})),
      roomsCompared:[506,670],minFloorEdgeGapM:edgeGap(rm[506],rm[670]),exitConfirmed:false},
    roomSceneCorrespondence:correspondence,
    sceneGraph:{nodes:sceneGraph.nodes.length,edges:sceneGraph.edges.length,
      northEdges:sceneGraph.edges.filter(e=>[e.from,e.to].includes('stationNorthB1'))},
    roiRoomEdges:exact.map(p=>({rooms:p.rooms,sharedFaces:p.sharedFaces.length,walkable:null,
      scenes:p.rooms.map(i=>sceneOf.get(i)??null),contactIndices:contacts.flatMap((c,i)=>key(p)===key(c)?[i]:[])}))
  };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(reconstruct(),null,2));
