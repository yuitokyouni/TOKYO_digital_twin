import assert from 'node:assert/strict';
const load=id=>import('../client/'+id+'.js');
const {flights,decks}=await load('world/keiyoLayout');
const {mapPosition,grid}=await load('sim/undergroundAtlas');
const {indoorMap,hasPlan}=await load('ui/indoorMap');
const {sheet}=await load('ui/parkMap');
const name=n=>n===2?'keiyoGate':'keiyoB'+n;
let count=0;
for(const f of flights)for(const l of f.lanes){
 const [id1,id2]=[name(f.lower),name(f.upper)];
 const near=grid(id1,f.bottom.mid,l.center);
 const far=grid(id2,f.top.mid,l.center);
 assert.ok(Math.hypot(near[0]-far[0],near[1]-far[1])<1e-6,'mismatch '+[f.lower,f.upper,near,far]);
 count++;
}
console.log('Registered stair and escalator transitions',count);
const calls=[],ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]??((...args)=>{if(k==='translate'||k==='rotate')calls.push([k,...args])})});
const canvas={width:750,height:950,getContext:()=>ctx};
let checks=0;
for(const n of [2,3,4]){
 const id=name(n),level={id};assert.ok(hasPlan(level));
 for(const point of [...decks[n].links,...(n===2?[{x:-14,z:-19.6},{x:-14,z:13.6},{x:193.6,z:13.4}]:n===3?[{x:-22.6,z:-15.6},{x:184.6,z:15.6}]:[{x:-101.5,z:13},{x:101.5,z:-13}])]){
  const {x,z}=point;
  for(const zoom of [0,1,2])for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   calls.length=0;
   indoorMap(canvas,level,point,yaw,zoom);
   const [[,u,v],[,angle]]=calls;
   assert(u>30&&u<720&&v>130&&v<830,JSON.stringify([n,x,z,u,v]));
   const target=zoom===2?mapPosition(level,point,yaw).yaw:yaw-Math.PI/2;
   assert.ok(Math.cos(angle-target)>.99999,'marker orientation '+[id,zoom,angle,target]);
   if(zoom===2)assert.deepEqual([u,v],sheet(id,x,z,zoom).here);
   checks++;
  }
 }
}
console.log('Plan arrows on stair links and extremes, 3 zoom levels × 4 bearings:',checks);
const T=await load('lib/three'),{district,stackStation}=await load('world/southDistrict'),{paths,samples}=await load('sim/undergroundAtlas');
const gradient=()=>({addColorStop(){}}),noop=()=>{};
const canvasCtx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>canvasCtx})};
const scene=new T.Scene(),layer=stackStation(scene),mask=layer('brickWay');
let total=0,failed=0;
for(const p of paths.filter(([id,l,pts])=>id==='brickWay'&&pts[0][0]>=32)){
 let prev;
 for(const next of samples(p)){
  if(!prev)prev=next;
  for(let i=1;i<=10;i++){
   const [x,z]=next.map((a,k)=>prev[k]+i/10*(a-prev[k]));

  if(x<32)continue;
  const r=.278;
  const hit=mask.find(p=>Math.abs(x-p.x)<p.w+r&&Math.abs(z-p.z)<p.d+r);
  if(hit||!district.contains(x,z,r)){failed++;console.log('Blocked',x,z,hit)}
  total++;
  }
  prev=next;
 }
}
console.log(failed,'failed',total,'samples')

assert.equal(failed,0);assert.ok(total>5000);
