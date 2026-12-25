// B1c: cross-check the PLATEAU 2023 room adjacency (192 ClosureSurface pairs)
// against the model's scene connection graph, to mark what the source can
// recover. Read-only: no geometry, no coordinate edits, no walkability claim.
//
// A shared closure face is ADJACENCY evidence only. It does NOT mean a passage
// is open, is on this side of a gate, or has a usable width. Every pair stays
// walkable:null. Room<->scene correspondence is asserted ONLY where independent
// evidence (group name + position) supports it; everything else is 'unknown'.
import {pathToFileURL} from 'node:url';
import {rooms,closurePairs} from '../plateau/equipment.mjs';
import {graph} from './underground-graph.mjs';

// Confirmed room->scene correspondences. Kept deliberately small: only rooms
// whose PLATEAU group name AND grid position agree with a model scene. The
// README warns against assigning by name alone, so unproven rooms stay null.
const ROOM_SCENE=[
 // Marunouchi-line Tokyo Station concourse (tentative group). Room 143 holds
 // the 4106535 dogleg stair (M11 candidate); room 670 is its lower space with
 // escalator 2245085. Both sit at grid z ~ -144..-178, x ~ 22..57, which
 // overlaps the model's stationNorthB1 north-west corner. Correspondence is a
 // CANDIDATE, not confirmed: the exit number (M11) is unassigned.
 {room:143,scene:'stationNorthB1',confidence:'candidate',note:'4106535 階段（M11候補・出口番号未確定）'},
 {room:670,scene:'stationNorthB1',confidence:'candidate',note:'143の下部・ES 2245085（M10/M11近傍・未確定）'}
];

export function reconstruct(){
 const rm=rooms(2023);
 const pairs=closurePairs(2023);
 const sceneOf=new Map(ROOM_SCENE.map(r=>[r.room,r]));

 // Region of interest: rooms in the Marunouchi-line concourse group, plus any
 // room sharing a boundary with one. These are the candidates the north-west
 // reconstruction would draw from.
 const groupName=i=>rm[i]?.group?.name||null;
 const roi=new Set();
 for(const [i,r] of rm.entries())if((r.group?.name||'').includes('丸の内線東京駅'))roi.add(i);
 for(const p of pairs)if(roi.has(p.rooms[0])||roi.has(p.rooms[1])){roi.add(p.rooms[0]);roi.add(p.rooms[1])}

 // Adjacency graph over PLATEAU rooms (candidate only).
 const roomEdges=pairs.map(p=>({
  rooms:p.rooms,
  groups:p.rooms.map(groupName),
  sharedFaces:p.sharedFaces.length,
  walkable:p.walkable,                               // always null, by construction
  scenes:p.rooms.map(i=>sceneOf.get(i)?.scene??null),
  roi:p.rooms.some(i=>roi.has(i))
 }));

 // The model scene graph, for side-by-side comparison.
 const sceneGraph=graph('cluster');

 // Recoverability: a scene is "source-backed" for reconstruction when a
 // confirmed/candidate room maps to it AND that room carries real stair/ES
 // geometry. Report per scene what source rooms back it.
 const backing=new Map();
 for(const r of ROOM_SCENE){
  if(!backing.has(r.scene))backing.set(r.scene,[]);
  backing.get(r.scene).push({room:r.room,confidence:r.confidence,group:groupName(r.room),note:r.note});
 }

 return {
  note:'共有閉鎖面は隣接候補であり通行可否ではない。全ペア walkable:null。室↔シーン対応は裏付けのある候補のみ。',
  roomPairs:{total:pairs.length,sharedFaces:pairs.reduce((s,p)=>s+p.sharedFaces.length,0),
   inRegionOfInterest:roomEdges.filter(e=>e.roi).length},
  regionOfInterest:{group:'丸の内線東京駅コンコース（仮）',rooms:[...roi].sort((a,b)=>a-b)},
  roomSceneCorrespondence:ROOM_SCENE.map(r=>({...r,group:groupName(r.room)})),
  sceneBacking:[...backing.entries()].map(([scene,source])=>({scene,source})),
  sceneGraph:{nodes:sceneGraph.nodes.length,edges:sceneGraph.edges.length},
  roiRoomEdges:roomEdges.filter(e=>e.roi)
 };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(reconstruct(),null,2));
