import {oazoRing,kitaguchiId,kitaguchiFootprint} from './oazoExteriorLayout.js';
import {mizuhoId,mizuhoCanopies,mizuhoFootprint} from './mizuhoLayout.js';
import {squareHall,hallFootprint} from './firstSquareLayout.js';
import {shinTokyoId,shinTokyoFootprint} from './shintokyoLayout.js';
import {kitteReturn,kitteFootprint} from './kitteLayout.js';
import {firstId,hibiyaFootprint,hibiyaAxis} from './hibiyaLayout.js';
// Metric frame centred near Tokyo Station, local north aligned to the street grid.
import {eastLimit,eastStart,eastStreets,eastContext} from './yurakuchoLayout.js';
import {buildings as plateau, streets as sourceStreets, graph} from '../data/tokyo.js';
import {brickId,shops} from './brickLayout.js';
// The diagonal between the wings is a low glazed screen at street level.
// Keep the original source ring available in data/tokyo.js. Never extrude
// the narrow north-west return into the plaza or block it on the street map.
export const urbanTower='bldg_884ff5a5-9ab1-4376-866d-9402ed0984e4';
export const urbanScreen='bldg_cb683519-d257-406b-9ad6-b7dabfd84833';
// Replace the two former Tokio Marine buildings and their annexes *only*
// in the current streetscape. Raw LOD1 and LOD2 data remain reproducible.
export const formerMarine=new Set([
 'bldg_3de83faa-99f4-488f-86e1-3e2d4bcdbc9d','bldg_9ba22ce3-e90b-4715-a5f6-fd19d84f990d',
 'bldg_2c243ea8-5555-4bc4-8727-24dd85a8a813','bldg_5be961f7-d72d-4db4-979e-7c001aa55aa7',
 'bldg_e1ebdba5-5fdc-4a14-9898-f8d22bcedd6f'
]);
export const marineSite={id:'tokio-works',name:'東京海上 新本店工事',h:69,
 p:[[-198,-173.5],[-111,-173.5],[-111,-70.5],[-198,-70.5]]};
export const buildings=plateau.filter(b=>!formerMarine.has(b.id)).concat(marineSite).map(b=>b.id===urbanScreen?{...b,p:b.p.slice(1,5),h:6.75}:b);
const first=hibiyaAxis(buildings.find(b=>b.id===firstId).p);
export function firstFloor(x,z){
 if(x< -185||x> -153||z<645||z>723)return null;
 const dx=x-first.x,dz=z-first.z,a=first.rotation;
 const d=-dx*Math.sin(a)-dz*Math.cos(a),s=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
 if(d<36||d>63.3||s>35.1)return null;
 if(s>34.98)return .152;
 return .152+.11*Math.min(3,Math.max(0,(34.98-s)/.36))
}
export const streets=[...sourceStreets,...eastStreets];
import {gridBearing as bearing} from '../sim/survey.js';
export {bearing};
export const sidewalks=streets.filter(o=>o.kind==='S');
export function contains(p,x,z){
 let yes=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[i],b=p[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes
 }
 return yes
}
function nearEdge(p,x,z,r){
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [u,v]=p[j],dx=p[i][0]-u,dz=p[i][1]-v;
  const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
  if((x-u-dx*t)**2+(z-v-dz*t)**2<=r*r)return true
 }
 return false
}
function index(objects,margin){
 const cells=new Map(),cell=x=>Math.floor(x/32);
 for(const o of objects){
  const X=o.p.map(a=>a[0]),Z=o.p.map(a=>a[1]);
  for(let i=cell(Math.min(...X)-margin);i<=cell(Math.max(...X)+margin);i++)
   for(let j=cell(Math.min(...Z)-margin);j<=cell(Math.max(...Z)+margin);j++){
    const key=i*256+j;if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(o)
   }
 }
 return (x,z,r=margin)=>{
  const candidates=cells.get(cell(x)*256+cell(z));if(!candidates)return false;
  for(const {p,holes} of candidates)if((contains(p,x,z)||r>0&&nearEdge(p,x,z,r))&&!holes?.some(h=>contains(h,x,z)))return true;
  return false
 }
}
const driveSurface=index(streets.filter(o=>o.kind==='D'||o.kind==='I'),.065);
const eastEdge=(z,r)=>z>=eastStart+r?eastLimit:190;
const inArcade=index(eastContext.filter(o=>o.style==='arcade'),0);
export const onRoad=(x,z)=>x>=-575&&x<=eastEdge(z,0)&&z>=-1000&&z<=760&&driveSurface(x,z)
 &&(x<190||!inArcade(x,z)&&!onPaving(x,z));
