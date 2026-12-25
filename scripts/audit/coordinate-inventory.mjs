// Coordinate-system inventory and connection-error audit (Part A).
//
// One read-only pass over the registered frames and every declared connection.
// It does NOT load the renderer and never edits a coordinate. All comparison
// coordinates are read from the model modules; none are written here.
//
// THREE error families are reported separately (they are not comparable):
//   1. yearRegistrationM  - PLATEAU 2023->2025 alignment residual, from the
//      one-time rail registration (data/plateau/registration.json).
//   2. sourceDeviationM   - current model vs the extracted PLATEAU floor, where
//      a real source floor exists (the Tokyo/Otemachi rail concourse).
//   3. modelClosureM      - distance in the shared PLATEAU street grid between
//      the two sides of one connection, each mapped with its own frame and its
//      OWN reverse crossing centre (never the arrival inset). Self-consistency
//      of the model, NOT geographic accuracy. See data/plateau/README.md §3 and
//      the reference pattern in tests/underground.mjs.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {grid,mapped,facilityMapped} from '../../client/sim/undergroundAtlas.js';
import {streetLinks,passageLinks,streetReturn} from '../../client/sim/links.js';
import {connections} from '../../client/sim/maruLinks.js';
import {maruFrame} from '../../client/sim/maruFrame.js';
import {metroExits} from '../../client/world/nijubashi.js';
import {railGates} from '../../client/data/rail.js';
import {tokyoRooms} from '../../client/world/tokyoMetro.js';
import {keiyoRooms} from '../../client/world/keiyo.js';
import {shinmaruRooms} from '../../client/world/shinmaruRooms.js';
import {stationRooms} from '../../client/world/stationRooms.js';
import {kitteRooms} from '../../client/world/kitteFloors.js';
import {district} from '../../client/world/southDistrict.js';
import {yasudaWing} from '../../client/world/yasudaLink.js';
import {maruReport} from './landing-report.mjs';

const {hypot,max}=Math;
const registration=JSON.parse(readFileSync(new URL('../../data/plateau/registration.json',import.meta.url)));

// Every scene that owns `links`. These supply the reverse crossing centre of
// each connection, so a destination is compared on its OWN registered point.
// The district (south frame) declares its links in the brickWay scene's local
// metres, so its frame id for projection is 'brickWay', not the 'tokyoSouth'
// bookmark alias. Keeping the alias here would place its openings ~100 m off.
const rooms={...tokyoRooms,...keiyoRooms,...shinmaruRooms,...stationRooms,...kitteRooms};
const districtScene='brickWay';

// Map a scene-local point to the shared street grid with that scene's frame.
// `null` for a scene the atlas does not project (so the caller can record it
// as unverified rather than invent a number). `frameOf` lets a scene whose
// coordinates belong to another frame (the district alias) project correctly
// while still matching by its own id.
const frameOf=id=>id==='tokyoSouth'?districtScene:id;
function toGrid(id,x,z){
 const f=frameOf(id);
 if(maruFrame.frames.has(f)){const p=maruFrame.position(f,x,z,0,0);return [p.x,p.z]}
 if(mapped(f)||facilityMapped(f))return grid(f,x,z);
 return null;
}

// --- 1. Frame registry -------------------------------------------------------
// evidence  : how the frame is positioned (what kind of evidence anchors it).
// status    : the validation state the frame itself reports.
// heightRef : vertical datum status, kept apart from the horizontal frame.
const frames=[];
const register=(id,label,evidence,status,heightRef,note)=>
 frames.push({id,label,evidence,status,heightRef,note});

register('street','地上グリッド（PLATEAU千代田区2025 / EPSG:6677）','plateau-ground','reference','ground-datum',
 '建物輪郭609件・道路面1069件。survey.js の14°回転と平面直角座標系IX。');
for(const [level,f] of maruFrame.frames)
 register('maru:'+level,'丸ビル '+f.name,'control-fit',f.validation,'estimated',
  'floorFrame の相似変換（保留点検査あり）。階高・原点高は推定。');
register('tokyoOte','東京駅・大手町駅 改札外通路（地下床）','plateau-floor','review','unverified',
 '2023年度地下街→2025年度25室へ水平位置合わせ。鉛直基準は未照合。');
for(const id of ['brickWay','keiyoGate','keiyoB3','keiyoB4','tokyoSouth','yasudaB2',
 'niju1','niju3','forumB1','tokyoB1','kitteB1','shinmaruB1','stationNorthB1'])
 register('atlas:'+id,'地下投影 '+id,'atlas-interp','estimated','estimated',
  'undergroundAtlas の区分線形。区間長は実測でない（README §3 "spans are NOT measured"）。');

// Evidence that counts as surveyed-derived (vs hand-interpolated or inferred).
const SURVEYED_EVIDENCE=new Set(['plateau-ground','plateau-floor','control-fit']);

