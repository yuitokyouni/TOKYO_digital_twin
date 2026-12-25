import {jaFloor,jaName,jaPath,jaOutline,c2Cut,c6Cut,oazoFloor,oazoName,oazoPath,oazoDoorway,oazoTip,oazoJamb,northViews} from './northPassages.js';
import {yoiOutline,yoiPaths,yoiFloor,yoiName,yoiViews} from './yoimachi.js';
import {maruOutline,maruFloor,maruBlocked,maruName,maruWalk,maruEscWalk,maruViews} from './oteMaruPaid.js';
import {westPaidFloor,westPaidName,westPaidOutline,westPaidBlocked,westPaidWalk,westPaidViews} from './oteWestPaid.js';
import {northRise,northBlocked,northWalk,northEscWalk,northWest,northEast,northPillar} from './oteNorthBank.js';
import {atmBay,southBank,southOutline,southBlocked,southWalk,southLanes} from './oteSouthBank.js';
export {atmBay} from './oteSouthBank.js';
import {mita} from './mitaSeam.js';
// Metres in the same horizontal frame as the outdoor PLATEAU layer.
// Heights are relative to JR B1. Fare equipment and public limits are estimates.
import {bankY,lowerFlight,lowerIslands} from './oteTower.js';
export {forestEscalator} from './oteTower.js';
import {westGate,westLane,trimSpur} from './oteGateJoin.js';
import {railLoops as baseLoops,railGates as baseGates} from '../data/rail.js';
export const railGates=baseGates.map(g=>g[4]==='T09'&&g[5]==='西改札'?[...westGate,...g.slice(4)]:g);
const {sin,cos,PI,abs,min,max}=Math,H=PI/2;
const ramp=(u,a,b)=>min(1,max(0,(u-a)/(b-a)));
export function railFloor(x,z){
 if(x< -207&&z< -575.55)return jaFloor(x,z);
 if(x< -232.8&&z>=-566.1&&z<=-537.55)return yoiFloor(x,z);
 if(x>=oazoDoorway.west&&x<=oazoDoorway.east&&z>=oazoDoorway.north&&z<=-250)return oazoFloor(z);
 const paid=maruFloor(x,z)??westPaidFloor(x,z);
 if(paid!=null)return paid;
 if(lowerFlight(x,z))return bankY(x);
 if(x<=d6.door&&z>=d6.north&&z<=d6Cuts[1])
  return -4.028-d6.drop*ramp(x,d6.top,d6.bottom);
 // West end of Z08 blends the 98 mm datum change over 25 m.
 if(z< -550&&x<=-50)return -3.93-.098*ramp(x,-65,-90);
 if(z<=-410&&x< -103)return -4.028;
 if(z<=-382.5&&x<=-105)return -4.028-3.25*ramp(x,-205,-197)-3.64*ramp(x,-143,-135)-2.45*ramp(x,-128,-122);
 if(z>-365 && x>90)return -.5*ramp(z,-168,-180)-6.96*ramp(z,-349,-362);
 if(z< -402&&x> -90){
  // Apply the westward descent only to the M18–Z08 stair, not to B2 shops.
  const north=-7.46+southBank.rise*ramp(z,southBank.bottom,southBank.top)+northRise(z);
  if(x<loft.base&&z>=loft.right&&z<=loft.left)return north+loft.rise*ramp(x,loft.base,loft.head);
  return z< -565?north-5.58*ramp(x,-7,-16):north
 }
 if(x< -195&&z> -370)return -4.028;
 if(x< -103)return -7.46-1.004*ramp(x,-103,-181)+1.42*ramp(x,-181,-184)+1.56*ramp(x,-192,-197)+1.456*ramp(x,-202,-207);
 return -7.46-2.87*(ramp(x,30.4,25.4)-ramp(x,13.6,8.7))
}
// Counter fronts (estimated). F projects beyond room 137, towards the
// public corridor, so the kiosk's left return stays visible from C14.
export const oteShops={cafe:[-210.46,-353.45],minit:[-209.16,-357.55]};
// Public corridors and the four modelled passages through fare gates.
export const kokyoWalk=[[-179.75,-571.83],[-184.15,-571.83],[-185.5,-572.35],[-209.75,-572.35],[-213.35,-566.7],[-223.65,-566.7],[-223.65,-560],[-230.5,-555],[-230.5,-407],[-230.5,-386],[-213.55,-386],[-213,-386]];
export const hanzomonWalk=[[-213.35,-566.7],[-182.5,-566.7],[-132,-569],[-66,-572],[-52.3,-572.2]];
export const paidWalk=[[-213.55,-386],[-213.55,-395.7],[-205,-395.7],[-197,-395.7],[-192,-395.7],[-177,-387],[-143,-387],[-135,-387],[-128,-387],[-122,-387],[-110,-387]];
export const westEntry=[[-23.88,-389.4],[-23.88,-385],westLane,westPaidWalk[0]];
// Estimated B2 retail loop inside the gap between 2023 rooms 328 and 636.
// The two openings replace part of the long straight west wall of that gap.
// Render floor strips, wall cuts, walkable outline and plan use the same bounds.
const [west,east,north,south]=[-27,-4,-483,-425],island=[-21,east,-461,-431];
export const forestFloors=[[west,east,north,island[2]],[west,island[0],island[2],island[3]],[west,east,island[3],south]];
export const forestOpenings=forestFloors.filter(r=>r[1]===east).map(r=>r.slice(2));
const ring=([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]];
// PLATEAU 2023 room 725 is clipped at x=-218.45 in rail.py. Restore the
// west spur there. D6 attribution and the layout beyond x=-229.28 are inferred.
// Distances are measured from the tactile fork, not from the tower threshold.
const fork=-214.484,z6=-272.92;
export const d6={
 fork,z:z6,half:2.2,door:-218.45,top:fork-15,bottom:fork-22,drop:.35,
 junction:fork-27,end:fork-28.1,north:z6-4.25,lift:fork-29,west:fork-30.4,stairEdge:z6-.52
};
export const d6Rails=[d6.north+.1,(d6.north+d6.stairEdge)/2,d6.stairEdge-.1];
export const d6Cuts=[d6.z-d6.half,d6.z+d6.half];
export const d6Wall=(x,z,u,v)=>x===d6.door&&u===x&&min(z,v)<d6Cuts[0]&&max(z,v)>d6Cuts[1];
// Same outline for collisions and plan. The short return beside the
// escalator recess keeps the turn to the ground lift clear.
const d6Outline=[
 [d6.door,d6Cuts[0]],[d6.bottom,d6Cuts[0]],[d6.bottom,d6.north],
 [d6.end,d6.north],[d6.end,z6+.32],[d6.west,z6+.32],
 [d6.west,d6Cuts[1]],[d6.door,d6Cuts[1]]
];
// Otemachi Building B2. The west-facing stair and the level aisle on
// its right are parallel. Depths are estimated, ending at the first landing
// and the first shop bays respectively. Keep both off the M18–Z08 descent.
export const loft={base:-8.3,head:-14,rise:3.06,right:-553.15,left:-550.15,
 north:-558.5,south:-540.65,aisle:-554.45,limit:-23};
