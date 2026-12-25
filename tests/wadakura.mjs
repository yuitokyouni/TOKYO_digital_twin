import assert from 'node:assert/strict';
import {crossings,signalSites,safeFoot,blocksCrossing} from '../client/world/signalLayout.js';
import {onRoad,onMedian,onPaving,streets} from '../client/world/realLayout.js';
import {roadPosts,grassPatches} from '../client/world/roadFurniture.js';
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

const {kandabashi:guide,wadakura:blade}=roadPosts;
assert(onMedian(guide.x,guide.z)&&safeFoot(blade.x,blade.z),'guide mast on median, route blades on paving');
for(const {x,z} of [guide,blade]){
 assert(!bars.some(c=>blocksCrossing(x,z,c)),'post in pedestrian waiting area');
 assert(!heads.some(h=>Math.hypot(h.ox-x,h.oz-z)<.7),'post intersects traffic light');
}
const islands=streets.filter(r=>r.kind==='M');
const counts=[false,true].map(coarse=>{
 let near=0,n=0;
 for(const {x,z} of grassPatches(islands,bars,coarse)){
  assert(onMedian(x,z)&&!bars.some(c=>blocksCrossing(x,z,c)),'grass outside planting area');
  if(Math.abs(x-guide.x)<3&&Math.abs(z-guide.z)<25)near++;
  n++
 }
 assert(near>50,'bare median on Hibiya-dori');
 return n
});
assert(counts[1]<counts[0]*.65,'mobile grass budget');
console.log('Median planting on desktop/mobile',counts,'clear of crossings');