// --- 2. Connection enumeration ----------------------------------------------
// Recomputed on each inventory() call so a change to any model link coordinate
// (in a frame module) is reflected, never cached. A connection is one physical
// boundary; each directed link is paired with its reverse so both sides are
// mapped on their own registered crossing centre.
const nijuScene=s=>s==='niju1'||s==='niju3';
const evA=s=>s==='street'?'plateau-ground':s==='tokyoOte'?'plateau-floor':
 maruFrame.frames.has(frameOf(s))?'control-fit':'atlas-interp';
const gradeOf=(a,b)=>evA(a)==='atlas-interp'||evA(b)==='atlas-interp'
 ?(evA(a)==='plateau-floor'||evA(b)==='plateau-floor'?'mixed':'estimated'):'surveyed';

function auditConnections(){
 const sides=[];                      // {scene, to, x, z, label, key, kind, origin}
 for(const [scene,room] of Object.entries(rooms))
  for(const l of room.links||[])
   sides.push({scene,to:l.to,x:l.x,z:l.z,label:l.label,key:l.key,kind:l.kind,origin:'room'});
 // District (south frame): matched as 'tokyoSouth', projected via brickWay.
 for(const l of district.links||[])
  sides.push({scene:'tokyoSouth',to:l.to,x:l.x,z:l.z,label:l.label,key:l.key,kind:l.kind,origin:'district'});
 for(const l of passageLinks)
  sides.push({scene:l.room||'niju3',to:l.to,x:l.x,z:l.z,label:l.label,key:l.key,kind:l.kind,origin:'passage'});
 // Meiji Yasuda B2 declares its reverse link standalone (not in a room array).
 sides.push({scene:'yasudaB2',to:yasudaWing.link.to,x:yasudaWing.link.x,z:yasudaWing.link.z,
  label:yasudaWing.link.label,kind:yasudaWing.link.kind,origin:'yasuda'});

 // Street returns keyed by the sidewalk `key`, metro exits keyed by exit id.
 const streetByKey=new Map();
 for(const g of streetLinks){const r=streetReturn(g.key);if(r)streetByKey.set(g.key,{label:g.label,grid:[r.x,r.z]})}
 const metroById=new Map(metroExits.map(e=>[e.id,{label:e.label,grid:[e.x,e.z]}]));
 const streetReverse=side=>streetByKey.get(side.to)||(side.key&&streetByKey.get(side.key))||null;
 const metroReverse=side=>metroById.has(side.to)&&nijuScene(side.scene)?metroById.get(side.to):null;

 for(const s of sides)s.grid=toGrid(s.scene,s.x,s.z);
 const maruSceneSet=new Set([...maruFrame.frames.keys()]);
 const inMaru=s=>maruSceneSet.has(frameOf(s.scene))&&maruSceneSet.has(s.to);

 // Underground scene↔scene reverse: the opposite-frame side that names this
 // scene back, closest in the grid. Matches the physical opening even when the
 // two scenes use different bookmark aliases (maruB1/niju3, tokyoSouth/
 // brickWay), and keeps parallel escalators one-to-one. The proximity fallback
 // is capped so a far-away same-name link can never win.
 function undergroundPartner(side){
  let best=null;
  for(const o of sides){
   if(o===side||!o.grid)continue;
   if(frameOf(o.scene)!==frameOf(side.to))continue;
   const named=frameOf(o.to)===frameOf(side.scene);
   const d=hypot(o.grid[0]-side.grid[0],o.grid[1]-side.grid[1]);
   if(!named&&d>2)continue;
   if(!best||d<best.d)best={side:o,d,named};
  }
  return best;
 }

 const seen=new Set();
 const records=[];
 let total=0;
 const record=r=>{if(!seen.has(r.key)){seen.add(r.key);delete r.key;records.push(r)}};
 for(const side of sides){
  total++;
  if(inMaru(side))continue;                      // measured by landing-report
  const base={boundary:side.scene+'→'+side.to,label:side.label};
  if(!side.grid){
   record({...base,key:'unv@'+side.scene+'~'+side.to+'@'+(side.key||side.x+','+side.z),
    status:'unverified',reason:'投影不可の場面',scenes:[side.scene,side.to]});
   continue;
  }
  // Street door / metro exit: reverse is the sidewalk point keyed by the exit.
  const exit=metroReverse(side)||streetReverse(side);
  if(exit){
   const gapM=+hypot(side.grid[0]-exit.grid[0],side.grid[1]-exit.grid[1]).toFixed(5);
   record({...base,key:'exit@'+(side.key||side.to)+'@'+side.scene,status:'audited',
    reverseVia:metroReverse(side)?'metro':'street',
    class:'street-door',aScene:side.scene,bScene:'street',gapM});
   continue;
  }
  const rev=undergroundPartner(side);
  if(!rev){
   record({...base,key:'unv@'+side.scene+'~'+side.to+'@'+(side.key||side.x+','+side.z),
    status:'unverified',reason:'目的側の逆方向接続中心が未登録',
    framePair:[frameOf(side.scene),frameOf(side.to)].sort().join('~'),scenes:[side.scene,side.to]});
   continue;
  }
  const b=rev.side,mid=[(side.grid[0]+b.grid[0])/2,(side.grid[1]+b.grid[1])/2];
  record({...base,key:[frameOf(side.scene),frameOf(side.to)].sort().join('~')+'@'+mid.map(n=>n.toFixed(2)).join(','),
   status:'audited',reverseVia:'link',class:gradeOf(side.scene,b.scene),
   aScene:side.scene,bScene:b.scene,closureM:+rev.d.toFixed(5)});
 }
 return {total,records};
}

