// PLATEAU 2023 Basic Wall 2472249 is continuous at the old -67 gate.
// Use the clear span between returns of 327 and 328. Gate identity,
// machinery and the stair beyond the concourse remain estimates.
export const westGate=[-23.174,-382.215,Math.PI-.035,5.28];
export const westLane=[westGate[0]+.72*Math.cos(westGate[2]),westGate[1]-.72*Math.sin(westGate[2])];
// The upper part of a small unused spur would overlap the projected T09
// platform. End it at the existing jamb, preserving the through passage.
export function trimSpur([x,z]){
 if(x===5.08&&z===-375.74)return [6.3,-382.36];
 if(x===8.4&&z===-375.63)return [8.51,-382.12];
 return [x,z]
}
export function gateWalls(loop){
 return loop.filter(([x,z])=>!(x===-71.62&&z===-376.22||x===-63&&z===-375.79)).map(trimSpur)
}
export function oldGateFace(points){
 return points.some(([x,z])=>x===-71.62&&z===-376.22||x===-63&&z===-375.79)
}
