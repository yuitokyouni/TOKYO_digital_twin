// The destination search must only reach places the walk menu already offers,
// and a visitor typing English must find the stations and transfers.
import assert from 'node:assert/strict';
import {views,viewOrder} from '../client/world/walkViews.js';
import {undergroundViews} from '../client/sim/access.js';
import {levels} from '../client/sim/scenes.js';
import {maruViews,oazoLabels,passageLabels,oteLabels} from '../client/ui/menuEntries.js';
import {routeViews as parkViews} from '../client/world/brickWay.js';
import {oazoViews} from '../client/world/oazoLayout.js';
import {railViews,railName} from '../client/sim/rail.js';
import {villageViews,villageLabels} from '../client/world/villageLevels.js';
import {granstaViews,granstaLabels} from '../client/world/granstaLevels.js';
import {places} from '../client/catalogue/places.js';
import {occupants} from '../client/catalogue/occupants.js';
import {buildIndex,search,suggestions,suggested,target,sections} from '../client/ui/search.js';
import {tagsFor,fold,terms} from '../client/ui/glossary.js';

const railNames=Object.fromEntries(Object.entries(railViews).filter(([id])=>!oteLabels[id]).map(([id,[,x,z]])=>[id,railName(x,z)]));
const interiors={kitte:'KITTE 丸の内',maru:'丸ビル',palace:'パレスホテル東京',hoshinoya:'星のや東京'};
const entries=buildIndex({views,viewOrder,undergroundViews,levels,maruViews,oazoLabels,passageLabels:{...passageLabels,...villageLabels,...granstaLabels},oteLabels,railNames,interiors,places,occupants});

// Every hash resolves the way viewFromLink resolves it.
const routeViews={...parkViews,...oazoViews,...railViews,...villageViews,...granstaViews};
const resolvable=hash=>{
 const id=target(hash);
 const [base,part]=id.split('-');
 return Object.hasOwn(routeViews,id)||Object.hasOwn(maruViews,id)||Object.hasOwn(levels,id)&&!['maru','kitte'].includes(id)
  ||Object.hasOwn(undergroundViews,id)||part==='lobby'&&Object.hasOwn(interiors,base)||Object.hasOwn(views,id)
};
for(const e of entries){
 assert(resolvable(e.hash),e.hash);
 assert(sections[e.section],e.section);
 assert.equal(fold(e.label).length>0,true,e.hash)
}
assert.equal(new Set(entries.map(e=>e.hash)).size,entries.length);
for(const id of suggested)assert(entries.some(e=>e.hash===id),id);
assert.equal(suggestions(entries).length,8);

// Glossary coverage: every searchable label yields at least one English tag,
// and the terms the first-time visitor types all land.
const untagged=entries.filter(e=>!e.tags.length);
assert.deepEqual(untagged.map(e=>e.hash+' '+e.label),[]);
for(const [ja] of terms)assert.equal(ja.trim(),ja,ja);
assert.deepEqual(tagsFor('京葉線　中間階 B3'),['Keiyo Line','Mezzanine']);
assert.deepEqual(tagsFor('東京駅　丸の内南口'),['Tokyo Station','Marunouchi South Exit']);
assert.equal(fold('ｵｱｿﾞ・Tokyo　Station'),'おあぞtokyostation');

const ids=(q,n=8)=>search(entries,q,n).map(e=>e.hash);
assert(ids('keiyo line').includes('keiyoB4'));
assert(ids('京葉線').includes('keiyoB4'));
assert(ids('tokyo station').slice(0,3).includes('station'));
assert(ids('tokyo station south').includes('southDome'));
assert(ids('kitte')[0]==='kitte-lobby');
assert.equal(ids('marunouchi building')[0],'maru-lobby');
assert(ids('hibiya').some(h=>h.startsWith('hibiya')));
assert(ids('starbucks').some(h=>/parkCoffee|oteStarbucks/.test(h)));
assert(ids('おあぞ').includes('oazoDoor')||ids('おあぞ').includes('oazo1'));
assert(ids('forum').includes('forum'));
assert(ids('industry club').includes('b:club'));
assert(ids('exit 12').includes('parkTurn'));
assert.equal(ids('zzzz-no-such-place').length,0);
assert.equal(ids('   ').length,0);
assert.equal(ids('w a s d').length,0);
assert(ids('駅').length>0);
// A station hit outranks a street view that merely mentions the station.
assert.equal(search(entries,'大手町駅',3)[0].section,'station');

console.log('Search index checked',entries.length,'destinations,',terms.length,'glossary terms');

import {language,destination,direction} from '../client/ui/english.js';
for(const q of ['Disney','Tokyo Disneyland','DisneySea','Maihama','舞浜','Tokyo Disney Resort']){
 const first=search(entries,q)[0];
 assert.equal(first.hash,'keiyoB4',q);
 assert.match(destination(first),/Keiyo Line · B4/);
}
assert.equal(language('https://test.example/?lang=en','ja','ja-JP'),'en');
assert.equal(language('https://test.example/','ja','en-US'),'ja');
assert.equal(language('https://test.example/',null,'ko-KR'),'en');
assert.match(direction({label:'B1 動輪の広場へ'}),/B1/);
assert.match(direction({label:'3・4番線 B4'}),/3–4/);
