// Find street-level views for unreviewed real footprints. No remote calls.
import {buildings,onRoad,onPaving,inside,outside} from '../../client/world/realLayout.js';
import {routeViews} from '../../client/world/brickWay.js';
import {undergroundViews} from '../../client/sim/access.js';
import {views,viewHash,streetView} from '../../client/world/walkViews.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const ledger=JSON.parse(readFileSync(new URL('./issues.json',import.meta.url)));
const known=new Set(),out={},done=new Set(),ids=new Set();
const valid=(x,z)=>onPaving(x,z)&&!onRoad(x,z)&&!outside(x,z,.34)&&!inside(x,z,.38);
for(const item of ledger){
 const {id,name,feature,status,pose}=item;
 assert(/^[\w-]+$/.test(id)&&!ids.has(id),id);ids.add(id);
 assert(name&&item.found&&item.check&&item.source?.length,id);
 if(feature){assert(buildings.some(b=>b.id===feature),id);known.add(feature)}
 assert(['candidate','review','verified','deferred'].includes(status),id);
 if(status==='verified'){
  assert(item.checked&&item.views?.length,id);
  for(const v of item.views)assert(Object.hasOwn(views,v)||Object.hasOwn(undergroundViews,v)||Object.hasOwn(routeViews,v)||/^(taxi|km)(Front|Side|Rear)?$/.test(v)||item.pose&&id===v,v);
  done.add(id);continue
 }
 if(status==='deferred'){assert(item.checked);continue}
 const v=pose||views[id];
 if(v)out[id]={...v,label:name,feature,reason:item.found}
}
// Sample both edge normals. Reject approaches through other buildings.
// These are inspection requests, not assertions of a physical difference.
function facade(b){
 let best;
 for(let i=0;i<b.p.length;i++){
  const [a,c]=b.p[i],[u,v]=b.p[(i+1)%b.p.length],L=Math.hypot(a-u,c-v);
  if(L<2)continue;
  for(const t of [.5,.27,.73])for(const sign of [-1,1]){
   const dx=(v-c)/L*sign,dz=(a-u)/L*sign,tx=a+(u-a)*t,tz=c+(v-c)*t;
   if(inside(tx+dx*.45,tz+dz*.45,0))continue;
   for(const d of [24,18,32,14,11,38,9,7,5,3]){
    const x=+(tx+dx*d).toFixed(2),z=+(tz+dz*d).toFixed(2);
    if(!valid(x,z))continue;
    let clear=true;
    for(let j=1;j<d;j+=1)if(inside(tx+dx*j,tz+dz*j,.1)){clear=false;break}
    if(!clear)continue;
    const score=Math.min(70,L)-Math.abs(22-d)*.72-12*Math.abs(.5-t);
    if(!best||score>best.score)best={x,z,yaw:+Math.atan2(-dx,dz).toFixed(5),elevation:.19,score};
   }
  }
 }
 return best
}
const pending=[];
for(const b of buildings.filter(b=>!b.custom&&!b.far&&b.name&&b.h>6&&!known.has(b.id))){
 const p=facade(b);
 if(!p){pending.push({name:b.name,feature:b.id,reason:'要手動選点'});continue}
 const {score,...v}=p;
 out['b'+b.id.slice(5,13)]={...v,label:b.name,feature:b.id,reason:'外観未照合'}
}
for(const p of Object.values(out)){
 p.hash=viewHash(p);p.manualView=streetView(p,88);p.onSidewalk=valid(p.x,p.z);
}
if(process.argv[2]!=='--check'){
 const dst=process.argv[2]||'/tmp/tokyo-audit';
 mkdirSync(dst,{recursive:true});
 for(const [file,value] of Object.entries({'candidates.json':out,'unplaced.json':pending}))writeFileSync(join(dst,file),JSON.stringify(value,null,2)+'\n');
 for(const [k,p] of Object.entries(out))console.log(k,p.label,p.hash,p.onSidewalk?'':'要足元確認');
}
console.log('検証済み',done.size,'要比較',Object.keys(out).length,'要手動選点',pending.length);
