// Keiyo B2–B4 geometry, physical connections and the unpaid aisles.
// Model-space regression checks only. walk.mjs covers actual key input.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {flights,stationOffsets,depth,run,northEnd,shops,yaesu,gatePoint,passage,gateZone,transferDoor} from '../client/world/keiyoLayout.js';
import {keiyoRooms} from '../client/world/keiyo.js';
import {district,stackStation} from '../client/world/southDistrict.js';
import {jr} from '../client/world/southFrame.js';
import {grid} from '../client/sim/undergroundAtlas.js';
import {nearbyLink} from '../client/sim/links.js';

import {descents,southEnd,transferBelt,transferFloor,walkways,routeName} from '../client/world/keiyoTransfer.js';
import {jrSouthRoom} from '../client/world/jrSouth.js';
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
for(const [s,end] of [[-1,northEnd-3],[1,shops.back+6]]){
 const z=s*passage;
 for(let x=-9;x<=end;x+=.1){
  assert.ok(!blocked(2,x,z),'public corridor '+[x,z]);
  close(Y(2,x,z),0,'public corridor height');
  if(x>=jr.gate+.38&&x<=yaesu.x+yaesu.z-8-.4){
   assert.ok(blocked(2,x,s*8),'gap in paid partition '+[x,s]);
   assert.ok(gateZone(x,z).includes('改札外'))
  }
  samples++
 }
 assert.ok(!hit(X(2,-9),1.65,z,1,0,0,end+9),'wall in public aisle '+s);
 assert.ok(!hit(X(2,-9),1.65,0,0,0,s,passage),'wall at western fork '+s)
}
assert.ok(!hit(X(2,shops.back+6),1.65,passage,0,0,-1,passage),'wall across Yaesu approach');
assert.ok(blocked(2,northEnd+.4,-passage));
assert.ok(blocked(2,195,passage));
assert.ok(!blocked(2,jr.gate,0));
assert.ok(blocked(4,0,0),'walkable track bed');

// In the view from the last up escalator there must be an uninterrupted
// landing, ending at the shutter rather than another shaft or a gate.
for(const z of [-1.98,0,1.98]){
 const eye=new T.Vector3(X(2,152.58),1.65,z);
 const target=new T.Vector3(X(2,168),1.55,-.9);
 const ray=new T.Raycaster(eye,target.sub(eye).normalize(),.01,18);
 assert.equal(ray.intersectObjects(scene.children,true)[0]?.object.material.name,'keiyo-fantasy-shop');
 for(let x=156;x<167;x+=.1){
  assert.ok(!blocked(2,x,z)&&gateZone(x,z).includes('改札内'),'Yaesu landing '+[x,z]);
  close(Y(2,x,z),0,'landing level')
 }
 assert.ok(blocked(2,168.1,z))
}
for(let z=0;z>=-8.4;z-=.08)assert(!blocked(2,160,z),'left turn at '+z);
assert(!hit(X(2,160),1.65,-8,0,0,-1,5),'passage before escalators');
for(let x=132;x<152;x+=.08)assert(!blocked(2,x,-4.16),'restroom approach '+x);
for(const i of [-1,0,1]){
 for(let j=-32;j<=32;j++){
  const [x,z]=gatePoint(i*yaesu.pitch,j/16);
  assert(!blocked(2,x,z),'Yaesu lane '+[i,x,z]);
  if(j)assert(gateZone(x,z).includes(j<0?'改札内':'八重洲口'))
 }
}
for(const i of [-1.5,-.5,.5,1.5])assert(blocked(2,...gatePoint(i*yaesu.pitch)),'housing '+i);
for(let x=163.25;x<168;x+=.05){
 const z=171.25-x;
 if(!blocked(2,x,z))assert(Math.abs(x-165.625)<1.28,'gap beside the gate')
}

