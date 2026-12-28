// Walkable stack of Meiji Yasuda Village: 1F (north lobby and the foot of the
// direct escalator), B1 and 3F. All three rooms share the street grid, so a
// threshold or an escalator seam never moves the walker; only the collision
// layer changes. The whole village block is rebuilt inside the hall scene so
// the view at every handover is the one the street scene showed.
import {meiji} from './meiji.js';
import {facadeTools} from './marunouchi.js';
import {basement,officeLobby,escalatorMotion} from './villageFloors.js';
import * as V from './villageLayout.js';
import {yasudaWing,yasudaFlight} from './yasudaLink.js';
const {origin,lot,lobby:LB,express:EX,seamX,seamE,seamB,flightB,beltSpeed,bankEast,b1,f3}=V;
const PI=Math.PI,H=PI/2;
const W=(u,v)=>[origin.x+u,origin.z+v];
const corners=plan=>(x,z,r=0)=>{
 const {u,v}=V.toLocal(x,z);
 return plan(u,v)&&(!r||plan(u-r,v-r)&&plan(u+r,v-r)&&plan(u-r,v+r)&&plan(u+r,v+r))
};
const local=f=>(x,z)=>{const {u,v}=V.toLocal(x,z);return f(u,v)};
const link=(u,v,yaw,width,to,extra={})=>{const [x,z]=W(u,v);return {x,z,yaw,width,to,village:true,...extra}};
const seam=(u,v,yaw,width,to,label)=>link(u,v,yaw,width,to,{seam:true,arrive:[...W(u,v),yaw],label});
const lobbyMid=(LB.front+LB.S)/2;
const at=(u,v,yaw)=>{const [x,z]=W(u,v);return {x,z,yaw}};

export const villageStreet=V.villageStreet;

function stack(scene,id,record){
 const layers={village1:[],villageB1:[],village3:[]};
 const into=key=>(x,z,w,d)=>layers[key].push({x,z,w:w/2,d:d/2});
 // The lobby, atrium and both escalators come from the street builders.
 meiji(scene,()=>{},'village',origin.x,origin.z,87,120,{indoor:true});
 meiji(scene,()=>{},'walk',-161.5,182,89,104);
 // A plain ground sheet around both blocks, seen through the glazed ends.
 const sheet=facadeTools(scene,()=>{},'街路',0,0,0),g=0x6a6c69;
 for(const [x1,z1,x2,z2] of [[-290,160,-60,254],[-290,372,-60,420],[-290,254,-208,372],[-121,254,-60,372]])
  sheet.quad([x1,-.02,z2],[x2,-.02,z2],[x2,-.02,z1],[x1,-.02,z1],g);
 sheet.finish();
 basement(scene,into('villageB1'));
 officeLobby(scene,into('village3'));
 scene.userData.layerBlocks=layers;
 scene.userData.animate=escalatorMotion(scene,beltSpeed);
 for(const b of layers[id])record(b.x,b.z,2*b.w,2*b.d)
}
const anchor=at(LB.left+.55,lobbyMid,-H);
export const villageRooms={
 village1:{
  label:'明治安田生命ビル 1F　北口ロビー',anchor,start:[...W(LB.left-.6,lobbyMid),-H,0],
  contains:corners(V.plan1F),floor:local(V.floor1F),belt:local(V.belt1F),sloped:true,
  links:[
   // The side door sits inside the corner of the lobby door's trigger zone
   // and nearbyLink keeps the first match, so it is listed first.
   link((bankEast+LB.left)/2,LB.S,PI,LB.left-bankEast,'villageSide',{label:'アトリウムへ'}),
   link(LB.left,lobbyMid,H,LB.S-LB.front,'villageLobby',{label:'北口の通路へ'}),
   link(EX.foot,EX.laneUp,H,EX.span,'villageExpress',{label:'アトリウムの床へ'}),
   link(EX.foot,EX.laneDown,H,EX.span,'villageExpressDown',{label:'アトリウムの床へ'}),
   seam(seamX,LB.laneN,-H,1.04,'villageB1','B1 レストランフロアへ'),
   seam(seamX,LB.laneS,H,1.04,'villageB1','B1 レストランフロアへ'),
   // One seam per lane: the newels between the lanes stand on the centre line.
   seam(seamE,EX.laneUp,-H,EX.span,'village3','3F オフィスロビーへ'),
   seam(seamE,EX.laneDown,-H,EX.span,'village3','3F オフィスロビーへ')
  ],
  build:(scene,record)=>stack(scene,'village1',record)
 },
 villageB1:{
  label:'明治安田ヴィレッジ B1　レストランフロア',anchor,start:[...W(-8,-43.3),H,0],
  contains:corners(V.planB1),floor:local(V.floorB1At),belt:local(V.beltB1),sloped:true,
  links:[
   seam(seamX,LB.laneN,H,1.04,'village1','1F 北口ロビーへ'),
   seam(seamX,LB.laneS,-H,1.04,'village1','1F 北口ロビーへ'),
   // Down to B2 on either lane. The far side is in the Park Building scene
   // (local metres), so arrive carries the B2 seam of the same lane.
   ...[[flightB.laneUp,yasudaFlight.laneUp],[flightB.laneDown,yasudaFlight.laneDown]].map(([lane,b2lane])=>
    link(seamB,lane,-H,1.04,'brickWay',{seam:true,remote:true,label:'B2 丸の内 FOOD HALL・二重橋前駅へ',
     arrive:[yasudaWing.x+yasudaFlight.seam,yasudaWing.z+b2lane,-H]}))
  ],
  build:(scene,record)=>stack(scene,'villageB1',record)
 },
 village3:{
  label:'明治安田生命ビル 3F　オフィスロビー',anchor:at(EX.foot+.55,EX.z,-H),start:[...W(8.93,-16.3),PI,0],
  contains:corners(V.plan3F),floor:local(V.floor3F),belt:local(V.belt3F),sloped:true,
  links:[seam(seamE,EX.laneUp,H,EX.span,'village1','1F アトリウムへ'),seam(seamE,EX.laneDown,H,EX.span,'village1','1F アトリウムへ')],
  build:(scene,record)=>stack(scene,'village3',record)
 }
};
export const villageIds=new Set(Object.keys(villageRooms));

