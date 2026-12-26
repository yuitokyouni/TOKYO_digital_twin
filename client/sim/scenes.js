import {mitaNorth} from './mitaSeam.js';
// Central scene registry (B0). One source of truth for the set of walkable
// scenes and the extra B1 passage links, shared by the game loop (game.js) and
// the coordinate audit (scripts/audit/coordinate-inventory.mjs). Extracting it
// here does not change any coordinate; it only removes the duplicated, partial
// scene lists that let facilities (oazo, southDome, jrSouth, tokyoOte) and
// links fall out of the audit.
import {maruRooms} from '../world/marucube.js';
import {district as brickWay} from '../world/southDistrict.js';
import {oazoRooms} from '../world/oazo.js';
import {railRoom,towerRoom} from '../world/railHall.js';
import {oteZCRoom} from '../world/oteZC.js';
import {keiyoRooms} from '../world/keiyo.js';
import {southRoom} from '../world/southPassage.js';
import {jrSouthRoom} from '../world/jrSouth.js';
import {domeRoom} from '../world/southDome.js';
import {tokyoRooms} from '../world/tokyoMetro.js';
import {kitteRooms} from '../world/kitteFloors.js';
import {shinmaruRooms} from '../world/shinmaruRooms.js';
import {stationRooms} from '../world/stationRooms.js';
import {passageLinks} from './links.js';
import {villageRooms} from '../world/villageLevels.js';
import {granstaRooms} from '../world/granstaLevels.js';

const PI=Math.PI;

// The authoritative scene map. Identical composition to the former game.js
// `levels` const; game.js now imports this.
export const levels={
 brickWay,...oazoRooms,...maruRooms,...keiyoRooms,...tokyoRooms,
 tokyoSouth:southRoom,southDome:domeRoom,jrSouth:jrSouthRoom,
 ...kitteRooms,...shinmaruRooms,...stationRooms,tokyoOte:railRoom,oteB1:towerRoom,
 // Local paid-area model. It does not share the rail group's geometry or links.
 oteZC:oteZCRoom,
 // Meiji Yasuda Village floors, in street-grid metres.
 ...villageRooms,
 // Gransta Tokyo B1, the paid concourse under the 1F passages (street-grid metres).
 ...granstaRooms
};

// Extra B1 passage links a metro-concourse walker can use (formerly inline in
// game.js). Kept with the scene registry so the audit sees the same crossings.
export const b1Links=[...passageLinks,
 mitaNorth,
 {x:222.8,z:-288,yaw:PI/2,width:5.8,to:'tokyoB1',arrive:[-8,-18,PI],label:'東京駅・丸ノ内線へ'}];

// Which source module group each scene belongs to. The audit uses this to map a
// scene's local coordinates with the correct frame, without re-deriving the
// grouping from scattered imports.
export const sceneGroups={
 maru:new Set(Object.keys(maruRooms)),
 oazo:new Set(Object.keys(oazoRooms)),
 keiyo:new Set(Object.keys(keiyoRooms)),
 tokyo:new Set(Object.keys(tokyoRooms)),
 kitte:new Set(Object.keys(kitteRooms)),
 shinmaru:new Set(Object.keys(shinmaruRooms)),
 station:new Set(Object.keys(stationRooms)),
 south:new Set(['brickWay','tokyoSouth','southDome','jrSouth']),
 rail:new Set(['tokyoOte','oteB1']),
 village:new Set(Object.keys(villageRooms)),
 gransta:new Set(Object.keys(granstaRooms))
};
