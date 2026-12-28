// Station entrance. Site coordinates in metres (+z toward the station).
// The arc spans the gap between the surveyed west tower and hotel footprints.
export const kitaguchiId='bldg_8b3c0aee-c23f-43bc-9022-f9a4f7724e42';
export const shinCenterId='bldg_64d6ff93-763a-492f-9236-e1f5dea61245';
export const nissayId='bldg_df8321c4-9ace-487f-9610-841f61b3d2b0';
export const hotelId='bldg_6653a54f-6ae8-4fd7-91bc-5130fb086008';
export const oazoDoor={x:118,z:-217,width:7.2,height:3.25,yaw:0};
const {x,z,width}=oazoDoor;
export const westArc=Array.from({length:8},(_,i)=>{
 const a=(7-i)*.12;
 return [x-width/2-11.25*Math.sin(a),z-11.25*(1-Math.cos(a))]
});
export const eastPier=[x+width/2,z];
export const oazoRing=[
 [106.53,-234.63],[112.23,-244.23],[128.4,-244.53],[128.37,-242.52],[142.68,-229.71],
 [128.2,-217],[123,-217],eastPier,[x+width/2,z-2],[x-width/2,z-2],...westArc.slice().reverse()
];
export const atriumId='bldg_d618b80b-097a-4558-9326-8974966a6a4b';
export const oazoIds=new Set([nissayId,hotelId,kitaguchiId,shinCenterId,atriumId]);

// The north-east office block overlooks the tracks. Only its ground-floor
// glass line retreats. The free-standing columns have separate obstacles.
export const arcadeDepth=5.5;
export function kitaguchiFootprint({p}){
 const [nw,ne,se]=p;
 const dx=ne[0]-se[0],dz=ne[1]-se[1],l=Math.hypot(dx,dz);
 const inset=([x,z])=>[x+arcadeDepth*dz/l,z-arcadeDepth*dx/l];
 return [{p:[nw,inset(ne),inset(se),...p.slice(4)]}]
}
// Keep the two surveyed roof meshes. Cut at the actual plant-floor levels
// so PLATEAU's generic office windows cannot bleed through recessed glazing.
export function oazoRoof(b){
 if(b.id===kitaguchiId)return {...b,minHeight:125.48};
 if(b.id===nissayId)return {...b,minHeight:127.84};
 return b
}
