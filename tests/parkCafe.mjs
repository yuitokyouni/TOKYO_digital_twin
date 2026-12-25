// The upper landing is intentionally a dead end. Calibrate the return
// on the other belt and ensure the westward through route stays open.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {district} from '../client/world/southDistrict.js';
import {routeViews} from '../client/world/brickWay.js';
import {parkLift,stores} from '../client/world/southFrame.js';
import {parkPier,parkBelt,parkSeat,parkRails,parkLanding,cafeLine} from '../client/world/parkCafe.js';
const grad=()=>({addColorStop(){}});
const ctx=new Proxy({createLinearGradient:grad,createRadialGradient:grad,
 measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
district.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
scene.updateMatrixWorld(true);
const can=(x,z,r=.278)=>district.contains(x,z,r)&&
 !blocks.some(b=>Math.abs(x-b.x)<r+b.w&&Math.abs(z-b.z)<r+b.d);
const check=(x,z)=>assert(can(x,z),'blocked at '+[x,z]);
const b1=3.36;
for(const k of ['parkPillar','parkFish','parkShimizu','parkOsio','parkCoffee','parkBench','parkGallery','parkUp','parkSuage','parkLawson','parkLawsonGlass','parkB1']){
 const [,x,z]=routeViews[k];check(x,z);
 assert.equal(district.floor(x,z),b1)
}
for(let i=-420;i>=-557;i--)check(i/10,-28);
for(let i=-280;i<=-200;i++)check(-55.7,i/10);
for(let i=-557;i>=-650;i--)check(i/10,-20);
assert(!can(-49.5,-30.9));assert(!can(-65,-22.94));
const {x:start,z:middle,half,run,rise,landing}=parkLift,end=start-run;
const [,upX,upZ]=routeViews.parkUp,[,upperX,downZ]=routeViews.parkUpper;
assert(upX>start&&upperX<end);
assert(upZ>middle&&downZ<middle);
assert(parkLanding(upperX,downZ));check(upperX,downZ);
// At the same depth the east end of the angled storefront sits further
// back. The shop and flight meet on the same x line, with a pier between.
const [[west,south],[east,north]]=cafeLine;
assert(west===start&&north<south&&south<middle-half&&east< -49);
assert(Math.abs(east-west-(south-north))<1e-6);
check(-54,-34.5);assert(!can(-56,-34.5));
for(const [x,z] of parkSeat){
 assert(x<=start&&x>=stores.law[0]+stores.law[3]/2&&z<stores.law[1]&&z>middle+half);
 assert(!can(x,z,.045),'seat '+[x,z])
}
// Cast upwards from head height too. A leftover B1 ceiling plane would
// otherwise cut across both lanes without blocking the navigation model.
function vertical(x,y,z,dy,distance){
 const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,dy,0),0,distance);
 return ray.intersectObject(scene,true)[0]?.point.y
}
for(const [lane,sign] of [[0,-1],[1,1]]){
 const [[lower,z],[upper,Z]]=parkRails[lane];
 assert.equal(lower,start);assert.equal(upper,end);assert.equal(z,Z);
 assert(Math.abs(z-(sign<0?upZ:downZ))<.001);
 for(let i=-12;i<=(run+landing-.41)*10;i++){
  const x=start-i/10;
  check(x,z);
  const y=b1+rise*Math.min(1,Math.max(0,(start-x)/run));
  assert(Math.abs(y-district.floor(x,z))<1e-6,'rise '+[x,z]);
  if(x<=start&&x>=end)assert.equal(parkBelt(x,z),.61*sign)
 }
 for(let i=0;i<24;i++){
  const x=start-(i+.5)*run/24,expected=b1+(i+1)*rise/24;
  const floor=vertical(x,expected+.36,z,-1,.72);
  assert(Math.abs(floor-expected)<.001,'tread '+[x,i,floor]);
  const y=district.floor(x,z),roof=vertical(x,y+1.6,z,1,2);
  assert(Math.abs(roof-y-3.27)<.001,'ceiling '+[x,z,roof])
 }
 let x=sign<0?start+.44:end-.45;
 for(let i=0;i<1000;i++){
  const speed=parkBelt(x,z);
  if(!speed)break;
  x+=speed/60;check(x,z)
 }
 assert(sign<0?x<end-.54:x>start+.54);
 assert(!can(end-landing-.01,z));assert.equal(parkBelt(upperX,z),0);
 assert.equal(parkBelt(upX,z),0);
 const top=b1+rise;
 assert(Math.abs(vertical(upperX,top+.36,z,-1,.72)-top)<.001);
 assert(Math.abs(vertical(upperX,top+1.6,z,1,2)-top-3.27)<.001)
}
for(let i=0;i<=20;i++)check(upperX,upZ+(downZ-upZ)*i/20);
assert(!can(start-run/2,middle));
// The photographed lounge column is distinct from the Suage corner column.
// Check both the floor mask and the rendered drum on a full orbit.
const [X,Z,R]=parkPier;
assert(X>parkSeat[16][0] && Z>parkSeat[16][1] && Z<middle+6);
for(let k=0;k<32;k++){
 const a=k*Math.PI/16,v=new T.Vector3(Math.cos(a),0,Math.sin(a));
 const at=new T.Vector3(X,b1+1.58,Z).addScaledVector(v,1.69);
 check(at.x,at.z);
 const [hit]=new T.Raycaster(at,v.negate(),0,.9).intersectObject(scene,true);
 assert(hit&&Math.abs(hit.distance-(1.69-R))<.004,'lounge pillar '+[a,hit?.distance]);
 assert(!can(hit.point.x,hit.point.z,.045))
}
assert(!can(X,Z));
console.log('Brick Square B1 – angled shop, column orbit, curved bench, 48 treads, roof, landing and through aisle PASS');
