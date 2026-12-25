import {walkEye} from "../client/sim/perspective.js";
import assert from 'node:assert/strict';
import {oazoTip} from '../client/sim/northPassages.js';
import {rooms} from '../scripts/plateau/equipment.mjs';
import {d6,d6Walk,d6Stairs,railPaths,railViews,railContains,railFloor,railGates,oteShops,railName,paidWalk,kokyoWalk,hanzomonWalk,westEntry,forestWalk,forestCross} from '../client/sim/rail.js';
import {railVertices,railFaces} from '../client/data/rail.js';
import {rebuiltFace} from '../client/sim/oteSouthBank.js';
import {oldGateFace,trimSpur} from '../client/sim/oteGateJoin.js';
import {grid} from '../client/sim/undergroundAtlas.js';
let n=0,errors=[];
for(const [id,[room,x,z]] of Object.entries(railViews)){
 assert((room==='oteB1'?upperContains:railContains)(x,z,.32),id);
 assert.deepEqual(grid(room,x,z),[x,z])
}
for(const p of railPaths)for(let i=1;i<p.length;i++){
 const [x,z]=p[i-1],[u,v]=p[i],len=Math.ceil(Math.hypot(u-x,v-z)/.05);
 let prev=railFloor(x,z);
 for(let k=0;k<=len;k++){
  const a=x+(u-x)*k/len,b=z+(v-z)*k/len,h=railFloor(a,b);
  if(!railContains(a,b,.33)||Math.abs(h-prev)>.04){errors.push([a,b,h,prev]);break}
  n++;prev=h
 }
}
assert.equal(errors.length,0,JSON.stringify(errors));
// Sweep the entire fare line, including the returns beyond both end posts.
// Only the four connected banks have a walkable wide lane.
for(const [x,z,yaw,w,id,jp] of railGates){
 const lane=id==='M18'?1.6125:id==='C11' ? -.95 : (jp==='皇居方面改札'||jp==='西改札') ? .72 : null;
 for(let i=-Math.ceil(w*10)-8;i<=Math.ceil(w*10)+8;i++){
  const a=i*.05,open=railContains(x+a*Math.cos(yaw),z-a*Math.sin(yaw),.278);
  if(open)assert(lane!==null&&Math.abs(a-lane)<.4,jp+' bypass '+a);
  if(lane!==null&&Math.abs(a-lane)<.18)assert(open,jp+' lane blocked '+a)
 }
}
for(const p of [paidWalk,kokyoWalk,hanzomonWalk,westEntry])assert(railPaths.includes(p));
assert.match(railName(...paidWalk.at(-1)),/T09/);
assert.match(railName(...kokyoWalk[0]),/皇居方面改札内/);
assert.match(railName(...hanzomonWalk.at(-1)),/サンケイ/);
assert.match(railName(...westEntry.at(-1)),/西改札内/);
assert.equal(railFloor(197,-370),-7.46);
assert.equal(railFloor(20,-388),-10.33);
// The drawn surface must agree with the collision height on the slope
// through each triangle. Unwalkable pockets are for visual depth only.
for(let i=0;i<railFaces.length;i+=3){
 const raw=railFaces.slice(i,i+3).map(j=>railVertices[j]);
 // Replaced by the measured OAZO flight; mesh checked in northConnections.mjs.
 if(raw.some(oazoTip))continue;
 const tri=raw.map(trimSpur);
 // These base triangles no longer render. See the dedicated tread/landing ray tests.
 if(rebuiltFace(tri)||oldGateFace(tri))continue;
 const mean=f=>tri.reduce((sum,v)=>sum+f(...v),0)/3;
 const x=mean(a=>a),z=mean((a,b)=>b);
 if(railContains(x,z))assert(Math.abs(mean(railFloor)-railFloor(x,z))<.012,'floor '+[x,z])
}
// Toei layout A is on the opposite concourse edge, slightly to the
// right as one leaves the Otemachi gate. Neither shop is a shortcut.
const [gx,gz,heading]=railGates.find(g=>g[4]==='I09'&&g[5]==='大手町方面改札');
const dx=-210.46-gx,dz=-353.45-gz;
assert(dx*Math.sin(heading)+dz*Math.cos(heading)>0);
assert(-dx*Math.cos(heading)+dz*Math.sin(heading)>0);
for(const [,x,z,yaw] of [railViews.oteMitaExit,railViews.oteDoutor]){
 const bearing=Math.atan2(-210.46-x,z+353.45);
 assert(Math.abs(yaw-bearing)<.2);
 for(let i=0;i<=100;i++)assert(railContains(x+(-211-x)*i/100,z+(-353.45-z)*i/100,.32))
}
assert(!railContains(-209,-353.45));
assert(!railContains(-207,-357.4));
console.log('JR, T09, M18, Z08, C11 and I09 concourses and paid transfers verified',n,'samples');

