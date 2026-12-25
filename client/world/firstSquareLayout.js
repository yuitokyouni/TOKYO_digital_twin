// Local +Z points out to each plaza. Fit the entrances between the inner
// corners of the two towers, not at the tips of the projecting LOD1 roof.
import {buildings} from '../data/tokyo.js';
export const squareWest='bldg_9df56993-8a78-4a60-a5ec-4847917a0eec',
 squareEast='bldg_8b7b8f6f-fb1a-430a-b036-6cc9308501a4',
 squareHall='bldg_6ff25b87-cc5b-48c8-b66e-13db6aa389d3';
const west=buildings.find(b=>b.id===squareWest).p,east=buildings.find(b=>b.id===squareEast).p;
const centres=[[west[1],east[5]],[east[4],west[2]]].map(([[x,z],[u,v]])=>[(x+u)*.5,(z+v)*.5]);
export const portals=centres.map(([x,z],i)=>{
 const [u,v]=centres[1-i],rotation=Math.atan2(x-u,z-v),c=Math.cos(rotation),s=Math.sin(rotation);
 return {x,z,rotation,c,s,length:Math.hypot(x-u,z-v),rise:i*.54,
  world:(a,b)=>[x+a*c+b*s,z-a*s+b*c]}
});
export function hallFootprint(){
 // The two revolving doors project into each forecourt.
 const edge=[[-8.44,0],[-6.1,.48],[-5.1,.56],[-4.8,1.36],[-4.15,1.83],[-3.15,1.83],[-2.5,1.36],[-2.31,.72],[2.31,.72],[2.5,1.36],[3.15,1.83],[4.15,1.83],[4.8,1.36],[5.1,.56],[6.1,.48],[8.44,0]];
 return [{p:portals.flatMap(frame=>edge.map(([a,b])=>frame.world(a,b)))}]
}
export const stairFront=14.6,stairRun=1.92;
export function squareFloor(x,z){
 if(x< -199||x> -111||z< -496||z> -402)return null;
 for(const f of portals){
  const a=Math.abs((x-f.x)*f.c-(z-f.z)*f.s),b=(x-f.x)*f.s+(z-f.z)*f.c;
  if(a>16||b<0||b>25.9)continue;
  if(!f.rise||a>9.55||b>stairFront)return .024;
  // Four broad stone treads, continuously interpolated for the camera.
  return .024+f.rise*Math.min(1,(stairFront-b)/stairRun)
 }
 return null
}
