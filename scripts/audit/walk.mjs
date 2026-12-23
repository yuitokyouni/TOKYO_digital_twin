// Run the same movement, URL and save code as the browser in a mock DOM.
// First produce the current obstacles with render.mjs --routes.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const cwd=process.cwd(),require=createRequire(cwd+'/scripts/audit/render.mjs')
const {createCanvas}=require('@napi-rs/canvas')
const elements={screen:Object.assign(createCanvas(320,180),{clientWidth:320,clientHeight:180})}
globalThis.document={createElement:()=>createCanvas(1,1),getElementById:id=>(elements[id]??={classList:{add(){},remove(){}},style:{},lastElementChild:{}})}
globalThis.HTMLElement=class{}
globalThis.matchMedia=()=>({matches:false})
globalThis.devicePixelRatio=1
globalThis.location=new URL('https://example.com/#niju3')
globalThis.history={replaceState(o,t,url){globalThis.location=url}}
globalThis.__blocks=JSON.parse(readFileSync(process.argv[2]))
let app=readFileSync('client/game.js','utf8').split('\ninit().catch')[0].replaceAll("from './","from '"+pathToFileURL(cwd+'/client/')+'')
app+=`
import assert from 'node:assert/strict'
scene=new T.Scene();camera=new T.PerspectiveCamera(57,1,.11,660)
sun=new T.DirectionalLight(0xfff1d4,2.1)
streets={update(){}}
renderer=new CPU(canvas)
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
 push('W',()=>human.z< -5.8,500)
 push('S',()=>!room,600)
 assert.equal(location.hash,'#maru'); assert.equal(human.x,doors.maru.x)
}
for(let id of ['niju1','niju3','maru']){
 hash(id+'-lobby');assert.equal(room.id,id);portal();assert.equal(location.hash,'#'+id)
}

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
 look(side);push('W',()=>id?room?.id===id:!room,260)
 assert(!isBlocked(human.x,human.z,.278))
}
function save(){
 const p=snapshot();restore(p);assert.equal(room.id,p.room);assert.equal(human.x,p.walk.x);assert.equal(human.z,p.walk.z)
}
for(const [id,[,x,z]] of Object.entries(undergroundViews)){
 hash(id);assert.equal(human.x,x);assert.equal(human.z,z);assert(!isBlocked(x,z,.278))
}
hash('niju3')
thru('north','niju3')
at('north',-225)
at('east',7)
assert(footY(human.x,human.z)>1&&footY(human.x,human.z)<2)
save()
at('east',14);at('north',-230)
at('east',22);save()
at('east',142);save()
at('east',167);assert(!$('doorAction').hidden)
thru('east','maru')
assert(abs(human.x+10.62)<.02)
assert.equal(location.hash,'#maru-lobby')
thru('west','niju3')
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
console.log('independent navigation checks PASS')

`
await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64'))
