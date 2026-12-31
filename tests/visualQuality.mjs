import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {loadLedger,loadRubric,validateLedger,coverage,reviewTemplate,verifyReview,writeReviewTemplate} from '../scripts/audit/visual-quality.mjs';

const ledger=loadLedger(),rubric=loadRubric();
validateLedger(ledger,rubric);
const current=coverage(ledger);
assert.equal(current.target,ledger.areas.reduce((n,a)=>n+a.target,0));
assert.equal(current.confirmed,ledger.references.length);
// Complete synthetic data: never written to the real reference ledger.
const l=structuredClone(ledger);
l.references.push({id:'fixture-ref',area:'tokyo-keiyo',kind:'photo',access:'link-only',
 source:'https://example.invalid/reference',media:'photo 1',location:'test fixture',floor:'B2',direction:'west',
 capturedOn:null,reviewedOn:'2026-12-31',observation:'fixture only',views:['fixture-view'],status:'confirmed'});
assert.equal(coverage(l,['fixture-view']).byView[0].references[0],'fixture-ref');
assert.equal(coverage(l).confirmed,current.confirmed+1);
const invalid=structuredClone(l);invalid.references.push({...invalid.references.at(-1),id:'duplicate'});
assert.throws(()=>validateLedger(invalid),/Duplicate media/);
const benchmark=structuredClone(l);benchmark.references.at(-1).source=benchmark.benchmark.source;
assert.throws(()=>validateLedger(benchmark),/Benchmark/);
const candidate=structuredClone(l);candidate.references.at(-1).status='candidate';
assert.throws(()=>validateLedger(candidate),/individually reviewed/);
const review=reviewTemplate(['fixture-view'],{ledger:l,rubric});
assert.throws(()=>verifyReview(review,l,rubric),/Review date/);
review.reviewedOn='2026-12-31';review.reviewer='fixture';review.commit='a'.repeat(40);
for(const s of Object.values(review.views[0].scores))Object.assign(s,{before:2,after:3,note:'fixture observation'});
for(const f of Object.values(review.views[0].fidelity))Object.assign(f,{status:'matched',referenceIds:['fixture-ref'],note:'fixture only'});
for(const g of Object.values(review.regression))Object.assign(g,{status:'pass',note:'fixture test'});
assert.deepEqual(verifyReview(review,l,rubric),[{id:'fixture-view',mean:3}]);
const bad=(mutate,pattern)=>{const copy=structuredClone(review);mutate(copy);assert.throws(()=>verifyReview(copy,l,rubric),pattern)};
bad(r=>r.views[0].referenceIds=['tokyo-dome'],/Reference not confirmed/);
bad(r=>r.views[0].scores.form.after=1,/below target/);
bad(r=>{r.views[0].scores.form.after=2;r.views[0].scores.form.before=3},/Visual regression/);
bad(r=>{r.views[0].scores.form.applicable=false;r.views[0].scores.form.before=null;r.views[0].scores.form.after=null},/Core axis/);
bad(r=>{for(const s of Object.values(r.views[0].scores))s.after=2},/Mean below target/);
bad(r=>r.views[0].fidelity.layout.status='partial',/fidelity/);
bad(r=>r.views[0].fidelity.signage.referenceIds=[],/Missing fidelity evidence/);
bad(r=>r.regression.mobile.status='pending',/Non-regression/);
bad(r=>r.views[0].baseline='missing',/baseline/);
const blocked=structuredClone(review);blocked.views[0].baseline='blocked';blocked.views[0].baselineNote='fixture wall';
for(const s of Object.values(blocked.views[0].scores))s.before=null;
assert.deepEqual(verifyReview(blocked,l,rubric),[{id:'fixture-view',mean:3}]);

const dir=mkdtempSync(join(tmpdir(),'visual-quality-test-'));
try{
 writeReviewTemplate(dir,['fixture-view'],{ledger:l,rubric,baselineAvailable:false});
 const t=JSON.parse(readFileSync(join(dir,'visual-review.template.json')));
 assert.equal(t.views[0].baseline,'missing');
 assert.equal(t.views[0].scores.form.after,null);
 // Exercise the actual compare entry point, including blocked-baseline handling.
 // compare.mjs validates JPEG markers/length, so this is a synthetic marker fixture
 // and not a real render. Image quality is never inferred from these bytes.
 for(const part of ['before','after']){
  const path=join(dir,part);mkdirSync(path);
  writeFileSync(join(path,'views.json'),JSON.stringify([{id:'fixture-view',x:0,z:0,yaw:0,elevation:0,eye:1.6,verticalFov:70,width:1120,height:630,blocked:part==='before'}]));
  writeFileSync(join(path,'fixture-view.jpg'),Buffer.concat([Buffer.from([255,216]),Buffer.alloc(1200),Buffer.from([255,217])]));
 }
 const result=spawnSync(process.execPath,[new URL('../scripts/audit/compare.mjs',import.meta.url).pathname,join(dir,'before'),join(dir,'after')],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 const t2=JSON.parse(readFileSync(join(dir,'after','visual-review.template.json')));
 assert.equal(t2.views[0].baseline,'blocked');
 assert.match(readFileSync(join(dir,'after','compare.html'),'utf8'),/確認画像なし/);
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('Visual quality: reference validation, coverage, gate rejection/acceptance and compare integration passed.');
