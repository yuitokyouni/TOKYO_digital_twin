// Coordinate-system inventory and connection-error audit (Part A).
//
// One read-only pass over the registered frames and every declared connection.
// It does NOT load the renderer and never edits a coordinate. All comparison
// coordinates are read from the model modules (the shared scene registry in
// client/sim/scenes.js); none are written here.
//
// Connections are paired by a STABLE boundary id, never by distance. The
// reverse of a link is the destination-side link whose own crossing centre sits
// at this link's declared landing (`arrive`). Moving a connection far therefore
// grows its closure; it can never slip out of the paired set and pass unnoticed.
//
// THREE error families are reported separately (they are not comparable):
//   1. yearRegistrationM  - PLATEAU 2023->2025 alignment residual
//      (data/plateau/registration.json).
//   2. sourceDeviationM   - current model vs the extracted PLATEAU floor, where
//      a real source floor exists (the Tokyo/Otemachi rail concourse). The
//      legacy v37-diagram comparison is reported apart as a historical record.
//   3. modelClosureM      - distance in the shared PLATEAU street grid between
//      the two sides of one connection, each mapped with its own frame and its
//      OWN reverse crossing centre. Self-consistency of the model, NOT
//      geographic accuracy. See data/plateau/README.md §3 and the reverse-
//      direction pattern in tests/underground.mjs 52-75.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {grid,mapped,facilityMapped} from '../../client/sim/undergroundAtlas.js';
import {streetLinks,streetReturn} from '../../client/sim/links.js';
import {maruFrame} from '../../client/sim/maruFrame.js';
import {metroExits} from '../../client/world/nijubashi.js';
import {railGates} from '../../client/data/rail.js';
import {levels,b1Links,sceneGroups} from '../../client/sim/scenes.js';
import {yasudaWing} from '../../client/world/yasudaLink.js';
import {projectYaw} from '../../client/sim/survey.js';
import {maruReport} from './landing-report.mjs';

const {hypot,max,atan2,sin,cos,PI}=Math;
const registration=JSON.parse(readFileSync(new URL('../../data/plateau/registration.json',import.meta.url)));

// A scene's coordinates may belong to another frame's projection. The south
// district declares its links in brickWay-scene metres; the 'tokyoSouth'
// bookmark alias would place them ~100 m off.
const frameOf=id=>id==='tokyoSouth'?'brickWay':id;
// A link whose destination is 'niju7', or 'maruB1' from OUTSIDE the Maru
// floors, enters the niju3 concourse (game.js: `to==='maruB1'||to==='niju7'
// ?'niju3'`). Canonicalise the TARGET so such a link pairs with the concourse's
// reverse link — but a Maru-floor-to-maruB1 link stays an internal Maru joint.
const maruFloors=new Set([...maruFrame.frames.keys()]);
const toFrame=(id,fromScene)=>
 id==='niju7'?'niju3':
 id==='maruB1'&&!maruFloors.has(frameOf(fromScene))?'niju3':
 frameOf(id);
function toGrid(id,x,z){
 const f=frameOf(id);
 if(maruFrame.frames.has(f)){const p=maruFrame.position(f,x,z,0,0);return [p.x,p.z]}
 if(mapped(f)||facilityMapped(f))return grid(f,x,z);
 return null;
}
// Grid heading of a scene-local gaze, through the same projection as the point.
function gridYaw(id,x,z,yaw){
 const f=frameOf(id);
 try{return projectYaw((u,v)=>{const g=toGrid(f,u,v);return {x:g[0],z:g[1]}},x,z,yaw)}
 catch{return null}
}

// --- 1. Frame registry -------------------------------------------------------
// evidence  : what kind of evidence anchors the frame.
// status    : its validation state. A control-fit frame with ZERO independent
//             held-out checks is reported 'unverified', never 'surveyed'.
// heightRef : vertical datum state, kept apart from the horizontal frame.
const frames=[];
const register=(id,label,evidence,status,heightRef,note,independentChecks)=>
 frames.push({id,label,evidence,status,heightRef,independentChecks,note});

register('street','地上グリッド（PLATEAU千代田区2025 / EPSG:6677）','plateau-ground','reference','ground-datum',
 '建物輪郭609件・道路面1069件。survey.js の14°回転と平面直角座標系IX。',null);
for(const [level,f] of maruFrame.frames){
 const checks=f.held?.length??0;
 register('maru:'+level,'丸ビル '+f.name,'control-fit',
  checks?f.validation:'unverified','estimated',
  'floorFrame の相似変換。独立検証点'+checks+'件。階高・原点高は推定。',checks);
}
register('atlas:oteB1','大手町タワー B1','atlas-interp','estimated','estimated',
 '施設図のBエスカレーターをB2の推定位置に重ねた。B1の床寸法と階高は未実測。',0);
