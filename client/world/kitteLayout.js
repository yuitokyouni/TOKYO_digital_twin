// Local origin at the bend of the station plaza facade. Forward (+d)
// points out to the plaza. Use the same axis for drawing, walking and return.
import {buildings} from '../data/tokyo.js';
const {p}=buildings.find(b=>b.custom==='kitte');
const [[ax,az],[x,z],[bx,bz]]=p.slice(1,4);
export const angle=Math.atan2(bz-az,ax-bx);
const c=Math.cos(angle),s=Math.sin(angle);
export const kittePoint=(u,d)=>[x+u*c+d*s,z-u*s+d*c];
export const enterAt=(d)=>{
 const [x,z]=kittePoint(0,d);
 return {x,z,yaw:-angle}
};
export const kitteGate={...enterAt(-1.67),width:4.52,inset:3.77};
export const kitteReturn=enterAt(kitteGate.inset-1.67);
export const kitteView=enterAt(7.9);
// Keep the four columns solid and expose the recess up to the glass.
export function kitteFootprint(){
 const [a,b]=[kittePoint(5.9,-2.39),kittePoint(-5.9,-2.39)];
 return [{p:[p[0],p[1],a,b,...p.slice(3)]}]
}
