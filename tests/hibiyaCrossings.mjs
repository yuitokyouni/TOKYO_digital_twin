// A routing branch is not sufficient evidence of a zebra across Hibiya-dori.
import assert from 'node:assert/strict';
import {Scene} from '../client/lib/three.js';
import {traffic} from '../client/sim/realTraffic.js';
import {nodes,onMedian,onRoad,onPaving} from '../client/world/realLayout.js';
import {crossableArm,crossings,signalSites} from '../client/world/signalLayout.js';

const bars=crossings(),heads=signalSites(bars);
const tees=[
 [-216.8,118.2], // Mitsubishi Corp / Marunouchi 2nd
 [-219.2,239.2], // Kishimoto / Marunouchi 3rd
 [-230.8,637.8],
 [-213.2,-498.8] // Short spur below the minimum length for generated paint
];
for(const [x,z] of tees){
 const joint=nodes.find(n=>n.x===x&&n.z===z);
 assert.equal(joint.next.length,3);
 for(const [other,len] of joint.next){
  const dz=(other.z-z)/len;
  assert.equal(crossableArm(joint,dz),other.x>x+5,'wrong crossing arm at '+z)
 }
 const nearby=c=>Math.abs(c.x-x)<19&&Math.abs(c.z-z)<16;
 const across=bars.filter(nearby);
 assert(!heads.some(c=>nearby(c)&&Math.abs(c.v)>.98),'orphan stop line and signal at '+z);
 if(z<0){assert.equal(across.length,0);continue}
 assert.equal(across.length,1,'retain only the side-street crossing at '+z);
 const [c]=across;
 assert(c.u>.98&&c.stripes.length>=9);
 for(const [a,b] of c.stripes)assert(onRoad(a,b)&&!onMedian(a,b));
 // Each end must lead to an actual sidewalk with room for the walker.
 for(const side of [-1,1])for(const offset of [-1,0,1]){
  const d=side*(c.radius+.44),a=c.x-c.v*d+c.u*offset,b=c.z+c.u*d+c.v*offset;
  assert(onPaving(a,b)&&!onRoad(a,b)&&!onMedian(a,b),'missing landing '+[a,b])
 }
 assert.equal(heads.filter(h=>h.x===c.x&&h.z===c.z).length,1,'missing side-street signal at '+z)
}

// Elsewhere keep the real paired crossings as well as the two full-width
// crossings by Wadakura. No single half-span may terminate on a grass strip.
const avenue=bars.filter(c=>c.x< -209&&c.x> -254&&c.z> -800&&c.z<730&&Math.abs(c.v)>.98);
assert.equal(avenue.filter(c=>c.arm?.startsWith('wadakura')).length,2);
for(const z of [-747,-405,20,359,429,505,534]){
 const pair=avenue.filter(c=>Math.abs(c.z-z)<3);
 assert.equal(pair.length,2,'lost a divided crossing at '+z);
 assert(Math.abs(pair[0].x-pair[1].x)>10)
}
for(const c of avenue)assert(c.width||avenue.some(p=>p!==c&&Math.abs(p.z-c.z)<3&&Math.abs(p.x-c.x)<18));

// The two through lanes have independent paths. Neither should wait on
// invisible signals. Turning traffic at the remaining junctions still stops.
const life=traffic(new Scene(),[],{trafficScale:.01,pedestrians:0});
for(const rt of new Set(life.cars.map(car=>car.rt)))for(const stop of rt.stops){
 const {x,z}=rt.sample(stop.s,{});
 if(x< -210&&x> -243)assert(z<90||z>265,'ghost light at '+[x,z])
}
console.log('Hibiya-dori: four median-side T junctions, three side-street crossings, seven paired junction arms and two full crossings passed.');
