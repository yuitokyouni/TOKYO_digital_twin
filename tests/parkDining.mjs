// Relative positions from the Brick Square B1F directory. The corridor
// bends at the cafe. Check both arms of the T and the round corner pier.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {district} from '../client/world/southDistrict.js';
import {stores} from '../client/world/southFrame.js';
import {brickMap,inBrickPlan} from '../client/ui/brickMap.js';
import {routeViews} from '../client/world/brickWay.js';
const grad=()=>({addColorStop(){}});
const ctx=new Proxy({createLinearGradient:grad,createRadialGradient:grad,
 measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
district.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
scene.updateMatrixWorld(true);
const can=(x,z,r=.278)=>district.contains(x,z,r)&&
 !blocks.some(b=>Math.abs(x-b.x)<r+b.w&&Math.abs(z-b.z)<r+b.d);
function check(x,z){
 assert(can(x,z),'blocked at '+[x,z]);
 assert.equal(district.floor(x,z),3.36);
}
for(const k of ['parkSuage','parkDining','parkShimizu','parkFish','parkLawson','parkOsio','parkAkira','parkTen','parkSugimoto']){
 const [,x,z]=routeViews[k];check(x,z)
}
assert.equal(Object.keys(stores).length,11);
const {coffee,suage}=stores;
assert(coffee[1]< -28&&suage[1]> -28);
function row(keys,index,value){
 let edge=Infinity;
 for(const k of keys){
  const p=stores[k];assert(Math.abs(p[index]-value)<.1);
  assert(p[1-index]+p[3]/2<=edge+.001,'overlap at '+k);
  edge=p[1-index]-p[3]/2
 }
}
row(['sio','pork','fish','tama'],1,-17);
row(['law','sushi'],1,-23);
row(['akira','ten','sugimoto'],0,-93);
for(let i=-420;i>=-560;i--)check(i/10,-28);
for(let i=-280;i<=-200;i++)check(-56,i/10);
for(let i=-560;i>=-900;i--)check(i/10,-20);
for(let j=-148;j>=-312;j--)check(-90,j/10);
for(let j=0;j<=10;j++){
 const a=-1.72-j*.12,v=new T.Vector3(Math.sin(a),0,Math.cos(a));
 const at=new T.Vector3(-52.81,5,-23.86).addScaledVector(v,2.22);
 check(at.x,at.z);
 const [hit]=new T.Raycaster(at,v.negate(),0,1.3).intersectObject(scene,true);
 assert(hit&&Math.abs(hit.distance-.99)<.004,'Suage column '+[a,hit?.distance]);
 assert(!can(hit.point.x,hit.point.z,.07));
}
assert(!can(-54,-19)); // queue rail
assert(!can(-92.5,-30.86)); // ramen waiting seats
console.log('Brick Square B1 – 11 shop sites, T junction, round pier and waiting area PASS');

// Match the west-up diagram on both sides of Naka-dori.
for(const id of ['parkCoffee','parkBench','parkPillar','parkLawson','parkFish','parkShimizu','parkOsio','parkUpper','parkSugimoto','parkTen','parkDining','parkSuage','parkDown','parkFork','parkB1']){
 const [room,x,z]=routeViews[id];
 assert(inBrickPlan(room,x,z),id);
 for(const [localYaw,expected] of [[0,Math.PI/2],[-Math.PI/2,0],[Math.PI/2,Math.PI]]){
  let pin;
  brickMap(ctx,x,z,{line(){},text(){},dot(){},marker:(...p)=>pin=p,localYaw});
  assert(pin[0]>=26&&pin[0]<724&&pin[1]>100&&pin[1]<858,id);
  assert(Math.abs(pin[2]-expected)<1e-8)
 }
}
assert(!inBrickPlan('brickWay',-90,-43));
assert(!inBrickPlan('yasudaB2',-45,-8));