// Bookmarks: [room, x, z, yaw, elevation].
export const villageViews={
 yasudaLobby:['village1',...W(-3.0,-41.5),-H,.02],
 yasudaDown:['village1',...W(-4.5,LB.laneN),-H,-.1],
 yasudaB1:['villageB1',...W(-13.2,-40.4),H,.02],
 yasudaB1Shops:['villageB1',...W(9.2,-39.5),H,.02],
 yasudaUp:['villageB1',...W(-3.8,LB.laneS),-H,.08],
 yasudaB1West:['villageB1',...W(-20.6,-33.4),-H,-.05],
 yasudaExpress:['village1',...W(31.25,EX.laneUp),-H,.14],
 yasuda3F:['village3',...W(8.93,-16.2),PI,0],
 yasudaLounge:['village3',...W(19,-11.5),PI,0],
 yasuda3FDown:['village3',...W(9.3,EX.laneDown),H,-.12]
};
export const villageLabels={
 yasudaLobby:'1F 北口ロビー・X字エスカレーター',yasudaDown:'B1 へ下る乗り口',yasudaB1:'B1 レストランフロア',
 yasudaB1Shops:'B1 レストラン通路',yasudaUp:'B1 から 1F へ上がる乗り口',yasudaB1West:'B1 から B2 へ下るエスカレーター',yasudaExpress:'アトリウム 3F直通エスカレーター乗り口',
 yasuda3F:'3F オフィスロビー 入口',yasudaLounge:'3F ラウンジ・受付',yasuda3FDown:'3F から 1F へ下る乗り口'
};
export const villageInfo={
 village1:'北口ロビーのX字エスカレーターは北側の列がB1へ、南側の列がB1からの上りです。2Fへの列には乗れません。アトリウムの直通エスカレーターは北側の列で3Fへ上がれます。階高と踏段の寸法は推定です。',
 villageB1:'エスカレーターを下りて東へ進むと北棟の下にレストラン通路。南はお手洗いと喫煙室、西はセンチュリーコートの入口と、B2の丸の内 FOOD HALL・二重橋前駅へ下るエスカレーターです。階段は未接続。店の並びは推定です。',
 village3:'踊り場の扉から南へ入るとラウンジ。東の壁にナチュラルローソンとカフェ・ド・クリエ、西の壁に歯科とビューティーサロン。入館ゲートの先のオフィスエレベーターには進めません。'
};
export function villageName(id,x,z){
 const {u,v}=V.toLocal(x,z);
 const onN=Math.abs(v-LB.laneN)<.6&&u<LB.start&&u>LB.end,onS=Math.abs(v-LB.laneS)<.6&&u<LB.start&&u>LB.end;
 const onExpress=(Math.abs(v-EX.laneUp)<.6||Math.abs(v-EX.laneDown)<.6)&&u<EX.start&&u>EX.end;
 if(id==='village1'){
  if(onExpress)return '明治安田生命ビル　3F直通エスカレーター';
  if(V.footPlan(u,v))return '明治安田生命ビル　アトリウム 1F　直通エスカレーター乗り口';
  if(onN)return '明治安田生命ビル　B1へ下るエスカレーター';
  if(onS)return '明治安田生命ビル　B1からのエスカレーター';
  if(v>LB.back)return '明治安田生命ビル 1F　エレベーターホール';
  return '明治安田生命ビル 1F　北口ロビー'
 }
 if(id==='villageB1'){
  if(onN||onS)return '明治安田ヴィレッジ B1　エスカレーター';
  if(u>lot.right)return '明治安田ヴィレッジ B1　レストラン通路';
  if(u<b1.court.u0&&v>LB.S)return u<flightB.start+.5&&Math.abs(v-(flightB.laneUp+flightB.laneDown)/2)<1.3?'明治安田ヴィレッジ B1　B2へのエスカレーター':'明治安田ヴィレッジ B1　西ホール';
  if(v>LB.S&&u<b1.court.u1)return '明治安田ヴィレッジ B1　センチュリーコート前';
  if(v>LB.S)return '明治安田ヴィレッジ B1　お手洗い・喫煙室';
  return '明治安田ヴィレッジ B1　エレベーターホール'
 }
 if(onExpress)return '明治安田生命ビル　3F直通エスカレーター';
 if(v<lot.B)return '明治安田生命ビル 3F　アトリウム側の踊り場';
 if(v>f3.gate.v-1.8)return '明治安田生命ビル 3F　受付・入館ゲート';
 return '明治安田生命ビル 3F　オフィスロビー・ラウンジ'
}