const joinX=-2.98+2.55*(loft.south+553.73)/52.73;
const hallOutline=[
 [-1,loft.north],[loft.limit,loft.north],[loft.limit,loft.aisle],
 [loft.base,loft.aisle],[loft.base,loft.right],[loft.head-1.5,loft.right],
 [loft.head-1.5,loft.left],[loft.base,loft.left],[loft.base,loft.south],[joinX,loft.south]
];
export const hallCut=(x,z)=>x>=-3&&x<=-1&&z>loft.north&&z<loft.south;
export const nichoWalk=[[2.5,-552],[-.65,-551],[-5.5,-551],[-5.5,-556.3],[-8.3,-556.3],[-21.8,-556.3]];
export const nichoStair=[[-5.5,-551],[-7.3,-551.65],[loft.base,-551.65],[loft.head,-551.65],[-14.8,-551.65]];
export const railLoops=baseLoops.map(loop=>loop.flatMap(([x,z],i)=>{
 const [u,v]=loop[(i+1)%loop.length];
 if(c2Cut(z,v,u))return [[x,z],...jaOutline];
 if(c6Cut(x,u,z))return [[x,z],...yoiOutline];
 if(oazoJamb(x,z))return [[x,z],[x,-250],[oazoDoorway.east,-250]];
 if(oazoTip([x,z]))return [];
 if(z===-377.41&&(x===-71.05||x===-62.95))return [];
 if(x===-25.82&&z===-382.31)return westPaidOutline;
 if(x===-20.32&&z===-382.12)return [];
 if(z> -376&&x>5&&x<9)return [trimSpur([x,z])];
 if(x===5.8&&z===-548.2)return [[x,z],...maruOutline];
 const bank=southOutline(x,z);if(bank)return bank;
 if(x===-1&&z===-564.72)return [[x,z],...hallOutline];
 if(hallCut(x,z))return [];
 if(x===3.58&&z===-501)return [[x,z],...northEast];
 if(x===-.43&&z===-501)return [...northWest,[x,z]];
 if(d6Wall(x,z,u,v)){
  return [[x,z],...(z<v?d6Outline:[...d6Outline].reverse())]
 }
 if(x!==east||u!==east||Math.min(z,v)>north||Math.max(z,v)<south)return [[x,z]];
 const extension=[[east,north],[west,north],[west,south],[east,south]];
 return [[x,z],...(z<v?extension:extension.reverse())]
}));
railLoops.push(northPillar,ring(island),...lowerIslands.map(ring));
const trunkAt=z=>[1.5*(-z-412)/88,z];
export const forestWalk=[trunkAt(-428),[-24,-428],[-24,-464],[-24,-478],trunkAt(-478)];
export const forestCross=[[-24,-464],trunkAt(-464)];
export const d6Walk=[[fork,z6],[d6.top,z6],[d6.bottom,z6],[d6.junction,z6],
 [d6.junction,z6+1],[d6.lift,z6+1],[d6.lift,z6+1.76]];
