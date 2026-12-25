// OOTEMORI B / Forest Plaza. Both storeys use station-grid metres. The B1
// diagram and section are estimates, registered to the existing two flights.
export const forestEscalator=[-20,-9,-471,-467],rise=4.79,base=-4.35;
const [west,east,north,south]=forestEscalator,mid=(west+east)/2,z0=(north+south)/2;
export const towerLanes=[z0-1,z0+1];
export const bankY=x=>base+rise*Math.max(0,Math.min(1,(east-x)/(east-west)));
export const lowerFlight=(x,z)=>x>mid-2.15&&x<=east&&z>=north&&z<=south;
export const upperFloor=(x,z)=>bankY(x);
export const towerLinks=up=>towerLanes.map(z=>{
 const yaw=up?-Math.PI/2:Math.PI/2;
 return {x:mid,z,yaw,width:1.6,tower:true,to:up?'oteB1':'tokyoOte',
  arrive:[mid,z,yaw],label:up?'大手町タワー B1　森のプラザ':'OOTEMORI B2　大手町駅方面'}
});
// The crossing plane lies halfway up. The overlap permits a complete walking
// step plus the radius on both sides; a walk must still cross the plane.
export const lowerIslands=[[west,mid-.65,north,south],
 ...[north,z0,south].map(z=>[mid-.65,east,z-.19,z+.19])];
export const upperTiles=[
 [-35,west,-483,-461], // B1 landing and gallery
 [-35,-29,-461,-435], // pharmacy and convenience store
 [-56,-35,-483,-477]  // lift and clinic corridor
];
export const gardenBench=[-35,-33.6,-465.5,-458.5];
export const upperBoundary=[[west,-483],[west,-461],[-29,-461],[-29,-435],[-35,-435],[-35,-477],[-56,-477],[-56,-483]];
export const upperWalk=[[-32,-438],[-32,-480],[-53,-480]];
export const plazaWalk=[[-32,-469],[-23,-469]];
export const lowerWalk=towerLanes.map(z=>[[-4,z],[mid,z]]);
export const upperLanes=towerLanes.map(z=>[[mid,z],[-23,z]]);
// Keep B1 guard, side rails, stair divider and return escalator solid.
// A corner sample alone could step across a thin rail, so test the centre too.
function inside(x,z){
 const [l,r,n,s]=gardenBench;
 if(x>=l&&x<=r&&z>=n&&z<=s)return false;
 if(x>west-.21)return x<mid+.65&&towerLanes.some(c=>Math.abs(z-c)<.81);
 if(x<west&&x>west-1.49&&[-462,-482].some(c=>Math.abs(z-c)<.68))return false;
 return upperTiles.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
}
export function upperContains(x,z,r=0){
 return inside(x,z)&&(!r||inside(x-r,z-r)&&inside(x+r,z-r)&&inside(x-r,z+r)&&inside(x+r,z+r))
}
