// Destination search. Pure: no DOM, no network. Every entry's hash is a
// location.hash the walk already understands (viewFromLink in game.js), so
// the search never adds a way to move; it only finds the menu entry.
import {tagsFor,fold} from './glossary.js';

export const sections={
 station:['駅','Stations'],underground:['地下通路','Underground'],indoor:['館内','Inside'],
 street:['屋外','Street'],building:['建物','Buildings'],shop:['店舗','Shops']
};

// Shown before anything is typed: the transfers a visitor asks about first.
export const suggested=['station','stationNorth','keiyoGate','keiyoB4','tokyoMetro','oteM18Platform','nijuHall','hibiyaFork','maru-lobby','kitte-lobby','oazo1','forum'];

const stationWords=/駅|線|ホーム|改札|番線|京葉|OOTEMORI/;

export function buildIndex({views,viewOrder,undergroundViews,levels,maruViews,oazoLabels,passageLabels,oteLabels,railNames={},interiors={},places=[],occupants={}}){
 const entries=[],seen=new Set();
 const add=(hash,label,section,extra='')=>{
  if(!hash||!label||seen.has(hash))return;
  seen.add(hash);
  const aliases=hash==='keiyoB4'?' Maihama 舞浜 Disney Disneyland DisneySea Tokyo Disney Resort Musashino Line ディズニー':'';
  const tags=tagsFor(label+' '+extra);
  entries.push({hash,label,section,tags,en:tags.join(' · '),key:fold(label+' '+extra),enKey:fold(tags.join(' ')+aliases)})
 };
 for(const [id,[label]] of Object.entries(undergroundViews))add(id,label,'underground');
 for(const [id,label] of Object.entries(passageLabels))add(id,label,/^(park|yasuda|art|niju|shin|babasaki|tokia)/.test(id)&&!/^keiyo/.test(id)?'underground':'station');
 for(const [id,label] of Object.entries(oteLabels))add(id,label,'station');
 for(const [id,label] of Object.entries(railNames))add(id,label,'station');
 for(const [id,level] of Object.entries(levels))add(id,level.label,stationWords.test(level.label)?'station':'indoor');
 for(const [id,[label]] of Object.entries(maruViews))add(id,label,'indoor');
 for(const [id,label] of Object.entries(oazoLabels))add(id,label,'indoor');
 for(const [id,label] of Object.entries(interiors))add(id+'-lobby',label,'indoor');
 for(const id of viewOrder)if(views[id])add(id,views[id].label,'street');
 for(const p of places)if(p.view&&views[p.view])add('b:'+p.view,p.name,'building',p.address);
 for(const [building,tenants] of Object.entries(occupants))for(const t of tenants)if(t.view&&views[t.view])add('s:'+t.view,t.label,'shop',(t.alias||'')+' '+building);
 return entries
}

// A hash of the form b:club or s:cadeau opens the view it names.
export const target=hash=>hash.replace(/^[bs]:/,'');

const weight={station:3,underground:2,building:2,shop:1,indoor:1,street:0};

export function search(entries,query,limit=8){
 // A lone Latin letter matches half the index, so it is not a search word.
 const parts=[...new Set(query.trim().split(/\s+/).map(fold).filter(t=>t&&!(t.length===1&&/[a-z0-9]/.test(t))))];
 if(!parts.length)return [];
 // Every word must match somewhere; the words run together ("tokyo station"
 // against "tokyostation") is a bonus, so phrase order still counts.
 const whole=parts.length>1?parts.join(''):'';
 const hits=[];
 for(const e of entries){
  let score=0;
  for(const t of parts){
   const ja=e.key.indexOf(t),en=e.enKey.indexOf(t),id=t.length>=3?e.hash.toLowerCase().indexOf(t):-1;
   if(ja<0&&en<0&&id<0){score=-1;break}
   score+=ja===0?4:ja>0?2:en===0?4:en>0?2:1
  }
  if(score<0)continue;
  if(whole&&(e.key.includes(whole)||e.enKey.includes(whole)))score+=3;
  hits.push({e,score:score+weight[e.section]/10+(suggested.includes(e.hash)?.6:0)-e.label.length/1000})
 }
 hits.sort((a,b)=>b.score-a.score);
 return hits.slice(0,limit).map(h=>h.e)
}

export function suggestions(entries,limit=8){
 const by=new Map(entries.map(e=>[e.hash,e]));
 return suggested.map(id=>by.get(id)).filter(Boolean).slice(0,limit)
}