// Probe the built shopfronts, including the overhead light and exit sign.
import * as T from '../client/lib/three.js';
import {railRoom,towerRoom} from '../client/world/railHall.js';
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),blocks=[];
railRoom.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
const blocked=(x,z)=>!railContains(x,z,.278)||blocks.some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
// The public aisle to Sankei passes alongside the paid Z08 landing.
// A gap here would bypass the Imperial Palace gate.
for(let i=0;i<=90;i++)assert(blocked(-182.35+i*.05,-570),'Z08 side bypass '+i);
for(let i=0;i<=100;i++)assert(blocked(-177.9,-575+i*.05),'Z08 end bypass '+i);
for(let i=0;i<=90;i++)assert(blocked(-221.1,-482.5+i*.1),'Hibiya-dori gate '+i);
scene.updateMatrixWorld(true);
const [ax,az]=oteShops.cafe,[fx,fz]=oteShops.minit;
assert(fz<az&&fx>ax,'F on left, recessed from A');
assert.match(railName(...railViews.oteMinit.slice(1,3)),/ミスターミニット/);
assert.match(railName(...railViews.oteDoutor.slice(1,3)),/ドトール/);
// Compare the side passage with the original room, before rail.py clips it.
// The candidate opening does not by itself identify the D6 exit number.
const source725=rooms(2023)[725].rings.flat();
for(const [x,z] of [[-217.9,d6.z-d6.half],[-218.03,d6.z+d6.half],[-229.28,d6.z-d6.half],[-229.27,d6.z+d6.half]])
 assert(source725.some(([a,b])=>Math.hypot(a-x,b-z)<.06),'room 725 branch '+[x,z]);
assert.match(railName(...railViews.oteD6.slice(1,3)),/D6/);
assert.match(railName(...railViews.oteD6Landing.slice(1,3)),/D6/);
assert.match(railName(d6.lift,d6.z+1.55),/エレベーター/);
assert.deepEqual(d6Walk.map(([x,z])=>[Math.round(d6.fork-x),z-d6.z]).slice(0,6),
 [[0,0],[15,0],[22,0],[27,0],[27,1],[29,1]]);
assert(railFloor(d6.top,d6.z)>railFloor(d6.bottom,d6.z));
for(const path of [d6Walk,d6Stairs]){
 assert(railPaths.includes(path));
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i];
  for(let j=0;j<=40;j++){
   const x=a+(u-a)*j/40,z=b+(v-b)*j/40,h=railFloor(x,z);
   assert(!blocked(x,z),'D6 '+[x,z]);
   const ray=new T.Raycaster(new T.Vector3(x,h+walkEye,z),new T.Vector3(0,-1,0),0,2);
   const hits=ray.intersectObject(scene,true);
   assert(hits.some(k=>Math.abs(k.point.y-h)<.003),'D6 missing floor '+[x,z]);
   assert(hits[0].point.y-h<.03,'D6 obstruction '+[x,z]);
   if(x<d6.top-.05&&x>d6.bottom+.05)
    assert.equal(hits[0].object.material.map?.name,'d6-slate','D6 tactile gap')
  }
 }
}
assert(blocked(d6.end-.03,d6.z));
for(const k of [d6.north+.1,(d6.north+d6.stairEdge)/2]){
 assert(blocked(d6.end+.68,k+.225),'escalator handrail return');
 assert(!blocked(d6.end+.9,k+.225),'handrail approach')
}
assert(!blocked(d6.end+.44,d6.z-3.3),'escalator entrance');
assert.match(railName(...railViews.oteD6Lift.slice(1,3)),/エレベーター/);
assert(blocked(-220,d6.z-d6.half-.1));
assert(blocked(-220,-283),'old D6 opening still passable');
assert(blocked(d6.lift,d6.z+.26));
assert(blocked(d6.lift,d6.z+2.24));
scene.traverse(o=>assert.notEqual(o.material?.map?.name,'garden-salesforce'));
for(const [dir,sign] of [[1,'d6-northbound'],[-1,'d6-southbound']]){
 const eye=new T.Vector3(d6.fork,railFloor(d6.fork,d6.z)+walkEye,d6.z+dir*5);
 for(const dx of [-1.46,0,1.46]){
  const target=new T.Vector3(d6.fork+dx,railFloor(d6.fork,d6.z)+2.75,d6.z);
  const hit=new T.Raycaster(eye,target.sub(eye).normalize(),.05,6).intersectObject(scene,true)[0];
  assert.equal(hit?.object.material.map?.name,sign,'D6 overhead guide')
 }
}
console.log('D6 branch, two approaches, incline and B1/lift turn verified');
let sightLines=0;
for(const [name,front,centre,height,view] of [
 ['ote-coffee-sign',ax-.109,az+.397,2.956,'oteDoutor'],
 ['ote-minit-sign',fx-.04,fz+.059,2.455,'oteMinit']
]){
 for(const pose of ['oteMitaExit','oteShops',view]){
  const [,x,z,yaw]=railViews[pose],eye=new T.Vector3(x,railFloor(x,z)+walkEye,z);
  for(const side of [-.72,-.36,0,.36,.72])for(const dy of [-.075,.075]){
   const point=new T.Vector3(front,railFloor(front,centre)+height+dy,centre+side);
   const d=eye.distanceTo(point);
   assert(Math.abs(yaw-Math.atan2(point.x-x,z-point.z))<.94,pose+' field of view');
   const ray=new T.Raycaster(eye,point.sub(eye).normalize(),.05,d+.02);
   const hit=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
   assert.equal(hit?.object.material.map?.name,name,pose+' obscured '+name+' '+[side,dy]);
   sightLines++
  }
 }
}
console.log('Otemachi storefronts verified',sightLines,'sight lines');

