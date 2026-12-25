import assert from 'node:assert/strict';
import {inventory} from '../scripts/audit/coordinate-inventory.mjs';
import {networkFit} from '../scripts/audit/network-fit.mjs';

const data=inventory(),r=networkFit(data);
const records=data.connections.records;
assert.deepEqual(data,inventory(),'fit must not change the live model or its input');
assert.equal(r.applied,false);
assert.equal(r.absoluteAccuracyM,null);
assert.equal(r.heightVerified,false);
assert.equal(r.edges.length,data.connections.audited);
assert.equal(new Set(records.map(v=>v.id)).size,records.length);
assert.equal(r.excluded.length,data.connections.unverified);
assert.ok(r.excluded.every(e=>e.reason));
assert.equal(r.maruJointsHeldSeparately,19);
assert.ok(r.northLocked);
assert.deepEqual(r.unsupported,[]);
assert.ok(r.structuralZeros>=50);
assert.ok(r.edges.every(e=>!e.independentSource));
assert.ok(r.edges.filter(e=>e.structuralZero).every(e=>e.beforeM===e.afterM));
assert.ok(r.fixed.every(f=>!(f in r.translationM)));
assert.ok(r.movable.after.rmsM<r.movable.before.rmsM);
assert.ok(r.all.after.maxM>r.all.before.maxM);
assert.equal(r.decision,'reject-regressions');
const kitte=r.edges.find(e=>e.boundary==='brickWay→kitteB1');
assert.ok(kitte.beforeM>0&&kitte.beforeM<1e-6,'do not fit rounded closure magnitudes');
assert.ok(kitte.afterM>1&&r.worsened.includes(kitte.id));

// A known 2D drift of one free frame changes only its recovered shift.
// Perturb every incident side; fitting absolute distances could not recover the sign.
const drift=[10,-3.2],id='jrSouth';
for(const rec of records)for(const side of ['a','b'])if(rec[side+'Scene']===id)
 rec[side+'Grid']=rec[side+'Grid'].map((v,i)=>v+drift[i]);
const changed=networkFit(data);
for(const [key,t] of Object.entries(r.translationM))for(let i=0;i<2;i++)
 assert.ok(Math.abs(changed.translationM[key][i]-t[i]+(key===id?drift[i]:0))<1e-9,key);
assert.ok(Math.abs(changed.all.after.rmsM-r.all.after.rmsM)<1e-9);

// A protected tie must fail visibly. Do not invent an anchor for an isolated pair.
const m9=records.find(e=>e.boundary==='stationNorthB1→stationM9');
m9.aGrid[0]+=10;
records.push({...m9,id:'floating',aScene:'testA',bScene:'testB',boundary:'testA→testB'});
const broken=networkFit(data);
assert.equal(broken.decision,'reject-north');
assert.equal(broken.edges.find(e=>e.id===m9.id).afterM,10);
assert.deepEqual(broken.unsupported,[['testA','testB']]);
assert.equal(broken.edges.find(e=>e.id==='floating').afterM,null);
assert.ok(broken.excluded.some(e=>e.id==='floating'));
console.log('Network fit passed:',r.all.before.count,'ties,',r.worsened.length,'regressions, no application.');

// Keep the evidence drawings in sync with the runtime and the source extract.
import {readFileSync} from 'node:fs';
import {renderNetwork} from '../scripts/audit/north-network.mjs';
import {renderFootprint,northFootprint} from '../scripts/audit/north-footprint.mjs';
const footprint=northFootprint(),fine=northFootprint(undefined,.05);
assert.equal(footprint.rooms,123);
assert.equal(footprint.perRoute.length,11);
assert(Math.abs(footprint.total.outsideM-fine.total.outsideM)<.5);
assert(footprint.total.outsideM>0,'estimate must report unresolved segments');
for(const [id,svg] of [['network',renderNetwork()],['footprint',renderFootprint()]]){
 const stored=readFileSync(new URL('../scripts/audit/north-'+id+'.svg',import.meta.url),'utf8');
 assert(stored.replaceAll('\r\n','\n').trim()===svg.trim(),'regenerate north-'+id+'.svg');
}
