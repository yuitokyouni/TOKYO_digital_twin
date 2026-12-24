// Offline planning, geometry and QA. An editor reads the linked sources and
// approves the result. Links in the report are never downloaded by this tool.
import {places} from '../../client/catalogue/places.js';
import {occupants} from '../../client/catalogue/occupants.js';
import {buildings,onRoad} from '../../client/world/realLayout.js';
import {views,viewHash,parseView,streetView} from '../../client/world/walkViews.js';
import {facade,valid} from './facade.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const [mode='check',dest,...ids]=process.argv.slice(2);
const ledger=JSON.parse(readFileSync(new URL('./issues.json',import.meta.url))).filter(r=>r.front);
const byName=new Map(places.map(p=>[p.name,p]));
const write=(name,data)=>writeFileSync(join(dest,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const pose=p=>({hash:viewHash(p),manualStreetView:streetView(p,88),road:onRoad(p.x,p.z)});
function cameras(r){
 const {target:[tx,ty,tz],yaw,distance:d}=r.front,out={};
 for(const [name,side,scale] of [['left2',-.65,1],['left',-.32,1],['center',0,1],['right',.32,1],['right2',.65,1],['near',0,.62]]){
  const x=tx+d*(side*Math.cos(yaw)-scale*Math.sin(yaw));
  const z=tz+d*(side*Math.sin(yaw)+scale*Math.cos(yaw));
  const shot=parseView(viewHash({x,z,yaw:Math.atan2(tx-x,z-tz),elevation:Math.atan2(ty-1.8,Math.hypot(tx-x,tz-z))}));
  if(shot)out[r.id+'_'+name]=shot
 }
 // Include routes along the footway. Retain road-centre comparison
 // photographs separately so they cannot be mistaken for walking tests.
 for(const degrees of [-45,0,45]){
  const a=yaw+degrees*Math.PI/180;
  for(let range=Math.round(d*1.6)/2;range>=3;range-=.5){
   const x=tx-range*Math.sin(a),z=tz+range*Math.cos(a);
   if(!valid(x,z))continue;
   const shot=parseView(viewHash({x,z,yaw:a,elevation:Math.atan2(ty-1.8,range)}));
   if(shot){out[r.id+'_walk'+(degrees+45)]=shot;break}
  }
 }
 for(const id of r.views)if(views[id])out[id]=views[id];
 const positions=Object.values(out);
 assert(positions.every(s=>parseView(viewHash(s))),r.id+' camera on blocked ground');
 const sides=positions.map(s=>(s.x-tx)*Math.cos(yaw)+(s.z-tz)*Math.sin(yaw));
 assert(Math.min(...sides)<-.1*d&&Math.max(...sides)>.1*d&&sides.some(t=>Math.abs(t)<.1*d),r.id+' requires both sides and front');
 return out
}
for(const r of ledger){
 const p=byName.get(r.front.building);
 assert(p&&p.ids.includes(r.feature)&&r.front.side&&r.front.scope&&r.front.date,r.id);
 assert(r.source.some(s=>s.startsWith('https://')),r.id);
 if(!r.front.target){assert(['candidate','deferred'].includes(r.status),r.id);continue}
 assert(r.front.target.length===3&&r.front.target.every(Number.isFinite)&&Number.isFinite(r.front.yaw)&&r.front.distance>0,r.id);
 assert(r.views.length&&r.views.every(id=>Object.hasOwn(views,id)),r.id);
 cameras(r)
}
if(mode==='check'){
 console.log(places.length,'catalogue entries,',ledger.length,'ground-floor checks,',ledger.filter(r=>r.front.target).length,'camera sets');
 process.exit(0)
}
assert(dest&&['queue','pair'].includes(mode),'storefronts.mjs queue DIR | pair DIR ID ...');
mkdirSync(dest,{recursive:true});
if(mode==='queue'){
 const queue=places.map(p=>{
  const jobs=ledger.filter(r=>r.front.building===p.name);
  const candidate=jobs.find(r=>['candidate','review'].includes(r.status));
  const rank=p.adjacent?6:candidate?0:jobs.length?4:!p.ids.length||p.status==='建替・計画'?5:p.status==='共通外観'?1:2;
  const b=buildings.find(b=>p.ids.includes(b.id));
  const start=views[candidate?.views[0]]||views[p.view]||(b&&facade(b));
  const sources=[p.source,...(occupants[p.name]||[]).map(t=>t.source),...jobs.flatMap(r=>r.source.filter(url=>url.startsWith('https://')))];
  return {rank,name:p.name,address:p.address,adjacent:!!p.adjacent,features:p.ids,status:p.status,
   queries:['1F フロアマップ 店舗','1階 正面 入口 外観 写真'].map(term=>p.name+' '+p.address+' '+term),
   sources:[...new Set(sources)],start:start?pose(start):null,issues:jobs.map(({id,status,front,check})=>({id,status,front,check}))}
 }).sort((a,b)=>a.rank-b.rank);
 write('queue.json',queue);
 for(const row of queue.slice(0,12))console.log(row.name,row.issues.map(t=>t.id).join(' '),row.start?.hash||'要手動選点');
 console.log('All buildings:',queue.length);
}else{
 assert(ids.length,'Specify issue IDs');
 const shots={};
 for(const id of ids){
  const r=ledger.find(r=>r.id===id);
  assert(r?.front.target,'Record the target first: '+id);
  Object.assign(shots,cameras(r))
 }
 const dir=resolve(dest),before=join(dir,'before'),after=join(dir,'after'),base=join(dir,'source');
 const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 write('cameras.json',shots);
 write('evidence.json',{revision,issues:ledger.filter(r=>ids.includes(r.id)),views:Object.entries(shots).map(([id,s])=>({id,...pose(s)}))});
 const run=(command,...args)=>execFileSync(command,args,{stdio:'inherit'});
 mkdirSync(base);
 run('git','archive',revision,'client','-o',join(dir,'source.tar'));
 run('tar','-xf',join(dir,'source.tar'),'-C',base);
 const args=['--views',join(dir,'cameras.json'),...Object.keys(shots)];
 run(process.execPath,'scripts/audit/render.mjs','--source',base,'--out',before,...args);
 run(process.execPath,'scripts/audit/render.mjs','--routes','--out',after,...args);
 run(process.execPath,'scripts/audit/compare.mjs',before,after);
 run(process.execPath,'--expose-gc','scripts/audit/walk.mjs',join(after,'blocks.json'));
 console.log('Review',join(after,'compare.html'),'with evidence.json before marking verified.')
}
