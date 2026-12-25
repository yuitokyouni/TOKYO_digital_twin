// I08 and Y18 face one another across a through passage. Probe real
// room solids and the visible mesh independently of the plan centre-lines.
import assert from 'node:assert/strict';
import * as T from '../client/lib/three.js';
import {hibRender,hibMove} from '../client/sim/hibiyaFrame.js';
import {b1Floor,roomLimit,undergroundViews} from '../client/sim/access.js';
import {flights,hibName,hibLevel,hibSpurs,y18} from '../client/sim/hibiya.js';
import {mapPosition,grid} from '../client/sim/undergroundAtlas.js';
import {parkMap,sheet,hibiyaPolygons} from '../client/ui/parkMap.js';
import {concourse,disposeHall} from '../client/world/underground.js';

for(const z of [282,311,324,340,378,400,449,456,460,462.6,467,475,488,495,515]){
 const x=z>501?-3.5:0;
 for(let i=0;i<36;i++){
  const yaw=i*Math.PI/18;
  const [a,b]=grid('niju3',x,z);
  const [u,v]=grid('niju3',...hibMove(x,z,.025*Math.sin(yaw),-.025*Math.cos(yaw)));
  const arrow=mapPosition({id:'niju3'},{x,z},yaw);
  assert(Math.cos(arrow.yaw-Math.atan2(u-a,b-v))>.99999,'map yaw vs physical movement '+[z,yaw])
 }
}
const polys=hibiyaPolygons();
for(const [x,z] of [[3.25,459.25],[3.25,452],[4.6,371],[8.75,465]]){
 const [a,b]=grid('niju3',x,z);
 assert(polys.flat().some(([u,v])=>Math.hypot(u-a,v-b)<.001),'missing mask corner '+[x,z])
}
const {hypot,abs,sin}=Math,r=.278;
const scene=new T.Scene(),blocks=[];
const previous=globalThis.document;
const gradient=()=>({addColorStop(){}});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*12})},{get:(o,k)=>o[k]??(()=>{})});
try{
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 concourse(scene,(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2}));
 scene.updateMatrixWorld(true)
}finally{
 if(previous===undefined)delete globalThis.document;
 else globalThis.document=previous
}
const can=(x,z)=>!roomLimit(true,x,z,r)&&!blocks.some(b=>abs(x-b.x)<r+b.w&&abs(z-b.z)<r+b.d);
for(const [x,z] of [[3.25,447.925],[3.45,329.925]])
 assert(roomLimit(true,x,z,r),'walker straddles the outside of a corner');
