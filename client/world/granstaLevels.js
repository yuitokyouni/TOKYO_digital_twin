// Room registration for Gransta Tokyo B1: the walk mask, the floor on the
// escalator lanes, the belts, the gate links and the mid-flight seams to
// the 1F rooms. The geometry is drawn in granstaB1.js.
import * as G from './granstaLayout.js';
import {granstaBuild} from './granstaB1.js';
const {PI,abs}=Math,H=PI/2;
const {wells,gates,central,north}=G;
const inside=(x,z)=>G.rects.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d);
function plan(x,z){
 for(const w of [wells.central,wells.south]){const r=G.wellWalkable(w,x,z,'lower');if(r!==null)return r}
 if(!inside(x,z))return false;
 for(const g of Object.values(gates)){
  if(abs(z-g.z)>g.half+.4||abs(x-g.x)>1.05)continue;
  if(!g.open||abs(z-g.z)>=G.gateAisle)return false
 }
 return true
}
const seam=(w,lane,to,label,extra={})=>({x:w.seam,z:w[lane],yaw:-H,width:1.04,to,seam:true,seamless:true,
 arrive:[w.seam,w[lane],-H],label,...extra});
const southSeam=lane=>{
 const [x,z]=G.toSouth(wells.south.seam,wells.south[lane]);
 return seam(wells.south,lane,'jrSouth','1F 南通路へ',{remote:true,arrive:[x,z,-H]})
};
export const granstaRooms={
 granstaB1:{
  label:'グランスタ東京 B1（改札内）',start:[112,76.5,H],sloped:true,
  // The centre is tested too: corner samples alone would let a walker
  // straddle the balustrade between the two escalator lanes.
  contains:(x,z,r=0)=>plan(x,z)&&[-r,r].every(i=>[-r,r].every(j=>plan(x+i,z+j))),
  floor:(x,z)=>G.wellFloor(wells.central,x,z)??G.wellFloor(wells.south,x,z)??G.yB1,
  belt:(x,z)=>G.wellBelt(wells.central,x,z)||G.wellBelt(wells.south,x,z),
  links:[
   // West end: the east wall of the Marunouchi Underground Central Gate
   // hall in tokyoMetro.js (its own metres; the JR gates stand there).
   {x:107.7,z:76.5,yaw:-H,width:4.5,to:'tokyoB1',seam:true,seamless:true,remote:true,arrive:[53.3,0,-H],label:'丸の内地下中央口・丸ノ内線へ'},
   // North-west: the Marunouchi Underground North Gate line, shared with
   // the north B1 hub (stationNorthB1), which carries the step through.
   {x:gates.northGate.x,z:gates.northGate.z,yaw:-H,width:5,to:'stationNorthB1',arrive:[gates.northGate.x,G.north,-H],label:'丸の内地下北口の改札を出る'},
   seam(wells.central,'laneDown','stationConcourse','1F 中央通路へ'),
   seam(wells.central,'laneUp','stationConcourse','1F 中央通路へ'),
   southSeam('laneDown'),southSeam('laneUp')
  ],
  build:(scene,record)=>granstaBuild(scene,record)
 }
};
export const granstaIds=new Set(Object.keys(granstaRooms));
// Bookmarks in the shared routeViews format: [room, x, z, yaw, elevation].
export const granstaViews={
 granstaGate:['granstaB1',110,76.5,H,.05],
 granstaDeli:['granstaB1',132,76.5,H,.05],
 ginnosuzu:['granstaB1',186,77,H,.08],
 granstaSweets:['granstaB1',195,40,0,.05],
 squareZero:['granstaB1',164,-36.26,H,.05],
 granstaUp:['granstaB1',186.5,central+.73,-H,.1],
 granstaNorthGate:['granstaB1',151,north,H,.05]
};
export const granstaLabels={
 granstaGate:'丸の内地下中央口 改札内',granstaDeli:'グランスタ東京 B1 デリゾーン',ginnosuzu:'銀の鈴 待ち合わせ場所',
 granstaSweets:'B1 スイーツ通路',squareZero:'スクエア ゼロ',granstaUp:'B1 から中央通路へ上がる乗り口',granstaNorthGate:'丸の内地下北口 改札内'
};
export const granstaInfo={
 granstaB1:'改札内 B1。丸の内地下中央口からデリゾーン（弁当・惣菜の店）を東へ進むと銀の鈴の待ち合わせ場所。北へ上がる通路の先がスクエア ゼロと丸の内地下北口。南通路と中央通路へはエスカレーターで上がれます。店の並びと通路の長さは推定です。'
};
export function granstaName(x,z){
 for(const w of [wells.central,wells.south])if(G.laneOf(w,z)&&x>w.top-.5&&x<w.bottom+.5)return 'グランスタ東京 B1　'+(w===wells.central?'中央通路':'南通路')+'へのエスカレーター';
 const h=G.hallAt(x,z);
 return 'グランスタ東京 B1　'+(G.names[h]||'改札内')
}
