// Compare the registered *model* at doors and branches. This cannot
// certify the survey accuracy of a diagram or real-world availability.
import assert from 'node:assert/strict';
import {buildings,contains} from '../client/world/realLayout.js';
import {district} from '../client/world/southDistrict.js';
import {art,jr,toSouth,fromSouth,stores} from '../client/world/southFrame.js';
import {yasudaWing,fromYasuda} from '../client/world/yasudaLink.js';
import {metroExits} from '../client/world/nijubashi.js';
import {keiyoRooms} from '../client/world/keiyo.js';
import {tokyoRooms} from '../client/world/tokyoMetro.js';
import {b5,streetLinks,passageLinks} from '../client/sim/links.js';
import {roomLimit} from '../client/sim/access.js';
import {grid,paths,samples,mapPosition} from '../client/sim/undergroundAtlas.js';
import {sheet} from '../client/ui/parkMap.js';
import {kitteRooms} from '../client/world/kitteFloors.js';
import {shinmaruRooms} from '../client/world/shinmaruRooms.js';
import {stationRooms} from '../client/world/stationRooms.js';
import './hibiya.mjs';

const check=(a,b,tol=.00001)=>assert(Math.hypot(a[0]-b[0],a[1]-b[1])<tol,JSON.stringify({a,b}));
const B='brickWay',M='niju3',T='tokyoB1',F='forumB1',K='keiyoGate';
const floor={[B]:district.contains,[M]:(x,z)=>!roomLimit(true,x,z,0),
 [T]:tokyoRooms.tokyoB1.contains,[F]:keiyoRooms.forumB1.contains,kitteB1:kitteRooms.kitteB1.contains,shinmaruB1:shinmaruRooms.shinmaruB1.contains,stationNorthB1:stationRooms.stationNorthB1.contains};
let count=0;
for(const path of paths){
 const [id]=path;
 let previous;
 for(const [x,z] of samples(path)){
  assert(floor[id](x,z),[id,x,z].join(' '));
  const pos=grid(id,x,z);
  if(id===B){
   const a=fromSouth({x,z});
   check(grid(a.id,a.point.x,a.point.z),pos);
  }
  for(const zoom of [0,1,2]){
   const {here,xy}=sheet(id,x,z,zoom);
   check(here,xy(pos));
   const [u,v]=here;
   assert(u>=31&&u<=719&&v>=131&&v<=830,JSON.stringify({id,x,z,u,v,zoom}));
   if(!zoom){
    if(previous)check(here,previous,22);
    previous=here
   }
  }
  count++
 }
}
const at=(id,p)=>grid(id,p.x,p.z);
const street=key=>streetLinks.find(p=>p.key===key);
const link=(id,to)=>({...tokyoRooms,...keiyoRooms,tokyoSouth:district})[id].links.find(p=>p.to===to);
const via=to=>passageLinks.find(p=>p.to===to);
check(at(B,b5.building),at(M,b5.metro));
check(at(B,fromYasuda(yasudaWing.link)),at(M,via('yasudaB2')));
check(at(F,link(F,K)),at(K,link(K,F)));
check(at(M,via(T)),at(T,link(T,'maruB1')));
check(grid(M,222.8,-288),at(T,link(T,'niju7')));
check(at(T,link(T,'tokyoSouth')),at(B,link('tokyoSouth',T)));
for(const [id,key] of [[F,'forumSteps'],[K,'tokia7'],[M,'maruDown'],[M,'maruStairs']]){
 const {x,z}=street(key);
 check(at(id,id===M?via(key):link(id,key)),[x,z])
}
for(const e of metroExits)check(grid(e.id,8,e.id==='niju3'?-47.9:47.9),[e.x,e.z]);
const [gateX,gateZ]=grid(K,jr.gate,0),[forkX,forkZ]=grid(B,art.x,0),[hallX]=grid(K,jr.axis,0);
assert(gateX>hallX&&hallX>forkX&&gateZ===forkZ);
assert(at(F,link(F,K))[1]>gateZ&&at(K,link(K,'tokia7'))[1]<gateZ);
// New rooms: tie the public doors and orientation to the same street frame.
for(const [a,x,z,b,u,v,tol] of [
 ['kitteB1',4.3,11.6,'tokyoSouth',9.6,42,.001],
 ['shinmaruB1',-23,.543,M,176.66,-294.4,.001],
 ['shinmaruB1',-10.05,-88,'stationNorthB1',-10.05,-88,.001],
 ['stationNorthB1',39.2,-10.1,T,7,-25.4,.001],
 ['stationNorth',9.22,0,'stationConcourse',148.3,-116.88,.001],
 ['stationCentral',9.4,0,'stationConcourse',148.3,-36.26,.001],
 ['stationConcourse',149.5,60.38,'jrSouth',5.5,-38.5,.001]
])check(grid(a,x,z),grid(b,u,v),tol);
for(const [id,x,z,key] of [['stationNorth',-10.62,0,'stationNorthDoor'],['stationCentral',-8.75,0,'stationCentralDoor']]){
 const p=street(key);check(grid(id,x,z),[p.x,p.z])
}
const door=toSouth('tokyoSouth',{x:-art.half,z:art.door});
assert(door.x===-18&&door.z===-28);
assert(district.contains(door.x,door.z,.28));
assert(stores.coffee[1]<-28&&stores.law[1]<-20&&stores.sushi[1]<-20);
assert(stores.law[0]>stores.sushi[0]&&stores.sushi[0]>-90);
for(const [id,x,z,feature] of [
 [M,154,-230,'a98349a1'],['yasudaB2',-37,0,'5448beba'],
 ...Object.values(stores).map(([x,z])=>[B,x,z,'66be0e64']),
 [B,-134,26,'39bebf14'],[B,-90,26,'dc9a2856']
]){
 const p=grid(id,x,z);
 assert(buildings.some(b=>b.id.startsWith('bldg_'+feature)&&contains(b.p,...p)),JSON.stringify({id,x,z,p,feature}))
}
// Face along a schematic bend and check both directions from independent samples.
for(let z=-130;z< -4;z+=.25){
 const yaw=mapPosition({id:B},{x:art.x,z},0).yaw;
 const [x1,y1]=grid(B,art.x,z-.1),[x2,y2]=grid(B,art.x,z+.1);
 assert(Math.abs(yaw-Math.atan2(x1-x2,y2-y1))<.1)
}
for(let z=-399;z<449.9;z+=.2){
 const here=sheet(M,0,z,0).here;
 check(here,sheet(M,0,z+.2,0).here,2.3)
}
console.log('Underground plan passed:',count,'route samples × 3 scales, floor masks, registered doors, bearings and 5 PLATEAU buildings');
