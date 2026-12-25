// Find street-level views for unreviewed real footprints. No remote calls.
import {buildings} from '../../client/world/realLayout.js';
import {routeViews} from '../../client/world/brickWay.js';
import {railViews} from '../../client/sim/rail.js';
import {undergroundViews} from '../../client/sim/access.js';
import {views,viewHash,streetView} from '../../client/world/walkViews.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const ledger=JSON.parse(readFileSync(new URL('./issues.json',import.meta.url)));
const known=new Set(),out={},done=new Set(),ids=new Set();
import {facade,valid} from './facade.mjs';
for(const item of ledger){
 const {id,name,feature,status,pose}=item;
 assert(/^[\w-]+$/.test(id)&&!ids.has(id),id);ids.add(id);
 assert(name&&item.found&&item.check&&item.source?.length,id);
 if(feature){assert(buildings.some(b=>b.id===feature),id);known.add(feature)}
 assert(['candidate','review','verified','deferred'].includes(status),id);
 if(status==='verified'){
  assert(item.checked&&item.views?.length,id);
  for(const v of item.views)assert(Object.hasOwn(views,v)||Object.hasOwn(undergroundViews,v)||Object.hasOwn(routeViews,v)||Object.hasOwn(railViews,v)||/^(taxi|km)(Front|Side|Rear)?$/.test(v)||item.pose&&id===v,v);
  done.add(id);continue
 }
 if(status==='deferred'){assert(item.checked);continue}
 const v=pose||views[id];
 if(v)out[id]={...v,label:name,feature,reason:item.found}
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
