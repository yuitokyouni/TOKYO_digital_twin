// A shared, unrotated walking frame. These are model metres, not GIS fixes.
// The 12 doorway meets the west wall of Art Road, 28 m before Babasaki.
// At the station the unpaid hall starts at x=32, with its west opening at z=0.
import {kitteStation as kLink} from './interiorConnections.js';
export const art={x:-13.75,z:-133.5,half:4.25,end:130.5,door:105.5};
export const jr={x:51,z:0,west:32,y:1.6,gate:-4,axis:-14};
export const offset={keiyoGate:jr,tokyoSouth:art};
export function toSouth(id,p){
 const origin=offset[id];
 if(!origin)return p;
 // v20 bookmarks on the superseded crossbar. Keep their side of the junction.
 if(id==='tokyoSouth'&&p.z>art.end)return {...p,x:art.x+p.x,z:0};
 return {...p,x:p.x+origin.x,z:p.z+origin.z}
}
export function fromSouth(p){
 const kitte=p.x>=art.x+kLink.wall&&p.x<=art.x+kLink.end&&Math.abs(p.z-art.z-kLink.z)<=kLink.width/2+.16;
 const id=p.x>=jr.west?'keiyoGate':kitte||p.x>=art.x-7.5&&p.x<=art.x+7.5&&p.z< -3&&
  (p.z< -76.5||p.x>=art.x-art.half)?'tokyoSouth':'brickWay';
 const origin=offset[id];
 return {id,point:origin?{x:p.x-origin.x,z:p.z-origin.z}:p}
}
// B1 only. Key order follows the building's directory. Each anchor is
// [door x,door z,short map label,frontage width] in the compressed hall.
// The Annex and Nijubashimae exits flank the first three shop fronts.
// West is at the top of the B1 plan. The landing lies west of the
// bottom comb. South (+z) is on the left when arriving from JR.
export const parkLift={x:-58,z:-29.24,half:1.76,run:8.2,rise:4.24,landing:3.2};
const corner=3.38/Math.SQRT2;
export const stores={
 akira:[-93,-17.07,'焼鶏 あきら',5.58],
 ten:[-93,-23.16,'焼肉 天 がむしゃら',6.6],
 sugimoto:[-93,-28.98,'らぁ麺 すぎ本',5.04],
 sushi:[-81,-22.95,'まんてん鮨',11],
 tama:[-84.76,-17,'TAMA',4.48],
 fish:[-78.48,-17,'魚料理 渋谷 吉成本店',8.08],
 pork:[-71.55,-17,'豚専門 清水',5.78],
 sio:[-63.73,-17,'o/sio',6.94],
 suage:[-53,-20.1,'Suage',6.2],
 coffee:[parkLift.x+corner,parkLift.z-parkLift.half-.84-corner,'スターバックス',6.76],
 law:[-66.5,-23,'ローソン',11]
};