// A near-corner obstruction hid the left arrow on the inside face.
// Check the arrow, the outermost line emblems and both sign ends.
for(const [pose,name,x,z,y,span] of [
 ['oteChiyoda','ote-c11-entrance',-212.78,-383.871,2.683,8.76],
 ['oteChiyodaInside','ote-c11-transfer',-212.98,-394.069,2.725,7.12]
]){
 const [,a,b]=railViews[pose],eye=new T.Vector3(a,railFloor(a,b)+walkEye,b);
 for(const f of [-.47,-.26,0,.29,.46]){
  const p=new T.Vector3(x+span*f,-4.028+y,z);
  const ray=new T.Raycaster(eye,p.sub(eye).normalize(),.06,12);
  const hit=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
  assert.equal(hit?.object.material.map?.name,name,pose+' at '+f)
 }
}
console.log('C11 inside / outside signs visible')


// Both plaza openings lie on the estimated B2 level. The retail island and
// central divider must never act as shortcuts through a closed facade.
assert.match(railName(...railViews.oteForest.slice(1,3)),/森のプラザ（推定）/);
assert.match(railName(...railViews.oteArcade.slice(1,3)),/店舗通路（推定）/);
assert.match(railName(...railViews.oteTowerSplit.slice(1,3)),/中央改札・西改札/);
for(const [x,z] of [[-12,-469],[-18,-469],[-11,-444],[-25,-484],[-28,-455],[-8,-424]]){
 assert(!railContains(x,z),'outside tower circulation '+[x,z])
}
for(const path of [forestWalk,forestCross]){
 assert(railPaths.includes(path));
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i];
  for(let k=0;k<=120;k++){
   const x=a+(u-a)*k/120,z=b+(v-b)*k/120;
   assert(!blocked(x,z),'blocked B2 path '+[x,z]);
   assert.equal(railFloor(x,z),-4.35)
  }
 }
}
for(const [x,z] of [[-24,-451],[-12,-478],[-14,-464],[-14,-428],[-5,-477]]){
 const ray=new T.Raycaster(new T.Vector3(x,-3,z),new T.Vector3(0,-1,0),0,2);
 const hits=ray.intersectObject(scene,true);
 // The tactile paving sits 24 mm above the tiled floor.
 assert(hits.some(hit=>Math.abs(hit.point.y-railFloor(x,z))<.003),'B2 mesh height '+[x,z]);
 assert(hits[0].point.y-railFloor(x,z)<.025,'B2 obstruction '+[x,z])
}
for(const z of [-478,-464,-428]){
 const ray=new T.Raycaster(new T.Vector3(-6,-2.7,z),new T.Vector3(1,0,0),0,5);
 assert.equal(ray.intersectObject(scene,true).length,0,'B2 wall across passage '+z)
}
for(const [pose,name,x,z,h,w,a] of [
 ['oteTower','ote-forest-sign',-3.891,-475,-4.35+2.66,5.05,Math.PI/2],
 ['oteTowerSplit','ote-tower-split',-8.5,-394.014,-7.46+2.68,3.95,Math.PI]
]){
 const [,u,v,yaw]=railViews[pose],eye=new T.Vector3(u,railFloor(u,v)+walkEye,v);
 for(const r of [-.47,-.25,0,.25,.47])for(const dy of [-.17,.17]){
  const end=new T.Vector3(x+r*w*Math.cos(a),h+dy,z-r*w*Math.sin(a));
  const offset=yaw-Math.atan2(end.x-u,v-end.z);
  assert(Math.abs(Math.atan2(Math.sin(offset),Math.cos(offset)))<.89,pose+' outside view');
  const ray=new T.Raycaster(eye,end.sub(eye).normalize(),.05,11);
  const hit=ray.intersectObject(scene,true)[0];
  assert.equal(hit?.object.material.map?.name,name,pose+' obscured '+[r,dy])
 }
}
console.log('OOTEMORI B2 mesh, aisles, 3 crossings and 20 guide-sign rays verified')