// Three elevated crosswalks at Tokyo International Forum have no ground-level walls.
export const forumBridgeIds=new Set(['bldg_255deeea-8f50-4549-b404-571b83f971eb','bldg_67262e31-5d61-4db1-9be4-566c930d05ba','bldg_74d10abf-f34f-41c1-91fc-2c0902ec8099']);
// The low LOD1 silhouette west of the South Dome covers the taxi rank
// and the footpath. Only its supports have a footprint at walking level.
export const southCanopy='bldg_48fab8e2-9b16-43c2-8f67-4d8c0b64bd63';
export const northCanopy='bldg_368795e4-4ea5-4aad-92d8-1524d8463f4a';
// Street-level cut only. Keep Mitsubishi's surveyed ring for the upper
// floors and map. Both closed doors are recessed behind the east piers.
export const mcPilotis={depth:5.27,span:30};
function streetFootprints(b){
 if(b.id===kitaguchiId)return kitaguchiFootprint(b);
 // The links across Wadakura Koji, the south drive and East Tower canopy are overhead.
 if(mizuhoCanopies.has(b.id)||b.id==='bldg_af522b82-e98e-4452-8d29-16b04b1674b2')return [];
 if(b.id===mizuhoId)return mizuhoFootprint(b);
 if(b.id==='bldg_92135098-81f8-4d64-824a-9ba234530f6f'){
  const p=b.p.slice();
  // Full-height surveyed outline, inset east doors at street level only.
  p.splice(6,0,[-261.88,-455.67],[-265.01,-455.67],[-265.05,-443.67],[-261.96,-443.67]);
  return [{p}]
 }
 if(b.id===squareHall)return hallFootprint();
 if(b.id===shinTokyoId)return shinTokyoFootprint(b);
 if(b.custom==='kitte')return kitteFootprint();
 if(b.id===firstId)return hibiyaFootprint(b);
 if(b.id===brickId)return shops(b).map(p=>({p}));
 if(b.id!=='bldg_e910fbe9-acc8-4f69-8366-bee646e919e4')return [b];
 const [nw,ne,se,sw]=b.p,len=Math.hypot(se[0]-ne[0],se[1]-ne[1]);
 const dx=(se[0]-ne[0])/len,dz=(se[1]-ne[1])/len;
 const at=(u,d)=>[ne[0]+dx*u-dz*d,ne[1]+dz*u+dx*d];
 // Leave the plinths at the street and stop before the projecting shop boards.
 const n=(len-mcPilotis.span)/2,s=len-n,back=mcPilotis.depth-.46;
 return [{p:[nw,ne,at(0,-.19),at(n,-.19),at(n,back),at(s,back),at(s,-.19),at(len,-.19),se,sw]}]
}
export const inside=index(buildings.filter(o=>o.custom==='kitte'||!o.custom&&o.id!==southCanopy&&o.id!==northCanopy&&!forumBridgeIds.has(o.id))
 .flatMap(streetFootprints).concat(eastContext,{p:oazoRing}),.48);
