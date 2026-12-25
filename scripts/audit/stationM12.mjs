// Geometry, height continuity, and transition tests for the M12 excavation.
import assert from 'node:assert/strict';
import * as T from '../../client/lib/three.js';
import {createRequire} from 'node:module';
import {m12Cut,m12StreetY,m12StreetBlocked,m12Rise,buildM12Street} from '../../client/world/stationM12.js';
import {cutGround} from '../../client/world/cutGround.js';
import {stationRooms} from '../../client/world/stationRooms.js';
import {streetLinks,streetReturn,nearbyLink} from '../../client/sim/links.js';
import {inside,onRoad,outside} from '../../client/world/realLayout.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>createCanvas(1,1)};
const H=Math.PI/2, close=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`);
const scene=new T.Scene(),blocks=[];
buildM12Street(scene,(x,z,w,d)=>blocks.push({x,z,w:w*.5,d:d*.5}));
const blocked=(x,z,r=.278)=>inside(x,z,r)||outside(x,z,r)||m12StreetBlocked(x,z,r)||blocks.some(b=>Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r);
const entry=streetLinks.find(p=>p.key==='stationM12');
const exit=stationRooms.stationNorthB1.links.find(p=>p.to==='stationM12');
const back=streetReturn('stationM12');
assert.equal(entry.yaw,-H);assert.equal(exit.yaw,H);
assert.equal(back.yaw,-H);assert(!blocked(back.x,back.z));assert(entry.x<106.05);
close(m12StreetY(entry.x,entry.z),-.0-3.795);
close(m12StreetY(116.3,-143),.005);
close(m12StreetY(110.9,-143),-1.895);
close(m12StreetY(105.75,-143),-3.795);
// Sample each travel direction with the same radius as runtime walking.
// A transfer occurs only crossing the lower threshold; side rails reject x/z.
for(let i=0;i<=148;i++){
 const x=back.x+i*(119.6-back.x)/148;assert(!blocked(x,-143));assert(!onRoad(x,-143));
}
for(let x=105.25;x<116.25;x+=.2){
 assert(!blocked(x,-143));
 assert(blocked(x,-143-1.56));assert(blocked(x,-143+1.56));
 const y=m12StreetY(x,-143);assert(y!==null);assert(y>=-3.795-1e-5&&y<=.005+1e-5);
 const relative=stationRooms.stationNorthB1.floor(x,-143);close(relative,m12Rise(x));close(relative,y+3.795)
}
assert(nearbyLink(streetLinks,{x:entry.x+.2,z:entry.z},{x:entry.x-.09,z:entry.z})===entry);
assert(nearbyLink(stationRooms.stationNorthB1.links,{x:exit.x-.2,z:exit.z},{x:exit.x+.09,z:exit.z})===exit);
assert(stationRooms.stationNorthB1.contains(entry.arrive[0],entry.arrive[1],.278));
// Test the exact x-axis cut in the same triangulation code used by realStreets.
const land=new T.PlaneGeometry(34,25).rotateX(-H).translate(111,0,-143);
cutGround(land,[m12Cut]);
const mesh=new T.Mesh(land,new T.MeshBasicMaterial({side:T.DoubleSide}));
mesh.updateMatrixWorld();
const cast=(x,z)=>new T.Raycaster(new T.Vector3(x,4,z),new T.Vector3(0,-1,0)).intersectObject(mesh).length;
for(let x=105.2;x<116.2;x+=.37)for(let z=-144.45;z<-141.5;z+=.26)assert.equal(cast(x,z),0);
assert(cast(116.6,-143)>0);assert(cast(110,-141.2)>0);assert(cast(104.5,-143)>0);
// No gap or projection across the 24 step surface at either landing.
for(let x=105;x<=116.3;x+=.035){const y=m12StreetY(x,-143),y2=m12StreetY(x+.01,-143);if(y2!==null)assert(y2>=y-1e-7&&y2-y<.007)}
console.log('M12 x-axis excavation, monotone continuous stair profile, side collision, reciprocal lower portal passed.');
