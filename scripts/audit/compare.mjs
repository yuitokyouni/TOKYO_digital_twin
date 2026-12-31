// Prove that a before/after pair is geometrically comparable. A pixel change
// alone never proves that the new facade is a better match for the city.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadLedger,viewReferenceSummary,writeReviewTemplate} from './visual-quality.mjs';
const [before,after,...ids]=process.argv.slice(2);
assert(before&&after,'node scripts/audit/compare.mjs BEFORE AFTER [views...]');
const load=d=>new Map(JSON.parse(readFileSync(join(d,'views.json'))).map(p=>[p.id,p]));
const a=load(before),b=load(after);
const keys=ids.length?ids:[...b.keys()];
assert(keys.length,'No render records');
const ledger=loadLedger(),report=[],baselineBlocked=[];
for(const id of keys){
 assert(/^[\w-]+$/.test(id)&&a.has(id)&&b.has(id),'Missing '+id);
 const old=a.get(id),cur=b.get(id);
 for(const k of ['x','z','yaw','elevation','eye','verticalFov','width','height']){
  assert(Number.isFinite(cur[k])&&old[k]===cur[k],id+' camera mismatch: '+k)
 }
 if(old.vehicleAngle!==undefined||cur.vehicleAngle!==undefined)
  assert.equal(old.vehicleAngle??1,cur.vehicleAngle,id+' vehicle orientation mismatch');
 if(old.blocked){console.warn(id+' was obstructed in the baseline. Exclude from visual comparisons.');baselineBlocked.push(id)}
 assert(!cur.blocked,id+' camera inside obstacle');
 const file=d=>readFileSync(join(d,id+'.jpg'));
 const prev=file(before),next=file(after);
 for(const p of [prev,next])assert(p.length>1024&&p.readUInt16BE(0)===0xffd8&&p.readUInt16BE(p.length-2)===0xffd9,'Incomplete '+id);
 console.log(id,prev.equals(next)?'identical':'changed');
 report.push('<section><h2>'+id+'</h2><p>'+viewReferenceSummary(id,ledger)+'</p><img alt="修正前" src="data:image/jpeg;base64,'+prev.toString('base64')+'"><img alt="修正後" src="data:image/jpeg;base64,'+next.toString('base64')+'"></section>')
}
writeReviewTemplate(after,keys,{ledger,baselineBlocked});
writeFileSync(join(after,'compare.html'),'<!doctype html><meta charset="utf-8"><title>同じ視点での比較</title><style>body{background:#152733;color:#fff;font:16px system-ui;margin:1%}header{position:sticky;top:0;background:#152733;padding:8px 0}span,img{width:50%;display:inline-block}h2{font-size:14px}</style><header><span>修正前</span><span>修正後</span><p>視覚品質の目標判定は visual-review.template.json を複製・記入し、npm run visual:verify -- REVIEW.json で確認する。画素差だけでは合格しない。</p></header>'+report.join('\n'));
