// One scene and one collision space on both sides of the two T junctions.
// Room names remain stable addresses for saves and links, never teleporters.
import {Group} from '../lib/three.js';
import {brickWay} from './brickWay.js';
import {southRoom} from './southPassage.js';
import {keiyoRooms} from './keiyo.js';
import {art,jr,toSouth} from './southFrame.js';
const parts=[
 [brickWay,0,0,0],[southRoom,art.x,0,art.z],[keiyoRooms.keiyoGate,jr.x,-jr.y,0]
];
const inside=(x,z)=>parts.some(([p,u,,v])=>p.contains(x-u,z-v));
export const district={
 ...brickWay,
 links:parts.flatMap(([p,x,,z])=>p.links.map(link=>({...link,x:link.x+x,z:link.z+z}))),
 contains(x,z,r=0){
  return inside(x,z)&&inside(x-r,z-r)&&inside(x-r,z+r)&&inside(x+r,z-r)&&inside(x+r,z+r)
 },
 floor(x,z){
  if(x>=jr.west)return keiyoRooms.keiyoGate.floor(x-jr.x,z)-jr.y;
  if(z< -3&&southRoom.contains(x-art.x,z-art.z))return southRoom.floor(x-art.x,z-art.z);
  return brickWay.floor(x,z)
 },
 build(scene,block){
  for(const [p,x,y,z] of parts){
   const group=new Group();group.position.set(x,y,z);scene.add(group);
   p.build(group,(u,v,w,d)=>block(x+u,z+v,w,d))
  }
 }
};
export {toSouth};

// Load the station once. These levels share geometry; changing the walk
// mask and translating the parent keeps both ends of every stair visible.
import {escalators} from './keiyoFlights.js';
import {stationOffsets} from './keiyoLayout.js';
export function stackStation(scene){
 const root=new Group(),masks={};
 scene.add(root);
 for(const [id,[x,y]] of Object.entries(stationOffsets)){
  const layer=new Group(),blocks=masks[id]=[];
  layer.position.set(x,y,0);root.add(layer);
  const level=id==='brickWay'?district:keiyoRooms[id];
  level.build(layer,(u,v,w,d)=>blocks.push({x:u,z:v,w:w/2,d:d/2}))
 }
 function focus(id){
  const [x,y]=stationOffsets[id];
  root.position.set(-x,-y,0);
  return masks[id]
 }
 focus.animate=escalators(root);
 return focus
}
