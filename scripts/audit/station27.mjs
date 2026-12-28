import {northPaths} from '../../client/sim/northPlan.js';
import './fonts.mjs';
// Dedicated station room assertions and fixed camera screenshots.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {stationRooms} from '../../client/world/stationRooms.js';
import {tokyoRooms} from '../../client/world/tokyoMetro.js';
import {jrSouthRoom} from '../../client/world/jrSouth.js';
import {nearbyLink} from '../../client/sim/links.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),original=g.fillText.bind(g);
 g.fillText=(s,...rest)=>{const f=g.font;if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=f.replace(/px .+$/,'px "Noto Sans CJK JP"');original(s,...rest);g.font=f};return c
}};
const H=Math.PI/2,PI=Math.PI;
const out=process.argv[2]||'/tmp/station27';mkdirSync(out,{recursive:true});
const poses={
 stationNorth:[['gate',0,0,H],['dome',0,0,H,1.16],['gallery',0,0,0],['exit',0,0,-H],['corner',0,0,2.356,.6]],
 stationCentral:[['entry',-7,0,H],['gate',3,0,H],['return',3,0,-H]],
 stationConcourse:[['north',151,-116.88,H],['northwest',172,-116.88,-H],['northGate',196,-116.88,H,.1],['turn',158,-111,PI],['central',151,-36.26,H],['centralSteps',197,-36.26,H,.1],['south',149.5,57,PI]],
 stationNorthB1:[['shinmaru',-1,-88,-H],['junction',7.6,-95,PI],['m12Turn',90,-138.2,H],
 ['m12Bottom',101,-143,H],['central',39.2,-16,PI],['spine',7.6,-28,PI],['west',-2.1,-102,0],
 ['m8',29.4,-124,0],['m9',-6.53,-149,0],['m10',24.45,-177.2,0],['m11',41.74,-144,H,.12],
 ['m11corner',41.74,-148.3,PI],['m11Down',44.4,-144,-H],['m10Down',24.45,-182,PI],
 ['m9Down',-6.53,-153.8,PI],['gallery',53,-168,H],['toMaru',7.6,-150,PI],['westGate',7.6,-155,0],
 ['m8Down',29.4,-130,PI],['m12Down',104.93,-143,-H],['oazo',100.5,-139,0]],
 tokyoB1:[['north',7,-21,0]],
 jrSouth:[['north',5.5,-34,0],['platforms',50,-15.2,H],['band',50,-18,H,.15],['eastGate',97.5,-19,0,.15],['centralGate',124,-19,0,.15],['corner',125,-16,H],
  ['street',138,-11,PI],['steps',138,19,PI,-.35],['walks',138,43,PI],
  ['walkback',136.14,122,0],['lower',138,254,PI,-.38],['approach',138,273,PI]]
};
const all={...stationRooms,...tokyoRooms,jrSouth:jrSouthRoom},blocksById={};
for(const [id,points] of Object.entries(poses)){
 const room=all[id],blocks=[];blocksById[id]=blocks;
 const scene=new T.Scene();room.build(scene,(x,z,w,d)=>blocks.push({x,z,w:w*.5,d:d*.5}));
 const can=createCanvas(1120,630),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,1120/630,.11,660);
 ren.setPixelRatio(1);ren.setSize(1120,630);ren.capture(scene);
 for(const [name,x,z,yaw,elev=0] of points){
  assert(room.contains(x,z,.278),id+' '+name+' camera in wall');
  cam.position.set(x,(room.floor?.(x,z)||0)+1.65,z);
  cam.rotation.set(elev,-yaw,0,'YXZ');cam.updateMatrixWorld();
  ren.render(scene,cam);writeFileSync(join(out,id+'-'+name+'.jpg'),can.toBuffer('image/jpeg',90))
 }
}
const blocked=(room,x,z,r=.278)=>!all[room].contains(x,z,r)||blocksById[room].some(b=>Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r);
function walk(id,pts){
 for(let k=1;k<pts.length;k++){
  const [x,z]=pts[k-1],[X,Z]=pts[k],n=Math.ceil(Math.hypot(X-x,Z-z)*15);
  for(let j=0;j<=n;j++)assert(!blocked(id,x+(X-x)*j/n,z+(Z-z)*j/n),id+' collision at '+[x+(X-x)*j/n,z+(Z-z)*j/n])
 }
}
walk('stationNorth',[[-9,0],[0,0],[8.6,0]]);
walk('stationCentral',[[-8,0],[8.8,0]]);
walk('stationConcourse',[[151,-116.88],[158,-116.88],[158,-36.26],[150.5,-36.26],[158,-36.26],[158,51.5],[149.5,51.5],[149.5,59.9]]);
for(const pts of northPaths)walk('stationNorthB1',pts);
walk('tokyoB1',[[7,-23],[7,-25.29]]);
walk('jrSouth',[[5.5,-36],[5.5,-38.4]]);
for(const [id,room] of Object.entries(stationRooms))for(const link of room.links){
 if(!all[link.to])continue;
 const [x,z]=link.arrive;
 assert(!blocked(link.to,x,z),id+' → '+link.to+' arrival is blocked');
 const X=link.x-.2*Math.sin(link.yaw),Z=link.z+.2*Math.cos(link.yaw);
 assert(nearbyLink(room.links,{x:X,z:Z},{x:link.x+.07*Math.sin(link.yaw),z:link.z-.07*Math.cos(link.yaw)})===link,id+' → '+link.to+' trigger');
}
assert(stationRooms.stationNorthB1.floor(115.5,-143)>3.5);
assert(stationRooms.stationNorth.links.every(p=>p.to!=='tokyoB1'));
console.log('Station doors, 1F paid passage, B1 M9 and M12, floor and reciprocal routes passed. Images '+out);
