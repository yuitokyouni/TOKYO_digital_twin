// Joint horizontal layout of the unpaid Tokyo north passage. A route ends
// at the same physical line on both sides. Interior turns and widths are
// estimates, not permissions to cross a PLATEAU InteriorWallSurface.
// See scripts/audit/north-network.md for the sources and the rejected fit.
import {northExits} from './northExits.js';
import {shinStationGate} from '../world/shinmaruLayout.js';

const thresholds=Object.fromEntries(northExits.map(({n,hall})=>[n,[hall.x,hall.z]]));
const {8:m8,9:m9,10:m10,11:m11}=thresholds;
export const northTies={
 shin:[shinStationGate.x,shinStationGate.z],central:[39.2,-10.1],
 oazo:[100.5,-174],east:[104.7,-138.2],m12:[105.2,-143],jrGate:[148.4,-116.88]
};
const {shin,central,oazo,east,m12,jrGate}=northTies;
// West of the centre island. M9 follows the building's east arcade; M8
// branches toward the bus plaza. The gallery runs between M10 and M11.
const lobbyZ=shin[1],spineX=7.6,busZ=-123.4,westZ=-159.2,exhibitZ=-168;
const turnX=41.74; // room 143 / 670 seam midpoint, plan hint only
const northX=16.1,junction=[oazo[0],exhibitZ];
const westX=-2.1;
export const northArcade={westX,spineX};
const lobby=[spineX,lobbyZ],bus=[spineX,busZ],west=[spineX,westZ];
const hotel=[northX,westZ],gallery=[turnX,westZ],jr=[oazo[0],east[1]],rotunda=[oazo[0],m12[1]];
// Explicit junctions are shared by all touching polylines. The plan,
// painted tactile line, lighting and rectangular floor union follow them.
export const northRoutes=[
 ['central',8.8,[central,[central[0],-13.4],[spineX,-13.4],lobby]],
 ['shin',4.5,[shin,[westX,lobbyZ],lobby]],
 ['M9',4.2,[[westX,lobbyZ],[westX,-146.8],[m9[0],-146.8],m9]],
 ['metro',8.4,[lobby,bus,west,hotel]],
 ['M8',5.4,[bus,[m8[0],busZ],m8]],
 ['M10',5.2,[hotel,[northX,-166.7],[30.5,-166.7],[30.5,-177.8],[m10[0],-177.8],m10]],
 ['gallery',7.4,[hotel,gallery,[turnX,exhibitZ],junction]],
 ['M11',3.8,[gallery,[turnX,m11[1]],m11]],
 ['east',5.4,[jr,east]],
 ['oazo',9,[jr,rotunda,junction,oazo]],
 ['M12',3.1,[rotunda,m12]],
 // Paid-side connection: south from the rotunda, then east under the
 // north dome to the Marunouchi Underground North Gate (JR). Its route and
 // width are estimates; the gate itself sits below the 1F north gate.
 ['jrGate',6,[rotunda,[rotunda[0],jrGate[1]],[141,jrGate[1]]]]
];
export const northPaths=northRoutes.map(r=>r[2]);
const wells=new Map(northExits.map(w=>['M'+w.n,w]));
function strip([x,z],[u,v],half,begin,end){
 if(x===u)return [x-half,x+half,Math.min(z,v)-(z<v?begin:end),Math.max(z,v)+(z<v?end:begin)];
 if(z!==v)throw Error('Expected orthogonal north corridor');
 return [Math.min(x,u)-(x<u?begin:end),Math.max(x,u)+(x<u?end:begin),z-half,z+half];
}
export const northRects=northRoutes.flatMap(([id,width,points])=>{
 const half=width/2,w=wells.get(id),areas=[];
 for(let i=1;i<points.length;i++){
  const isEnd=i===points.length-1;
  // A reduced end cap leaves the visible flights above the walkable floor.
  const from=i===1&&['shin','central'].includes(id) ? .63:half;
  const to=isEnd&&(w||['east','oazo','M12'].includes(id)) ? .53:half;
  areas.push(strip(points[i-1],points[i],half,from,to))
 }
 // One hall on the station side. Previously a long solid partition
 // forced a southward detour from the metro gallery to the Oazo entrance.
 if(id==='gallery')areas.push([86.3,oazo[0],exhibitZ,jr[1]+half]);
 if(id==='jrGate')areas.push([141,148.9,jrGate[1]-4.6,jrGate[1]+4.6]);
 if(id==='M11')areas.push([turnX-3.15,turnX+2.12,m11[1]-2.3,m11[1]+2.3]);
 return areas
});
export const northBounds=[Math.floor(Math.min(...northRects.map(r=>r[0]))),Math.ceil(Math.max(...northRects.map(r=>r[1]))),
 Math.floor(Math.min(...northRects.map(r=>r[2]))),Math.ceil(Math.max(...northRects.map(r=>r[3])))];

// Some saved points in the former straight corridor now fall in solid wall.
// Project only blocked saves onto the closest centreline in the same B1.
export function northRecovery({x,z}){
 let nearest,best=Infinity;
 const bound=(n,a,b)=>Math.max(Math.min(a,b),Math.min(n,Math.max(a,b)));
 for(const line of northPaths)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i];
  const u=bound(x,a,c),v=bound(z,b,d),distance=Math.hypot(u-x,v-z);
  if(distance<best){nearest={x:u,z:v};best=distance}
 }
 return nearest
}
