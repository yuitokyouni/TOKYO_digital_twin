// This is a registration of the walk model, not surveyed indoor geometry.
// The three street thresholds are the locks. The shape between them follows
// the footprint and control sections of the arcade. B1 has a separate frame.
import {floorFrame,stationing} from './registration.js';
import {connections,step,naka,onNaka,second,onSecond} from './maruLinks.js';
import {stairsRise} from './access.js';
export const building='bldg_a98349a1-56c0-4ec4-b22c-abe49301bd04';
export const outline=[[-88.29,9.33],[-13.5,11.13],[-11.55,12.06],[-9.96,14.67],[-10.98,100.74],[-11.97,102.93],[-14.94,104.82],[-89.85,103.17]];
const byId=Object.fromEntries(connections.map(pair=>[pair[0].joint,pair]));
const controls=['west','south','front'].map(id=>{
 const [outer,inner]=byId[id];
 return {id,u:inner.x,v:inner.z,x:outer.x,z:outer.z}
});
const [w,s,e]=controls;
const mix=(a,b,t)=>a+(b-a)*t;
function blend(a,b,t){
 const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return f*f*(3-2*f)
}
const along=stationing([[w.v,w.x],[e.v,e.x]]);
const west=stationing([[s.u,s.z],[w.u,w.z],[46,12]]);
const front=stationing([[-13.05,76],[e.u,e.z],[46,12]]);
// South vestibule ends before the main hall. Do not stretch the entire
// atrium to fit its side door. The passage changes alignment past the void.
function arcade(u,v){
 const vestibule=blend(-2,s.u,u)*(1-blend(-6,9,v));
 let x=along(v)+(s.x-along(s.v))*vestibule;
 let z=mix(west(u),front(u),blend(12,46,v));
 // At the threshold use the width of the door itself, independent of the
 // compression of the corridor behind it. Ease the change over the lobby.
 x=mix(x,s.x+v-s.v,blend(-8,s.u,u)*(1-blend(1.4,4,Math.abs(v-s.v))));
 z=mix(z,w.z-(u-w.u),blend(-7,w.v,v)*(1-blend(2.5,5,Math.abs(u-w.u))));
 z=mix(z,e.z-(u-e.u),blend(45,e.v,v)*(1-blend(2.4,5,Math.abs(u-e.u))));
 return {x,z}
}
const point=(id,index=0)=>{
 const p=byId[id][index];
 return p.key?{x:p.x,z:p.z}:arcade(p.x,p.z)
};
const beams=point('beams'),ev=point('lift'),stairs=point('east'),esc1=point('eastEsc-0'),esc2=point('eastEsc-1');
const outW=point('westB1'),outS=point('southB1');
const landingW=outW.z+naka.sign*naka.length,landingS=outS.z+second.sign*second.length;
// B1 survey sections. Keep the existing west throat and the JR connection
// fixed. Interpolate wall positions first, then heights on those sections.
// Avoid collapsing two stair banks onto the same location.
// Preserve a full-width landing at each wall, not only its centre.
// Width changes belong between openings rather than across a doorway.
function opening(id,pos,index=1,scale=1){
 const {x,width}=byId[id][index];
 return [[x-width/2,pos.x-scale*width/2],[x,pos.x],[x+width/2,pos.x+scale*width/2]]
}
const xScale=(e.x-w.x)/(e.v-w.v);
const shaft=w=>[[w.u-w.half,w.x-w.half],[w.u+w.half,w.x+w.half]];
const nx=stationing([[132,-100],...shaft(naka),...opening('beams',beams,1,(80-12)/(46-7)),[154,-52],[175,-15]]);
const sx=stationing([[132,-100],...opening('lift',ev,1,.73),...shaft(second),...opening('lower',{x:-60},0),
 [161.16,stairs.x-1.14*xScale],[162,stairs.x],[162.84,stairs.x+1.14*xScale],
 [162.9065,esc1.x-.85*xScale],[163.6765,esc1.x],[165.2235,esc2.x],[165.9935,esc2.x+.85*xScale],[175,-15]]);
const nz=stationing([[-100,76.5],[outW.x-naka.half,landingW],[outW.x+naka.half,landingW],[beams.x,beams.z],[-52,76.5],[stairs.x,stairs.z-13],[esc2.x,esc2.z-13],[-15,34]]);
const south=stationing([[-100,108],[ev.x-1.2,ev.z],[ev.x+1.2,ev.z],[outS.x-second.half,landingS],[outS.x+second.half,landingS],
 [-61.7,90],[-58.3,90],[-52,87],[stairs.x-1.56,arcade(15.44,32.14).z],[stairs.x,stairs.z],
 [esc1.x,esc1.z],[esc2.x,esc2.z],[esc2.x+1.15,arcade(15.44,38.55).z],[-15,49]]);
