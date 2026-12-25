// Render reproducible street-level evidence without browser flags, people,
// seasonal comparisons or traffic. Pass --source <other checkout> for baseline.
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync,mkdirSync,readFileSync,existsSync} from 'node:fs';
import {views,streetView} from '../../client/world/walkViews.js';
const args=process.argv.slice(2);
function opt(flag,value){const k=args.indexOf(flag);if(k<0)return value;return args.splice(k,2)[1]}
const out=resolve(opt('--out','/tmp/tokyo-audit')),src=resolve(opt('--source','.'));
const check=args.includes('--routes');if(check)args.splice(args.indexOf('--routes'),1);
const manifest=opt('--views',null),extra=manifest?JSON.parse(readFileSync(manifest,'utf8')):{};
const shots={...views,...extra};
const only=args.length?args:['club','clubdoor','meiji','nakadori','station','taxi'];
// Fixed vehicle poses supplement the rear three-quarter view. 'taxi' in
// the walker itself is a street viewpoint with normal, moving traffic.
const vehicle=id=>/^(taxi|km)(Front|Side|Rear)?$/.test(id);
const vehicleAngle=id=>id.endsWith('Front')?2.56:id.endsWith('Side')?Math.PI/2:id.endsWith('Rear')?.08:1;
for(const id of only)if(!/^[a-zA-Z0-9_-]+$/.test(id)||!(Object.hasOwn(shots,id)||vehicle(id)))throw Error('Unknown view '+id);
const require=createRequire(import.meta.url);
const {createCanvas}=require('@napi-rs/canvas');
globalThis.document={createElement(){
 const c=createCanvas(1,1),g=c.getContext('2d');
 for(const k of ['measureText','fillText','strokeText']){
  const orig=g[k].bind(g);g[k]=(s,...params)=>{
   const f=g.font;
   if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=f.replace(/px .+$/,t=>t.includes('Mincho')||/[, ]serif$/.test(t)?'px "Noto Serif CJK JP"':'px "Noto Sans CJK JP"');
   const r=orig(s,...params);g.font=f;return r
  }
 }
 return c
}};
const load=p=>import(pathToFileURL(join(src,'client',p+'.js')));
const T=await load('lib/three'),{CPU}=await load('render/cpu'),{realCity}=await load('world/realCity'),{landmarks}=await load('world/landmark'),{avenue}=await load('world/avenue'),{realStreets}=await load('world/realStreets'),{villageMotion}=await load('world/villageEntry'),{makeCar}=await load('world/models');
const scene=new T.Scene(),root=new T.Group(),blocks=[];
const add=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
const W=1280,H=720,can=createCanvas(W,H),ren=new CPU(can,270000),cam=new T.PerspectiveCamera(57,W/H,.11,660);
mkdirSync(out,{recursive:true});ren.setPixelRatio(1);ren.setSize(W,H);
let street,motion;
if(check||only.some(id=>!vehicle(id))){
 realCity(root,add,true);scene.add(root);landmarks(scene,add,true);
 street=avenue(scene,add,true,realStreets,blocks);ren.capture(scene);motion=villageMotion(scene)
}else ren.capture(scene);
if(check){
 (await import('./routes.mjs')).checkRoutes(blocks,await load('world/realLayout'));
 writeFileSync(join(out,'blocks.json'),JSON.stringify(blocks));
}
const records=[],layout=await load('world/realLayout');
for(const id of only){
 const car=vehicle(id);
 const spec=car?{x:-105,z:169,yaw:0,elevation:-.065,eye:id.endsWith('Front')?1.65:1.3}:shots[id];
 const {x,z,yaw,elevation=0,eye=1.8}=spec;
 const sample=car?makeCar(0x1b2430,'taxi',id.startsWith('km')?'km':'go'):null;
 if(car){sample.position.set(x,0,z-5.4);sample.rotation.y=vehicleAngle(id);scene.add(sample)}
 cam.position.set(x,eye,z);cam.rotation.set(elevation,-yaw,0,'YXZ');cam.updateMatrixWorld();
 motion?.update(spec,cam.position,0,true);street?.update(0,cam);ren.render(scene,cam);
 if(car)scene.remove(sample);
 // Use each version's actual walk mask, including recesses made in the new version.
 const blocked=(!car&&(layout.inside(x,z,.28)||layout.outside(x,z,.28)))||blocks.some(b=>Math.abs(x-b.x)<b.w+.28&&Math.abs(z-b.z)<b.d+.28);
 const data={id,x,z,yaw,elevation,eye,blocked,width:W,height:H,verticalFov:57};
 if(car)data.vehicleAngle=vehicleAngle(id);
 else data.manualView=streetView(spec,2*Math.atan(W/H*Math.tan(Math.PI*57/360))*180/Math.PI);
 records.push(data);writeFileSync(join(out,id+'.jpg'),can.toBuffer('image/jpeg',93));console.log(id,blocked?'check clearance':'clear')
}
writeFileSync(join(out,'views.json'),JSON.stringify(records,null,2)+'\n');
