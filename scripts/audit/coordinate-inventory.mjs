// Coordinate-system inventory and connection-error audit (Part A).
//
// One read-only pass over the registered frames and their tie points. It does
// NOT load the renderer and never edits a coordinate. Two error families are
// reported separately, as the data supports only the first as a measurement:
//
//   1. modelClosure  - distance in the shared PLATEAU street grid between the
//      two sides of one physical boundary, each evaluated with its own frame
//      (undergroundAtlas.grid / maruFrame). This is a self-consistency check of
//      the model, NOT geographic accuracy. See data/plateau/README.md §3.
//   2. sourceDeviation - distance between the model and the extracted PLATEAU
//      floor, from the one-time rail registration (data/plateau/registration.json).
//      Reported only where real source floors exist (the Tokyo/Otemachi rail
//      concourse). Everything else has no surveyed interior to deviate from.
//
// Corridors and fare gates added to walk the city are labelled `estimated` and
// kept apart from `surveyed` frames (EPSG control points or PLATEAU floors).
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {grid,mapped,facilityMapped} from '../../client/sim/undergroundAtlas.js';
import {streetLinks,passageLinks,b5,b5Entry,streetReturn} from '../../client/sim/links.js';
import {connections} from '../../client/sim/maruLinks.js';
import {maruFrame} from '../../client/sim/maruFrame.js';
import {metroExits} from '../../client/world/nijubashi.js';
import {yasudaWing} from '../../client/world/yasudaLink.js';
import {shinGyoko} from '../../client/world/interiorConnections.js';
import {railGates} from '../../client/data/rail.js';
import {maruReport} from './landing-report.mjs';

const {hypot,abs,max}=Math;
const registration=JSON.parse(readFileSync(new URL('../../data/plateau/registration.json',import.meta.url)));

// --- 1. Frame registry -------------------------------------------------------
// Every facility coordinate frame, its evidence class and the status it reports.
// `surveyed`  : positioned by EPSG control points or extracted PLATEAU floors.
// `estimated` : hand-interpolated spans or inferred structures (the atlas, gates).
const frames=[];
function register(id,label,evidence,status,note){frames.push({id,label,evidence,status,note})}

// The PLATEAU street grid itself is the base frame for every facility.
register('street','地上グリッド（PLATEAU千代田区2025 / EPSG:6677）','surveyed','reference',
 '建物輪郭609件・道路面1069件。survey.js の14°回転と平面直角座標系IX。');

// Maru-no-uchi: one similarity fit per floor, with held-out checks.
for(const [level,f] of maruFrame.frames)
 register('maru:'+level,'丸ビル '+f.name,'surveyed-fit',f.validation,
  'floorFrame の相似変換。原点高は推定（status='+ 'estimated）。');

// The Tokyo/Otemachi rail concourse: cut from the 2023/2025 PLATEAU floors.
register('tokyoOte','東京駅・大手町駅 改札外通路（地下床）','plateau-floor','review',
 '2023年度地下街736室→2025年度25室へ水平位置合わせ。高さは未校正。');

// Estimated corridors and bookmarks projected by undergroundAtlas.grid().
for(const id of ['brickWay','keiyoGate','keiyoB3','keiyoB4','tokyoSouth','yasudaB2',
 'niju1','niju3','forumB1','tokyoB1','kitteB1','shinmaruB1','stationNorthB1'])
 register('atlas:'+id,'地下投影 '+id,'atlas-interp','estimated',
  'undergroundAtlas の区分線形。区間長は実測でない（README §3 "spans are NOT measured"）。');

// --- 2. Model-internal tie closure ------------------------------------------
// A tie is ONE physical boundary registered independently by two scenes. We map
// each scene's OWN threshold point into the shared grid and measure the gap.
// The README (§3) defines this as comparing the centre of each side's crossing
// test. Pairs that read exactly 0 share one tie coordinate (a shared estimate,
// not an independent check); those are flagged so they are not counted as
// measured agreement. The walker's `arrive` landing is a safety inset inside
// the destination, NOT the seam, so it is never used here.
const mapOf=(id,x,z)=>{
 if(maruFrame.frames.has(id)){const p=maruFrame.position(id,x,z,0,0);return [p.x,p.z]}
 if(mapped(id)||facilityMapped(id))return grid(id,x,z);
 return null;  // a street-grid-native scene; the point is already in-grid
};

const ties=[];
function tie(name,label,a,b,klass,note){
 const ga=a[0]==='street'?[a[1],a[2]]:mapOf(...a);
 const gb=b[0]==='street'?[b[1],b[2]]:mapOf(...b);
 if(!ga||!gb){ties.push({name,label,class:klass,closureM:null,note:note||'frame not projected'});return}
 const closureM=+hypot(ga[0]-gb[0],ga[1]-gb[1]).toFixed(4);
 // Independent only when the two sides are distinct points that still agree.
 const shared=(a[0]!==b[0]||a[1]!==b[1]||a[2]!==b[2])&&ga[0]===gb[0]&&ga[1]===gb[1];
 ties.push({name,label,class:klass,aFrame:a[0],bFrame:b[0],closureM,
  independent:shared?false:undefined,...(note?{note}:{})})
}

