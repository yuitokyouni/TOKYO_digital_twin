import assert from 'node:assert/strict';
import {crossings,signalSites,safeFoot} from '../client/world/signalLayout.js';
import {onRoad,onMedian,onPaving} from '../client/world/realLayout.js';
const bars=crossings(),heads=signalSites(bars);
for(const arm of ['wadakuraD3','wadakuraBridge']){
 const matches=bars.filter(c=>c.arm===arm);
 assert.equal(matches.length,1,arm);
 const [{x,z,stripes,width}]=matches;
 assert.equal(stripes.length,29,arm);
 assert(!bars.some(p=>p.arm!==arm&&Math.abs(x-p.x)<15&&Math.abs(z-p.z)<16),'duplicate '+arm);
 for(const [a,b] of stripes)for(const i of [-.225,.225])for(const j of [-width/2,0,width/2]){
  assert(onRoad(a+i,b+j)&&!onMedian(a+i,b+j)&&!onPaving(a+i,b+j),arm+' road paint');
 }
 const pair=heads.filter(s=>s.arm===arm);
 assert.equal(pair.length,2,arm);
 assert.equal(pair[0].v,-pair[1].v);
 assert(pair.every(h=>safeFoot(h.ox,h.oz))&&(pair[0].ox-x)*(pair[1].ox-x)<0,'opposite curb poles');
}
console.log('Wadakura: two independent crossings, clear median cuts, opposed signals');
