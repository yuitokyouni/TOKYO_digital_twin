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
hash('oteC10')
for(const dz of [-.7,0,.7]){
  mode=2;camYaw=PI/2;human.x=-287;human.z=-407.09+dz;human.yaw=PI/2;human.v=0
  push('W',()=>human.x>-276,450)
  assert(!room&&atLimit&&footY(human.x,human.z)<-3.4)
  assert(!/未再現|ここまでの再現/.test($('notice').textContent),'no end-of-model pop-up')
  assert.equal(locationName(),'大手町駅 C10　永代通り')
  key.add('KeyW')
  for(let i=0;i<90;i++)walk(1/60)
  key.clear()
  assert(human.x< -275.45&&human.x> -275.7)
  for(const m of [0,1,2])for(let d=0;d<12;d++){
   mode=m;camYaw=d*PI/6;updateCamera(0,true)
   assert(Number.isFinite(camera.position.y)&&camera.position.y> -3.44&&camera.position.y<0)
  }
  mode=2;camYaw=-PI/2
  push('W',()=>human.x<-286,450)
  assert(!room&&!atLimit&&footY(human.x,human.z)>-.01)
}
console.log('Ote C10 descent, end cue, turn and ascent PASS')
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
function at(side,n,inspectStep){
 const key=(['east','west'].includes(side))?'x':'z',s=(['east','south'].includes(side))?1:-1
 look(side)
 // Navigate the actual bends by steering toward the next waypoint. Only
 // camera yaw and W change. Snapshot coordinates stay in the room frame.
 if(room?.metro&&!room.platform&&(human.z>279||key==='z'&&n>279)){
  const across=key==='x'?'z':'x',offset=human[across]
  mode=2
  let frames=0
  const point=(a,b)=>key==='x'?hibRender(a,b):hibRender(b,a)
  const [goalX,goalZ]=point(n,offset)
  let [u,v]=hibRender(human.x,human.z)
  const height=()=>b1Floor(human.x,human.z)
  let h=height()
  push('W',()=>{
   inspectStep?.()
   const [x,z]=hibRender(human.x,human.z),step=hypot(x-u,z-v)
   assert(step<=pace/60+.003&&abs(height()-h)<.085,'discontinuity '+[x,z,h,height(),step])
   u=x;v=z;h=height()
   if(hypot(goalX-x,goalZ-z)<=Math.max(.019,pace/120+.001))return true
   const [a,b]=point(human[key]+s*min(.14,abs(n-human[key])),offset)
   camYaw=Math.atan2(a-x,z-b)
   assert(++frames<10000,'blocked at '+[human.x,human.z,side,n])
   return false
  },10010)
  assert(abs(human[key]-n)<.065&&!isBlocked(human.x,human.z,.278))
  const [px,pz]=hibRender(human.x,human.z)
  assert(hypot(camera.position.x-px,camera.position.z-pz)<.001,'eye detached from floor')
  return
 }
 // Stop at the nearest fixed-step sample, also at 5.6 m/s (9.33 cm/frame).
 push('W',()=>{inspectStep?.();return s*(human[key]-n)>-Math.max(.018,pace/120)},10000)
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
// Enter the narrow gallery from the atrium, cross both glass doorways
// without a scene change, and make the same trip facing north.
hash('atriumSouth')
assert(!room&&locationName().includes('南通路'))
assert(isBlocked(-163.36,328,.278)&&isBlocked(-160.24,328,.278))
at('north',295);at('south',373);at('north',295)
assert(!room&&locationName().includes('アトリウム'))
console.log('Atrium – south gallery – Babasaki-dori and back PASS')
// The underground public corridor has a real connection to the atrium.
// Test both approaches and taking an escalator with all input released.
hash('oazoGlass');thru('north','oazo1')
at('north',-31.44);at('east',14.15);save();at('west',.04);at('south',-3);thru('south',null)
hash('oazoNorth');thru('north','oazoB1');at('north',-4);at('west',-6.9)
const oazoScene=scene;
function carry(from,to,x,z,axis,sign){
 const before=room.id;let j=0,y=footY(human.x,human.z);
 while(j++<1400&&((from!==to&&room.id===before)||sign*(human[axis]-(axis==='z'?z:x))<0)){
  const n=room.level?.n??0
  walk(1/60);
  const h=footY(human.x,human.z);
  assert(abs(h+((room.level?.n??0)-n)*4.8-y)<.05);y=h
 }
 assert.equal(before,from);assert.equal(room.id,to)
 assert(j<1400,'stopped belt '+[from,to,human.x,human.z]);assert(!isBlocked(human.x,human.z,.278))
}
at('north',-9.3);carry('oazoB1','oazo1',0,-19.38,'z',-1);at('north',-24)
at('west',-8.55);at('north',-28.1);carry('oazo1','oazo2',0,-38,'z',-1)
at('north',-40);at('east',15);at('west',-2.75);at('south',-37.4);carry('oazo2','oazo3',0,-27.6,'z',1)
at('south',-26.15);at('west',-8.55);at('north',-28.05);carry('oazo3','oazo4',0,-38,'z',-1)
at('north',-40);at('east',15);assert.equal(scene,oazoScene);save();
at('west',-6.75);at('south',-37.4);carry('oazo4','oazo3',0,-27.6,'z',1);
at('south',-26.16);at('east',-4.55);at('north',-28.1);carry('oazo3','oazo2',0,-38,'z',-1)
at('north',-40);at('west',-6.75);at('south',-37.4);carry('oazo2','oazo1',0,-27.6,'z',1)
at('south',-22);at('east',-5.1);at('south',-18.95);carry('oazo1','oazoB1',0,-9,'z',1)
at('south',-3.8);at('east',0);at('south',68);thru('south','stationNorthB1')
assert(abs(human.x-100.5)<.06)
// The bookstore escalators run across the atrium axis. Board and let
// both directions carry the player across every paired floor boundary.
for(const [id,level] of Object.entries(oazoRooms)){
 for(const b of level.wells.filter(w=>w.dx===1&&w.n===level.n)){
  const up='oazo'+(b.n+1)
  enter(entrances[id],{x:b.x-1,z:b.z-.9,yaw:PI/2})
  at('east',b.x+.08);carry(id,up,b.x1+.38,0,'x',1)
  enter(entrances[up],{x:b.x1+1,z:b.z+.9,yaw:-PI/2})
  at('west',b.x1-.08);carry(up,id,b.x-.38,0,'x',-1)
 }
}
// Facing the stairs from Exit 12, the left belt ascends west. Cross
// the 1F landing on foot and descend on the northern belt, in one scene.
hash('parkUp')
{
 const same=scene,base=footY(human.x,human.z)
 assert(abs(base-3.36)<.001&&abs(human.z+28.36)<.05)
 at('west',-57.76);carry('brickWay','brickWay',-66.59,0,'x',-1)
 assert(abs(human.z+28.36)<.05&&abs(footY(human.x,human.z)-base-4.24)<.001)
 at('west',-67.92);at('north',-30.12)
 assert(parkLanding(human.x,human.z));save()
 at('east',-66.51);carry('brickWay','brickWay',-57.62,0,'x',1)
 assert(abs(human.z+30.12)<.05&&abs(footY(human.x,human.z)-base)<.001)
 at('east',-55.7);at('south',-20);at('west',-65)
 assert.equal(scene,same)
}
console.log('Oazo B1 to 4F and back, Tokyo Station street door and Park escalators PASS')

for(const [id,[,x,z]] of Object.entries(undergroundViews)){
 hash(id);assert.equal(human.x,x);assert.equal(human.z,z);assert(!isBlocked(x,z,.278))
}
// No free repositioning between the four station approaches.
hash('nijuHall')
at('north',-395);save();at('south',-288);at('east',7)
assert(footY(human.x,human.z)>1&&footY(human.x,human.z)<2)
at('east',219);thru('east','tokyoB1');at('east',-8);at('south',0);at('east',30)
at('west',-8);at('north',-18);thru('west','niju3');at('west',.55)
at('south',0);at('west',0);at('south',336)
// Cross the free passage in both directions, check fare boundaries and
// re-open the same viewpoint. No floor transfer or position reset here.
const transferHall=scene
for(const sign of [-1,1]){
 at(sign<0?'west':'east',9*sign)
 assert.equal(footY(human.x,human.z),0)
 assert.match(locationName(),sign<0?/三田線|東京国際フォーラム/:/有楽町/)
 const address=shareHash();save();hash(address)
 assert(abs(human.x-9*sign)<.08&&abs(human.z-336)<.08)
 assert(sign*sin(camYaw)>.99)
 key.add('KeyW')
 for(let frame=0;frame<90;frame++)walk(1/60)
 key.clear()
 assert(human.x*sign>=8.9&&human.x*sign<=10.1,'walked through fare gate')
}
// Leave the west fare line on the left, follow the unpaid corridor,
// descend the B1 stairs and approach the opposite end from the JR side.
at('west',4);at('north',332);at('east',78);at('south',344.3)
assert.match(locationName(),/エレベーター専用改札/)
at('north',332);at('east',140);at('south',340)
let stairHeight=0
function y18Stair(){
 const y=footY(human.x,human.z)
 assert(Math.abs(y-stairHeight)<.067,'unexpected jump on the Y18 stairs')
 stairHeight=y
}
at('east',210,y18Stair)
assert(abs(stairHeight+2.56)<.01)
at('south',347)
for(const [x,label] of [[252,/中央改札/],[284,/JR有楽町駅方面改札/]]){
 at('east',x+7);at('north',341.5);at('west',x+.75)
 assert.match(locationName(),label)
 key.add('KeyW')
 for(let n=0;n<95;n++)walk(1/60)
 key.clear()
 assert(human.x>=x&&human.x<x+.8,'walked through a Y18 fare line')
 at('east',x+7);look('west')
 const address=shareHash();save();hash(address)
 assert.match(locationName(),label);assert(sin(camYaw)<-.99)
 assert(abs(human.x-x-7)<.08&&abs(human.z-341.5)<.08)
 at('south',347)
}
at('west',210);at('north',340);at('west',140,y18Stair)
assert(abs(stairHeight)<.01)
at('north',332);at('west',4);at('south',336);at('west',0)
assert.equal(scene,transferHall)
console.log('Y18 left bypass, EV, B1 stairs, central and JR gates, fare barriers, shared views and return PASS')
// Visit the exit approaches without teleporting through to the street.
at('south',366);at('east',5.5);at('south',375);save();at('north',366);at('west',0)
at('south',380);at('west',-6.5);save();at('east',0)
at('south',418.8);at('east',14.5);save();at('west',0)
at('south',450);at('east',11);at('north',440.8);save()
at('south',456.5);at('east',18.7);save();at('west',11)
at('south',476);at('east',22);at('north',470.6);save()
for(mode=0;mode<=1;mode++){
 updateCamera(0,true)
 assert(camera.position.y<=footY(human.x,human.z)+2.14,'overhead door signs below follow camera')
}
mode=2;updateCamera(0,true)
at('south',476);at('west',11);at('north',450);at('west',0)
at('south',496);at('west',-14.6);save();at('east',0);at('north',418.8)
console.log('I08 exits B2/B1, A8/A7, A6 elevator approach and A10 return PASS')
at('south',450);at('east',11);assert(footY(human.x,human.z)>0)
at('south',476);at('west',5.7);save()
assert(abs(footY(human.x,human.z)+2.09)<.02)
at('east',11);at('north',450);at('west',0);at('south',475)
assert(abs(footY(human.x,human.z)+3.46)<.02)
at('south',495);at('west',-3.5);at('south',517);at('west',-6);save();at('east',-3.5)
at('south',525.5);save()
assert(abs(footY(human.x,human.z)+.4)<.001)
at('north',495);at('east',0);at('north',336);at('north',-193)
assert.equal(room.id,'niju3');assert.equal(scene,transferHall)
console.log('I08–Y18 crossing, Hibiya Park gate, H08 and C09 stairs, return to C10 PASS')
// The old v34 coordinate lies inside the new Y18 unpaid concourse.
hash('in/niju3/139/336/1.5708/0')
assert.equal(room.id,'niju3')
assert(abs(human.x-139)<.01&&abs(human.z-336)<.01&&!isBlocked(human.x,human.z,.278))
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
// Enter the elevated court directly from either street viewpoint. Go back
// along the centreline and via the west ramp, retaining height on restore.
for(const name of ['masakado','masakadoSteps']){
 hash(name)
 assert(!room&&abs(human.z-views[name].z)<.001)
 push('W',()=>human.z<=-584.2,460)
 const landing=snapshot()
 assert(!room&&abs(footY(human.x,human.z)-1.202)<.001)
 restore(landing);assert(abs(footY(human.x,human.z)-1.202)<.001)
 camYaw=PI-.047
 push('W',()=>human.z>=-576.9,380)
 assert(!room&&footY(human.x,human.z)<.17)
}
visit({x:-330.325,z:-581.84,yaw:PI/2-.047})
push('W',()=>human.x>=-311.21,520)
assert(!room&&abs(footY(human.x,human.z)-1.202)<.001)
camYaw=-PI/2-.047
push('W',()=>human.x<=-330.23,520)
assert(!room&&footY(human.x,human.z)<.17)
// The two street thresholds are at grade. Walk the full vertical distance
// in the B1 frame. Catch a floor jump even if the two endpoints still agree.
function flightTo(side,z,relative,tolerance=.001){
 const sign=side==='south'?1:-1
 let previous=registeredPose().relative
 look(side)
 push('W',()=>{
  const p=registeredPose()
  assert(p?.level==='maruB1'&&abs(p.relative-previous)<.09,'discontinuous stair height')
  previous=p.relative
  return sign*(human.z-z)>=0
 },550)
 assert(abs(human.z-z)<.1&&abs(previous-relative)<tolerance,'stair height at '+z)
 assert(!isBlocked(human.x,human.z,.278))
}
{
 const previous=pace
 hash('maruStairs')
 at('east',-66.3)
 const x=human.x
 pace=5.6
 thru('north','niju3')
 assert(abs(registeredPose().relative)<.001&&abs(registeredPose().x-x)<.02)
 flightTo('north',-219,-.99,.08);save()
 flightTo('north',-220.74,-1.8875);save()
 flightTo('north',-230,-3.775)
 flightTo('south',-220.74,-1.8875);save()
 flightTo('south',-217.30,0)
 thru('south',null)
 assert.equal(location.hash,'#maruStairs')
 assert(abs(human.x-x)<.02&&human.z>108&&cos(human.yaw)<-.99)
 pace=previous
}
hash('maruFlight');thru('south','niju3')
assert(camera.rotation.x<-.26)
{
 const previous=renderer.render,position=camera.position.clone()
 let rendered
 renderer.render=(which,cam)=>{rendered=which;assert(abs(cam.position.x+94.2)<.01&&abs(cam.position.y-.152-walkEye)<.01)}
 drawWalk()
 assert(rendered===outdoor.scene&&camera.position.distanceTo(position)<1e-6)
 renderer.render=previous
}
thru('north',null)
hash('maruDown');thru('south','niju3')
assert(human.z< -244&&Math.cos(human.yaw)<-.99&&abs(registeredPose().relative)<.001)
flightTo('south',-242.16,-.94,.08);save()
flightTo('south',-240,-1.8875);save()
flightTo('south',-230,-3.775);at('east',154);thru('north','tokyoB1');save()
at('east',44);at('west',-8);at('north',-12);at('east',0)
for(const side of ['north','south']){
 const other=side==='south'?'north':'south'
 thru(side,'tokyoMetro');save();thru(other,'tokyoB1')
 at(other,-12)
}
at('west',-8);at('south',0);at('west',-38)
thru('west','niju3');at('south',-230);at('west',141)
flightTo('north',-240,-1.8875);save()
flightTo('north',-244.25,0)
thru('north',null);assert.equal(location.hash,'#maruDown')
assert(human.z<67&&Math.cos(human.yaw)>.99)
// Walk from the street to the recessed glass, check the closed boundary
// at both speeds, then return via the neighbouring shop under the canopy.
{
 const previous=pace;
 for(const id of ['walkNorth','walkSouth','walkTerrace','nykGap','nykPassage','nykEast','mcMedian','kishimotoNear',
  'iiyo','iiyoTower','cadeau','bistroDouble','eirakuKoji','nykRolex','nykRolexDoor','mcNaka','mcNakaDoor','mcPlaque','mc231a','nakaBuilding','maruNaka']){
  hash(id);assert(!room&&abs(human.x-views[id].x)<.01&&abs(human.z-views[id].z)<.01,id)
  assert(abs(angleDiff(camYaw,views[id].yaw))<.01,id+' bearing')
 }
 for(const speed of [2.24,5.6]){
  pace=speed;
  // Walk from 3rd to 2nd through both rows of posts. Turn through
  // the gap in the terrace railing on the way back.
  hash('walkNorth');push('W',()=>human.z>=232.5);
  assert(abs(human.x+157.8)<.08,'WALK north approach')
  hash('walkSouth');push('W',()=>human.z<=127);at('south',186.06);
  at('east',-151.43);at('west',-157.7);at('south',232.5);
  assert(!room&&abs(human.x+157.7)<.06,'Marunaka WALK return')
  // Go straight between the steel posts and planters, then turn around.
  hash('nykPassage');push('W',()=>human.x>=-112);
  assert(!room&&abs(human.z-62.51)<.06,'NYK passage eastbound')
  camYaw-=PI;push('W',()=>human.x<=-205.25);
  assert(!room&&abs(human.z-61.51)<.06,'NYK passage return')
  // Enter between the stainless posts, turn after the tables, pass the
  // planted arch on the bank side, and return through the same gap.
  visit({id:'bistroDouble',x:-90,z:-277.1,yaw:PI/2})
  at('east',-57);at('south',-275.6);at('east',-44);at('south',-274)
  at('east',-2);at('west',-44);at('north',-275.6);at('west',-57)
  at('north',-277.1);at('west',-90)
  assert(!room&&human.x<=-89.93,'Eiraku-koji return')
  assert(isBlocked(-84.74,-277.8,.278)&&isBlocked(-72.83,-281.3,.278),'post and table')
  assert(isBlocked(-80,-273.5,.278)&&isBlocked(-34.5,-276.15,.278),'planter and arch')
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
// Walking is mandatory between the two ends of the free passage. Check the
// full trip from the Forum to TOKIA, including round trips on each branch.
hash('forumSteps');thru('north','forumB1');thru('north','brickWay')
at('north',0);at('east',42)
{
 const same=scene
 for(const [sign,stop] of [[-1,110],[1,238]]){
  at(sign<0?'north':'south',sign*11)
  assert(locationName().includes('改札外'))
  at('east',stop)
  assert.equal(room.id,'brickWay')
  assert.equal(localAddress().place.id,'keiyoGate')
  assert(abs(footY(human.x,human.z))<.001)
  if(sign>0){
   at('north',0)
   assert(locationName().includes('八重洲口'))
   at('south',11)
  }else assert(locationName().includes('丸の内三丁目'))
  at('west',42);at(sign<0?'south':'north',0)
  assert.equal(scene,same)
 }
}
at('west',37);at('north',-16);thru('north',null)
assert.equal(location.hash,'#tokia7')
thru('north','brickWay');at('south',0);at('south',10);thru('south','forumB1')
at('south',6);thru('south',null);assert.equal(location.hash,'#forumSteps')
console.log('Keiyo public passages to both signs, Forum – TOKIA roundtrip PASS')

// Cross the whole mezzanine between the two gates, descend to both islands
// via the second pair of stairs, and return outside via the southern aisle.
hash('keiyoFront')
{
 const same=scene
 // The Marunouchi flight faces away from the gate: pass its head on the
 // side aisle, turn and descend westwards, then leave its foot sideways.
 at('east',57);at('south',4);at('east',69.9);at('north',0)
 thru('west','keiyoB3');at('west',-22);at('north',-5.36);at('east',54.8)
 for(const z of [-9.6,9.6]){
  at(z<0?'north':'south',z)
  thru('west','keiyoB4');at('west',-49)
  assert(locationName().includes(z<0?'3・4':'1・2'))
  thru('east','keiyoB3');at('east',54.8)
 }
 at('north',5.36);at('east',114.4);at('north',0)
 thru('east','brickWay');at('east',211)
 assert(locationName().includes('改札内'))
 // Face the shutter, then turn 45 degrees through the centre lane.
 at('south',4.16);at('east',215.16)
 camYaw=3*PI/4
 push('W',()=>human.z>=7.1,200)
 assert(abs(human.x-218.1)<.16&&locationName().includes('八重洲口'))
 at('south',11);at('east',238);at('north',0)
 assert(locationName().includes('八重洲口'))
 at('south',11);at('west',42);at('north',0)
 assert.equal(scene,same)
 console.log('Keiyo Marunouchi – mezzanine – both islands – Yaesu – public return PASS')
}

// Reuse the same scene during every ascent and immediate descent. Loading
// a visit is allowed only for the starting approach to each lane. Retain
// the lateral offset and sample the actual walking height on every tick.
{
 const deckId=n=>n===2?'brickWay':'keiyoB'+n
 const pose=()=>{
  const [x,y]=stationOffsets[room.id]
  return {x:x+human.x,y:y+footY(human.x,human.z),z:human.z}
 }
 let count=0,rides=0
 for(const w of [...decks[3].wells,...decks[4].wells].filter(w=>w.up))for(const lane of w.lanes){
  const lower=deckId(w.lower),upper=deckId(w.upper)
  const x=w.start-w.sign*1.62,z=lane.center+.117
  enter(entrances[lower],{x,z,yaw:w.sign*PI/2})
  assert(hypot(human.x-x,human.z-z)<.001,'invalid Keiyo approach '+[lower,x,z])
  const same=scene,base=pose(),name=[lower,x,z].join(' ')
  function cross(dir,target,arrival){
   look(dir>0?'east':'west')
   let ticks=0,last=pose(),changes=0,id=room.id
   key.add('KeyW')
   while((target-last.x)*dir>0){
    walk(1/60);updateCamera(1/60)
    const current=pose()
    assert(++ticks<480,'stuck '+[name,dir,current.x,current.z])
    assert.equal(scene,same,'unexpected scene rebuild')
    if(room.id!==id){changes++;id=room.id}
    assert(!isBlocked(human.x,human.z,.278),'blocked on '+name)
    assert(abs(current.x-last.x)<.128&&abs(current.y-last.y)<.065&&abs(current.z-base.z)<.001,'discontinuous step '+name)
    assert(Number.isFinite(camera.position.y)&&abs(camera.position.y+stationOffsets[id][1]-current.y-walkEye)<.08,'camera jump '+name)
    last=current
   }
   key.clear()
   assert.equal(room.id,arrival,name)
   assert.equal(changes,1,name)
   assert(abs(last.y-stationOffsets[arrival][1])<.001,'landing height '+name)
  }
  cross(w.sign,base.x+w.sign*(run+3.24),upper)
  cross(-w.sign,base.x,lower);count++
  if(!lane.belt){
   // Reverse on the very first tick after changing the collision mask.
   // A whole step is longer than the seam clearance at running speed.
   const previous=pace
   enter(entrances[lower],{x:w.mid-w.sign*.055,z,yaw:w.sign*PI/2})
   pace=5.6;human.v=pace;key.add('KeyW');walk(1/60)
   assert.equal(room.id,upper,'missed crossing '+name)
   look(w.sign<0?'east':'west')
   for(let j=0;j<4;j++)walk(1/60)
   assert.equal(room.id,lower,'missed immediate return '+name)
   assert.equal(scene,same)
   key.clear();pace=previous
  }else{
   // Leave the controls untouched on the moving belt. It should carry the
   // player to the flat opposite landing, switch masks once, then stop.
   const up=lane.belt>0,source=up?lower:upper,target=up?upper:lower
   const dir=w.sign*lane.belt
   const start=(up?w.bottom:w.top).start+(source==='brickWay'?jr.x:0)
   enter(entrances[source],{x:start-dir*.38,z,yaw:dir*PI/2})
   const trip=scene,origin=pose()
   let ticks=0,switches=0,deck=room.id
   while(beltAt(room.id,human.x,human.z)){
    walk(1/60)
    if(room.id!==deck){switches++;deck=room.id}
    assert(++ticks<=1350,'stalled escalator '+name)
    assert.equal(scene,trip)
    assert(!isBlocked(human.x,human.z,.278))
   }
   assert.equal(switches,1,name)
   assert.equal(room.id,target,name)
   const end=pose()
   assert((end.x-origin.x)*dir>run&&abs(end.z-z)<.001)
   assert(abs(end.y-stationOffsets[target][1])<.001)
   for(let i=0;i<30;i++)walk(1/60)
   assert.deepEqual(pose(),end)
   rides++
  }
 }
 assert.equal(rides,18)
 console.log('Keiyo',rides,'unassisted escalator rides PASS')
 assert.equal(count,33)
 console.log('Keiyo all',count,'stair and escalator lanes both ways PASS')
}
hash('forumSteps');thru('north','forumB1')
thru('north','brickWay');at('north',0);at('east',57)
at('south',4);at('east',69.9);at('north',0)
thru('west','keiyoB3');at('west',-22);at('north',-5.36);at('east',-4);at('south',0)
for(const sign of [-1,1]){
 if(sign<0){
  // 3・4: the west flight also faces away from the gate. Pass its head on
  // the centre line, turn and descend westwards; ride back up the same way.
  at('east',13);at('north',-9.6);thru('west','keiyoB4');assert(abs(human.z+9.6)<.1)
  save();thru('east','keiyoB3');at('east',13);at('south',0);at('west',-4)
 }else{
  at('south',9.6);at('east',1);thru('east','keiyoB4');assert(abs(human.z-9.6)<.1)
  save();thru('west','keiyoB3');at('west',-4);at('north',0)
 }
}
at('north',-5.36);at('west',-22);at('south',0);thru('east','brickWay')
at('east',70.5);at('south',4);at('west',57);at('north',0)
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
at('west',-55.7);at('south',-20);at('west',-65);assert(isBlocked(-65,-22.94,.278))
at('west',-90);at('north',-34);assert(footY(human.x,human.z)<3)
{
 const landing=scene
 at('north',-40);at('north',-43.3);at('west',-104);at('west',-136);at('south',-38.3)
 assert.equal(scene,landing);assert.equal(snapshot().room,'yasudaB2');save()
}
at('north',-43.3);at('west',-153);thru('west','niju3')
assert(abs(human.z+52.6)<.01);thru('east','brickWay')
at('east',-90)
at('south',-20);at('east',-55.7);at('north',-28);at('east',-25);at('east',-13.75)
assert(abs(localAddress().point.z-105.5)<.06);at('south',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
at('west',-90);at('north',-20);assert(footY(human.x,human.z)>3)
at('south',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
// Check every simulation tick, including at the two boundaries between
// local address names. Getting even as far as JR's unpaid hall is a detour.
function publicWalk(){
 const same=scene
 const check=()=>{
  assert(scene===same,'unexpected scene switch before EV')
  assert.equal(room.id,'brickWay')
  assert(human.x<jr.west,'entered the Keiyo concourse')
 }
 return (side,n)=>at(side,n,check)
}
function shinTokyoToEV(move){
 move('south',10.5);assert(footY(human.x,human.z)>1)
 move('south',26);assert(footY(human.x,human.z)>3)
 assert(locationName().includes('新東京ビル'))
 move('west',-101.5)
 move('west',-113);assert.equal(footY(human.x,human.z),0)
 move('west',-151.5);move('north',17.7);assert(footY(human.x,human.z)>3)
 assert(locationName().includes('丸の内二重橋ビル'));save()
}
// Approach from the photo viewpoint, take the right arm at Babasaki,
// then turn right again for Park B1. Retrace that arm before continuing
// south to Shin-Tokyo and turning west under Naka-dori.
hash('artReturn')
{
 const move=publicWalk()
 assert(human.z<0&&cos(camYaw)<0,'photo must face the south junction')
 move('south',0);assert(locationName().includes('馬場先通り'))
 move('west',-90);assert(abs(human.z)<.06)
 move('north',-20);assert(footY(human.x,human.z)>3)
 assert(locationName().includes('ブリックスクエア'))
 move('south',0);shinTokyoToEV(move)
 console.log('Art Road right turn – Park B1 – Shin-Tokyo – Nijubashi Building EV without JR PASS')
}
// The Park fork is independently addressable from a shared URL.
hash('parkFork');at('east',-90);at('south',0)
shinTokyoToEV(publicWalk())
at('south',26);at('east',-90);at('north',0);at('east',37);assert.equal(localAddress().place.id,'keiyoGate')
// Two independent routes close the loop via B5 without going through the EV.
hash('nijuB5');at('west',-160.5);assert(Math.abs(footY(human.x,human.z)-1.68)<.07)
at('west',-166);assert.equal(footY(human.x,human.z),0);save();thru('west','niju3')
assert.equal(human.z,100);at('west',0);at('north',-52.6);thru('east','brickWay')
at('east',-90);at('south',26);at('west',-151.5);at('north',19);thru('west','niju3')
thru('east','brickWay');at('east',-151.5);at('south',26);at('east',-90);at('north',0);at('east',47)
for(const [id,[name,x,z,yaw]] of Object.entries(routeViews)){
 const p=toSouth(name,{x,z}),expected=Object.hasOwn(offset,name)?'brickWay':name
 hash(id);assert.equal(room.id,expected);assert(abs(human.x-p.x)<.01&&abs(human.z-p.z)<.01)
 assert(abs(camYaw-yaw)<.001);assert(!isBlocked(p.x,p.z,.278));hash(shareHash())
 assert.equal(room.id,expected);assert(abs(human.x-p.x)<.01&&abs(human.z-p.z)<.01)
}
// Holding forward to the end wall, then turning left, must work even
// outside the old trigger. Also test visibility: physics can pass through
// a painted wall, so a successful walk alone is insufficient.
hash('parkLanding')
scene.updateMatrixWorld(true)
function sight(x,z,X,Z,h,H=h){
 const origin=new T.Vector3(x,h,z),direction=new T.Vector3(X-x,H-h,Z-z)
 const cast=new T.Raycaster(origin,direction.clone().normalize(),.01,direction.length())
 return cast.intersectObjects(scene.children.filter(obj=>obj!==person),true).some(hit=>{
  const mat=hit.object.material,m=Array.isArray(mat)?mat[hit.face.materialIndex]:mat
  return !m.transparent||m.opacity>.98
 })
}
assert(!sight(41,0,-85,0,1.6),'wall in Babasaki')
assert(!sight(-13.75,0,-13.75,-33.5,1.6),'wall at the Art Road junction')
// Beyond z=-33.5 the Daimyo-koji passage climbs 3.3 m on a ramp. Follow its floor at eye height.
assert(!sight(-13.75,-33.5,-13.75,-79.5,1.6,4.9),'wall on the Daimyo-koji ramp')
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
for(const [id,x,z] of [['brickWay',-92.68,-42.68],['yasudaB2',0,-2.98],['yasudaB2',0,4.62],['yasudaB2',0,-1.21],['yasudaB2',-14,0],['yasudaB2',-44,-5]]){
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
// Real movement from the station plaza, past both shops and through the
// Hibiya north/south arcade. Reuse the same collision data as render.mjs.
{
 const previous=pace
 for(const speed of [2.24,5.6]){
  pace=speed
  function advance(n){
   key.add('KeyW');for(let i=0;i<n;i++)walk(1/60);key.clear()
  }
  hash('kitteWatch');at('south',130.4);advance(95)
  assert(!room&&human.z<132.2);at('north',128);at('east',85);at('west',50)
  visit({id:'kitteWatch',x:66,z:128,yaw:PI});advance(175)
  assert(!room&&human.z<133,'obsolete door')
  for(const door of ['kitteEntry','kitte']){
   hash(door);push('W',()=>room?.id==='kitte',350)
   assert.equal(location.hash,'#kitte-lobby');save();portal();assert(!room)
   const pos=streetReturn('kitteEntry')
   assert(Math.hypot(human.x-pos.x,human.z-pos.z)<.05)
   assert(!streetBlocked(human.x,human.z,.28))
  }
  for(const x of [-3.32,3.32,-5.31,5.31]){
   const a=views.kitteEntry.yaw,d=.33+.2*abs(x)
   assert(streetBlocked(88.74+x*cos(a)+d*sin(a),134.16+x*sin(a)-d*cos(a),.278))
  }
  visit({id:'viron',x:143.6,z:275,yaw:PI})
  at('south',299);at('north',275);at('south',289.35);at('west',140);advance(120)
  assert(!room&&human.x>139&&human.x<140.15);at('east',143.6)
  visit({id:'pcm',x:91,z:365.9,yaw:PI/2});at('east',114);at('west',91)
  hash('pcm');thru('north','brickWay')
  assert.equal(localAddress().place.id,'keiyoGate')
  at('south',0);at('north',-16);save();thru('north',null);assert.equal(location.hash,'#tokia7')
  for(const d of [-5.91,0,5.91,-2.955,2.955,-11.82,11.82]){
   visit({id:'hibiyaMain',x:-221.2,z:682.935+d,yaw:PI/2});advance(310)
   assert(!room&&!streetBlocked(human.x,human.z,.278))
   if(d===0||abs(d)===5.91)assert(human.x> -213.6&&human.x< -212.6)
   else assert(human.x< -217.6)
   at('west',-221.2)
  }
  for(const direction of [1,-1]){
   hash(direction===1?'hibiyaNorth':'hibiyaSouth')
   push('W',()=>direction*(human.z-684.04)>0,1500)
   assert(!room&&abs(footY(human.x,human.z)-.482)<.01)
   assert.equal(locationName(),'日比谷ファースト オフィス入口')
   // The east-facing office is left when southbound, right when northbound.
   assert(direction*cos(camYaw)<-.99&&sin(views.hibiyaLobby.yaw)>.99)
   const active=mode
   for(mode=0;mode<=2;mode++){
    updateCamera(0,true);assert(camera.position.y<3.1&&camera.position.y>1.5)
   }
   mode=active;updateCamera(0,true)
   push('W',()=>direction*(human.z-684.04)>36.5,1500)
   assert(!room)
  }
  hash('hibiyaLobby');advance(300)
  assert(human.x> -158.5&&human.x< -157.3&&!room)
  at('west',-166)
 }
 pace=previous
}


// Full player movement around the two newly documented public approaches.
{
 const previous=pace;
 const paths=[
  [[140.3353502,307.8],[138.2205365,347]],
  [[-104.488488,415.88325],[-94.501152,416.0661],[-94.344048,407.9565]]
 ];
 for(const speed of [2.24,5.6])for(const path of paths)for(const direction of [1,-1]){
  pace=speed;
  const points=direction===1?path:[...path].reverse();
  visit({x:points[0][0],z:points[0][1],yaw:0});
  assert(!room&&Math.hypot(human.x-points[0][0],human.z-points[0][1])<.03);
  for(let i=1;i<points.length;i++){
   const [tx,tz]=points[i],dx=tx-human.x,dz=tz-human.z,d=Math.hypot(dx,dz);
   camYaw=Math.atan2(dx,-dz);updateCamera(0,true);
   push('W',()=>Math.hypot(human.x-tx,human.z-tz)<Math.max(.05,pace/120),2000);
   assert(!room&&!streetBlocked(human.x,human.z,.278)&&Math.hypot(human.x-tx,human.z-tz)<.12);
  }
  const p=snapshot(),x=human.x,z=human.z;
  restore(p);assert(!room&&Math.hypot(human.x-x,human.z-z)<.02);
 }
 pace=previous;
}


// KITTE: descend on both lanes and return through the same physical flight.
// Walk the registered JR-side opening, not a menu shortcut.
hash('kitte-lobby');at('north',8.15);at('east',4.1);push('W',()=>room?.id==='kitteB1',1200);
assert.equal(room.id,'kitteB1');save();at('south',9.9);at('west',4.3);
thru('south','brickWay');assert.equal(localAddress().place.id,'tokyoSouth');
thru('east','kitteB1');at('north',9.9);at('east',13.9);at('north',8.15);
thru('west','kitte');save();
at('west',4.1);at('south',8.3);at('west',0);thru('south',null);
hash('kitte-lobby');at('north',6.85);at('east',4.1);push('W',()=>room?.id==='kitteB1',1200);
at('east',14.3);thru('west','kitte');save();

// New Marunouchi Building: street-level walk-through, two public underground
// branches, same split escalator and return to ground.
hash('shinmaruWest');push('W',()=>room?.id==='shinmaru',200);
at('east',-12.5);thru('east',null);
hash('shinmaruEast');push('W',()=>room?.id==='shinmaru',250);
at('west',-20);at('south',-93.24);at('west',-22);
thru('west','shinmaruB1');at('west',-38);at('north',-97);
at('east',-20.8);at('south',-88);at('west',-23);at('east',-10.7);thru('east','stationNorthB1');
save();thru('west','shinmaruB1');at('west',-23);at('south',-1);
thru('south','niju3');at('south',-288);at('south',-248);at('west',165);at('south',-231);save();
at('north',-248);at('east',176.66);at('north',-288);thru('north','shinmaruB1');
at('north',-88);at('east',-20.8);at('north',-97);at('west',-38);
at('south',-93.24);at('east',-35.7);thru('east','shinmaru');save();

// North / central gate into one paid corridor; gate threshold needs an
// explicit action. South connection and all returns must walk without jumps.
hash('stationNorthDoor');push('W',()=>room?.id==='stationNorth',300);
at('east',8.05);portal();assert.equal(room.id,'stationConcourse');save();
at('east',158);at('south',-36.26);at('west',150.1);portal();assert.equal(room.id,'stationCentral');
at('west',-7);thru('west',null);
hash('stationCentralDoor');push('W',()=>room?.id==='stationCentral',320);at('east',8.12);portal();
assert.equal(room.id,'stationConcourse');at('east',158);at('south',51.5);at('west',149.5);at('south',59.5);thru('south','jrSouth');
thru('north','stationConcourse');at('north',51.5);at('east',158);at('north',-116.88);at('west',150.1);portal();assert.equal(room.id,'stationNorth');
at('west',-9);thru('west',null);
hash('stationNorthB1');at('south',-13.4);at('east',39.2);thru('south','tokyoB1');
thru('north','stationNorthB1');save();
hash('stationM12');assert(!room&&human.x>116.3);
at('west',113.5);assert(footY(human.x,human.z)<-.45);
push('W',()=>room?.id==='stationNorthB1',1200);
assert.equal(room.id,'stationNorthB1');save();
thru('east',null);assert(footY(human.x,human.z)<-3.7);
at('east',119.6);assert(!room&&Math.abs(footY(human.x,human.z)-.005)<.02);
for(const w of northExits){
 hash(w.key);assert(!room);const down=w.axis==='x'?'west':'south',up=w.axis==='x'?'east':'north';
 const q=w.at(3);at(down,w.axis==='x'?q[0]:q[1]);assert(footY(human.x,human.z)<-.6);
 thru(down,'stationNorthB1');save();thru(up,null);assert(footY(human.x,human.z)<-3.6);
 at(up,(w.axis==='x'?w.x:w.z)-w.sign*1.21);assert(!room);
}
for(const id of ['shinRoofSeats','shinRoofView','shinRoofArc']){
 hash(id);assert.equal(camera.position.y,views[id].eye);assert.equal(shareHash(),'#'+id);
 at('east',human.x+.19);updateCamera(0,true);assert(camera.position.y<3);
}


// Test actual forward input across each diagonal and stair. Only the
// starting bookmark is used for the round trip. Never assign actor position.
import {railPaths,paidWalk,kokyoWalk,hanzomonWalk,westEntry} from '${pathToFileURL(cwd+'/client/sim/rail.js')}'
for(const [id,[dest,x,z]] of Object.entries(railViews)){
 hash(id);assert.equal(room.id,dest)
 assert(hypot(x-human.x,z-human.z)<.02&&!isBlocked(x,z,.278),id)
}
for(const [x,z] of [[-208.72,-357.55],[-210.8,-353.89],[-210.83,-351.06]]){
 hash('in/tokyoOte/'+x+'/'+z+'/1.5708/0')
 assert(room.id==='tokyoOte'&&human.x<x&&human.x>=x-1.5&&abs(human.z-z)<.01)
 assert(!isBlocked(human.x,human.z,.278))
}
hash('stationNorthB1');mode=2
at('north',-159.2);at('east',41.74);
at('north',-168);at('east',90);at('south',-138.2);at('east',102);thru('east','tokyoOte')
const [jrWalk,diagWalk,mainWalk,mWalk,cWalk,iWalk]=railPaths
function railWalk(points){
 for(const [x,z] of points){
  if(hypot(x-human.x,z-human.z)<.08)continue
  const gap=hypot(x-human.x,z-human.z)
  camYaw=atan2(x-human.x,human.z-z)
  let lastY=footY(human.x,human.z)
  push('W',()=>{
   assert.equal(room?.id,'tokyoOte')
   assert(!isBlocked(human.x,human.z,.278),'rail collision '+[human.x,human.z])
   const y=footY(human.x,human.z)
   assert(abs(y-lastY)<.09);lastY=y
   return hypot(x-human.x,z-human.z)<.075
  },Math.ceil(60*(gap/pace+2)))
 }
}
railWalk(jrWalk.slice(1));railWalk(jrWalk.slice(1).reverse())
railWalk(diagWalk);save();assert.match(locationName(),/東改札/)
const mid=mainWalk.findIndex(p=>p[0]===0)
railWalk(mainWalk.slice(0,mid+1));railWalk(mWalk);save()
assert.match(locationName(),/半蔵門線|Z08/)
railWalk([...mWalk].reverse());railWalk(mainWalk.slice(mid));railWalk(cWalk);save()
assert.match(locationName(),/C11/)
// Enter via the wide lane, turn east to the Tozai platform and retrace
// the stairs. After exiting through the same lane use the public corridor.
railWalk(paidWalk.slice(0,2));assert.match(locationName(),/大手門方面改札内/)
railWalk(paidWalk.slice(2));assert.match(locationName(),/T09/);save()
railWalk(paidWalk.slice(1,-1).reverse());assert.match(locationName(),/大手門方面改札内/)
railWalk([paidWalk[0]]);assert.match(locationName(),/C11/);assert.doesNotMatch(locationName(),/改札内/)
const westWalk=mainWalk.slice(mid+1)
railWalk([...westWalk].reverse());assert.match(locationName(),/T09.*西改札/)
railWalk(westEntry);assert.match(locationName(),/T09.*西改札内/)
railWalk([...westEntry].reverse());assert.doesNotMatch(locationName(),/西改札内/)
railWalk(westWalk);assert.match(locationName(),/C11/)
console.log('C11 Ote-mon ↔ T09 via both paid stairs and public corridor PASS')
railWalk([...cWalk].reverse());assert.match(locationName(),/I09/)
// From the fare line, approach the repair counter. Walk around the
// projecting menu boards to the recessed cafe doorway, then back again.
railWalk([[-216.35,-356.5],[-214.68,-356.94],[-211.32,-358.91],[-209.74,-357.55]])
assert.match(locationName(),/ミスターミニット/)
assert(isBlocked(-209.05,-357.55,.278))
railWalk([[-211.49,-357.55],[-211.49,-352.78],[-210.95,-352.78]])
assert.match(locationName(),/ドトール/)
assert(isBlocked(-210.67,-353.86,.278)&&isBlocked(-210.61,-351.06,.278))
railWalk([[-214.19,-353.82],[-216.35,-356.5],[-213,-361]])
railWalk(iWalk);assert.match(locationName(),/行幸/)
thru('south','niju3');at('south',-384);thru('north','tokyoOte')
railWalk(iWalk.slice(0,-1).reverse())
railWalk([...mainWalk].reverse());railWalk([...diagWalk].reverse())
thru('west','stationNorthB1')
assert.equal(footY(human.x,human.z),0)
console.log('JR underground north ↔ T09 ↔ M18/Z08 and C11/I09 via B1 and B2 PASS')

// Exit Z08 once, take the branch to Sankei, return to the junction,
// and follow the long C11 concourse to the Toei gate without a scene jump.
hash('oteKokyo');mode=2
assert.match(locationName(),/皇居方面改札内/)
const turn=kokyoWalk.findIndex(([x,z])=>x===hanzomonWalk[0][0]&&z===hanzomonWalk[0][1])
assert(turn>0);assert.deepEqual(hanzomonWalk.at(-1),mWalk.at(-2))
railWalk(kokyoWalk.slice(0,turn+1))
railWalk(hanzomonWalk);railWalk([mWalk.at(-1)]);assert.match(locationName(),/サンケイ/)
railWalk([...hanzomonWalk].reverse())
railWalk(kokyoWalk.slice(turn+1));assert.match(locationName(),/C11/)
railWalk([cWalk[0],railViews.oteMitaExit.slice(1,3)]);assert.match(locationName(),/I09/)
railWalk([cWalk[0],...[...kokyoWalk].reverse()]);assert.match(locationName(),/皇居方面改札内/)
console.log('Z08 Imperial Palace ↔ Sankei and C11 ↔ I09 transfer PASS')

for(const [id,level] of Object.entries(levels)){
 hash(['maru','kitte'].includes(id)?id+'-lobby':id)
 const pos=toSouth(id,coords(level.start))
 assert.equal(room.id,Object.hasOwn(offset,id)?'brickWay':id);assert(!isBlocked(human.x,human.z,.278),id+' spawn')
 assert(abs(human.x-pos.x)<.001&&abs(human.z-pos.z)<.001)
 for(const link of level.links){
  const approach=link.manual?{x:link.x-1.8*sin(link.yaw),z:link.z+1.8*cos(link.yaw)}:link;
  const p=toSouth(id,approach);assert(!isBlocked(p.x,p.z,.278),id+' gate '+link.to)
  assert(nearbyLink(level.links,approach)?.to===link.to)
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
// The new exterior view must not shadow the existing BEAMS interior link.
hash('maruBeamsStreet');assert.equal(room,null)
assert.equal(human.x,views.maruBeamsStreet.x);assert.equal(human.z,views.maruBeamsStreet.z)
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
assert.equal(locationName(),views.club.label)
camYaw+=PI;assert.equal(locationName(),views.shinFromClub.label)
hash('shinFromClub');assert.equal(locationName(),views.shinFromClub.label)
camYaw-=PI;assert.equal(locationName(),views.club.label)
buildCity=previousCity
console.log('Marubiru B2–3F, free passages to four stations, surface doors, both Keiyo islands, camera and speed PASS')
console.log('independent navigation checks PASS')

`
try{await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64'))}catch(e){console.error(String(e.stack).replace(/data:text\/javascript;base64,[\w+/=]+/g,'walk'));process.exitCode=1}
