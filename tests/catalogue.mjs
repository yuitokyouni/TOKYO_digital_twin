import assert from 'node:assert/strict';
import {places} from '../client/catalogue/places.js';
import {views} from '../client/world/walkViews.js';
import {buildings} from '../client/data/tokyo.js';
const features=new Set(buildings.map(b=>b.id));
const states=new Set(['共通外観','個別外観','遠景のみ','一部のみ','建替・計画','未特定']);
const names=new Set();
for(const {name,address,note,ids,source,status,view,adjacent} of places){
 assert(name&&address&&note&&states.has(status),name);
 assert(!names.has(name+'@'+address),name);
 names.add(name+'@'+address);
 if(!adjacent)assert.match(address,/^(大手町|丸の内|有楽町)/);
 assert.equal(new URL(source).protocol,'https:',name);
 for(const id of ids)assert(features.has(id),name+' '+id);
 if(view)assert(Object.hasOwn(views,view),view);
}
assert(places.filter(p=>!p.adjacent).length>=118);
assert.equal(places.filter(p=>p.note.includes('PwC')).length,2);
console.log('Catalogue checked',places.length,'sites against',features.size,'PLATEAU IDs');

import {occupants} from '../client/catalogue/occupants.js';
const unique=new Set();
for(const [name,entries] of Object.entries(occupants)){
 const match=places.filter(b=>b.name===name);
 assert.equal(match.length,1,name);
 for(const tenant of entries){
  assert(tenant.label&&tenant.detail&&!unique.has(tenant.label),name);
  unique.add(tenant.label);
  assert.equal(new URL(tenant.source).protocol,'https:',name);
  if(tenant.view)assert(Object.hasOwn(views,tenant.view),tenant.view)
 }
}
const byBank=(name,bank)=>occupants[name].find(b=>b.label.includes(bank));
assert.match(byBank('丸の内仲通りビル','インディア').detail,/1階/);
assert.match(byBank('郵船ビル','中国農業銀行').detail,/5階/);
assert(byBank('第一生命日比谷ファースト（旧DNタワー21）','中国工商銀行'));
assert(![...unique].some(s=>s.includes('交通銀行')));
console.log('Tenant directory checked',unique.size,'listings');
