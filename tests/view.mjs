import assert from 'node:assert/strict';
import {walkCamera,lookDrag,stickVector} from '../client/sim/walkCamera.js';
const arc=a=>Math.atan2(Math.sin(a),Math.cos(a));
const near=(a,b,tol=.005)=>assert.ok(Math.abs(arc(a-b))<tol,[a,b].join(' != '));
for(const fps of [10,30,60,120]){
 for(const wide of [false,true]){
  for(const [x,z] of [[1,0],[0,-1],[-1,0],[.75,.75],[-.65,-.65],[.03,.96]]){
   const cam=walkCamera(),dt=1/fps,start=3;
   let body=start,view=start;
   const {x:right,y:down}=stickVector(x*80,-z*80,60);
   const desired=start+Math.atan2(x,z);
   for(let i=0;i<fps*4;i++){
    const target=cam.intent(dt,right,-down,view,false,false);
    near(target,desired);
    body+=arc(target-body)*(1-Math.exp(-17*dt));
    const previous=view;
    view=cam.follow(view,body,dt,wide);
    assert(Math.abs(arc(view-previous))<=dt*5.801);
   }
   near(view,desired);
   assert.equal(cam.intent(dt,0,0,view,false,false),null);
   near(cam.intent(dt,0,1,view,false,false),desired);
   cam.orbit();view+=1.02;
   for(let i=0;i<fps*3;i++){
    near(cam.intent(dt,0,1,view,false,i<fps*.3),desired);
    view=cam.follow(view,body,dt,wide);
   }
   near(view,desired);
   cam.reset();
   near(cam.intent(dt,1,0,view,true,false),view+Math.PI/2);
   near(cam.follow(view,0,dt,wide),view);
   cam.orbit();cam.intent(dt,0,0,view,false,false);
   near(cam.follow(view,0,dt,wide),view);
  }
 }
}
for(const delta of [-290,-11,10,245]){
 assert.equal(lookDrag(0,delta,0),null);
 assert.equal(lookDrag(3,delta,0),null);
 assert.equal(lookDrag(270,delta,0).pitch,0);
}
assert(lookDrag(0,-100,-1).pitch>0);
assert(lookDrag(0,-100,1).pitch<0);
assert.equal(lookDrag(20,0,0).yaw,-20*.0059);
console.log('Camera tests passed for 10–120 fps, keyboard/stick steering, free look, vertical lock and both tilt directions.');

import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../client/index.html',import.meta.url),'utf-8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(a=>a[1]);
assert.equal(new Set(ids).size,ids.length,'A duplicate ID breaks menu button or icon selection');
assert(!/CITY RUN|DRIVE|乗車|クラクション|自由走行|km\/h|自己ベスト|[完挑]走/.test(html));
assert(html.includes('id="spots"'));
import {views,viewOrder,viewHash,parseView,geographic,streetView,comparisonAt,mapAt,sidewalkNear} from '../client/world/walkViews.js';
import {onPaving,onRoad,inside,outside} from '../client/world/realLayout.js';
assert.deepEqual(geographic(0,0),{lat:35.68145,lon:139.7645});
const north=new URL(streetView({x:0,z:0,yaw:0}));
assert.equal(north.searchParams.get('heading'),'14.0');
assert.equal(north.searchParams.get('map_action'),'pano');
for(const [id,pos,deg] of [['maruRoad',views.maruNear,262],['forestRoad',views.forest,59],
  ['maruRoad',{x:-1.78,z:56.47},262],['forestRoad',{x:-81.48,z:-401.62},59]]){
 const ref=comparisonAt(pos),params=new URL(streetView(pos)).searchParams;
 assert.equal(ref.id,id);assert.equal(params.get('pano'),ref.pano);assert.equal(+params.get('heading'),deg);
 assert(!params.has('viewpoint'));assert.equal(streetView(pos),streetView(views[id]));
 const {lat,lon}=geographic(pos.x,pos.z);
 assert.equal(new URL(mapAt(pos)).searchParams.get('query'),lat.toFixed(6)+','+lon.toFixed(6))
}
assert.deepEqual(parseView('#at/123/e/8/0'),null);
assert.equal(parseView('#at/0/0/Infinity/1'),null);
assert.equal(parseView('#at/3000/0/0/0'),null);
for(const id of viewOrder){
 const v=views[id];assert(!ids.includes(id));assert(v,id);
 const restored=parseView(viewHash(v));assert(restored,id);
 near(restored.yaw,v.yaw);near(restored.elevation,v.elevation);
}
const q=sidewalkNear({x:-29,z:-196});
assert(q&&onPaving(q.x,q.z)&&!onRoad(q.x,q.z)&&!outside(q.x,q.z,.3)&&!inside(q.x,q.z,.3));
console.log('Walking views, link coordinates and safe map placement passed.');
for(const [,id] of html.matchAll(/<use [^>]*href="#([^"]+)"/g))assert(ids.includes(id));
// A district name (#maru2) and a shopping floor must never share a route.
// Compare the whole atrium-side hall with the full modelled 1F floor mask,
// including fixtures, on a 10 cm grid. This is not a measured area ratio.
import {maruRooms} from '../client/world/marucube.js';
import {undergroundViews} from '../client/sim/access.js';
for(const [id,room] of Object.entries(maruRooms)){
 if(id!=='maru')assert(!views[id]&&!undergroundViews[id]&&!ids.includes(id),id);
 assert(room.contains(...room.start.slice(0,2),.278),id);
}
let hall=0,arcade=0;
for(let i=-140;i<470;i++)for(let j=-120;j<510;j++){
 const x=(i+.5)/10,z=(j+.5)/10;
 if(!maruRooms.maru.contains(x,z))continue;
 if(Math.abs(x)<=13.82&&z<=12)hall++;else arcade++
}
assert(hall>0&&arcade>hall);
console.log('Marucube-side hall as share of modelled 1F mask', (100*hall/(hall+arcade)).toFixed(1)+'%');
