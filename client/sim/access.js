// The B1 coordinate system shares the outside north/south direction.
// Two short east branches join the free passage under Hibiya-dori.
// Coordinates are illustrative metres, not a route planner.
export const halfLength=50,halfWidth=3.25,turnAt=45.8,exitX=8;
export const endId=z=>z<0?'niju3':'niju1';
export function roomStart(place){
 if(!place.metro)return {x:0,z:8.3,yaw:0};
 const north=place.id==='niju3';
 return {x:1.18,z:(north?-1:1)*47.7,yaw:north?Math.PI:0}
}
export function roomLimit(metro,x,z,r){
 if(!metro)return Math.abs(x)>13.75-r||Math.abs(z)>11.75-r;
 return x< -halfWidth+r || Math.abs(z)>halfLength-r || x>exitX-r ||
  (x>halfWidth-r&&Math.abs(z)<turnAt+r)
}
// Cross only when moving through a doorway, never just passing along it.
export function crossing(room,from,x,z){
 if(room?.metro){
  if(x>exitX-.94&&x>from.x&&Math.abs(Math.abs(z)-47.9)<1.48)return 'out';
 }else if(room){
  if(room.id==='maru'&&z>10.85&&z>from.z&&Math.abs(x)<2.4)return 'out';
 }else{
  if(from.x>=-8.72&&x< -8.72&&Math.abs(z-56)<3.5)return 'maru';
  if(from.z>=276&&z<276&&Math.abs(x+207.78)<1.18)return 'niju3';
  if(from.x>=-192.25&&x< -192.25&&Math.abs(z-374.1)<1.19)return 'niju1'
 }
 return null
}
