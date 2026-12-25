// Meiji Yasuda Village, walkable floors. Building metres: u east, v south,
// from the block centre that meiji(scene,block,'village',-164.5,313,87,120)
// uses. The street scene, the indoor stack, the maps, the links and the
// audit all read these numbers; nothing here touches a mesh.
//
// 1F plan (north lobby with the low-rise lifts and the crossed escalators,
// and the long direct escalator inside the atrium): FGI 第32期 定時株主総会
// 招集ご通知 p.16, 株主総会会場ご案内図 (2026-11), same source as villageStairs.
// Floors: B2F–3F retail, 4F hall, office lobby on 3F reached by the direct
// escalator from the 1F atrium (ja.wikipedia.org/wiki/丸の内マイプラザ).
// Tenants per floor: https://www.meijiyasuda-v.jp/shop/floor/100 (B1F) and
// /shop/floor/103 (3F), read 2026-12-25. Where each shop sits on its floor,
// the stair positions and every dimension below are estimates.
export const origin={x:-164.5,z:313};
const w=87,d=120;
const laneX=w*2.7/87,half=Math.min(5.2,w*.0545);
export const lot={west:-w*.48,east:w*.484,north:-d*.488,south:d*.485,laneX,half,
 left:laneX-half,right:laneX+half,A:-37.548,B:-15.2,cross:-30.9,southWing:d*.459};
export const paving=.207;            // 1F stone floor height in the street scene
export const beltSpeed=.61;          // horizontal m/s, as keiyoLayout.js
export const toWorld=(u,v)=>({x:origin.x+u,z:origin.z+v});
export const toLocal=(x,z)=>({u:x-origin.x,v:z-origin.z});
const C=-44.29,lip=lot.left-2.17;
// North lobby. The lifts are along the south wall; both escalator lanes run
// east–west against the north wall. laneN is the northern lane.
export const lobby={
 N:-46.30,S:lot.A,C,far:-17.45,left:lot.left,lip,start:lip-1.25,end:-14.33,top:-15.2,
 base:.215,high:5.31,front:C-1.62,back:C+1.69,face:-13.53,laneN:C-.73,laneS:C+.73,laneHalf:.52,
 bank:{center:-8.65,width:9.61,depth:.68}
};
export const rise=lobby.high-lobby.base;       // one storey, 5.095 m
export const floorB1=paving-rise;              // -4.888
export const seamX=(lobby.start+lobby.end)/2;  // mid-flight collision handover
// The two rideable flights of the X. Each is described from its lower comb.
export const flights={
 down:{lane:lobby.laneN,low:lobby.end,high:lobby.start,lowY:lobby.base-rise,lift:rise,travel:-1},
 up:{lane:lobby.laneS,low:lobby.start,high:lobby.end,lowY:lobby.base-rise,lift:rise,travel:1}
};
// Direct 1F–3F escalator in the atrium, from atriumExpress.js. The northern
// lane (v>z) rises; the southern lane comes down. The door into the office
// lobby is kept inside the south-east wing, east of the gallery wall.
export const express={z:-18.93,span:1.465,base:.223,high:10.45,foot:31.12,start:29.9,end:11.45,head:10.16,laneHalf:.54,
 landing:{a:6.18,b:10.16,n:-21.23,m:-15.24},door:{x0:7.7,x1:10.16,z:-16.66}};
express.laneUp=express.z+express.span/2;
express.laneDown=express.z-express.span/2;
export const seamE=(express.start+express.end)/2;
export const overlap=.45;            // zones reach this far past a collision seam

export function incline(u,lowX,highX,lowY,lift){
 const t=Math.max(0,Math.min(1,(u-lowX)/(highX-lowX)));
 return lowY+t*lift
}
const within=(u,v,a,b,c,e)=>u>=a&&u<=b&&v>=c&&v<=e;
const onLane=(v,lane,h=lobby.laneHalf)=>Math.abs(v-lane)<h;
const onExpress=v=>Math.abs(v-express.laneUp)<express.laneHalf||Math.abs(v-express.laneDown)<express.laneHalf;
const L=lobby,E=express;
export const bankEast=L.bank.center+L.bank.width/2;