// When both T09 gates are outside the detail sheet, all three arms still
// need labels. This is a north-up plan, the overhead sign faces south.
import {railMap,railSheet} from '../client/ui/railMap.js';
const [,mx,mz,yaw]=railViews.oteTowerSplit,labels=[];
const mapCtx=new Proxy({measureText:s=>({width:s.length*20})},{get:(o,k)=>o[k]??noop});
railMap(mapCtx,mx,mz,1,{line:noop,text:s=>labels.push(s),dot:noop,marker:(x,z)=>{
 assert.deepEqual([x,z],railSheet(mx,mz,1).here)
},localYaw:yaw});
for(const label of ['← 西改札・千代田線・三田線','中央改札・東改札 →','↑　丸ノ内線・半蔵門線方面']){
 assert(labels.includes(label),label+' missing from fork map')
}

for(const pose of ['oteD6','oteD6Landing','oteD6Lift']){
 const [,a,b,angle]=railViews[pose],names=[];
 railMap(mapCtx,a,b,1,{line:noop,text:t=>names.push(t),dot:noop,marker:(x,z)=>{
  assert.deepEqual([x,z],railSheet(a,b,1).here)
 },localYaw:angle});
 assert(names.includes('D6 ガーデンタワー'),pose+' map');
 assert(names.includes(railName(a,b)),pose+' location')
}

// B escalators share the station grid, but the B1 gallery sits immediately
// over the B2 storefronts and must not inherit their collision blocks.
import {upperContains,bankY,towerLanes} from '../client/sim/oteTower.js';
for(const z of towerLanes){
 const upward=railRoom.links.find(l=>l.tower&&l.z===z);
 const downward=towerRoom.links.find(l=>l.z===z);
 assert.equal(upward.to,'oteB1');assert.equal(downward.to,'tokyoOte');
 assert.equal(upward.x,downward.x);assert.equal(upward.yaw,-downward.yaw);
 assert.equal(railFloor(upward.x,z),towerRoom.floor(upward.x,z));
 assert(!blocked(upward.x,z));assert(towerRoom.contains(upward.x,z,.278));
 for(let i=0;i<=30;i++){
  const x=-7.6-i*.5;
  assert.deepEqual(grid('oteB1',x,z),[x,z]);
  if(x>=upward.x)assert(!blocked(x,z));else assert(towerRoom.contains(x,z,.278));
  const y=(x>=upward.x?railFloor:towerRoom.floor)(x,z);
  assert.equal(y,bankY(x));
  // Collision is a continuous incline. The step tops are within half
  // a riser of that incline, including the warning stripe at each nose.
  const ray=new T.Raycaster(new T.Vector3(x,y+1.52,z),new T.Vector3(0,-1,0),0,2);
  const hit=ray.intersectObject(scene,true)[0];
  assert(Math.abs(hit?.point.y-y)<.095,'tread or landing obstructed '+[x,z])
 }
}
for(const [x,z] of [[-15,-469],[-19,-475],[-20.8,-462],[-20.8,-482],[-29,-449],[-36,-467]])
 assert(!towerRoom.contains(x,z,.278),'B1 divider, guard, pillar or shop bypass '+[x,z]);
assert(blocked(-27,-468));assert(towerRoom.contains(-27,-468,.278));
console.log('OOTEMORI B1 gallery, B2 boundaries and 62 tread/landing rays verified')

