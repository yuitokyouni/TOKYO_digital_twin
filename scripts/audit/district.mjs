// First-person reference views for junctions and sightlines; no account or network.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {concourse,disposeHall} from '../../client/world/underground.js';
import {indoorMap} from '../../client/ui/indoorMap.js';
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
indoorMap(plan,{metro:true},{x:0,z:-288},Math.PI/2);
writeFileSync(join(out,'route-map.jpg'),plan.toBuffer('image/jpeg',93));
const W=1024,H=576,pi=Math.PI;
const views=[...['niju7','gyoko','otemachiMita','hibiyaMita','yurakuchoY'].map(id=>[id,...undergroundViews[id].slice(1)]),
 ['otemachiTurn',0,-269,0],['oldEnd',1,38,pi],['hibiyaTurn',0,316,pi],['stationLink',220,-288,pi/2],['art',70,-288,.81],['galleryWest',16,-288,-pi/2,-.18]];
for(const [build,poses] of [[concourse,views],[tokyoRooms.tokyoB1.build,[['metroToGallery',-7,-18,-pi/2],['metroTurn',-8,-6,0]]]]){
 const scene=new T.Scene(),can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,W/H,.11,660);
 build(scene,()=>{});ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [name,x,z,yaw,elevation=0] of poses){
  cam.position.set(x,1.65+(build===concourse?b1Floor(x,z):0),z);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
  ren.render(scene,cam);writeFileSync(join(out,name+'.jpg'),can.toBuffer('image/jpeg',91))
 }
 disposeHall(scene)
}