// --- 1F: lift lobby, the two landings, the entrance bay and the upper halves
// of the rideable flights. The thresholds to the street lie at u=left (the
// passage), at v=S east of the lifts (the atrium) and at the express foot.
export function lobbyPlan(u,v){
 if(within(u,v,L.far,L.left+overlap,L.back,L.S-L.bank.depth))return true;
 if(within(u,v,bankEast,L.left+overlap,L.S-L.bank.depth,L.S+overlap))return true;
 if(within(u,v,L.far,L.end,L.front,L.back))return true;
 if(within(u,v,L.start,L.left+overlap,L.front,L.back))return true;
 if(onLane(v,L.laneN)&&u>=seamX-overlap&&u<=L.lip)return true;
 if(onLane(v,L.laneS)&&u>=L.top&&u<=seamX+overlap)return true;
 return false
}
export function footPlan(u,v){
 return onExpress(v)&&u>=seamE-overlap&&u<=E.foot+overlap
}
export const plan1F=(u,v)=>lobbyPlan(u,v)||footPlan(u,v);
export function floor1F(u,v){
 if(onLane(v,L.laneN)&&u<L.start)return incline(u,flights.down.low,flights.down.high,flights.down.lowY,rise);
 if(onLane(v,L.laneS)&&u<L.start&&u>L.end)return incline(u,flights.up.low,flights.up.high,flights.up.lowY,rise);
 if(onExpress(v)&&u<E.start&&u>E.end)return incline(u,E.start,E.end,E.base,E.high-E.base);
 return paving
}
export function belt1F(u,v){
 if((onLane(v,L.laneN)||onLane(v,L.laneS))&&u>L.end-.4&&u<L.start+.4)return [-beltSpeed,0];
 if(onExpress(v)&&u>E.end-.4&&u<E.foot+.3)return [v>E.z?-beltSpeed:beltSpeed,0];
 return null
}

// --- B1: restaurant floor. Hall under the lobby, a short corridor to the
// restrooms, the restaurant corridor eastward under the north wing and a
// stub towards the Century Court doors in the Meiji Seimei Kan basement.
export const b1={
 y:floorB1,ceiling:floorB1+4.3,low:floorB1+3.3,
 hall:{u0:L.far,u1:lot.right,v0:L.N,v1:L.S},
 court:{u0:-17.0,u1:-14.2,v0:L.S,v1:L.S+7.6},
 M:{u0:bankEast,u1:1.5,v0:L.S,v1:-27.5},
 E:{u0:lot.right,u1:36,v0:-41.5,v1:L.S},
 stair:{u0:28,u1:30.2,v0:L.S,v1:-30.5},
 // [name, side of corridor E, u0, u1]. Order along the corridor is estimated.
 shops:[
  ['春夏秋冬 銀座ハゲ天','north',7.44,14.5],
  ['土佐料理 祢保希','north',14.5,21.5],
  ['中国料理 煌蘭','north',21.5,29],
  ['瓢嘻 丸の内店','south',8,15.5],
  ['ウルフギャング・ステーキハウス','south',16,27.5]
 ]
};
// West hall with the pair of flights down to B2. Their B2 half lives in
// the Park Building scene (yasudaLink.js); these numbers are the atlas
// projection of that hall (client/sim/undergroundAtlas.js), so the seam in
// the middle of each flight is the same point on the underground map.
export const west={u0:-35.6,u1:b1.court.u0,v0:-36.6,v1:-30.0};
export const flightB={start:-24.07,end:-32.94,lip:-22.82,top:-33.81,laneUp:-34.15,laneDown:-32.69,laneHalf:.52,base:floorB1-rise+.008};
export const seamB=(flightB.start+flightB.end)/2;
const onLaneB=v=>Math.abs(v-flightB.laneUp)<flightB.laneHalf||Math.abs(v-flightB.laneDown)<flightB.laneHalf;
export function planB1(u,v){
 const {hall,court,M,E:corr}=b1;
 if(within(u,v,hall.u0,hall.u1,hall.v0,hall.v1)){
  // The upper half of each flight belongs to 1F. Nothing walks under it.
  if(onLane(v,L.laneN)&&u>seamX+overlap)return false;
  if(onLane(v,L.laneS)&&u<seamX-overlap&&u>L.end-.3)return false;
  return true
 }
 if(within(u,v,west.u0,west.u1,west.v0,west.v1)){
  if(u>=flightB.start)return true;
  if(onLaneB(v))return u>=seamB-overlap;
  return Math.abs(v-(flightB.laneUp+flightB.laneDown)/2)>1.95
 }
 if(within(u,v,court.u0,court.u1,court.v0,court.v1))return true;
 if(within(u,v,M.u0,M.u1,M.v0,M.v1))return true;
 if(within(u,v,corr.u0,corr.u1,corr.v0,corr.v1))return true;
 return false
}
export function floorB1At(u,v){
 if(onLane(v,L.laneN)&&u>L.end&&u<=seamX+overlap)return incline(u,flights.down.low,flights.down.high,flights.down.lowY,rise);
 if(onLane(v,L.laneS)&&u<L.start&&u>=seamX-overlap)return incline(u,flights.up.low,flights.up.high,flights.up.lowY,rise);
 if(onLaneB(v)&&u>flightB.end&&u<flightB.start)return incline(u,flightB.end,flightB.start,flightB.base,rise);
 return floorB1
}
export function beltB1(u,v){
 if((onLane(v,L.laneN)||onLane(v,L.laneS))&&u>L.end-.4&&u<L.start+.4)return [-beltSpeed,0];
 if(onLaneB(v)&&u>flightB.end-.4&&u<flightB.start+.4)return [v<(flightB.laneUp+flightB.laneDown)/2?beltSpeed:-beltSpeed,0];
 return null
}