// PLATEAU 2023. Check the M18 southern passage at the dogleg, not a
// platform centroid. The second concourse sits north, beyond this walk.
const entrance=railGates.find(g=>g[4]==='M18');
const public654=rooms(2023)[654].rings.flat(),north28=rooms(2023)[28].rings.flat();
const gap=public654.filter(([x,z])=>x>2&&x<2.3&&z>-555&&z<-549);
assert.equal(gap.length,2);
assert(Math.abs((gap[0][1]+gap[1][1])/2-entrance[1])<.1);
assert(north28.every(([x,z])=>z<entrance[1]-115));
assert.match(railName(0,-551.6),/M18・Z08/);
assert(railFloor(-14,-551.65)>railFloor(-7,-551.65)+3);
assert(railFloor(-16,-573)<railFloor(-7,-573)-5);
assert.equal(railFloor(-22,-556.3),railFloor(-7,-556.3));
assert(blocked(-9,-546)&&blocked(-11,-553.8)&&blocked(5,-551.6));
for(const [pose,x,z,h,name] of [
 ['oteMarunouchi',3.529,-553.57,2.4,'ote-nicho-left'],
 ['oteMarunouchi',3.529,-550.02,2.4,'ote-nicho-right'],
 ['oteNicho',3.304,-551.78,1.73,'ote-nicho-guide'],
 ['oteStarbucks',-8.272,-549.325,2.26,'ote-starbucks-roundel'],
 ['oteCoffeeFront',-8.272,-549.325,2.26,'ote-starbucks-roundel']
]){
 const [,a,b]=railViews[pose],eye=new T.Vector3(a,railFloor(a,b)+walkEye,b);
 for(const offset of [-.11,0,.11]){
  const target=new T.Vector3(x,railFloor(a,b)+h,z+offset);
  const ray=new T.Raycaster(eye,target.sub(eye).normalize(),.06,14);
  const hit=ray.intersectObject(scene,true).find(c=>!c.object.material.transparent);
  assert.equal(hit?.object.material.map?.name,name,pose+' sightline to '+name)
 }
}
console.log('M18 southern landing, Z08 descent, cafe and gate information verified');
for(const view of ['oteMarunouchi','oteStarbucks']){
 const [,x,z]=railViews[view];
 for(const zoom of [0,1,2]){
  const captions=[];
  railMap(mapCtx,x,z,zoom,{line:noop,text:s=>captions.push(s),dot:noop,marker:noop,font:'sans-serif'});
  for(const name of ['M18 丸ノ内線 B2','鎌倉橋方面改札側','大手町二丁目方面改札','丸ノ内線・半蔵門線'])
   assert(captions.includes(name),view+' zoom '+zoom+' missing '+name);
  if(zoom===1)assert(captions.includes('スターバックス'),view+' cafe')
 }
}

// Walkable photo landmarks. The B2 machines and the B1 bench use different
// collision layers. View direction and first-hit checks catch wall occlusion.
for(const [pose,name,x,y,z] of [
 ['oteMizuho','ote-mizuho',1.55,2.624,-410.395],
 ['oteEntryStairs','ote-stair-entry',-8.5,2.86,-408.69],
 ['oteArt','ote-south-art',1.55,7.35,-435.24],
 ['oteVision','ote-tower-vision',-4.402,6.01,-475],
 ['oteBoulevard','ote-mz-route',1,2.9,-433.316]
]){
 const [,a,b,az,el=0]=railViews[pose];
 const eye=new T.Vector3(a,railFloor(a,b)+walkEye,b);
 const dir=new T.Vector3(x,-4.35+y,z).sub(eye).normalize();
 const facing=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
 assert(dir.dot(facing)>Math.cos(.59),pose+' off screen');
 const first=new T.Raycaster(eye,dir,.02,40).intersectObject(scene,true)[0];
 assert.equal(first?.object.material.map?.name,name,pose+' is obstructed')
}
assert(blocked(1.55,-410.53)&&!blocked(1.55,-411.22)&&blocked(6.4,-413));
assert(upperContains(-33,-462,.278)&&!upperContains(-34,-462,.278));
for(const [x,z,lo,hi] of [[1,-417,3.1,3.3],[1,-446,11.4,12],[1,-488,3.1,3.3]]){
 const ray=new T.Raycaster(new T.Vector3(x,-4.35,z),new T.Vector3(0,1,0),1,13);
 const height=ray.intersectObject(scene,true)[0]?.distance;
 assert(height>lo&&height<hi,'mall ceiling at '+z+' = '+height)
}
// The far blue fascia must be visible below the art from the transfer aisle.
const [,X,Z]=railViews.oteArt,at=new T.Vector3(X,railFloor(X,Z)+walkEye,Z);
const dir=new T.Vector3(1.55,-4.35+2.55,-410.395).sub(at).normalize();
assert.equal(new T.Raycaster(at,dir,.01,48).intersectObject(scene,true)[0]?.object.material.map?.name,'ote-mizuho');
console.log('OOTEMORI: 5 landmarks, 3 ceilings and sightline to shop 23 verified')
