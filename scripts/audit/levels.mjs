// Fixed views at the decision points for both station routes. No web requests.
import {createRequire} from 'node:module';
import './fonts.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {disposeHall} from '../../client/world/underground.js';
import {southRoom} from '../../client/world/southPassage.js';
import {jrSouthRoom} from '../../client/world/jrSouth.js';
import {domeRoom} from '../../client/world/southDome.js';
import {district as brickWay,toSouth,stackStation} from '../../client/world/southDistrict.js';
import {routeViews as parkViews} from '../../client/world/brickWay.js';
import {oazoViews} from '../../client/world/oazoLayout.js';
import {villageRooms,villageViews} from '../../client/world/villageLevels.js';
import {granstaRooms,granstaViews} from '../../client/world/granstaLevels.js';
const routeViews={...parkViews,...oazoViews,...villageViews,...granstaViews};
import {yasudaWing} from '../../client/world/yasudaLink.js';
import {keiyoRooms} from '../../client/world/keiyo.js';
import {tokyoRooms} from '../../client/world/tokyoMetro.js';
import {mapPosition,mapped} from '../../client/sim/undergroundAtlas.js';
import {sheet} from '../../client/ui/parkMap.js';
import {indoorMap,hasPlan} from '../../client/ui/indoorMap.js';
import {maruRooms} from '../../client/world/marucube.js';
import {kitteRooms} from '../../client/world/kitteFloors.js';
import {shinmaruRooms} from '../../client/world/shinmaruRooms.js';
import {oazoRooms} from '../../client/world/oazo.js';
import {stationRooms} from '../../client/world/stationRooms.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/indoor-audit';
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
const W=1120,H=630,positions=[];
const PI=Math.PI,Hpi=PI/2;
const poses={
 keiyoB3:[['west',-4,0,-Hpi,.04],['length',-3.5,-5.25,Hpi],['island',-4,9.6,Hpi,-.19],['upper',-14,1.99,-Hpi,.17]],
 keiyoB4:[['north',-68,-10,-Hpi,.1],['mid',-8,-12,Hpi,.07]],

 keiyoGate:[['forum',-14,1.1,PI,.066],['turn',-10.9,1.25,-2.69,.045],['paid',-.5,0,-Hpi]],
 brickWay:[['parkReturn',-90,-6.4,0,.24],['nijuTurn',-143,26,-Hpi,.019],['nijuStair',-113.5,26,-Hpi,.2],
  ['nijuReturn',-100,26,Hpi,.06],['babaReturn',-90,4,0,0],['atSign',-90,-44.48,-Hpi,-.04],['b2ahead',-90,-39.8,0,-.14],['b2left',-90,-42,-1.24,-.07],
  ['b2stairs',-92.68,-40.3,-.47,-.13],['b2outer',-87.32,-39.8,-.66,-.13],['b2return',-91.1,-43.3,2.87,.13],
  ['exit12',-20,-28,-Hpi],['coffee',-46.9,-26.44,-.64],['dogleg',-56,-28,PI],['lawson',-65,-18.1,0],['food',-69,-20,-Hpi],['right',-82,-20,-1.21],['stairs',-90,-22,0],['dining',-86,-20,Hpi],['baba',-90,-2,0],['annex',-90,-16,0],['turn',-82,0,-Hpi]],
 yasudaB2:[['left',2.7,0,-Hpi],['door',-8,0,-Hpi],['hall',-25,0,-Hpi],['elevators',-46,0,PI],['food',-46,1.2,0],['toJR',-65,0,Hpi],['toC10',-62,0,-Hpi,-.02],['escalator',-57.5,1,2.8,.05],['escalatorUp',-62,4.1,Hpi,.2],['liftWall',-50.5,2.4,1.25]],
 jrSouth:[['south',16,-15.2,Hpi],['board',10,-8,0],['A',4.3,-35,Hpi],['B',25,-14,0],['D',46,-14,0],['stairs',26,-23,0,.16],['gate',7,0,-Hpi]],
 southDome:[['ceiling',0,0,Hpi,1.16],['exit',0,0,-Hpi],['stair',-9,0,-Hpi,-.14],['tickets',-1,1,.785,.08],['plaque',2.6,-2.6,.785,-.12],['corner',0,0,1.178,.95]],
 tokyoSouth:[['kitteTurn',0,42,Hpi],['kitteOpening',8.4,42,-Hpi],['stairs',0,24,Hpi],['link',0,35,PI],['down',0,55,PI,-.34],['artNorth',0,126,0],['turn',0,125,PI],['wheel',-.8,15,Hpi],['return',0,27,0]],
 tokyoB1:[['gyoko',-6.45,-18,-Hpi],['link',-8,-20,PI],['south',33.75,2,PI],['metro',-7,-12,Hpi]],
 maru:[['beams',0,-4.5,1.98,.035],['stair',9,-3,PI,-.3],['inside',0,13,2.95],['office',9,15.5,Hpi],['rear',4,19,PI,.17],['b1',5,36,Hpi,-.16],['south',-10.95,-8.45,Hpi],['west',7,-9,PI],['rise',-8.2,-10.47,PI,.38]],
 maruF2:[['landing',-8.2,6.6,Hpi,.16],['return',-8.2,6.6,0,-.26]],
 maruB2:[['stairs',0,2,0,.12]],
 maru3:[['balcony',-8.2,8.1,.51,-.45]]
};
for(const [name,[key,...pose]] of Object.entries(routeViews))(poses[key]??=[]).push([name,...pose]);
// The landing and the hall are one walkable scene. Audit both sides even
// when called with only the legacy B2 identifier.
poses.brickWay.push(...poses.yasudaB2.map(([name,x,z,...angles])=>['yasuda-'+name,x+yasudaWing.x,z+yasudaWing.z,...angles]));
for(const [id,level] of Object.entries({...oazoRooms,brickWay,jrSouth:jrSouthRoom,tokyoSouth:southRoom,southDome:domeRoom,...tokyoRooms,...keiyoRooms,...maruRooms,...kitteRooms,...shinmaruRooms,...stationRooms,...villageRooms,...granstaRooms})){
 if(process.argv[3]&&!process.argv.slice(3).includes(id)&&!(id==='brickWay'&&process.argv.includes('yasudaB2')))continue;
 const scene=new T.Scene(),can=createCanvas(W,H),ren=new CPU(can,540000),cam=new T.PerspectiveCamera(70,W/H,.11,660);
 const actual=['tokyoSouth','keiyoGate'].includes(id)?brickWay:level;
 if(['brickWay','keiyoB3','keiyoB4'].includes(actual===brickWay?'brickWay':id))stackStation(scene)(actual===brickWay?'brickWay':id);
 else actual.build(scene,()=>{});
 ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [name,x,z,yaw,elevation=0] of [['start',...level.start],...poses[id]||[]]){
  const at=toSouth(id,{x,z});
  cam.position.set(at.x,1.65+(actual.floor?.(at.x,at.z)||0),at.z);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
  const image=id+'-'+name+'.jpg',projected=mapPosition({id},{x,z},yaw);
  positions.push({
   image,room:id,local:{x,z,yaw,elevation},camera:{x:at.x,y:cam.position.y,z:at.z,verticalFov:cam.fov},
   street:projected,marker:projected&&mapped(id)?[0,1,2].map(zoom=>sheet(id,x,z,zoom).here):null
  });
  ren.render(scene,cam);writeFileSync(join(out,image),can.toBuffer('image/jpeg',90))
 }
 if(hasPlan({id})){
  const map=createCanvas(750,950);
  indoorMap(map,{id,level},{x:level.start[0],z:level.start[1]},level.start[2]);
  writeFileSync(join(out,id+'-map.jpg'),map.toBuffer('image/jpeg',93))
 }
 disposeHall(scene)
}

// Use the JPEG as the key. A null street or marker denotes an unregistered
// plan, never (0,0). Marker order is normal, close, whole on 750 x 950.
writeFileSync(join(out,'positions.json'),JSON.stringify(positions,null,2)+'\n');
