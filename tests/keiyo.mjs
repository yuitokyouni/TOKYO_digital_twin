// Keiyo B2–B4 geometry, physical connections and the unpaid aisles.
// Model-space regression checks only. walk.mjs covers actual key input.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {flights,stationOffsets,depth,run,northEnd,eastGate,passage,gateZone} from '../client/world/keiyoLayout.js';
import {keiyoRooms} from '../client/world/keiyo.js';
import {district,stackStation} from '../client/world/southDistrict.js';
import {jr} from '../client/world/southFrame.js';
import {nearbyLink} from '../client/sim/links.js';

const gradient=()=>({addColorStop(){}}),noop=()=>{};
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),layer=stackStation(scene);
const name=n=>n===2?'brickWay':'keiyoB'+n;
const levels={2:district,3:keiyoRooms.keiyoB3,4:keiyoRooms.keiyoB4};
const masks={4:layer(name(4)),3:layer(name(3)),2:layer(name(2))};
scene.updateMatrixWorld(true);
const local=(n,x)=>n===2?x+jr.x:x;
const X=(n,x)=>stationOffsets[name(n)][0]+local(n,x);
const Y=(n,x,z)=>stationOffsets[name(n)][1]+levels[n].floor(local(n,x),z);
function blocked(n,x,z){
 const u=local(n,x),r=.278;
 return !levels[n].contains(u,z,r)||masks[n].some(p=>Math.abs(u-p.x)<p.w+r&&Math.abs(z-p.z)<p.d+r)
}
const hit=(x,y,z,dx,dy,dz,d)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),.005,d)
 .intersectObjects(scene.children,true)[0];
function close(a,b,label){assert.ok(Math.abs(a-b)<.00001,label+' '+a+' vs '+b)}
let samples=0;
// A visible wall across either aisle would be a bug even if it were walkable.
// Check eye height as well as floor-level passage and gate partitions.
for(const [s,end] of [[-1,northEnd-3],[1,eastGate+6]]){
 const z=s*passage;
 for(let x=-9;x<=end;x+=.1){
  assert.ok(!blocked(2,x,z),'public corridor '+[x,z]);
  close(Y(2,x,z),0,'public corridor height');
  if(x>=jr.gate+.38&&x<=eastGate-.4){
   assert.ok(blocked(2,x,s*8),'gap in paid partition '+[x,s]);
   assert.ok(gateZone(x,z).includes('改札外'))
  }
  samples++
 }
 assert.ok(!hit(X(2,-9),1.65,z,1,0,0,end+9),'wall in public aisle '+s);
 assert.ok(!hit(X(2,-9),1.65,0,0,0,s,passage),'wall at western fork '+s)
}
assert.ok(!hit(X(2,eastGate+6),1.65,passage,0,0,-1,passage),'wall across Yaesu approach');
assert.ok(blocked(2,northEnd+.4,-passage));
assert.ok(blocked(2,195,passage));
assert.ok(!blocked(2,jr.gate,0));
assert.ok(blocked(4,0,0),'walkable track bed');

// The two long B3 aisles and transverse tactile paths must avoid columns,
// platform openings, and the rear walls of escalators to the gates.
for(const x of [-4,22,66,94,132,166]){
 for(let z=-5.36;z<=5.36;z+=.08){
  assert.ok(!blocked(3,x,z),'B3 cross path '+[x,z]);
  close(Y(3,x,z),-depth,'B3 cross path level');samples++
 }
 assert.ok(!hit(X(3,x),1.65-depth,-5.36,0,0,1,10.72),'wall on crossing '+x)
}
for(const z of [-5.36,5.36]){
 for(let x=-20;x<=181;x+=.1){
  assert.ok(!blocked(3,x,z),'B3 long aisle '+[x,z]);samples++
 }
 assert.ok(!hit(X(3,-20),1.65-depth,z,1,0,0,201),'wall across B3 aisle '+z)
}

let lanes=0,escalators=0;
assert.equal(flights.length,15);
for(const {lower,upper,bottom,top,lanes:paths} of flights){
 for(const {center:z,belt,width} of paths){
  lanes++;if(belt)escalators++;
  for(const [n,here,m,there] of [[lower,bottom,upper,top],[upper,top,lower,bottom]]){
   const {mid,start,sign,end}=here;
   const step=dx=>({x:local(n,mid+sign*dx),z});
   const link=nearbyLink(levels[n].links,step(-.055),step(.03));
   assert.equal(link?.to,m===2?'keiyoGate':name(m));
   assert.ok(link.keiyo);
   assert.equal(nearbyLink(levels[n].links,step(.055),step(-.03)),undefined);
   close(X(n,mid),X(m,there.mid),'horizontal seam');
   close(Y(n,mid,z),Y(m,there.mid,z),'vertical seam');
   assert.ok(blocked(n,end,z),'accessible rear face '+[n,end,z]);
   assert.ok(blocked(n,mid+.79*sign,z),'accessible shaft underside '+[n,mid,z]);
   for(const side of [-1,1])assert.ok(blocked(n,mid,z+side*width/2),'missing divider '+[n,mid,z]);
   for(let i=-10;i<=50;i++){
    const t=run*i/100,x=start+t*sign;
    assert.ok(!blocked(n,x,z),'blocked half-flight '+[n,x,z]);
    close(Y(n,x,z),stationOffsets[name(n)][1]+Math.max(0,t)*depth/run*(n===lower?1:-1),'slope');
    samples++
   }
  }
  // Three actual tread surfaces, not just a change to the walking height.
  // The rays at the two ends also detect an uncut floor or ceiling.
  const count=belt?24:30;
  for(const index of [2,Math.floor(count/2),count-3]){
   const x=X(lower,bottom.start+bottom.sign*run*(index+.5)/count);
   const y=stationOffsets[name(lower)][1]+depth*(index+1)/count;
   const tread=hit(x,y+1.71,z,0,-1,0,1.8);
   close(tread?.point.y,y,'missing tread at '+[lower,x,z])
  }
 }
}
assert.equal(lanes,33);assert.equal(escalators,18);
console.log('Keiyo free passages, stair alignment, dividers and tread geometry PASS',lanes,'lanes',samples,'samples');

// The same signed speed drives the standing rider, plan arrows and treads.
const moving=[];
scene.traverse(mesh=>{
 const belt=mesh.material?.userData?.belt;
 if(belt)moving.push([belt,mesh.geometry.attributes.position])
});
assert.equal(moving.length,18);
layer.animate(.1);
const starts=moving.map(([,a])=>a.array.slice());
layer.animate(.2);
const {beltSpeed}=await import('../client/world/keiyoLayout.js');
moving.forEach(([b,a],i)=>{
 const v=starts[i],w=a.array;
 let interior=0;
 for(let j=0;j<w.length;j+=3){
  const t=(b.z-w[j+2])*b.dir;
  assert(t>=-.0001&&t<=run+.0001);
  if(t>1&&t<run-1){
   close(w[j+1]-v[j+1],b.travel*.1*beltSpeed*depth/run,'vertical belt motion');
   assert(Math.abs(w[j+2]-v[j+2]+b.travel*b.dir*.1*beltSpeed)<.00003);
   interior++
  }
 }
 assert(interior>0)
});
layer.animate(0);
console.log('All 18 escalator meshes move and stay within their shafts.');