// From the last moving walk in the northbound direction one incline
// reaches Keiyo Street. Count runs of actual height change along the route.
let climbs=0,climbing=false;
for(let z=walkways[0];z>5;z-=.1){
 const up=transferFloor(southEnd.x,z-.1)>transferFloor(southEnd.x,z)+1e-6;
 if(up&&!climbing)climbs++;
 climbing=up
}
assert.equal(climbs,1);
for(const [i,xs] of [[0,[-1.84,0,1.84]],[1,[-3.68,-1.84,0]]]){
 const z=descents[i]+run/2;
 for(const dx of xs)assert.ok(transferBelt(southEnd.x+dx,z),'missing belt '+[i,dx]);
 assert.equal(transferBelt(southEnd.x+3.47,z),null)
}
const approach=new T.Scene();
jrSouthRoom.build(approach,()=>{});
approach.updateMatrixWorld(true);
// Check the actual silver cover, not just the closed collision mask.
// The centre and both upper corners of the long poster must be visible
// from the fixed aisle. The adjacent gap below it stays free of ad panels.
function galleryRay(x,h,z,dx,dy,max){
 const ray=new T.Raycaster(new T.Vector3(southEnd.x+x,h-depth,z),new T.Vector3(dx,dy,0),.001,max);
 return ray.intersectObjects(approach.children,true)[0]
}
for(const [a,z] of [[49,76.08],[112,137.88],[175,199.68]]){
 const cover=galleryRay(-4.72,1.13,a+6,0,-1,.18);
 assert.ok(cover&&Math.abs(cover.distance-.093)<.002,'missing west infill at '+a);
 for(const [height,dz] of [[2.04,0],[2.63,-1.8],[2.63,1.8],[1.45,0]]){
  const hit=galleryRay(2.46,height,z+dz,-1,0,7.3);
  assert.equal(hit?.object.material.name,'keiyo-west-poster','obstructed case at '+z)
 }
 assert.notEqual(galleryRay(2.46,1.31,z,-1,0,7.3)?.object.material.name,'keiyo-west-poster');
}
// The granite stair used to be drawn across the three escalators as well.
// Cast across the exposed front of each step, away from triangle edges.
// Both renderings of the flight must have exactly one face at that depth.
for(const [root,x0,y0,z0] of [
 [approach,southEnd.x,-depth,descents[1]],
 [scene,X(2,transferDoor.x),depth,transferDoor.z-southEnd.z+descents[1]]
]){
 for(const dx of [-3.68,-1.84,0,2.46])for(let i=1;i<=32;i++){
  const origin=new T.Vector3(x0+dx+.17,y0-i*depth/32,z0+i*run/32+.07);
  const hits=new T.Raycaster(origin,new T.Vector3(0,0,-1),.01,.115).intersectObjects(root.children,true);
  assert.equal(hits.length,1,'missing or overlapping Keiyo riser '+[x0,dx,i]);
  assert.ok(Math.abs(hits[0].distance-.07)<.0001,'misaligned Keiyo riser '+[x0,dx,i])
 }
}
const eye=new T.Vector3(southEnd.x+2.46,-2*depth+4.6,descents[1]+6.8);
for(const [dir,mat] of [[[-1,0,0],'keiyo-glass'],[[0,0,1],'keiyo-line-board']]){
 const ray=new T.Raycaster(eye,new T.Vector3(...dir),.01,16);
 assert.equal(ray.intersectObjects(approach.children,true)[0]?.object.material.name,mat)
}
// The old cross wall cut off x=164.8..168. Both views of the join
// must show the pharmacy and admit a walk beside it, at floor height.
for(const x of [165,166,167,167.4]){
 const [a,b]=grid('keiyoGate',x,-8);
 const [c,d]=grid('jrSouth',southEnd.x+x-160,southEnd.z);
 close(a,c,'landing map east');close(b,d,'landing map north');
 for(const z of [-7.8,-8,-8.2]){
  assert(!blocked(2,x,z),'pharmacy return '+[x,z]);
  const u=southEnd.x+x-160,v=southEnd.z+z+8;
  assert(jrSouthRoom.contains(u,v,.278),'landing preview '+[x,z]);
  close(transferFloor(u,v),-2*depth,'pharmacy landing')
 }
 if(x<=167)assert(!hit(X(2,x),1.65,-6.6,0,0,-1,3),'wall across shopfront '+x);
}
// No invisible overlap between the loaded room and the first rack.
for(let x=164.8;x<167.8;x+=.01){
 if(!jrSouthRoom.contains(southEnd.x+x-160,southEnd.z,.278))continue;
 assert(!blocked(2,x,-8+6.4*.0167),'sprint into rack at seam '+x)
}
assert(!jrSouthRoom.contains(southEnd.x+7,southEnd.z-6,.278),'behind taper');
assert(!jrSouthRoom.contains(southEnd.x-5,southEnd.z,.278),'past west jamb');
for(const [dx,dz] of [[0,0],[.84,-.6]]){
 const from=new T.Vector3(southEnd.x+3+dx,1.65-2*depth,southEnd.z-6+dz);
 const fascia=new T.Vector3(southEnd.x+7.54,2.61-2*depth,southEnd.z+1.94);
 const ray=new T.Raycaster(from,fascia.sub(from).normalize(),.01,12);
 assert.equal(ray.intersectObjects(approach.children,true)[0]?.object.material.name,'keiyo-drug');
}
assert.match(routeName(southEnd.x,16),/グランスタ東京.*京葉ストリートエリア/);
assert.equal(hit(X(2,160),2.96,-7,0,0,-1,17)?.object.material.name,'keiyo-exit-board');

