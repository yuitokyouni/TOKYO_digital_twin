// Station entrance. Site coordinates in metres (+z toward the station).
// The arc spans the gap between the surveyed west tower and hotel footprints.
export const kitaguchiId='bldg_df8321c4-9ace-487f-9610-841f61b3d2b0';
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