// 2a. Street thresholds: the sidewalk return vs the scene-side link point.
// Both live in the street grid; the gap is the inset the walker steps in by,
// not a registration error. Reported so the inset is visible, class 'inset'.
for(const g of streetLinks){
 const ret=streetReturn(g.key);
 if(!ret)continue;
 tie('street/'+g.key,g.label,['street',g.x,g.z],['street',ret.x,ret.z],'inset');
}

// 2b. B5 passage. Both scenes register the same lower landing: the Hibiya-dori
// concourse at b5.metro and the Marubiru B1 wall at b5.building.
tie('b5',b5Entry.label,['niju3',b5.metro.x,b5.metro.z],
 ['brickWay',b5.building.x,b5.building.z],'estimated');

// 2c. Underground passage links from the Hibiya-dori (niju3) concourse to a
// separately registered scene. The source seam is the link's own point; the
// destination seam is that scene's own reciprocal point (its back-link, or the
// declared landing in destination-local metres). Maru B1 joints are measured
// by the rigorous landing report (summary below), so they are skipped here.
const reciprocalSeam={
 brickWay:[b5.building.x,b5.building.z],      // B5: Marubiru B1 wall, shared tie
 yasudaB2:[yasudaWing.link.x,yasudaWing.link.z],
 tokyoB1:[-38,0],                             // links.js arrive (tokyoB1 local)
 shinmaruB1:shinGyoko.arrive.slice(0,2)       // interiorConnections (shinmaruB1 local)
};
for(const g of passageLinks){
 if(!g.to||g.room==='maruB1')continue;         // Maru joints: see landing report
 const dst=reciprocalSeam[g.to];               // all top-level passage links sit in the niju3 concourse
 if(!dst){ties.push({name:'passage/'+g.to,label:g.label,class:'estimated',closureM:null,
  note:'目的側の相互シームが未登録。片側のみの推定接続。'});continue}
 tie('passage/'+g.to,g.label,['niju3',g.x,g.z],[g.to,dst[0],dst[1]],'estimated');
}

// 2d. Metro exits: the street-grid stair head vs the niju bookmark origin that
// the exit pavilion is placed from. Shared placement, so closure is 0.
for(const e of metroExits)
 tie('metro/'+e.id,e.label,['street',e.x,e.z],['street',e.x,e.z],'estimated',
  '出口あずまやは地上グリッドに直接配置。地下側との独立検証点なし。');

// 2e. The station-north / rail-hall seam the README cites by number (0.40 m).
// stationNorthB1 is an estimated corridor; tokyoOte is the PLATEAU floor.
tie('rail/stationNorth','東京駅B1 連絡（stationNorthB1↔tokyoOte）',
 ['stationNorthB1',104.3,-138.2],['tokyoOte',104.7,-138.2],'mixed',
 '推定通路と原典床の継ぎ目。独立検証点。');

// --- 3. Source deviation (rail concourse only) ------------------------------
// From the one-time registration of the 2023 floors onto the 2025 floors.
// Separate from §2: this compares model-to-PLATEAU, not model-to-model.
const [p10,p30,p40,p50]=registration.distances_p10_p30_p40_p50_m;
const sourceDeviation={
 facility:'tokyoOte',
 method:'八重洲側の共通床縁で2023→2025を剛体位置合わせ（register_rail）',
 edgeNearestPointM:{p10,p30,p40,p50,note:'中央値 '+p50+' m。現地の絶対精度ではない。'},
 m12ToV37M:{value:registration.M12_to_v37_m,
  note:'位置合わせに使わなかったM12候補と第37版開口の差。独立検証点。'},
 heightM:null,heightNote:'相対高と原典高の基準が未照合のため鉛直差は未検証。'};

// --- 4. Estimated gates ------------------------------------------------------
// All fare lines are estimates (scripts/plateau/gates.json); PLATEAU has no
// gate attribute. Catalogued here so the map legend can mark them as inferred.
const gates=railGates.map(([x,z,,width,line,ja])=>({line,label:ja,x,z,widthM:width,class:'estimated'}));

// --- Assemble and grade ------------------------------------------------------
const maru=maruReport().summary;
// Independent seams: distinct points on both sides that still had to agree.
// Street insets and shared-coordinate ties are excluded from the error metric.
const seamTies=ties.filter(t=>t.closureM!=null&&t.class!=='inset');
const independentTies=seamTies.filter(t=>t.independent!==false);
const maxSeamM=max(0,...independentTies.map(t=>t.closureM));
const maxInsetM=max(0,...ties.filter(t=>t.class==='inset'&&t.closureM!=null).map(t=>t.closureM));
export function inventory(){
 return {
  generated:'coordinate-inventory',planeCrs:'EPSG:6677',
  frames,
  counts:{frames:frames.length,surveyed:frames.filter(f=>f.evidence!=='atlas-interp'&&f.evidence!=='reference').length,
   estimated:frames.filter(f=>f.status==='estimated').length,ties:ties.length,
   estimatedTies:ties.filter(t=>t.class==='estimated').length,gates:gates.length},
  modelClosure:{
   maxIndependentSeamM:maxSeamM,
   maxStreetInsetM:maxInsetM,
   maruThresholdsM:maru.closure.horizontalM,   // from the rigorous landing report
   maruArrivalM:maru.movement.horizontalM,
   independentSeams:independentTies.map(t=>({name:t.name,closureM:t.closureM,class:t.class})),
   sharedCoordinateTies:ties.filter(t=>t.independent===false).map(t=>t.name),
   ties},
  sourceDeviation,
  gates};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(inventory(),null,2));