let count=0;
function path(...points){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i],n=Math.ceil(90*hypot(u-a,v-b));
  let h=b1Floor(a,b),last=hibRender(a,b);
  for(let j=0;j<=n;j++){
   const x=a+(u-a)*j/n,z=b+(v-b)*j/n;
   assert(can(x,z),'blocked public path at '+[x,z]);
   const y=b1Floor(x,z);
   assert(abs(y-h)<.05,'camera height jumps at '+[x,z,y,h]);
   const next=hibRender(x,z),dx=next[0]-last[0],dz=next[1]-last[1];
   assert(hypot(dx,dz)<.051,'discontinuous physical surface '+[x,z,dx,dz]);
   if(j){
    const [p,q]=hibMove(x-(u-a)/n,z-(v-b)/n,dx,dz);
    assert(hypot(x-p,z-q)<.0001,'physical step inverse '+[x,z,p,q])
   }
   last=next;h=y;count++
  }
 }
}
function hit(x,y,z,X,Y,Z,extend=1){
 [x,z]=hibRender(x,z);[X,Z]=hibRender(X,Z);
 X=x+(X-x)*extend;Z=z+(Z-z)*extend;
 const a=new T.Vector3(x,y,z),v=new T.Vector3(X-x,Y-y,Z-z);
 const ray=new T.Raycaster(a,v.clone().normalize(),.01,v.length());
 return ray.intersectObject(scene,true)[0]
}
for(const main of [
 [[0,51],[0,336],[0,380],[0,450],[11,450],[11,476],[5.7,476]],
 [[0,450],[-1.2,451],[0,456],[0,495],[-3.5,495],[-3.5,525.5]]
]){
 path(...main);path(...main.reverse())
}
path([0,380],[-6.5,380],[0,380]);
for(const offset of [-.2,0,.2]){
 path([offset,325],[offset,347],[offset,325]);
 path([-9,336+offset],[9,336+offset],[-9,336+offset])
}
// Follow the centre of the tactile route too. In particular the first
// column after the C09 underpass must leave room for the walker's radius.
for(const route of [
 [[2.48,330],[2.48,462.66],[1.35,462.66],[1.35,496],[-4.76,496],[-4.76,524.26]],
 [[2.48,450],[11.83,450],[11.83,477.38],[6.74,477.38]],
 [[-8.26,337.37],[8.26,337.37]], [[-5.26,381.26],[2.48,381.26]]
])path(...route);
// Standing in front of each gate, turn to the left and bypass its
// entire paid side. Test 5-cm increments and ray-cast the full sightline.
const unpaid=[[4,y18.west],[4,y18.lane],[140,y18.lane],[140,340],[210,340],[210,y18.lower],[291,y18.lower],[291,y18.east]];
for(const points of [unpaid,unpaid.slice().reverse()]){
 path(...points);
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[X,Z]=points[i];
  if(x===140&&z===340&&X===210||x===210&&z===340&&X===140)continue;
  const y=b1Floor(x,z);
  assert(!hit(x,y+1.65,z,X,y+1.65,Z),'visible obstruction between '+[x,z,X,Z])
 }
}
path([78,332],[78,344.4],[78,332]);
path([259,347],[259,341.5],[252.65,341.5],[259,341.5],[259,347]);
for(const [id,dx] of [['yurakuchoY',1],['yurakuchoJR',-1],['yurakuchoCentral',-1]]){
 const [,x,z,yaw]=undergroundViews[id];
 const t=dx>0?y18.lane:y18.lower;
 assert((z-t)*sin(yaw)>0,'bypass is not left of '+id);
 path([x,z],[x,t],[x+dx*22,t]);
 assert.equal(hibLevel(x,z),'B1');
 const m=mapPosition({id:'niju3'},{x,z},yaw);
 assert(sin(m.yaw)*dx>.9,'wrong map arrow at '+id);
}
// The C09 gate is to the right when arriving southbound. Its frontage
// has a real continuation in both directions, outside the fare barrier.
for(const d of [-1,1]){
 const a=517-d*7,b=517+d*7;
 path([-3.5,a],[-3.5,b]);
 assert(!hit(-3.5,1.25,a,-3.5,1.25,b),'blocked C09 bypass');
}
for(const i of [-1.5,-.5,.5,1.5]){
 const z=y18.east-i*1.035;
 const y=b1Floor(y18.jr,z)+.8;
 assert(hit(286,y,z,283.7,y,z),'missing Y18 gate reader '+i)
}
assert.match(hibName(290,341.5),/JR有楽町駅方面改札/);
assert.match(hibName(259,341.5),/中央改札/);
assert.equal(b1Floor(290,341.5),-2.56);
assert(!can(148,336),'former east arm is still walkable');
assert.equal(b1Floor(0,336),0);
assert.match(hibName(0,450),/分岐/);
assert.match(hibName(3.5,450),/^日比谷線/);
assert.match(hibName(0,453),/^千代田線/);
assert(b1Floor(11,450)>0&&abs(b1Floor(11,476)+2.09)<.01);
assert(abs(b1Floor(0,475)+3.46)<.01&&abs(b1Floor(-3.5,525.5)+.4)<.001);
function checkFloor(x,z){
 const y=b1Floor(x,z);
 assert(hit(x,y+.14,z,x,y-.14,z),'missing walk surface at '+[x,z])
}
for(const p of [...unpaid,[0,336],[0,353],[0,380],[0,450],[11,450],[11,476],[0,475],[0,495],[-3.5,525]])checkFloor(...p);
// The H08 gate extends behind its fare line. Its back must not stretch
// across the parallel C09 descent. Check both openings at eye level.
for(const x of [-1.84,0,1.85])for(const z of [469.65,470.025,471,473,475]){
 const y=b1Floor(x,z);
 assert(!hit(x,y+.28,z,x,y+2.60,z),'foreign face inside underpass '+[x,z]);
}
for(const z of [453,457,458.75,459.6,460.75,462,463,464.5]){
 for(const x of [-2.6,2.6])assert(hit(0,1.65,z,x,1.65,z,1.4),'open wall at C09 bend '+[x,z]);
}
// All six routes continue through the wall plane, stop below grade, and
// must remain traversable on the return trip at the same eye height.
const endHeight={B2:3.79,B1:4.73,A8:1.11,A7:1.11,A6:-2.09,A10:-.4};
assert.deepEqual(hibSpurs.map(s=>s.id),Object.keys(endHeight));
for(const {points,id,level} of hibSpurs){
 path(...points);path(...points.slice().reverse());
 const [x,z]=points.at(-1),[u,v]=points.at(-2),len=hypot(x-u,z-v);
 assert(!can(x+(x-u)/len,z+(z-v)/len),id+' leads past the model');
 assert(hibName(x,z).includes(id));
 assert.equal(hibLevel(x,z),'B'+level);
 assert(abs(b1Floor(x,z)-endHeight[id])<.001);
 checkFloor(x,z);
 const p=mapPosition({id:'niju3'},{x,z},0);
 assert(Number.isFinite(p.yaw))
}
for(const [x,z,X,Z] of [[2.48,366,5.5,366],[2.48,418.8,4.2,418.8],[11,450,11,441],
 [11,456.5,18,456.5],[11,476,22,476],[22,476,22,471],[-4.76,496,-14.6,496]]){
 const y=b1Floor(x,z)+1.62;
 assert(!hit(x,y,z,X,y,Z)&&!hit(X,y,Z,x,y,z),'wall across exit '+[x,z,X,Z])
}
for(const [x,z,h] of [[5.5,371,1.8],[10,418.8,2.79],[11,467.4,-.49],[0,467.25,-1.91],[0,486.7,-2.02]]){
 checkFloor(x,z);
 assert(abs(b1Floor(x,z-.16)-h)<.001&&abs(b1Floor(x+.16,z+.16)-h)<.001,'no landing at '+[x,z])
}
assert(!can(22,470.35)&&can(22,470.6),'A6 lift door must stop the walker before its panel');
assert(!can(-5.09,385.61),'park gate ticket machine collision missing');
assert(hit(-5.09,1.2,381,-5.09,1.2,385.8),'park gate ticket machine mesh missing');
for(const f of flights)for(let k=0;k<f.n;k++){
 const u=f.start+(k+.5)*(f.step??.32);
 const [x,z]=f.axis==='x'?[u,f.at]:[f.at,u],y=b1Floor(x,z);
 checkFloor(x,z);
 assert(hit(x,y+1.65,z,x,y+3.9,z),'missing stair ceiling at '+[x,z])
}
for(const s of [-1,1]){
 assert(hit(0,1.65,488.98,s*2.8,1.65,488.98),'gap beside C09 landing')
}
// Trace a standing walker's view to both rows across the full width of each
// nameplate. Another board, a column or a reversed face must fail here.
function checkTitle(id,x,z,X,Z,dx,dz){
 const y=b1Floor(x,z);
 const width=id==='hibiyaC09'?4.16:id==='hibiyaH08'||id.startsWith('yurakucho')?4.84:5.97;
 for(const row of [2.45,2.65])for(let i=-24;i<=24;i++){
  const offset=i*width/50;
  const target=hit(x,y+1.67,z,X+.18*dx-offset*dz,y+row,Z+.18*dz+offset*dx);
  assert(target,id+' missing gate nameplate');
  const {point:p,face:{normal:n}}=target;
  const [u,v]=hibRender(X-offset*dz,Z+offset*dx);
  const [l,r]=hibRender(X-offset*dz-dz*.01,Z+offset*dx+dx*.01);
  const norm=hypot(l-u,r-v),nx=(r-v)/norm,nz=(u-l)/norm;
  assert(abs((p.x-u)*nx+(p.z-v)*nz)<.16&&n.x*nx+n.z*nz<-.98,id+' obscured or reversed nameplate '+[p.x,p.z,u,v])
 }
}
for(const [id,X,Z,dx,dz] of [
 ['hibiyaMita',-10,336,-1,0],['yurakuchoY',10,y18.west,1,0],
 ['yurakuchoJR',y18.jr,y18.east,-1,0],['yurakuchoCentral',y18.central,y18.east,-1,0],
 ['mitaPark',-7,380,-1,0],['hibiyaH08',5,476,-1,0],['hibiyaC09',-6.5,517,-1,0]
]){
 const [,x,z,yaw]=undergroundViews[id];
 assert(can(x,z)&&sin(yaw)*dx-Math.cos(yaw)*dz>.95,id+' viewpoint off route or facing away');
 assert(!can(X+.5*dx,Z+.5*dz),id+' fare boundary is passable');
 checkTitle(id,x,z,X,Z,dx,dz)
}
assert(!can(-.95,334.46)&&!can(-.95,339.65),'missing wayfinding pylon or pillar collision');
for(const [id,d] of [['hibiyaMita',-1],['yurakuchoY',1]]){
 const [,x,z,yaw]=undergroundViews[id];
 assert(abs(z-336)<5&&abs(x)<10,id+' entrance viewpoint');
 checkTitle(id,0,336,10*d,d>0?y18.west:336,d,0);
 const room={id:'niju3'},p=mapPosition(room,{x,z},yaw);
 assert(sin(p.yaw)*d>.9,id+' map arrow reversed');
 const [u,v]=grid(room.id,9*d,336),[cx,cz]=grid(room.id,0,336);
 assert((u-cx)*d>0&&abs(v-cz)<1,id+' mapped off the crossing');
 assert(hit(8*d,.66,336,12*d,.66,336),id+' gate not rendered');
 for(const y of [1.45,1.8]){
  assert(!hit(0,y,336,9*d,y,336),id+' crossing blocked by a visible wall');
  assert(!hit(0,y,336,0,y,336+25*d),'north/south through path obstructed')
 }
}
for(const [x,z,floor] of [[291,341.5,1],...hibSpurs.map(s=>[...s.points.at(-1),s.level]),[140,340,1],[0,336,1],[-2.75,336,1],[2.75,336,1],[11,476,2],[0,475,2],[-3.5,525,1]]){
 for(const zoom of [0,1,2]){
  const labels=new Map();let pin;
  parkMap(ctx,'niju3',x,z,zoom,{line(){},dot(){},text:(s,u)=>labels.set(s,u),marker:(u,v)=>pin=[u,v]});
  assert.deepEqual(pin,sheet('niju3',x,z,zoom).here);
  assert([...labels.keys()].some(s=>s.includes('B'+floor)&&s.includes('現在地')),'wrong map floor '+[x,z,zoom]);
  if(z===476&&x===11&&zoom===1)assert(labels.get('H08  日比谷線')<pin[0],'H08 missing or east of walker');
  if(z===336&&zoom!==2){
   assert(labels.get('東京国際フォーラム方面改札')<pin[0],'I08 label missing or east of walker');
   assert(labels.get('日比谷方面改札')>pin[0],'Y18 label missing or west of walker')
  }
 }
}
disposeHall(scene);
console.log('I08/Y18 opposing gates, through route, stair surfaces, camera, bearings and '+count+' collision samples PASS');