// The two long B3 aisles and transverse tactile paths must avoid columns,
// platform openings, and the rear walls of escalators to the gates.
for(const x of [-20,21.6,61.6,101.6,141.6,182]){
 for(let z=-5.36;z<=5.36;z+=.08){
  assert.ok(!blocked(3,x,z),'B3 cross path '+[x,z]);
  close(Y(3,x,z),-2*depth,'B3 cross path level');samples++
 }
 assert.ok(!hit(X(3,x),1.65-2*depth,-5.36,0,0,1,10.72),'wall on crossing '+x)
}
for(const z of [-5.36,5.36]){
 for(let x=-20;x<=181;x+=.1){
  assert.ok(!blocked(3,x,z),'B3 long aisle '+[x,z]);samples++
 }
 assert.ok(!hit(X(3,-20),1.65-2*depth,z,1,0,0,201),'wall across B3 aisle '+z)
}

let lanes=0,escalators=0;
assert.equal(flights.length,14);
for(const {lower,upper,bottom,top,lanes:paths,rise,run} of flights){
 assert.equal(rise,lower===4?depth:2*depth);assert.equal(run,lower===4?9.6:19.2);
 assert.equal(bottom.sign,1,'every flight descends westward');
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
    close(Y(n,x,z),stationOffsets[name(n)][1]+Math.max(0,t)*rise/run*(n===lower?1:-1),'slope');
    samples++
   }
  }
  // Three actual tread surfaces, not just a change to the walking height.
  // The rays at the two ends also detect an uncut floor or ceiling.
  const count=Math.round((belt?24:30)*rise/depth);
  for(const index of [2,Math.floor(count/2),count-3]){
   const x=X(lower,bottom.start+bottom.sign*run*(index+.5)/count);
   const y=stationOffsets[name(lower)][1]+rise*(index+1)/count;
   const tread=hit(x,y+1.71,z,0,-1,0,1.8);
   close(tread?.point.y,y,'missing tread at '+[lower,x,z])
  }
 }
}
assert.equal(lanes,30);assert.equal(escalators,16);
console.log('Keiyo free passages, stair alignment, dividers and tread geometry PASS',lanes,'lanes',samples,'samples');

// The same signed speed drives the standing rider, plan arrows and treads.
const moving=[];
scene.traverse(mesh=>{
 const belt=mesh.material?.userData?.belt;
 if(belt)moving.push([belt,mesh.geometry.attributes.position])
});
assert.equal(moving.length,16);
layer.animate(.1);
const starts=moving.map(([,a])=>a.array.slice());
layer.animate(.2);
const {beltSpeed}=await import('../client/world/keiyoLayout.js');
moving.forEach(([b,a],i)=>{
 const v=starts[i],w=a.array;
 let interior=0;
 for(let j=0;j<w.length;j+=3){
  const t=(b.z-w[j+2])*b.dir;
  assert(t>=-.0001&&t<=b.run+.0001);
  if(t>1&&t<b.run-1){
   close(w[j+1]-v[j+1],b.travel*.1*beltSpeed*b.rise/b.run,'vertical belt motion');
   assert(Math.abs(w[j+2]-v[j+2]+b.travel*b.dir*.1*beltSpeed)<.00003);
   interior++
  }
 }
 assert(interior>0)
});
layer.animate(0);
console.log('All 18 escalator meshes move and stay within their shafts.');