export const onPaving=index(sidewalks,0);
export const onMedian=index(streets.filter(o=>o.kind==='M'),0);
// Eastward return of the moat, meeting the Hibiya-dori bank at x=-248.
export const wadakuraCut={x:-331,z:-232,width:166,length:56,sign:1};
export const outside=(x,z,r=0)=>(x> -414-r&&x< -248+r&&z> -232-r&&z< -176+r)||x<-575+r||x>eastEdge(z,r)-r||z<-1000+r||z>760-r||((z> -176&&x< -248+r)||(z<=-176&&z> -548&&x< -451+r))&&!onRoad(x,z)&&!onPaving(x,z);
const ids=new Map();
export const nodes=[],links=[];
function node(pair){
 const key=pair.join();
 if(!ids.has(key)){const n={x:pair[0],z:pair[1],id:nodes.length,next:[]};ids.set(key,n);nodes.push(n)}
 return ids.get(key)
}
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
for(const path of graph)for(let i=1;i<path.length;i++){
 const a=node(path[i-1]),b=node(path[i]),len=gap(a,b);
 if(!len)continue;
 const l={a,b,len,yaw:Math.atan2(b.x-a.x,a.z-b.z)};
 a.next.push([b,len]);b.next.push([a,len]);links.push(l)
}
export function roadAt(p,safe=false){
 let best=Infinity,point;
 for(const link of links){
  const {a,b,len}=link,dx=b.x-a.x,dz=b.z-a.z,m=safe?Math.min(.49,2.3/len):0;
  const t=Math.max(m,Math.min(1-m,((p.x-a.x)*dx+(p.z-a.z)*dz)/(len*len)));
  const x=a.x+t*dx,z=a.z+t*dz,d=(p.x-x)**2+(p.z-z)**2;
  if(d>=best)continue;
  if(safe&&(len<4.8||![0,-1.55,1.55].every(k=>onRoad(x+k*dx/len,z+k*dz/len))))continue;
  best=d;point={x,z,link}
 }
 return point
}
// Cache one shortest-path tree per destination link. Its costs use polyline lengths.
let last,lastCosts,next;
function shortest(e){
 if(last&&last.x===e.x&&last.z===e.z)return;
 last=e;lastCosts=new Float64Array(nodes.length).fill(Infinity);next=[];
 const open=new Set([e.link.a,e.link.b]);
 for(const n of open)lastCosts[n.id]=gap(n,e);
 while(open.size){
  let n,dist=Infinity;
  for(const p of open)if(lastCosts[p.id]<dist){dist=lastCosts[p.id];n=p}
  open.delete(n);
  for(const [m,d] of n.next)if(lastCosts[m.id]>dist+d){
   lastCosts[m.id]=dist+d;next[m.id]=n;open.add(m)
  }
 }
}
export function directions(user,target){
 const s=roadAt(user),e=roadAt(target);
 if(s.link===e.link)return [user,s,e,target];
 shortest(e);
 const val=a=>lastCosts[a.id]+gap(s,a);
 let n=val(s.link.a)<val(s.link.b)?s.link.a:s.link.b;
 const path=[user,s];
 while(n){path.push(n);n=next[n.id]}
 return [...path,e,target]
}
export const doors={};
for(const [id,label,x,z,yaw] of [
 ['kitte','KITTE 丸の内',kitteReturn.x,kitteReturn.z,kitteReturn.yaw],['maru','丸ビル',-7.2,56,-Math.PI/2],
 ['hoshinoya','星のや東京',-110.1,-689,-Math.PI/2],['palace','パレスホテル東京',-400,-268,Math.PI/2]
]){
 const {x:cx,z:cz}=roadAt({x,z},true);doors[id]={id,label,x,z,yaw,curb:{x:cx,z:cz}}
}
export const goals=[
 {x:5.2,z:-7,label:'東京駅 丸の内口',r:15},
 {x:92.32,z:124.82,label:'KITTE 丸の内',r:15},
 {x:-222,z:-33,label:'和田倉門',r:25},
 {x:-73,z:-453,label:'大手町の森',r:7,foot:true}
];
export const parking={x:-74,z:-391,label:'森の手前で降りる',r:15};
export const viewTarget=(dest,driving)=>dest?.foot&&driving?parking:dest;
export const spawn={x:-156,z:-10.95,yaw:Math.PI/2+.016,v:0,turn:0};
export const scenic={};
for(const d of Object.values(doors)){
 const {x,z,link}=roadAt(d,true);
 scenic[d.id]={x,z,yaw:link.yaw,angle:Math.atan2(d.x-x,z-d.z),label:d.label}
}
scenic.station={x:-57,z:-7.7,yaw:Math.PI/2+.017,angle:Math.PI/2-.06,label:'東京駅 丸の内口'};
for(const [id,label,x,z,yaw,tilt=0] of [
 ['walk','丸仲WALK',-157.7,228,0],
 ['meiji','明治安田ヴィレッジ 北口',-161.8,249.6,Math.PI,.212],
 ['nakadori','丸の内仲通りビル',-146.12,235.14,.31,.30],
 ['garage','明治安田ヴィレッジ 駐車場入口',-141.8,249.44,Math.PI+.346,.201],
 ['startup','TOKYO創業ステーション',-162.22,261.42,-Math.PI/2,.127],
 ['escalator','明治安田ヴィレッジ 1F',-162.22,271.12,-Math.PI/2,.17],
 ['atrium','アトリウム',-141,282.1,-Math.PI/2],
 ['forest','大手町の森',-73,-424,0],['person','丸の内仲通り',-113.6,183,0],
 ['garden','三菱一号館美術館 中庭',-46.6,341.04,2.89]]){
 // Park clear of the framing of the opposing entrances.
 const q=roadAt({x:id==='meiji'?-178:id==='nakadori'||id==='garage'?-133:x,z},true);
 scenic[id]={x:q.x,z:q.z,yaw:q.link.yaw,angle:yaw,label,tilt,foot:{x,z,yaw}}
}
export function district({x,z}){
 if(x>=-226&&x< -122&&z>=649&&z<=719)return '有楽町一丁目';
 if(z>600&&x>277-.278*(z-650))return '銀座一丁目方面';
 if(z>645&&x>102&&z>648+.033*(x-180))return '有楽町二丁目';
 if(x>-101&&x<=-65&&z>340&&z<376)return '丸の内ブリックスクエア';
 if(x>-80&&x< -30&&z>331&&z<361)return '三菱一号館美術館 中庭';
 if(x>-163.43&&x< -160.17&&z>=297.8&&z<371.2)return '明治安田ヴィレッジ 南通路';
 if(x>-206.2&&x< -122.5&&z>275.45&&z<297.8)return '明治安田ヴィレッジ アトリウム';
 if(x>-178&&x< -157&&z>255.35&&z<275.5)return '明治安田ヴィレッジ 1F';
 if(x>-153.1&&x< -117&&z>227.9&&z<=237)return '丸の内仲通りビル';
 if(z<-929)return '神田';
 if(z<-388)return x>18?'大手町二丁目':'大手町一丁目';
 if(x>13&&z>-180&&z<108)return '東京駅 丸の内';
 if(z>=-60&&z<-2)return '行幸通り';
 if(z>122&&z<393&&x<-113&&x>-212)return z<242?'丸仲WALK':'明治安田ヴィレッジ';
 return Math.abs(x+105)<9&&z>-185?'丸の内仲通り':z<117?'丸の内一丁目':z<395?'丸の内二丁目':'丸の内三丁目'
}