export function chika(u,v){
 // The B1 hall is compressed. Each stair shaft has unit scale across
 // its full landing, with a short transition clear of the adjacent lift.
 const t=(v+234.95)/9.9;
 const x=mix(nx(u),sx(u),blend(0,1,t));
 const northZ=nz(x),southZ=south(x);
 let z=mix(northZ,southZ,t);
 if(t<0||t>1){
  const w=t<0?naka:second;
  // Extend from the actual wall profile at this x. Blending out from a
  // fixed centre coordinate would jump across the oblique EV and B2 returns.
  const wall=t<0?northZ:southZ;
  z=mix(wall+v-(w.v+w.sign*w.length),z,blend(w.half,w.half+.6,Math.abs(u-w.u)))
 }
 // The BEAMS stairs run east and meet a southbound B1 landing. Turn the
 // landing over the approach, keeping the full width of the threshold.
 // Rotating by radius preserves distance from the corner and is invertible.
 const dx=x-beams.x,dz=z-beams.z,r=Math.hypot(dx,dz);
 if(r<8){
  const a=-Math.PI/2*(1-blend(3,8,r)),c=Math.cos(a),s=Math.sin(a);
  return {x:beams.x+c*dx-s*dz,z:beams.z+s*dx+c*dz}
 }
 // Match the centreline of the adjoining underground atlas.
 return {x,z:z-2.25*(1-blend(132,141,u))*Math.max(0,1-Math.abs(2*t-1))}
}
const landing=chika(149.5,-225.05);
const lower=(u,v)=>({x:landing.x+u,z:landing.z+v+7.55});
function tied(id,p,q){return {id,u:p.x,v:p.z,...q}}
const basement=['westB1','southB1','beams','east','lift'].map(id=>tied(id,byId[id][1],point(id)));
const projected=(f,points)=>points.map(([id,u,v])=>({id,u,v,...f(u,v)}));
// All three retail storeys are built from the same structural grid, sharing
// exactly one horizontal registration. The B2 extent is inferred from B1.
const hall={controls,adjust:arcade};
export const maruFrame=floorFrame({
 id:building,datum:2.819471,year:2025,status:'estimated',
 source:'PLATEAU 13101 2025 / 53394611_tran_6697_op.gml / poly_dfdab260-4a04-42da-ac66-e79585199bae',
 levels:{
  maru:{...hall,name:'1F',relative:0},
  maruF2:{...hall,name:'2F',relative:step},
  maru3:{...hall,name:'3F',relative:step*2},
  maruB1:{name:'B1',relative:-step,origin:-step-stairsRise,controls:basement,adjust:chika},
  maruB2:{name:'B2',relative:-2*step,origin:-2*step,controls:projected(lower,[['top',0,-7.55],['left',-1.6,-5.45],['right',1.6,-5.45]])}
 }
});
export function maruLevel(id,x,z){
 if((id==='niju1'||id==='niju3')&&(onNaka(x,z)||onSecond(x,z)||x>=131&&Math.abs(z+230)<=6.01))return 'maruB1';
 return maruFrame.frames.has(id)?id:null
}
export function maruPose(id,{x,z},yaw,y){
 const level=maruLevel(id,x,z);
 return level&&maruFrame.position(level,x,z,yaw,y)
}

// Match the walking position along the width of a threshold. Walking through
// off-centre must not pull the view to the middle of the opposite doorway.
export function walkThrough(p,actor,yaw){
 const q=byId[p.joint].find(side=>side.room===p.to);
 const d=(actor.x-p.x)*Math.cos(p.yaw)+(actor.z-p.z)*Math.sin(p.yaw);
 // In the lift the exit faces back towards the approach.
 const flip=p.joint==='lift'?-1:1;
 const max=q.width/2-(p.kind==='escalator' ? .34 : .27);
 const offset=flip*Math.max(-max,Math.min(max,d*q.width/p.width));
 const [x,z,direction]=p.arrive;
 return {x:x-offset*Math.cos(q.yaw),z:z-offset*Math.sin(q.yaw),yaw:direction+(yaw-p.yaw)}
}
