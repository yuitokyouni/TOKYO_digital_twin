// The public hall at I09/D1 is a single level in the walking model.
// C10 is local to Nijubashimae, I09 uses the street grid. The height
// shift below is computed from the adjoining floors, not an altitude.
export const mita={x:-209,z:-122.3,southZ:-399.2,half:3,edge:-121.6};
export const mitaDZ=mita.z-mita.southZ;
export const mitaNorth={mita:true,x:0,z:mita.southZ,yaw:0,width:2*mita.half,to:'tokyoOte',arrive:[mita.x,-124,0],label:'三田線 大手町駅・東西線方面'};
export const mitaSouth={mita:true,x:mita.x,z:mita.z,yaw:Math.PI,width:2*mita.half,to:'niju3',arrive:[0,-397.7,Math.PI],label:'二重橋前・行幸地下通路方面'};
export function mitaStep(link,x,z){
 const sign=link.to==='tokyoOte'?1:-1;
 return {x:x+sign*mita.x,z:z+sign*mitaDZ}
}