export const d6Stairs=[[d6.junction,z6],[d6.junction,z6-1.49],[d6.end+.61,z6-1.49]];
export const railPaths=[
 [[105,-138.2],[118,-138.2],[128,-133],[131,-136]],
 [[118,-138.2],[123,-147],[132,-165],[136,-174],[141.7,-187],[143.4,-199],[158.5,-231],[163,-244],[171.9,-272],[178.8,-296],[187.4,-331],[190,-343],[193.6,-347],[196.7,-365],[196.7,-374]],
 [[196.7,-371],[191,-373.8],[189,-376.7],[184,-376.7],[179.7,-376.7],[179.5,-380],[174,-388.6],[117,-390.9],[80,-392.8],[33,-393.5],[32.9,-388.4],[25,-388.4],[7,-389.1],[0,-389.1],[-8.5,-389.22],[-23.88,-389.4],[-66,-390],[-86,-390],[-98,-379.6],[-129,-377.5],[-176,-377.5],[-181,-376],[-213,-376]],
  [...southWalk,...northWalk.slice(1),[-.65,-549.9875],[2.5,-549.9875],[2.5,-552],[2.5,-564],[-2.45,-568],[-2.45,-573],[-16,-573],[-52.3,-572.2],[-52.3,-580]],
 [[-213,-361],[-213,-387]],
 [[-213,-361],[-214.7,-339],[-215.45,-318],[-214.4,-269],[-213.9,-253],[-214.7,-232],[-214.7,-187],[-210,-178],[-209,-159],[mita.x,mita.z]],
 westPaidWalk,maruWalk,maruEscWalk,northEscWalk,...southLanes,
 kokyoWalk,[[-223.65,-563.4],yoiPaths[0][0]],hanzomonWalk,paidWalk,westEntry,forestWalk,forestCross,d6Walk,d6Stairs,nichoWalk,nichoStair,jaPath,oazoPath,...yoiPaths
];
const inside=(x,z)=>{
 let hit=false;
 for(const loop of railLoops){
  let [p,q]=loop[loop.length-1];
  for(let i=0;i<loop.length;i++){
   const [a,b]=loop[i];
   if((q>z)!==(b>z)&&x<(a-p)*(z-q)/(b-q)+p)hit=!hit;
   p=a;q=b
  }
 }
 return hit
};
export function railContains(x,z,r=0){
 if(!inside(x,z))return false;
 if(northBlocked(x,z,r)||southBlocked(x,z,r)||maruBlocked(x,z,r)||westPaidBlocked(x,z,r))return false;
 // The curved ends of both moving handrails project past the first tread.
 if(x<d6.end+.505+r&&x>d6.end-r&&d6Rails.some((k,i)=>i<2&&abs(z-k)<.085+r))return false;
 if(z+r>=mita.z-.12&&x< -190&&Math.abs(x-mita.x)+r>mita.half)return false;
 for(const [a,b,yaw,w,id] of railGates){
  const dx=x-a,dz=z-b,d=dx*sin(yaw)+dz*cos(yaw);
  const u=dx*cos(yaw)-dz*sin(yaw);
  if(id==='M18'){
   if(abs(d)<1.055+r&&abs(u)<w*.5+.36+r&&abs(u-1.6125)+r>.51)return false;
   continue
  }
  if(id==='C11'||(id==='Z08'&&a< -150)||(id==='T09'&&a<0)){
   const c=id==='C11';
   if(abs(d)<1.055+r&&abs(u)<w*.5+.9+r&&abs(u-(c?-.95:.72))+r>(c?.655:.54))return false;
   continue
  }
  if(d<1.04+r&&d>(id==='I09'?-15:-5)&&abs(u)<w*.5+r+.22)return false
 }
 return !r||(inside(x-r,z-r)&&inside(x+r,z-r)&&inside(x-r,z+r)&&inside(x+r,z+r))
}
export function railName(x,z){
 if(x< -207&&z< -575.55)return jaName(x,z);
 if(x< -232.8&&z>=-566.1&&z<=-537.55)return yoiName(x,z);
 if(x>=oazoDoorway.west&&x<=oazoDoorway.east&&z>=oazoDoorway.north&&z<=-250)return oazoName(z);
 const paid=maruName(x,z)??westPaidName(x,z);
 if(paid)return paid;
 if(x>=southBank.west&&x<=southBank.east&&z< -401&&z> -410)
  return '大手町駅　東西線・大手町タワー連絡'+(abs(x-southBank.axis)>4?'エスカレーター':'階段')+'（推定）';
 if(x>=southBank.west&&x< -4&&z<=-410&&z>=southBank.landing)return 'OOTEMORI B2　東西線方面の踊り場（推定）';
 if(lowerFlight(x,z)||x>-9&&x< -4&&Math.abs(z+469)<1.82)return 'OOTEMORI B2　大手町タワー B1 へのエスカレーター（推定）';
 if(x>d6.door&&x< -212&&abs(z-d6.z)<d6.half)return '大手町駅 I09　D6 方面の分岐（推定）';
 if(x<=d6.door&&z>=d6.north&&z<=d6Cuts[1]){
  if(x<d6.junction+1.45&&z>d6.z+.065)return '大手町駅 D6　地上行きエレベーター前（推定）';
  if(x<d6.bottom)return '大手町駅 D6　ガーデンタワー B1 上り口（推定）';
  return '大手町駅 D6　日本生命丸の内ガーデンタワー連絡通路（推定）'
 }
 if(x> -215.7&&x< -206&&z> -359.1&&z<= -356.46)return '大手町駅 I09　ミスターミニット前';
 if(x> -216.3&&x< -205&&z> -356.46&&z< -346)return '大手町駅 I09　ドトール 都営大手町店前';
 if(x>=-25.82&&x< -20.32&&z>=-382.23+.035*(x+23.16)&&z<=-374)return '大手町駅 T09　東西線 西改札内';
 if(z> -170&&x>80)return '東京駅 B1　丸の内地下北口';
 if(z> -346&&x>80)return '東京駅 B1　大手町連絡通路';
 if(z> -365&&x>130)return '東京駅 B1 ↔ 大手町駅 B2　階段';
 if(z< -550&&x< -70){
  if(x< -215)return '大手町駅　C2b・千代田線・都営三田線方面';
  if(x< -175&&z< -570)return '大手町駅 Z08　皇居方面改札'+(x> -182.35?'内':'前');
  return '大手町駅 Z08　半蔵門線 改札外通路'
 }
 if(x< -220&&z< -392)return z< -500?'大手町駅 C11　千代田線 北側連絡通路':z< -460?'大手町駅 C11　日比谷通り方面改札前':'大手町駅 C11　千代田線 改札外通路';
 if(z<=-382.5&&x<=-105&&(z< -392||x> -192)){
  if(x>=-121)return '大手町駅 T09　東西線 ホーム西端（部分再現）';
  if(x> -207.4)return '大手町駅　千代田線・東西線 改札内のりかえ';
  return '大手町駅 C11　大手門方面改札内'
 }
 if(z< -568&&x< -7)return x> -16?'大手町駅　半蔵門線への階段':'大手町駅 Z08　サンケイ前交差点方面改札';
 if(x< -4&&z>=loft.north&&z<=loft.south){
  if(x<loft.base&&z>loft.aisle)return '大手町ビル　B1への階段（推定）';
  return '大手町ビル B2　'+(z<loft.right?'階段右側の通路（推定）':'スターバックス 大手町ビル店前')
 }
 if(z< -526)return '大手町駅 M18・Z08　大手町二丁目方面改札';
 if(abs(x-atmBay.x)<=atmBay.width/2&&z<=atmBay.south&&z>=atmBay.north)return 'OOTEMORI B2　みずほ銀行 ATM前（推定）';
 if(z< -410&&z> -501&&x>=-27&&x<=6){
  if(x< -4)return z< -461?'OOTEMORI B2　森のプラザ（推定）':'OOTEMORI B2　店舗通路（推定）';
  return '大手町タワー B2　東西線・丸ノ内線連絡通路（推定）'
 }
 if(x>=-15&&x<=6&&z> -402&&z< -384)return '大手町駅 T09　中央改札・西改札 分岐';
 if(z< -402&&x> -90)return '大手町駅　丸ノ内線連絡通路';
 if(x< -200&&z> -375){
  if(z> -190)return '大手町駅 I09　行幸通り方面改札';
  return z> -292?'大手町駅 I09　丸の内方面改札':'大手町駅 I09　大手町方面改札'
 }
 if(x< -206)return '大手町駅 C11　大手門方面改札';
 if(x< -105)return '大手町駅　千代田線・三田線連絡通路';
 if(x>9&&x<31)return '大手町駅　東西線連絡階段';
 return '大手町駅 T09　'+(x>136?'東改札':x>23?'中央改札':'西改札')+'方面'
}
const view=(...a)=>['tokyoOte',...a];
export const railViews={
 ...northViews,...yoiViews,
 ...maruViews,oteLanding:view(-.69,-525.47,PI-.16,-.07),oteTozaiHall:view(.9,-489.3,PI,.004),
 oteAtmTurn:view(.37,-418.3,PI+.5,-.047),oteSouthDown:view(-9.65,-412.43,PI,-.22),
 ...westPaidViews,
 tokyoJRNorth:view(126.8,-133.6,PI-.47),tokyoToOte:view(136,-174,.4),
 oteStairs:view(193.4,-346,.17,-.29),oteEast:view(196.7,-368.4,-.08),
 oteCentral:view(77,-393.9,2.48),oteWest:view(-23.16,-389.75,PI),
 oteNorthFlight:view(.8,-511.6,.04,.15),oteThreshold:view(-6.8,-555.65,1.15,.02),
 oteBoulevard:view(.57,-430.6,.012,.069),
 oteMizuho:view(1.55,-415.5,PI,.005),oteEntryStairs:view(-7.34,-399.61,0,.29),
 oteCosta:view(.35,-419.95,H,.015),oteBivaco:view(.7,-425.6,H,.01),
 oteTameals:view(-.96,-478.5,H,.19),oteVision:view(-16.6,-479.9,H+.19,.262),
 oteArt:view(.8,-455,PI,.172),oteDining:view(-24,-463.6,PI,.01),
 oteGarden:['oteB1',-29.3,-463,-H-.16,.005],
 oteBStairs:view(-5.2,-468,-H,.18),oteForest:view(-5.6,-473.6,-H-.22,.24),oteArcade:view(-24,-432,0),
 oteTower:view(1,-471.2,-H+.12,.13),oteTowerSplit:view(-8.5,-399,Math.PI,.11),
 oteMarunouchi:view(-.92,-551.6,H),oteNicho:view(.92,-551.51,H,-.008),
 oteStarbucks:view(2.63,-551.63,-H-.16,.01),oteCoffeeFront:view(-3.78,-550.78,-H-.54,.015),
 oteBuilding:view(-5.8,-555.12,-H+.065,-.02),oteHanzomon:view(-56,-580,H),
 oteKokyo:view(-179.75,-571.83,-H,-.035),oteLawson:view(-191.05,-572.9,-H-.34),
 oteC2bSign:view(-209.48,-571.84,-H-.005),oteC2b:view(-223.65,-565.65,PI+.33),oteNorthWalk:view(-228.7,-505.18,.014),
 oteHibiyaDori:view(-229.9,-493.1,2.67),oteGlass:view(-228.7,-420,.02),
 oteChiyoda:view(-212.78,-379.76,0),oteChiyodaInside:view(-212.66,-401.04,PI+.012),
 oteWestEntry:view(-23.88,-378.85,.035),oteTransfer:view(-209.33,-395.7,H,-.195),oteTozaiTip:view(-123.72,-387,H,-.145),
 oteD6:view(-213.55,d6.z+.4,-H+.065,.012),oteD6Side:view(-214.08,z6+3.65,-.87,.035),
 oteD6Passage:view(-220.25,z6+.55,-H+.085,-.04),oteD6Landing:view(d6.bottom+1,z6+.21,-H+.27,-.075),
 oteD6Lift:view(d6.junction+1.23,z6+.1,-H-.64,-.08),oteD6Return:view(d6.bottom-1,z6,H,.03),
 oteToNiju:view(mita.x,mita.z-19,PI),oteMita:view(-211.7,-356.55,-H),
 oteDoutor:view(-214.19,-353.82,H,-.047),oteMinit:view(-211.32,-358.91,2.151,-.098),
 oteShops:view(-214.68,-356.94,1.915,-.06),oteMitaExit:view(-216.35,-356.5,1.90),
 oteMitaMaru:view(-212.9,-238,-H),oteMitaD1:view(-206.5,-159,-H)
};