// --- 3. Three separate error families ---------------------------------------
const [p10,p30,p40,p50]=registration.distances_p10_p30_p40_p50_m;
const errorFamilies=maruSummary=>({
 yearRegistrationM:{
  scope:'PLATEAU 2023年度 → 2025年度 の床の水平位置合わせ残差',
  edgeNearestPointPercentilesM:{p10,p30,p40,p50},
  splitHalvesDeg:registration.split_deg_x_z.map(v=>v[0]),
  note:'同一資料内の再現性。現地の絶対精度ではない。'},
 sourceDeviationM:{
  scope:'現在の模型 vs 抽出した原典床（tokyoOte のみ）',
  m12ToV37M:registration.M12_to_v37_m,
  heightM:null,heightNote:'相対高と原典高の基準が未照合のため鉛直差は未検証。',
  note:'実在床のない施設には算出しない。'},
 modelClosureM:{
  scope:'模型内部：一つの境界を両側が各自の座標系と逆方向の接続中心で登録',
  maxSceneSeamM:max(0,...maruSummary.records.filter(c=>c.closureM!=null).map(c=>c.closureM)),
  maxStreetDoorGapM:max(0,...maruSummary.records.filter(c=>c.gapM!=null).map(c=>c.gapM)),
  maruThresholdsM:maruSummary.maru.closure.horizontalM,
  maruArrivalM:maruSummary.maru.movement.horizontalM,
  note:'README §3 の両側接続中心の比較。arrive（到着インセット）は使わない。地上入口と地下扉の距離は別枠で全件掲載（大小で分類しない）。'}
});

// --- 4. Estimated gates ------------------------------------------------------
const gates=railGates.map(([x,z,,width,line,ja])=>({line,label:ja,x,z,widthM:width,class:'estimated'}));

export function inventory(){
 // Maru interior joints are audited rigorously and separately by landing-report.
 const maru=maruReport().summary;
 const {total,records:connectionsAudited}=auditConnections();
 const audited=connectionsAudited.filter(c=>c.status==='audited');
 // Drop an unverified record whose frame-pair boundary was audited from the
 // other direction (one physical boundary, counted once as audited).
 const auditedPairs=new Set(audited.filter(c=>c.closureM!=null)
  .map(c=>[frameOf(c.aScene),frameOf(c.bScene)].sort().join('~')));
 const unverifiedRecords=connectionsAudited.filter(c=>c.status==='unverified'&&!auditedPairs.has(c.framePair));
 const seams=audited.filter(c=>c.closureM!=null);
 const over=seams.filter(c=>c.closureM>0.05);   // seams worth a note
 return {
  generated:'coordinate-inventory',planeCrs:'EPSG:6677',
  frames,
  frameCounts:{total:frames.length,
   surveyedDerived:frames.filter(f=>SURVEYED_EVIDENCE.has(f.evidence)).length,
   estimated:frames.filter(f=>f.status==='estimated').length},
  connections:{
   total,                                  // every directed link declared
   boundaries:connectionsAudited.length,   // unique physical boundaries
   audited:audited.length,                 // both sides had a registered point
   sceneSeams:seams.length,                // scene↔scene seams with a closure
   streetDoors:audited.filter(c=>c.gapM!=null).length,
   maruJoints:maru.joints,                 // measured separately by landing-report
   unverified:unverifiedRecords.length,
   unverifiedList:unverifiedRecords.map(c=>({boundary:c.boundary,reason:c.reason})),
   nonZeroSeams:over.map(c=>({boundary:c.boundary,closureM:c.closureM,class:c.class})),
   streetDoorGaps:audited.filter(c=>c.gapM!=null)
    .map(c=>({boundary:c.boundary,gapM:c.gapM})).sort((a,b)=>b.gapM-a.gapM),
   records:connectionsAudited},
  errorFamilies:errorFamilies({records:connectionsAudited,maru}),
  gates};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(inventory(),null,2));
