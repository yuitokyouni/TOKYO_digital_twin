// Deterministic decision-point renders of the original public-area models.
// No external requests; reference photos are linked only in shinmaru.md.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {shinmaruRooms} from '../../client/world/shinmaruRooms.js';
import {shinCenterZ,shinEsc} from '../../client/world/shinmaruLayout.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const out=process.argv[2]||'/tmp/shinmaru-audit';mkdirSync(out,{recursive:true});
globalThis.document={createElement:()=>{const c=createCanvas(1,1),g=c.getContext('2d'),old=g.fillText.bind(g);g.fillText=(s,...rest)=>{const f=g.font;if(/[一-龥ぁ-んァ-ヶー]/.test(s))g.font=f.replace(/px .+$/,'px "Noto Sans CJK JP"');old(s,...rest);g.font=f};return c}};
const H=Math.PI/2,poses={shinmaru:[['lift-ceiling',-71.04,-146.4,.36,.666],['east-ceiling',-16.1,-102,-H,.405],['office-ceiling',-14,-115,0,.423],['galleria',-71,shinCenterZ,0,.095],['porters',-69.6,-107.5,-1.28,.167],['bacha',-72.9,-107.2,1.27,.184],['lifts',-71,-142,0,.09],['boutiques',-71,-128,Math.PI,.105],['upper',-36.6,-94,-H,.171],['stand',-14.1,-103.5,Math.PI,.105],['east',-12.5,shinCenterZ,-H,.19],['east-near',-19,shinCenterZ,-H,.08],['arcade',-65,shinCenterZ,H,.35],['arcade-2',-44.5,shinCenterZ,-H,.32],['west',-82.5,shinCenterZ,H,.11],['west-return',-79,shinCenterZ,-H,.06],['escalator',-20.9,shinEsc.lanes[0],-H,-.19],['flight',-26.2,shinEsc.lanes[0],-H,-.25]],shinmaruB1:[['station',-10.7,-88,-H,.015],['at-cafe',-22.9,-108.3,H,.07],['south',-23,-67,Math.PI,.035],['gyoko-return',-23,-1,0,.04],['main',-43,-93.5,H,.05],['escalator',-36,shinEsc.lanes[0],H,.21],['flight',-31,shinEsc.lanes[0],H,.24],['west',-74,-116,0,.02]]};
for(const [id,level] of Object.entries(shinmaruRooms)){
 const scene=new T.Scene(),cn=createCanvas(900,506),ren=new CPU(cn,540000),cam=new T.PerspectiveCamera(70,900/506,.11,660);
 level.build(scene,()=>{});ren.setPixelRatio(1);ren.setSize(900,506);ren.capture(scene);
 for(const [name,x,z,yaw,pitch] of poses[id]){
  if(!level.contains(x,z,.278))throw Error(name+' outside modeled floor: '+x+' '+z);
  cam.position.set(x,1.65+level.floor(x,z),z);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();ren.render(scene,cam);writeFileSync(join(out,id+'-'+name+'.jpg'),cn.toBuffer('image/jpeg',92))
 }
}
