import {walkEye} from '../../client/sim/perspective.js';
// First-person reference views for junctions and sightlines; no account or network.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {concourse,disposeHall} from '../../client/world/underground.js';
import {indoorMap} from '../../client/ui/indoorMap.js';
import {hibRender} from '../../client/sim/hibiyaFrame.js';
import {b1Floor,undergroundViews} from '../../client/sim/access.js';
import {tokyoRooms} from '../../client/world/tokyoMetro.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/tokyo-district';
mkdirSync(out,{recursive:true});
globalThis.document={createElement:()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),original=g.fillText.bind(g);
 g.fillText=(s,...rest)=>{
  const f=g.font;
  if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=f.replace(/px .+$/,'px "Noto Sans CJK JP"');
  original(s,...rest);g.font=f
 };
 return c
}};
const plan=createCanvas(750,950);
const room={id:'niju3',metro:true};
indoorMap(plan,room,{x:0,z:-288},Math.PI/2);
writeFileSync(join(out,'route-map.jpg'),plan.toBuffer('image/jpeg',93));
const W=1024,H=576,pi=Math.PI;
for(const zoom of [0,1,2]){
 indoorMap(plan,room,{x:0,z:336},-pi/2,zoom);
 writeFileSync(join(out,'crossing-map-'+zoom+'.jpg'),plan.toBuffer('image/jpeg',93))
}
// Fixed poses in both v34 and the new room. Named views move with the
// entrances and cannot on their own show a before/after comparison.
for(const [id,x,z,yaw] of [['east',291,341.5,-pi/2],['middle',140,332,pi/2]]){
 indoorMap(plan,room,{x,z},yaw,1);
 writeFileSync(join(out,'y18-map-'+id+'.jpg'),plan.toBuffer('image/jpeg',93))
}
const crossing=[
 ['towardsHibiya',0,327,pi],['towardsC10',0,345,0],
 ['westFront',0,336,-pi/2],['eastFront',0,336,pi/2],
 ['westNear',-2.25,336,-pi/2],['eastNear',2.25,336,pi/2],
 ['acrossY18',8,336,-pi/2],['westOblique',0,331,-2.04],['eastOblique',0,331,2.04]
];
const named=['yurakuchoLeft','yurakuchoStairs','yurakuchoCentral','yurakuchoJR','niju7','gyoko','otemachiMita','hibiyaMita','yurakuchoY','fromY18','mitaCrossing','mitaPark','hibiyaFork','hibiyaH08','hibiyaC09'];
const views=[...named.filter(id=>undergroundViews[id]).map(id=>[id,...undergroundViews[id].slice(1)]),
 ...crossing,
 ['y18Before',3,336,pi/2],['y18Side',15,332,-pi/2],['y18Office',31,332,pi/2+.2],
 ['y18Elevator',78,337,pi],['y18Up',207,340,-pi/2,.13],['y18Down',192,340,pi/2,-.16],
 ['y18Near',287,341.5,-pi/2],['y18Left',293,347,-pi/2],['y18Return',277,347,pi/2],['y18Angle',291,347,-.91],
 ['parkMita',0,380,-pi/2],['towardsH08',0,450,pi/2],['H08Stair',11,462,pi,-.33],
 ['H08',11,476,-pi/2],['H08Return',11,475,0,.20],
 ['C09Approach',0,454,pi+.34],['C09Turn',0,459,2.03],
 ['C09Stair',0,462,pi+.375,-.29],['C09Underpass',0,476,pi+.375],
 ['C09',-2.2,517,-pi/2],['C09Bypass',-3.5,511,pi+.37],
 ['C09Return',0,493,0,-.24],
 ['otemachiTurn',0,-269,0],['oldEnd',1,38,pi],['fromC10',0,316,pi],['stationLink',220,-288,pi/2],['art',70,-288,.81],['galleryWest',16,-288,-pi/2,-.18]];
for(const [build,poses] of [[concourse,views],[tokyoRooms.tokyoB1.build,[['metroToGallery',-7,-18,-pi/2],['metroTurn',-8,-6,0]]]]){
 const scene=new T.Scene(),can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,W/H,.11,660);
 build(scene,()=>{});ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [name,x,z,yaw,elevation=0] of poses){
  const [u,v]=build===concourse?hibRender(x,z):[x,z];
  cam.position.set(u,walkEye+(build===concourse?b1Floor(x,z):0),v);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
  ren.render(scene,cam);writeFileSync(join(out,name+'.jpg'),can.toBuffer('image/jpeg',91))
 }
 disposeHall(scene)
}
