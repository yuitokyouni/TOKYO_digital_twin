// Run the same movement, URL and save code as the browser in a mock DOM.
// First produce the current obstacles with render.mjs --routes.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const cwd=process.cwd(),require=createRequire(cwd+'/scripts/audit/render.mjs')
const {createCanvas}=require('@napi-rs/canvas')
const elements={screen:Object.assign(createCanvas(320,180),{clientWidth:320,clientHeight:180})}
// Motion tests retain real meshes, obstacles, door geometry and controls.
// Avoid hundreds of large native bitmap allocations in this non-pixel test.
// levels.mjs and interiors.mjs render real textures in independent processes.
function textureCanvas(){
 const canvas={width:1,height:1};
 const pixels=(w,h)=>({data:new Uint8ClampedArray(4*w*h),width:w,height:h});
 const gradient=()=>({addColorStop(){}});
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*12}),getImageData:(x,y,w,h)=>pixels(w,h),createImageData:pixels},
  {get:(g,k)=>k in g?g[k]:()=>{}});
 canvas.getContext=()=>ctx;return canvas
}
globalThis.document={createElement:textureCanvas,getElementById:id=>(elements[id]??={classList:{add(){},remove(){}},style:{},lastElementChild:{}})}
globalThis.HTMLElement=class{}
globalThis.matchMedia=()=>({matches:false})
globalThis.devicePixelRatio=1
globalThis.location=new URL('https://example.com/#niju3')
globalThis.history={replaceState(o,t,url){globalThis.location=url}}
globalThis.__blocks=JSON.parse(readFileSync(process.argv[2]))
let app=readFileSync('client/game.js','utf8').split('\ninit().catch')[0].replaceAll("from './","from '"+pathToFileURL(cwd+'/client/')+'')
app=app.replace('disposeHall(scene);','disposeHall(scene);globalThis.gc?.();')
app+=`
import assert from 'node:assert/strict'
scene=new T.Scene();camera=new T.PerspectiveCamera(57,1,.11,660)
sun=new T.DirectionalLight(0xfff1d4,2.1)
streets={update(){}}
// levels.mjs covers rendered pixels. No need to cache every room's mipmaps
// for the 60 Hz motion simulation of dozens of transitions.
renderer={setSize(){},setPixelRatio(){}}
life={cars:[],clear(){},update(){}}
person=makePerson(0);scene.add(person)
villageDoor={blocked(){return false},update(){}}
obstacles.push(...globalThis.__blocks)
function push(keyName,until,limit=7000){
 key.clear();key.add('Key'+keyName);let j=0
 while(!until()&&j++<limit){walk(1/60);if(!(j%5)){updateCamera(1/60);updateUI()}}
 key.clear();updateCamera(0,true);updateUI()
 console.log(keyName,j,location.hash,room?.id,human.x.toFixed(2),human.z.toFixed(2),$('doorAction').hidden?'':$('doorAction').textContent)
 assert(j<=limit,'failed target')
}
function hash(v){location.hash=v;viewFromLink();console.log(v,room?.id,human.x,human.z)}
for(let north of [true,false]){
 const from=north?'niju3':'niju1',to=north?'niju1':'niju3',s=north?1:-1
 hash(from)
 assert.equal(human.x,entrances[from].x);assert(!room)
 push('W',()=>room?.id===from,120)
 assert.equal(location.hash,'#'+from+'-lobby')
 push('W',()=>s*human.z>=0,4000)
 portal();assert.equal(room.id,from);assert($('doorAction').hidden)
 const save=snapshot();restore(save);assert.equal(room.id,from)
 push('W',()=>s*human.z>=47.87,4000)
 assert(!$('doorAction').hidden)
 push(north?'A':'D',()=>!room,300)
 assert.equal(location.hash,'#'+to)
 assert.equal(human.x,entrances[to].x);assert.equal(human.z,entrances[to].z)
 viewFromLink();assert.equal(human.x,entrances[to].x)
 portal();assert.equal(room.id,to);portal();assert.equal(location.hash,'#'+to)
}
for(const id of ['maruNear','maru']){
 hash(id);assert.equal(human.x,views[id].x)
 push('W',()=>room?.id==='maru',200)
 assert.equal(location.hash,'#maru-lobby')
 push('W',()=>human.z< -5.8,1600)
 push('S',()=>!room,1600)
 assert.equal(location.hash,'#maru'); assert(abs(human.x-streetReturn('maruFront').x)<.02)
}
for(let id of ['niju1','niju3']){
 hash(id+'-lobby');assert.equal(room.id,id);portal();assert.equal(location.hash,'#'+id)
}

hash('maru');portal();assert.equal(room.level,levels.maru);portal();assert.equal(room.id,'maru')
const FACE={east:PI/2,north:0,west:-PI/2,south:PI}
function look(side){camYaw=FACE[side]; updateCamera(0,true);updateUI()}
function at(side,n){
 const key=(['east','west'].includes(side))?'x':'z',s=(['east','south'].includes(side))?1:-1
 look(side)
 push('W',()=>s*(human[key]-n)>-.018,10000)
 assert(abs(human[key]-n)<.06)
 assert(!isBlocked(human.x,human.z,.278))
}
function thru(side,id){
 look(side);push('W',()=>id?room?.id===id:!room,450)
 assert(!isBlocked(human.x,human.z,.278))
}
function save(){
 const {x,z}=human,id=room.id,p=snapshot();restore(p)
 assert.equal(room.id,id);assert.equal(snapshot().room,p.room)
 assert(abs(human.x-x)<1e-6&&abs(human.z-z)<1e-6)
}
for(const [id,[,x,z]] of Object.entries(undergroundViews)){
 hash(id);assert.equal(human.x,x);assert.equal(human.z,z);assert(!isBlocked(x,z,.278))
}
// No free repositioning between the four station approaches.
hash('nijuHall')
at('north',-395);save();at('south',-288);at('east',7)
assert(footY(human.x,human.z)>1&&footY(human.x,human.z)<2)
at('east',219);thru('east','tokyoB1');at('east',-8);at('south',0);at('east',30)
at('west',-8);at('north',-18);thru('west','niju3');at('west',.55)
at('south',0);at('south',336);at('east',146);save();at('west',.55);at('south',347);at('north',-193)
assert.equal(room.id,'niju3')
hash('hoshinoya-lobby');at('north',1);assert.equal(footY(0,1),.2);save();at('south',8);assert.equal(footY(0,8),0);thru('south',null)
hash('niju3')
thru('north','niju3')
at('north',-225)
at('east',7)
assert(footY(human.x,human.z)>1&&footY(human.x,human.z)<2)
save()
at('east',14);at('north',-230)
at('east',22);save()
at('east',142);save()
at('east',167);at('east',170);assert.equal(room.id,'niju3')
at('west',141.5);thru('south','maru')
assert(abs(human.x+12.10)<.02)
assert.equal(location.hash,'#maru-lobby')
thru('west','niju3');at('north',-230)
at('west',14);at('north',-235);at('west',1)
assert.equal(footY(human.x,human.z),0)
at('north',-245.125);at('west',-13)
at('south',-218)
assert(!$('doorAction').hidden)
thru('south','nijuPlatform')
save()
at('west',-16.04);at('south',-63.15);at('east',-13)
thru('south','niju3')
at('south',-42.125);at('east',1)
at('south',47.9);thru('east',null);assert.equal(location.hash,'#niju1')
thru('west','niju1')
at('north',-42.125);at('west',-13)
at('north',-59);thru('north','nijuPlatform')
at('east',-10.2);at('north',-213.85);at('west',-13);thru('north','niju3')
at('north',-245.125);at('east',1.18);at('south',-47.9);thru('east',null);assert.equal(location.hash,'#niju3')
// Each 'thru' runs the live movement and collision loop until a transition.
// Re-enter and walk away again to catch one-way, wrong-side and stuck links.
// Saved positions still use v2 room coordinates, including a former aisle
// now occupied by a column. Never fall back to the station entrance.
hash('in/niju3/154/-226.67/0/0')
assert.equal(room.id,'niju3');assert.equal(human.x,154)
assert(abs(human.z+226.67)<.8&&!isBlocked(human.x,human.z,.278))
for(const v of ['in/maru/9/-3/3.14/0','in/maruF2/-8.2/6.6/1.57/0','in/maru3/4/6.24/-0.17/0','in/niju3/164/-232.5/3.14/0','in/maruB2/0/5.5/0/0']){
 hash(v)
 const before=registeredPose();assert(before)
 const link=shareHash();save();hash(link.slice(1));const after=registeredPose()
 assert(hypot(after.x-before.x,after.z-before.z)<.03&&abs(angleDiff(before.yaw,after.yaw))<.002)
}
hash('maruWest')
for(const [x,z] of [[-89,70],[-74,103.2]])assert(isBlocked(x,z,.278),'walked through Marucube glass')
for(const [x,z] of [[-89.96,70],[-74,104.3]])assert(!isBlocked(x,z,.278),'pavement obstructed')
thru('east','maru')
assert(abs(human.x-7)<.03)
thru('north',null);assert.equal(location.hash,'#maruWest')
hash('maruSouth');thru('north','maru')
at('east',-8.2);thru('south','maruF2');at('south',6.6);look('east');save()
assert(!manualLink(),'Return link must not point back down when facing 3F')
look('north');assert.equal(manualLink()?.to,'maru')
assert(footY(human.x,human.z)>3&&footY(human.x,human.z)<5)
thru('east','maru3');assert(footY(human.x,human.z)>6);save()
thru('west','maruF2');at('west',-8.2);thru('north','maru')
at('north',-8.45);thru('west',null);assert.equal(location.hash,'#maruSouth')
hash('maru2');assert(!room);assert.equal(views.maru2.x,human.x)
for(const [id,[,x,z]] of Object.entries(maruViews)){
 hash(id);assert.equal(room.id,'maru');assert.equal(human.x,x);assert.equal(human.z,z)
}
hash('maruSteps');push('W',()=>room.id==='maruB2',650);assert.equal(room.id,'maruB2')
hash('maru-lobby');at('north',-3);at('east',9);at('south',5)
assert(footY(human.x,human.z)<-1);assert(camera.position.y<.7)
thru('south','niju3');thru('south','maruB2');at('south',3);save()
thru('north','niju3');thru('north','maru');at('north',-2)
hash('maru-lobby');at('north',19);at('east',4);thru('south','maruF2');at('south',32.2)
at('west',2);at('north',19);at('west',.05);thru('south','maru3');save()
thru('north','maruF2');at('north',19);at('east',2);at('south',32.2)
at('east',4);thru('north','maru');at('north',19)
hash('maru-lobby');at('north',15.5);at('east',32);save();at('west',0)
at('south',33.3);thru('east','niju3');thru('south','maru');at('west',0)
hash('maru-lobby');at('north',36);thru('east','niju3');thru('south','maru');at('west',0)
hash('maruStairs');thru('north','niju3')
thru('south',null);assert.equal(location.hash,'#maruStairs')
hash('maruDown');thru('south','niju3')
assert(human.z< -244&&Math.cos(human.yaw)<-.99)
at('south',-240);save()
at('south',-230);at('east',154);thru('north','tokyoB1');save()
at('east',44);at('west',-8);at('north',-12);at('east',0)
for(const side of ['north','south']){
 const other=side==='south'?'north':'south'
 thru(side,'tokyoMetro');save();thru(other,'tokyoB1')
 at(other,-12)
}
at('west',-8);at('south',0);at('west',-38)
thru('west','niju3');at('south',-230);at('west',141)
at('north',-240);save()
thru('north',null);assert.equal(location.hash,'#maruDown')
assert(human.z<67&&Math.cos(human.yaw)>.99)
// Walk from the street to the recessed glass, check the closed boundary
// at both speeds, then return via the neighbouring shop under the canopy.
{
 const previous=pace;
 for(const id of ['nykRolex','nykRolexDoor','mcNaka','mcNakaDoor','mcPlaque','mc231a','nakaBuilding','maruNaka']){
  hash(id);assert(!room&&abs(human.x-views[id].x)<.01&&abs(human.z-views[id].z)<.01,id)
  assert(abs(angleDiff(camYaw,views[id].yaw))<.01,id+' bearing')
 }
 for(const speed of [2.24,5.6]){
  pace=speed;
  for(const z of [72.5,75.5,77.2,79,84.5,88,90.2,91.75,95,98]){
   visit({id:'mcNaka',x:-113.75,z,yaw:-PI/2});key.add('KeyW');
   for(let i=0;i<285;i++)walk(1/60);
   key.clear();
   assert(!room&&human.x< -119.75&&human.x> -121.65,'closed glazed front at '+z);
   at('east',-113.75)
  }
  hash('mcPlaque');at('north',77.2);at('south',90);at('east',-113.75)
 }
 for(const z of [68,101])assert(isBlocked(-119,z,.278),'granite return');
 pace=previous
}
hash('forumSteps');thru('north','forumB1')
thru('north','brickWay');at('north',0);at('east',57)
thru('east','keiyoB3');at('east',-4)
for(const sign of [-1,1]){
 at(sign<0?'north':'south',9.6*sign);at('east',1)
 thru('east','keiyoB4');assert(abs(human.z-9.6*sign)<.1)
 save();thru('west','keiyoB3')
 at('west',-4);at(sign<0?'south':'north',0)
}
at('west',-9);thru('west','brickWay')
at('west',37);at('south',6);thru('south','forumB1')
at('south',6);thru('south',null)
assert.equal(location.hash,'#forumSteps')
// Walk straight out, turn right onto Art Road, then left at 12.
hash('keiyoFront');assert.equal(localAddress().place.id,'keiyoGate');assert(camYaw>1.56)
hash('keiyoOut');assert.equal(localAddress().place.id,'keiyoGate');assert(camYaw< -1.56)
{
 const one=scene
 at('west',-13.75);at('north',-28);at('west',-23)
 assert.equal(scene,one);assert.equal(room.id,'brickWay')
}
at('west',-29.7);assert(footY(human.x,human.z)>1);save()
at('west',-49.5);assert(footY(human.x,human.z)>3)
assert(isBlocked(-49.5,-30.9,.278))
at('west',-56);at('south',-20);at('west',-65);assert(isBlocked(-65,-22.94,.278))
at('west',-90);at('north',-34);assert(footY(human.x,human.z)<3)
{
 const landing=scene
 at('north',-40);at('north',-43.3);at('west',-104);at('west',-136);at('south',-38.3)
 assert.equal(scene,landing);assert.equal(snapshot().room,'yasudaB2');save()
}
at('north',-43.3);at('west',-153);thru('west','niju3')
assert(abs(human.z+52.6)<.01);thru('east','brickWay')
at('east',-90)
at('south',-20);at('east',-56);at('north',-28);at('east',-25);at('east',-13.75)
assert(abs(localAddress().point.z-105.5)<.06);at('south',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
at('west',-90);at('north',-20);assert(footY(human.x,human.z)>3)
at('south',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
// Same viewpoint as the reported fork. The south exit continues across
// the T, climbs into Shin-Tokyo, then goes below Naka-dori to the west.
hash('parkFork');at('east',-90);at('south',0)
{
 const same=scene
 at('south',10.5);assert(footY(human.x,human.z)>1)
 at('south',26);assert(footY(human.x,human.z)>3);at('west',-101.5)
 at('west',-113);assert.equal(footY(human.x,human.z),0)
 at('west',-151.5);at('north',17.7);assert(footY(human.x,human.z)>3)
 assert(scene===same,'unexpected scene switch before EV');assert(locationName().includes('丸の内二重橋ビル'));save()
 at('south',26);at('east',-90);at('north',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
}
// Two independent routes close the loop via B5 without going through the EV.
hash('nijuB5');at('west',-160.5);assert(Math.abs(footY(human.x,human.z)-1.68)<.07)
at('west',-166);assert.equal(footY(human.x,human.z),0);save();thru('west','niju3')
assert.equal(human.z,100);at('west',0);at('north',-52.6);thru('east','brickWay')
at('east',-90);at('south',26);at('west',-151.5);at('north',19);thru('west','niju3')
thru('east','brickWay');at('east',-151.5);at('south',26);at('east',-90);at('north',0);at('east',47)
for(const [id,[name,x,z,yaw]] of Object.entries(routeViews)){
 const p=toSouth(name,{x,z})
 hash(id);assert.equal(room.id,'brickWay');assert(abs(human.x-p.x)<.01&&abs(human.z-p.z)<.01)
 assert(abs(camYaw-yaw)<.001);assert(!isBlocked(p.x,p.z,.278));hash(shareHash())
 assert.equal(room.id,'brickWay');assert(abs(human.x-p.x)<.01&&abs(human.z-p.z)<.01)
}
// Holding forward to the end wall, then turning left, must work even
// outside the old trigger. Also test visibility: physics can pass through
// a painted wall, so a successful walk alone is insufficient.
hash('parkLanding')
scene.updateMatrixWorld(true)
function sight(x,z,X,Z,h){
 const origin=new T.Vector3(x,h,z),direction=new T.Vector3(X-x,0,Z-z)
 const cast=new T.Raycaster(origin,direction.clone().normalize(),.01,direction.length())
 return cast.intersectObjects(scene.children.filter(obj=>obj!==person),true).some(hit=>{
  const mat=hit.object.material,m=Array.isArray(mat)?mat[hit.face.materialIndex]:mat
  return !m.transparent||m.opacity>.98
 })
}
assert(!sight(41,0,-85,0,1.6),'wall in Babasaki')
assert(!sight(-13.75,0,-13.75,-63,1.6),'wall at the Art Road junction')
assert(!sight(-13.75,-28,-26,-28,1.6),'wall at 12')
assert(sight(-90,-40,-90,-48,1.6),'control wall not found')
for(const h of [1.22,1.6,1.81]){
 assert(!sight(-90,-4,-90,7,h),'south arm of Babasaki T obstructed')
 assert(!sight(-90,26,-102,26,3.36+h),'Naka-dori doorway obstructed')
 assert(!sight(-125,26,-151,26,3.36+h),'Nijubashi entrance obstructed')
 assert(!sight(-89.7,-40,-94,-43.3,h),'left exit invisible at stair foot')
 assert(!sight(-90,-43.3,-116,-43.3,h),'link to village obstructed')
 assert(!sight(-152,-43.3,-164,-43.3,h),'Metro opening obstructed')
}
for(const x of [-92.68,-90,-87.32]){
 hash('parkDown')
 const landing=scene
 at('north',-40);if(x!==-90)at(x<-90?'west':'east',x)
 look('north');key.add('KeyW');for(let j=0;j<135;j++)walk(1/60);key.clear()
 assert(human.z< -44.1&&human.z> -44.6)
 at('west',-97);at('south',-43.3);at('west',-116);at('east',-90);at('south',-30)
 assert.equal(scene,landing)
}
for(const [id,x,z] of [['brickWay',-92.68,-42.68],['yasudaB2',0,-2.98],['yasudaB2',0,4.62],['yasudaB2',0,-1.21],['yasudaB2',-14,0]]){
 hash('in/'+id+'/'+x+'/'+z+'/0/0')
 assert(room.id==='brickWay'&&human.x< -86&&human.z< -39)
 assert(!isBlocked(human.x,human.z,.278));save()
}
console.log('Keiyo gate – both Park Building entrances – Yasuda Village – C10 return PASS')
// The street, canopy and rotunda are separate from the fare-paid passage.
hash('stationEnd')
for(let z=120;z<146;z+=.2)assert(streetBlocked(138+(z-120)*.9,z,.28),'south wing '+z)
assert(streetBlocked(167.45,192.2,.28),'coach')
assert(streetBlocked(110,175,.28),'diagonal KITTE wall')
assert(!streetBlocked(110,145,.28),'old rectangular KITTE')
hash('stationDoor');assert.equal(human.x,110)
thru('east','southDome');look('east')
key.add('KeyW');for(let j=0;j<480;j++)walk(1/60);key.clear()
assert.equal(room.id,'southDome');assert(human.x>9&&human.x<9.6)
portal();assert.equal(room.id,'jrSouth');save()
at('east',5.89);at('north',-35);look('east');assert(isBlocked(8,-35,.278))
at('south',-10);at('east',11);at('north',-16);at('south',-15.2)
for(const x of [25,46]){
 at('east',x);at('north',-18.31);assert(isBlocked(x,-20,.278));at('south',-15.2)
 at('east',x+3.18);at('north',-24.4);at('west',x+1.14);at('north',-30.28)
 assert(atLimit);at('south',-24.4);at('east',x+3.18);at('south',-15.2)
}
at('west',16);at('south',0);at('west',9);thru('west','southDome')
at('west',-12.45);thru('south',null)
hash('stationDoor');assert.equal(human.x,110)
thru('east','southDome');thru('west','brickWay');at('west',-13.75);at('north',-130.5)
thru('north','tokyoB1');thru('south','brickWay')
at('south',-118.5);look('east');camPitch=-.22;updateCamera(0,true)
const wheelHash=shareHash();hash('stationDoor');hash(wheelHash)
assert.equal(localAddress().place.id,'tokyoSouth');assert(abs(human.z+118.5)<.06);assert(abs(camYaw-PI/2)<.001);assert(abs(camera.rotation.x-.22)<.001)
at('south',0);at('east',37);at('north',-16);save();thru('north',null)
assert.equal(location.hash,'#tokia7')
hash('tokia7');thru('north','brickWay');at('south',0);at('west',-13.75);at('north',-109.5);thru('east','southDome')
thru('north',null);assert.equal(location.hash,'#stationDoor')
hash('kitteEntry');thru('south','kitte');assert.equal(location.hash,'#kitte-lobby');portal();assert(!room)
for(const [id,level] of Object.entries(levels)){
 hash(id==='maru'?'maru-lobby':id)
 const pos=toSouth(id,coords(level.start))
 assert.equal(room.id,Object.hasOwn(offset,id)?'brickWay':id);assert(!isBlocked(human.x,human.z,.278),id+' spawn')
 assert(abs(human.x-pos.x)<.001&&abs(human.z-pos.z)<.001)
 for(const link of level.links){
  const p=toSouth(id,link);assert(!isBlocked(p.x,p.z,.278),id+' gate '+link.to)
  assert(nearbyLink(level.links,link)?.to===link.to)
 }
}
hash('mcB1')
look('east')
for(const speed of [2.24,3.45,5.6]){
 pace=speed;human.v=0;const x=human.x;
 key.add('KeyW');for(let j=0;j<60;j++)walk(1/60);key.clear()
 assert(abs(human.v-speed)<.001);assert(human.x-x>.9*speed)
}
key.add('KeyW');key.add('ShiftLeft');for(let j=0;j<60;j++)walk(1/60);
assert(abs(human.v-6.4)<.001);key.clear()
camera.aspect=16/9;wide=1;human.v=0;updateCamera(0,true);assert.equal(camera.fov,70)
camera.aspect=9/16;updateCamera(0,true);assert.equal(camera.fov,88)
for(const direction of [-1,1]){
 vertical=direction;camPitch=0;tiltBy(lookDrag(0,-140,vertical).pitch);updateCamera(0,true)
 assert(camera.rotation.x*direction>.5)
 tiltBy(lookDrag(0,280,vertical).pitch);updateCamera(0,true)
 assert(camera.rotation.x*direction<-.5);save()
}
// A direct interior visit must not build the outdoor scene for a floor
// transfer. The first actual exit loads it once, then preserves the door.
const previousCity=buildCity,trafficMock=life
let builds=0
buildCity=async()=>{builds++;life=trafficMock;scene.add(person)}
life=null
hash('maruBeams');hash('maruF2');hash('niju7');hash('maruBeams')
assert.equal(builds,0);assert.equal(room.id,'maru')
hash('maru-lobby')
look('south');push('W',()=>streetLoading,120)
while(streetLoading)await new Promise(resolve=>setTimeout(resolve,10))
assert.equal(room,null);assert.equal(builds,1);assert(abs(human.x-streetReturn('maruFront').x)<.02)
hash('niju7');hash('club');assert.equal(builds,1)
assert.equal(human.x,views.club.x);assert.equal(person.parent,scene)
buildCity=previousCity
console.log('Marubiru B2–3F, free passages to four stations, surface doors, both Keiyo islands, camera and speed PASS')
console.log('independent navigation checks PASS')

`
try{await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64'))}catch(e){console.error(String(e.stack).replace(/data:text\/javascript;base64,[\w+/=]+/g,'walk'));process.exitCode=1}