register('tokyoOte','東京駅・大手町駅 改札外通路（地下床）','plateau-floor','review','unverified',
 '2023年度地下街→2025年度25室へ水平位置合わせ。鉛直基準は未照合。',null);
register('local:oteZC','大手町駅　半蔵門線・千代田線乗換踊り場','atlas-interp','estimated','estimated',
 '構内図と写真から推定した局所座標。地上や他階への接続位置は未確定。',0);
for(const [id,label] of [['village1','明治安田生命ビル 1F 北口ロビー'],['villageB1','明治安田ヴィレッジ B1'],['village3','明治安田生命ビル 3F'],['granstaB1','グランスタ東京 B1（改札内）']])
 register('grid:'+id,label+'（街区座標）','atlas-interp','estimated','estimated',
  '地上と同じ街区座標を使う屋内層。敷居とエスカレーターの継ぎ目は同一点。内装・階高・店舗位置は推定。',0);
for(const id of ['brickWay','keiyoGate','keiyoB3','keiyoB4','tokyoSouth','yasudaB2',
 'niju1','niju3','forumB1','tokyoB1','kitteB1','shinmaruB1','stationNorthB1',
 'oazoB1','oazo1','oazo2','oazo3','oazo4','southDome','jrSouth','stationNorth','stationCentral','stationConcourse'])
 register('atlas:'+id,'地下投影 '+id,'atlas-interp','estimated','estimated',
  'undergroundAtlas の区分線形。区間長は実測でない（README §3 "spans are NOT measured"）。',0);

// Surveyed-derived frames need positive independent evidence: a PLATEAU ground
// or floor anchor, or a control fit with at least one held-out check.
const surveyedDerived=f=>f.evidence==='plateau-ground'||f.evidence==='plateau-floor'||
 (f.evidence==='control-fit'&&f.independentChecks>0);

// --- 2. Connection enumeration ----------------------------------------------
// Every crossing with its owning scene, from the shared registry. keiyo/oazo
// alias links re-exposed by the south district are skipped here; they belong to
// their own keiyo*/oazo* scene and would otherwise be double-counted.
const maruSceneSet=new Set([...maruFrame.frames.keys()]);
function collectSides(){
 const sides=[];
 // Stable per-door index: the ordinal of this link among the same scene's
 // links to the same destination (declaration order, not coordinates). It
 // gives every door of a multi-door exit its own id, so moving one door is
 // audited on its own and cannot hide behind a sibling.
 const seenPair=new Map();
 const index=(scene,to)=>{const k=scene+'>'+to;const n=seenPair.get(k)||0;seenPair.set(k,n+1);return n};
 for(const [scene,room] of Object.entries(levels)){
  if(scene==='tokyoSouth')continue;   // bookmark alias of the brickWay frame; brickWay owns these links
  for(const l of room.links||[]){
   if((l.keiyo||l.oazo||l.transfer)&&scene==='brickWay')continue;         // alias of keiyo*/oazo* scenes
   sides.push({scene,to:l.to,x:l.x,z:l.z,yaw:l.yaw,arrive:l.arrive,label:l.label,
    key:l.key,kind:l.kind,manual:l.manual,door:index(scene,l.to)});
  }
 }
 // Extra B1 passage links from the shared registry, EXCEPT the Maru B1 joints,
 // which landing-report measures. A Maru joint carries a `joint` id.
 for(const l of b1Links){
  if(l.joint||maruSceneSet.has(frameOf(l.to)))continue;
  sides.push({scene:'niju3',to:l.to,x:l.x,z:l.z,yaw:l.yaw,arrive:l.arrive,label:l.label,kind:l.kind});
 }
 // Meiji Yasuda B2 declares its reverse link standalone (not in a room array).
 const y=yasudaWing.link;
 sides.push({scene:'yasudaB2',to:y.to,x:y.x,z:y.z,yaw:y.yaw,arrive:y.arrive,label:y.label,kind:y.kind});
 return sides;
}

// Street doors: compare the scene door against the RAW sidewalk coordinate, not
// streetReturn()'s inset. The inset is the walk-in offset, not a registration.
const streetRaw=new Map();
for(const g of streetLinks){
 const r=streetReturn(g.key);                       // id/label/yaw bookkeeping
 if(r)streetRaw.set(g.key,{label:g.label,grid:[g.x,g.z],yaw:g.yaw});
}
const metroById=new Map(metroExits.map(e=>[e.id,{label:e.label,grid:[e.x,e.z],yaw:e.yaw}]));
const nijuScene=s=>s==='niju1'||s==='niju3';

const evA=s=>s==='street'?'plateau-ground':s==='tokyoOte'?'plateau-floor':
 maruFrame.frames.has(frameOf(s))?'control-fit':'atlas-interp';
