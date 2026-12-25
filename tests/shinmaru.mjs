import assert from 'node:assert/strict';
import {shinmaruRooms} from '../client/world/shinmaruRooms.js';
import {shinCenterZ,shinEsc,shinWestGate,shinEastGate,shinGroundY,shinB1Y} from '../client/world/shinmaruLayout.js';
import {nearbyLink} from '../client/sim/links.js';
import {buildings} from '../client/data/tokyo.js';
import {contains} from '../client/world/realLayout.js';
const H=Math.PI/2,one=shinmaruRooms.shinmaru,b=shinmaruRooms.shinmaruB1,r=.278;
const poly=buildings.find(x=>x.custom==='shin').p;
for(const gate of [shinWestGate,shinEastGate]){
 assert(contains(poly,gate.arrive[0],gate.arrive[1]),'indoor arrival is inside the PLATEAU parcel');
 assert(one.contains(gate.arrive[0],gate.arrive[1],r),'clear arrival');
 assert(!contains(poly,gate.x-1.55*Math.sin(gate.yaw),gate.z),'street return is outside the PLATEAU parcel');
}
let checks=0;
function path(room,...points){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[X,Z]=points[i],n=Math.ceil(Math.hypot(X-x,Z-z)/.08);
  for(let j=0;j<=n;j++){
   const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
   assert(room.contains(u,v,r),`${room.label} blocked ${u},${v}`);checks++;
  }
 }
}
function walkBoth(room,...points){path(room,...points);path(room,...points.reverse())}
walkBoth(one,[-83.2,shinCenterZ],[-12.5,shinCenterZ]);
// 1F retail aisle between the two westernmost arches, including the lifts.
walkBoth(one,[-71,shinCenterZ],[-71,-150],[-65,-150]);
walkBoth(one,[-73.05,-106],[-73.05,-152.8]);
walkBoth(one,[-68.95,-106],[-68.95,-152.8]);
assert(!one.contains(-52,-126,r),'no obsolete passage through shop interiors');
assert(!one.contains(-44,-92,r),'upper-floor flight footprint');
walkBoth(one,[-14,shinCenterZ],[-14,-140]);
walkBoth(one,[-37,shinCenterZ],[-37,-92],[-36.1,-92]);
walkBoth(one,[-12.5,shinCenterZ],[-20,shinCenterZ],[-20,-93.24],[-21.5,-93.24],[shinEsc.mid+.05,-93.24]);
walkBoth(one,[-12.5,shinCenterZ],[-20,shinCenterZ],[-20,-90.96],[-21.5,-90.96],[shinEsc.mid+.05,-90.96]);
for(const z of shinEsc.lanes){
 const down=one.links.find(q=>q.to==='shinmaruB1'&&q.z===z),up=b.links.find(q=>q.to==='shinmaru'&&q.z===z);
 assert.equal(nearbyLink(one.links,{x:down.x+.07,z},{x:down.x-.07,z}),down);
 assert.equal(nearbyLink(b.links,{x:up.x-.07,z},{x:up.x+.07,z}),up);
 assert(!nearbyLink(one.links,{x:down.x+.07,z},{x:down.x+.18,z}),'no wrong-way teleport');
 assert(Math.abs(one.floor(down.x,z)-b.floor(...down.arrive.slice(0,2)))<.04);
 assert(Math.abs(b.floor(up.x,z)-one.floor(...up.arrive.slice(0,2)))<.04);
 walkBoth(b,[shinEsc.mid-.05,z],[-35.7,z],[-40,z]);
 walkBoth(b,[-35.7,z],[-38,z],[-38,-97],[-29,-97],[-20.8,-97],[-20.8,-88],[-23,-88],[-10.7,-88]);
 walkBoth(b,[-23,-88],[-23,-1]);
}
const east=b.links.find(g=>g.to==='stationNorthB1');
assert.deepEqual([east.x,east.z,east.yaw,east.width],[-10.05,-88,H,4]);
assert.deepEqual(east.arrive,[-9.4,-88,H]);
for(const offset of [-1.95,0,1.95]){
 const z=east.z+offset;
 walkBoth(b,[-10.7,z],[east.x+.11,z]);
 const before={x:east.x-.06,z},after={x:east.x+.06,z};
 assert.equal(nearbyLink(b.links,before,after),east);
 assert(!nearbyLink(b.links,after,before));
}
assert(!b.contains(east.x,east.z+2,r)&&!b.contains(east.x,east.z-2,r),'door jamb clearance');
assert(!b.contains(7.5,-88,0),'the preview belongs to stationNorthB1');
walkBoth(b,[-76,-93.3],[-38,-93.3]);
walkBoth(b,[-73.5,-93.3],[-73.5,-160]);
assert(!one.contains(-30,-92.1,r),'centre rail not walkable');
assert(!one.contains(-34,-93.24,r),'lower escalator half not 1F');
assert(!b.contains(-22,-93.24,r),'upper escalator half not B1');
assert.equal(one.floor(-20,-93.24),shinGroundY);
assert.equal(b.floor(-40,-93.24),shinB1Y);
for(const [level,links] of [[one,one.links],[b,b.links]])for(const q of links){
 const dx=Math.sin(q.yaw),dz=-Math.cos(q.yaw);assert(level.contains(q.x-dx*.30,q.z-dz*.30,r),'clear link approach');
 assert.equal(nearbyLink(links,{x:q.x-dx*.1,z:q.z-dz*.1},{x:q.x+dx*.1,z:q.z+dz*.1}),q, q.label);
}
console.log('Shinmarunouchi circulation passed '+checks+' bidirectional walk samples, eight link thresholds, lane handrails and PLATEAU parcel checks.');
