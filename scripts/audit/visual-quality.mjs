// Reference-index and human-reviewed visual quality gate. No image downloading or AI scoring.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
export const loadLedger=()=>read(new URL('./references.json',import.meta.url));
export const loadRubric=()=>read(new URL('./visual-rubric.json',import.meta.url));
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
const validId=s=>typeof s==='string'&&/^[\w-]+$/.test(s);
const unique=(items,what)=>{
 const seen=new Set();
 for(const item of items){assert(validId(item)&&!seen.has(item),'Invalid or duplicate '+what+': '+item);seen.add(item)}
 return seen;
};
const publicLink=s=>{
 if(!nonempty(s))return false;
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!['localhost','127.0.0.1'].includes(u.hostname)}catch{return false}
};
export function validateLedger(ledger,rubric=loadRubric()){
 assert.equal(ledger.version,1);assert.equal(rubric.version,1);
 assert(ledger.benchmark.scope==='visual-quality-only'&&publicLink(ledger.benchmark.source)&&Number.isInteger(ledger.benchmark.suppliedImageCount)&&ledger.benchmark.suppliedImageCount>0,'Invalid benchmark');
 const areaIds=unique(ledger.areas.map(a=>a.id),'area');
 const discoveryIds=unique(ledger.discovery.map(d=>d.id),'discovery');
 unique(ledger.references.map(r=>r.id),'reference');
 assert(!discoveryIds.has(ledger.benchmark.id),'Benchmark is not evidence');
 for(const a of ledger.areas)assert(nonempty(a.label)&&Number.isInteger(a.target)&&a.target>0,'Invalid area');
 for(const d of ledger.discovery){
  assert(areaIds.has(d.area)&&publicLink(d.source)&&nonempty(d.location)&&Array.isArray(d.views)&&d.views.every(validId)&&nonempty(d.note),'Invalid discovery '+d.id);
 }
 const mediaKeys=new Set();
 for(const r of ledger.references){
  assert(r.id!==ledger.benchmark.id&&!discoveryIds.has(r.id),'Benchmark or discovery ID cannot be evidence');
  assert(areaIds.has(r.area)&&['photo','video-frame','panorama-view'].includes(r.kind),'Invalid reference area/type '+r.id);
  assert(['link-only','private-authorized'].includes(r.access),'Invalid access '+r.id);
  assert(r.access==='link-only'?publicLink(r.source):nonempty(r.source)&&!r.source.includes('/')&&!r.source.includes('\\'),'Use stable public URL or non-sensitive private token '+r.id);
  assert(r.source!==ledger.benchmark.source,'Benchmark is not local evidence');
  assert(nonempty(r.media)&&nonempty(r.location)&&nonempty(r.floor)&&nonempty(r.direction),'Missing exact reference locator '+r.id);
  assert(r.capturedOn===null||/^\d{4}-\d{2}(-\d{2})?$/.test(r.capturedOn),'Invalid capture date '+r.id);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(r.reviewedOn)&&nonempty(r.observation),'Missing review evidence '+r.id);
  assert(Array.isArray(r.views)&&r.views.length>0&&r.views.every(validId)&&new Set(r.views).size===r.views.length,'Missing view mapping '+r.id);
  assert(r.status==='confirmed','Only individually reviewed images belong in references; use discovery for candidates');
  const key=JSON.stringify([r.source,r.media]);
  assert(!mediaKeys.has(key),'Duplicate media '+r.id);mediaKeys.add(key);
 }
 unique(rubric.axes.map(a=>a.id),'axis');unique(rubric.fidelity,'fidelity');unique(rubric.regression,'regression');
 assert(rubric.goal.minEach>=0&&rubric.goal.minEach<=3&&rubric.goal.minMean>=rubric.goal.minEach&&rubric.goal.minMean<=3);
 return true;
}
export function coverage(ledger,viewIds=[]){
 const refs=ledger.references;
 const areas=ledger.areas.map(a=>({...a,confirmed:refs.filter(r=>r.area===a.id).length,candidates:ledger.discovery.filter(d=>d.area===a.id).length}));
 const byView=viewIds.map(id=>({id,references:refs.filter(r=>r.views.includes(id)).map(r=>r.id),candidates:ledger.discovery.filter(d=>d.views.includes(id)).map(d=>d.id)}));
 return {target:areas.reduce((a,b)=>a+b.target,0),confirmed:refs.length,discovery:ledger.discovery.length,areas,byView};
}
export function reviewTemplate(viewIds,{ledger=loadLedger(),rubric=loadRubric(),baselineBlocked=[],baselineAvailable=true}={}){
 validateLedger(ledger,rubric);unique(viewIds,'view');
 assert(viewIds.length>0,'No review views');
 const cov=coverage(ledger,viewIds);
 return {version:1,rubricVersion:rubric.version,benchmark:ledger.benchmark.id,reviewedOn:null,reviewer:null,commit:null,
  views:cov.byView.map(v=>({id:v.id,referenceIds:v.references,discoveryIds:v.candidates,
   baseline:!baselineAvailable?'missing':baselineBlocked.includes(v.id)?'blocked':'comparable',
   baselineNote:!baselineAvailable?'同一カメラの修正前描画を別途用意':baselineBlocked.includes(v.id)?'従来視点は障害物内':'',
   scores:Object.fromEntries(rubric.axes.map(a=>[a.id,{applicable:true,before:null,after:null,note:''}])),
   fidelity:Object.fromEntries(rubric.fidelity.map(k=>[k,{status:'pending',referenceIds:[],note:''}]))})),
  regression:Object.fromEntries(rubric.regression.map(k=>[k,{status:'pending',note:''}]))};
}
export function verifyReview(review,ledger=loadLedger(),rubric=loadRubric()){
 validateLedger(ledger,rubric);
 assert.equal(review.version,1);assert.equal(review.rubricVersion,rubric.version);assert.equal(review.benchmark,ledger.benchmark.id);
 assert(/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedOn)&&nonempty(review.reviewer)&&/^[0-9a-f]{40}$/.test(review.commit),'Review date, reviewer and exact rendered commit required');
 assert(Array.isArray(review.views)&&review.views.length>0,'No views');unique(review.views.map(v=>v.id),'review view');
 const refs=new Map(ledger.references.map(r=>[r.id,r]));
 const intScore=n=>Number.isInteger(n)&&n>=0&&n<=3;
 const results=[];
 for(const v of review.views){
  assert(['comparable','blocked'].includes(v.baseline),'Missing comparable baseline '+v.id);
  assert(v.baseline!=='blocked'||nonempty(v.baselineNote),'Blocked baseline needs reason '+v.id);
  assert(Array.isArray(v.referenceIds)&&v.referenceIds.length>0&&new Set(v.referenceIds).size===v.referenceIds.length,'Missing confirmed reference '+v.id);
  for(const id of v.referenceIds)assert(refs.has(id)&&refs.get(id).views.includes(v.id),'Reference not confirmed for view '+v.id+': '+id);
  const active=[];
  for(const ax of rubric.axes){
   const s=v.scores?.[ax.id];assert(s&&typeof s.applicable==='boolean'&&nonempty(s.note),'Missing score/observation '+v.id+': '+ax.id);
   if(!s.applicable){
    assert(!['form','materials','lighting','continuity'].includes(ax.id),'Core axis cannot be skipped '+ax.id);
    assert(s.before===null&&s.after===null,'N/A axis must be unscored');continue;
   }
   assert(intScore(s.after)&&s.after>=rubric.goal.minEach,'Visual axis below target '+v.id+': '+ax.id);
   if(v.baseline==='comparable')assert(intScore(s.before)&&s.after>=s.before,'Visual regression or missing baseline '+v.id+': '+ax.id);
   else assert(s.before===null,'Blocked baseline cannot be scored');
   active.push(s.after);
  }
  const mean=active.reduce((a,b)=>a+b,0)/active.length;
  assert(mean>=rubric.goal.minMean,'Mean below target '+v.id+': '+mean);
  for(const key of rubric.fidelity){
   const f=v.fidelity?.[key];assert(f&&nonempty(f.note),'Missing fidelity observation '+v.id+': '+key);
   assert(['matched','not-applicable'].includes(f.status),'Unknown, partial or conflicting fidelity '+v.id+': '+key);
   assert(key!=='layout'||f.status==='matched','Layout is mandatory');
   assert(Array.isArray(f.referenceIds),'Fidelity evidence list missing');
   if(f.status==='matched')assert(f.referenceIds.length>0&&f.referenceIds.every(id=>v.referenceIds.includes(id)),'Missing fidelity evidence '+v.id+': '+key);
   else assert(f.referenceIds.length===0,'N/A fidelity must not cite evidence');
  }
  results.push({id:v.id,mean});
 }
 for(const key of rubric.regression){const g=review.regression?.[key];assert(g?.status==='pass'&&nonempty(g.note),'Non-regression gate not passed: '+key)}
 return results;
}
export function writeReviewTemplate(out,viewIds,options={}){
 const template=reviewTemplate(viewIds,options);
 writeFileSync(join(out,'visual-review.template.json'),JSON.stringify(template,null,2)+'\n');
 return template;
}
export function viewReferenceSummary(id,ledger=loadLedger()){
 const {byView:[v]}=coverage(ledger,[id]);
 return v.references.length?'確認画像 '+v.references.join(', '):'確認画像なし（未照合）'+(v.candidates.length?' / 資料候補 '+v.candidates.join(', '):'');
}
function main(){
 const [cmd,...args]=process.argv.slice(2),ledger=loadLedger(),rubric=loadRubric();
 validateLedger(ledger,rubric);
 if(cmd==='check'){console.log('Reference ledger and visual rubric valid');return}
 if(cmd==='coverage'){
  const poses=read(new URL('./station-views.json',import.meta.url)).poses;
  const c=coverage(ledger,poses.map(p=>p.id));
  if(args.includes('--json'))console.log(JSON.stringify(c,null,2));
  else{
   console.log('確認済み画像 '+c.confirmed+'/'+c.target+'（目標の暫定値）／資料候補 '+c.discovery+'件');
   for(const a of c.areas)console.log(a.label+' '+a.confirmed+'/'+a.target+' / 候補 '+a.candidates);
   console.log('京葉線既存視点: '+c.byView.filter(v=>v.references.length).length+'/'+poses.length+' に確認画像');
   for(const v of c.byView.filter(v=>!v.references.length))console.log('  未照合 '+v.id+' / 候補 '+(v.candidates.join(', ')||'なし'));
  }
  return;
 }
 if(cmd==='template'){assert(args.length>=2,'template OUT VIEW...');writeReviewTemplate(args[0],args.slice(1));return}
 if(cmd==='verify'){assert(args.length===1,'verify REVIEW.json');console.log(JSON.stringify(verifyReview(read(args[0]),ledger,rubric)));return}
 throw new Error('Usage: visual-quality.mjs check | coverage [--json] | template OUT VIEW... | verify REVIEW.json');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main();