// The B2 commercial extension west of the surveyed concourse is estimated,
// just like its matching B1 gallery. Their shared stair is one authored link.
const gradeOf=(a,b)=>a==='oteB1'||b==='oteB1'?'estimated':evA(a)==='atlas-interp'||evA(b)==='atlas-interp'
 ?(evA(a)==='plateau-floor'||evA(b)==='plateau-floor'?'mixed':'estimated'):'surveyed';
const headingDiffDeg=(a,b)=>a==null||b==null?null:
 +(Math.abs(atan2(sin(b-a),cos(b-a)))*180/PI).toFixed(3);

function auditConnections(){
 const sides=collectSides();
 for(const s of sides)s.grid=toGrid(s.scene,s.x,s.z);
 const maruSceneSet=new Set([...maruFrame.frames.keys()]);
 // A boundary is Maru-internal only when BOTH scenes are Maru floors. A link
 // targeting 'maruB1' from the niju3 concourse is a cross-facility seam, not a
 // Maru joint, so canonicalise the target first.
 const inMaru=s=>maruSceneSet.has(frameOf(s.scene))&&maruSceneSet.has(toFrame(s.to,s.scene));

 // Reverse links on the same frame pair, naming each other's scene back. This
 // candidate set is purely structural (scene names), independent of any
 // coordinate, so it never changes when a scene's projection drifts.
 const reverseCandidates=side=>sides.filter(o=>o!==side&&
  frameOf(o.scene)===toFrame(side.to,side.scene)&&toFrame(o.to,o.scene)===frameOf(side.scene));
 // Pick the reverse link encoding the SAME physical opening:
 //  - a 1:1 frame pair is unambiguous;
 //  - parallel openings (escalator banks) are told apart by the authored
 //    landing: a link's `arrive` (destination-local) sits at its reverse's own
 //    crossing centre. `arrive` is structural, so moving a link's (x,z) cannot
 //    switch or drop the partner — the closure simply grows.
 function reverseLink(side){
  const cands=reverseCandidates(side);
  if(cands.length===0)return null;
  // 1:1 frame pair (one opening each way) is unambiguous.
  const forwardPeers=sides.filter(o=>frameOf(o.scene)===frameOf(side.scene)&&toFrame(o.to,o.scene)===toFrame(side.to,side.scene));
  if(cands.length===1&&forwardPeers.length===1)return cands[0];
  // Several openings on this pair: match the specific one by the authored
  // landing, and require the landing to actually sit at the reverse door.
  if(!side.arrive)return null;
  const [ax,az]=side.arrive;
  let best=null;
  for(const o of cands){
   const d=hypot(o.x-ax,o.z-az);                           // my landing ≈ its door (local)
   if(!best||d<best.d)best={side:o,d};
  }
  // Tolerance admits the authored landing offset (≤~3.5 m) while staying far
  // below the separation between distinct openings on any one frame pair.
  return best&&best.d<4?best.side:null;
 }

 // Canonical boundary id: the unordered pair of (frame, declared-landing) tags.
 // The landing is structural, so both directions of one opening map to the same
 // id regardless of the live (x,z) — it survives a deliberate coordinate move.
 const boundaryId=(a,b)=>{
  const tag=s=>frameOf(s.scene)+'->'+toFrame(s.to,s.scene)+'@'+
   (s.arrive?(+s.arrive[0]).toFixed(1)+','+(+s.arrive[1]).toFixed(1):(+s.x).toFixed(1)+','+(+s.z).toFixed(1));
  return [tag(a),tag(b)].sort().join('~');
 };

 const seen=new Set();
 const records=[];
 let total=0;
 const push=(id,rec)=>{if(seen.has(id))return;seen.add(id);records.push({id,...rec})};
 for(const side of sides){
  total++;
  if(inMaru(side))continue;                       // measured by landing-report
  const base={boundary:side.scene+'→'+side.to,label:side.label};
  // Street door or metro exit: reverse is the raw sidewalk / exit coordinate.
  const exit=(metroById.has(side.to)&&nijuScene(side.scene)&&metroById.get(side.to))||
   (streetRaw.has(side.to)&&streetRaw.get(side.to))||(side.key&&streetRaw.get(side.key))||null;
  if(exit){
   if(!side.grid){push('unv@'+side.scene+'~'+side.to+'@'+side.x+','+side.z,
    {...base,status:'unverified',reason:'投影不可の場面'});continue}
   // Per-door id (key, else target + door ordinal), so each door of a
   // multi-door exit is audited separately — moving one is always caught.
   const id='exit@'+(side.key||side.to+'#'+side.door);
   // Heading compared with aligned travel direction: the door's outward gaze
   // vs the street exit's outward gaze (the return faces back, so add PI).
   push(id,{...base,status:'audited',reverseVia:metroById.has(side.to)?'metro':'street',
    class:'ground-exit',aScene:side.scene,bScene:'street',door:side.door,
    aGrid:[...side.grid],bGrid:[...exit.grid],
    offsetM:+hypot(side.grid[0]-exit.grid[0],side.grid[1]-exit.grid[1]).toFixed(5),
    headingDeg:headingDiffDeg(gridYaw(side.scene,side.x,side.z,side.yaw),exit.yaw+PI)});
   continue;
  }
  const rev=reverseLink(side);
  if(!rev||!side.grid||!rev.grid){
   push('unv@'+side.scene+'~'+side.to+'@'+side.x+','+side.z,
    {...base,status:'unverified',
     reason:!side.grid?'投影不可の場面':!rev?'逆方向リンクが未登録':'目的側が投影不可',
     framePair:[frameOf(side.scene),frameOf(side.to)].sort().join('~')});
   continue;
  }
  const id=boundaryId(side,rev);
  push(id,{...base,status:'audited',reverseVia:'link',class:gradeOf(side.scene,rev.scene),
   aScene:side.scene,bScene:rev.scene,
   aGrid:[...side.grid],bGrid:[...rev.grid],
   closureM:+hypot(side.grid[0]-rev.grid[0],side.grid[1]-rev.grid[1]).toFixed(5),
   headingDeg:headingDiffDeg(gridYaw(side.scene,side.x,side.z,side.yaw),
    gridYaw(rev.scene,rev.x,rev.z,rev.yaw+PI))});
 }
 return {total,records};
}