// --- 3F: the balcony landing, the door and the office lobby in the
// south-east wing, with the two shops on its east wall and the clinic and
// salon on its west wall. Office lifts beyond the security gates are scenery.
export const f3={
 y:E.high,ceiling:E.high+3.6,
 lobby:{u0:lot.right,u1:32,v0:lot.B,v1:-3},
 gate:{u0:15,u1:23,v:-3.3},
 shops:[['ナチュラルローソン 丸の内マイプラザ店',-8.2,-3.4],['カフェ・ド・クリエ 丸の内 明治安田生命ビル店',-14.6,-8.8]],
 doors:[['丸の内MY PLAZA歯科',-12.6,-10.6],['ジャン・クロード・ビギン ビューティー',-8.6,-6.6]]
};
export function plan3F(u,v){
 const {landing,door}=E,{lobby:room}=f3;
 if(within(u,v,landing.a,landing.b,landing.n,landing.m))return true;
 if(within(u,v,door.x0,door.x1,door.z-.5,room.v0+.4))return true;
 if(within(u,v,room.u0,room.u1,room.v0,room.v1))return true;
 if(onExpress(v)&&u>=E.head-.3&&u<=seamE+overlap)return true;
 return false
}
export function floor3F(u,v){
 if(onExpress(v)&&u<E.start&&u>E.end)return incline(u,E.start,E.end,E.base,E.high-E.base);
 return E.high
}
export function belt3F(u,v){
 if(onExpress(v)&&u>E.end-.4&&u<E.start+.4)return [v>E.z?-beltSpeed:beltSpeed,0];
 return null
}

// Street thresholds into the 1F room, shared with client/sim/links.js.
// Facing is the direction of travel when leaving the street.
const H=Math.PI/2,lobbyMid=(L.front+L.S)/2;
const at=(u,v,yaw)=>({...toWorld(u,v),yaw,village:true});
const arrive=(u,v,yaw)=>{const {x,z}=toWorld(u,v);return [x,z,yaw]};
// stand: where a street bookmark of the threshold puts the walker.
// The side door sits at the corner of the lobby door's trigger zone, and
// nearbyLink keeps the first match: list the side door first.
export const villageStreet=[
 {...at((bankEast+L.left)/2,L.S,0),width:L.left-bankEast,to:'village1',key:'villageSide',inset:.55,
  arrive:arrive((bankEast+L.left)/2,L.S-.6,0),stand:arrive((bankEast+L.left)/2,L.S+.55,0),label:'エレベーターホールへ'},
 {...at(L.left,lobbyMid,-H),width:L.S-L.front,to:'village1',key:'villageLobby',inset:.55,
  arrive:arrive(L.left-.6,lobbyMid,-H),stand:arrive(L.left+.55,lobbyMid,-H),label:'明治安田生命ビル 1F　エスカレーター・エレベーターホールへ'},
 // One threshold per lane: the newels between the lanes stand on the
 // centre line, so a single two-lane threshold would have a blocked middle.
 {...at(E.foot,E.laneUp,-H),width:E.span,to:'village1',key:'villageExpress',inset:.55,
  arrive:arrive(E.foot-.6,E.laneUp,-H),stand:arrive(E.foot+.55,E.laneUp,-H),label:'3F オフィスロビーへ　直通エスカレーター'},
 {...at(E.foot,E.laneDown,-H),width:E.span,to:'village1',key:'villageExpressDown',inset:.55,hidden:true,
  arrive:arrive(E.foot-.6,E.laneDown,-H),stand:arrive(E.foot+.55,E.laneDown,-H),label:'直通エスカレーターの降り口'}
];

// Street-scene collision at the express foot: the flights are closed up to
// the comb plates and the newels funnel each lane. The lobby wells register
// their own street solids in villageStairs.js.
export function villageStreetBlocked(u,v,r){
 const box=(a,b,c,e)=>u>a-r&&u<b+r&&v>c-r&&v<e+r;
 if(box(24.45,E.foot-.3,E.z-E.span-.03,E.z+E.span+.03))return true;        // express flights up to the comb plates
 for(const c of [E.laneUp,E.laneDown])for(const s of [-1,1])
  if(box(E.foot-.55,E.foot+.4,c+s*.625-.05,c+s*.625+.05))return true;      // newel posts funnel the lane
 return false
}