// --- 3. Error families (three, kept separate) -------------------------------
const [p10,p30,p40,p50]=registration.distances_p10_p30_p40_p50_m;
const errorFamilies=records=>({
 yearRegistrationM:{
  scope:'PLATEAU 2023年度 → 2025年度 の床の水平位置合わせ残差',
  edgeNearestPointPercentilesM:{p10,p30,p40,p50},
  splitHalvesDeg:registration.split_deg_x_z.map(v=>v[0]),
  note:'同一資料内の再現性。現地の絶対精度ではない。'},
 sourceDeviationM:{
  scope:'現在の模型 vs 抽出した原典床（tokyoOte のみ）',
  recomputedM:null,
  recomputedNote:'現模型と原典床から再計算する独立検証点は未実装。第37版比較とは別に算出する。',
  heightM:null,heightNote:'相対高と原典高の基準が未照合のため鉛直差は未検証。'},
 legacyV37M:{
  scope:'第37版の模型との比較記録（歴史的記録。現模型と原典の差ではない）',
  m12ToV37M:registration.M12_to_v37_m,
  note:'register_rail の M12 候補と第37版開口の距離。再計算の原典誤差とは分離。'},
 modelClosureM:{
  scope:'模型内部：一つの境界を両側が各自の座標系と逆方向接続中心で登録',
  maxSceneSeamM:max(0,...records.filter(c=>c.closureM!=null).map(c=>c.closureM)),
  note:'README §3 の両側接続中心の比較。arrive（到着インセット）は使わない。'}
});

// --- 4. Estimated gates ------------------------------------------------------
const gates=railGates.map(([x,z,,width,line,ja])=>({line,label:ja,x,z,widthM:width,class:'estimated'}));

export function inventory(){
 const maru=maruReport().summary;
 const {total,records}=auditConnections();
 const audited=records.filter(c=>c.status==='audited');
 const unverified=records.filter(c=>c.status==='unverified');
 const seams=audited.filter(c=>c.closureM!=null);
 const grounds=audited.filter(c=>c.offsetM!=null);
 // Rankings (point: expose the biggest discontinuities first).
 const byPosition=[...seams,...grounds]
  .map(c=>({boundary:c.boundary,class:c.class,distanceM:c.closureM??c.offsetM,headingDeg:c.headingDeg}))
  .sort((a,b)=>b.distanceM-a.distanceM);
 const byHeading=byPosition.filter(c=>c.headingDeg!=null)
  .slice().sort((a,b)=>b.headingDeg-a.headingDeg);
 return {
  generated:'coordinate-inventory',planeCrs:'EPSG:6677',
  frames,
  frameCounts:{total:frames.length,
   surveyedDerived:frames.filter(surveyedDerived).length,
   estimated:frames.filter(f=>f.status==='estimated').length,
   unverified:frames.filter(f=>f.status==='unverified').length},
  connections:{
   total,boundaries:records.length,audited:audited.length,
   sceneSeams:seams.length,groundExits:grounds.length,maruJoints:maru.joints,
   unverified:unverified.length,
   unverifiedList:unverified.map(c=>({boundary:c.boundary,reason:c.reason})),
   positionRanking:byPosition,
   headingRanking:byHeading.map(c=>({boundary:c.boundary,headingDeg:c.headingDeg,distanceM:c.distanceM})),
   records},
  errorFamilies:errorFamilies(records),
  gates};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(inventory(),null,2));
