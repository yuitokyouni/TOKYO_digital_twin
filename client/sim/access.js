import {mita} from './mitaSeam.js';
// Local metres. x is east (towards Tokyo Station), z south. The original
// 1 and 3 landings keep their coordinates so saved walks remain usable.
import {hib,y18,hibFloor,inHibiya} from './hibiya.js';
import {naka,onNaka,nakaRise,second,onSecond,secondRise} from './maruLinks.js';
export const halfWidth=3.25,turnAt=45.8,exitX=8;
export const gates=[{z:-246,step:-216,side:1,ja:'東京駅方面改札',en:'Tokyo Station Gate'},
 {z:-43,step:-61,side:-1,ja:'皇居・二重橋方面改札',en:'Imperial Palace Gate'}];
export const forks=[{n:'5a',z:-225},{n:'5b',z:-235}];
const pi=Math.PI;
export const stairsRise=2.88;
// North and south concourses share the existing B1 local coordinates.
// The 7 stair rises within the gallery, without a change to outdoor mode.
export const b1Floor=(x,z)=>
 z>=330?hibFloor(x,z):
 onNaka(x,z)?stairsRise+nakaRise(z):
 onSecond(x,z)?stairsRise+secondRise(z):
 z< -265&&x>207?stairsRise-2.24*Math.min(1,(x-207)/5):
 z< -265?Math.min(1,Math.max(0,(x-4)/5.76))*stairsRise:z>-220?0:Math.min(1,Math.max(0,(x-4.6)/5.4))*stairsRise;
export const endId=z=>z<0?'niju3':'niju1';
import {b5} from './links.js';
import {shinGyoko,maruGyoko} from '../world/interiorConnections.js';
export const undergroundViews={
 nijuB5Metro:['日比谷通り　B5連絡口',0,b5.metro.z,pi/2],
 nijuHall:['二重橋前駅　改札外',.55,-193,pi],
 niju7:['7番　行幸地下通路へ',.55,-288,pi/2],
 gyoko:['行幸地下通路　展示ケースと柱列',151.63,-288.12,-pi/2],
 gyokoEast:['行幸地下ギャラリー　東京駅側から',219,-287.35,-1.62],
 gyokoDown:['行幸地下通路　東京駅への下り',203,-288,pi/2],
 gyokoCross:['行幸地下通路　左に新丸ビル、右に丸ビル',165.6,-288,pi/2],
 maruToShin:['丸ビルB1　新丸ビルへの連絡口',165,-230.65,0],
 shinToMaru:['新丸ビル側から丸ビルB1へ',shinGyoko.x,-289.85,pi],
 otemachiMita:['大手町駅　行幸通り方面の連絡通路',.55,-390,0],
 hibiyaMita:['三田線　東京国際フォーラム方面改札',-2.75,hib.forum,-pi/2],
 yurakuchoY:['有楽町駅　日比谷方面改札',2.75,y18.west,pi/2],
 yurakuchoLeft:['有楽町駅　改札外通路',4,y18.lane,pi/2],
 yurakuchoStairs:['有楽町駅　連絡階段',190,340,pi/2],
 yurakuchoJR:['有楽町駅　JR有楽町駅方面改札',291,y18.east,-pi/2],
 yurakuchoCentral:['有楽町駅　中央改札',259,y18.east,-pi/2],
 mitaCrossing:['日比谷・有楽町　乗換通路',.24,hib.forum-13.5,pi],
 fromY18:['有楽町線から三田線へ',8.6,hib.forum,-pi/2],
 mitaPark:['三田線　日比谷公園方面改札',-.1,hib.park-1,-pi/2-.14],
 hibiyaFork:['日比谷線・千代田線　分岐',.84,hib.turn-10.5,pi+.12],
 hibiyaH08:['日比谷線　日比谷公園方面改札',12,hib.h08,-pi/2],
 hibiyaC09:['千代田線　日比谷交差点方面改札',-2.2,hib.c09,-pi/2],
 nijuGate:['東京駅方面改札',1.65,-245.125,-pi/2],
 nijuSouthGate:['皇居・二重橋方面改札',1.65,-42.125,-pi/2],
 niju5:['5a・5b　丸ビル方面',-1.55,-225,pi/2],
 mcB1:['三菱商事ビル前　B1',14,-230,pi/2],
 mcDoor:['三菱商事ビル　地下入口',20,-228.9,.744],
 jackpot:['ジャックポット 丸の内',96,-231.66,2.22],
 maruJR:['丸チカ　東京駅方面',154,-228,0],
 maruB1:['丸ビル　B1',131,-230,pi/2],
 nijuPlatform:['千代田線　B2 ホーム',-16.2,-210,pi-.12]
};
export function roomStart(place){
 if(place.id==='nijuPlatform')return {x:-16.2,z:-210,yaw:pi-.12};
 if(!place.metro)return {x:0,z:8.3,yaw:0};
 const north=place.id==='niju3';
 return {x:1.18,z:(north?-1:1)*47.7,yaw:north?pi:0}
}
// B1 plan. The west gate rooms are separate from the east stair pair.
// Require the footprint to fit, including at re-entrant corners.
function onB1(x,z){
 if(onNaka(x,z)||onSecond(x,z))return true;
 if(z>=330)return inHibiya(x,z);
 if(z< -394&&z>=-400)return Math.abs(x)<=mita.half;
 if(x>=-halfWidth&&x<=halfWidth&&z>=-400)return true;
 if(x>=0&&x<=224&&Math.abs(z+288)<=(x<9.76?3.2:6.4))return true;
 if(maruGyoko.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return true;
 if(Math.abs(x-shinGyoko.x)<=shinGyoko.width/2+.15&&z>=shinGyoko.end&&z<=-288)return true;
 if(x>=0&&x<=exitX&&Math.abs(z)>=turnAt&&Math.abs(z)<=50)return true;
 if(x<=0){
  for(const g of gates){
   if(x>=-19&&Math.abs(z-g.z)<=7)return true;
   if(x>=-15&&x<=-11&&(z-g.z)*g.side>=0&&(z-g.step)*g.side<=0)return true
  }
 }else{
  if(x<=11&&forks.some(p=>Math.abs(z-p.z)<=2.05))return true;
  if(x>=11&&x<=18&&Math.abs(z+230)<=7.05)return true;
  if(x>=18&&x<=132&&Math.abs(z+230)<=2.65)return true;
  if(x>=132&&x<=175&&Math.abs(z+230)<=6)return true
 }
 return false
}
// Keep the walker clear of both handrails. Flare out at the two landings
// so a valid, off-centre street arrival can still enter the flight.
export function wellClearance(w,d,r){
 const inset=.25*Math.max(0,Math.min(1,(Math.min(d,w.length-d)-.05)/.5));
 return w.width/2-inset-r
}
export function roomLimit(metro,x,z,r,platform=false){
 if(!metro)return Math.abs(x)>13.75-r||Math.abs(z)>11.75-r;
 if(platform)return x< -18+r||x> -8-r||z< -247+r||z> -32-r;
 const w=onNaka(x,z)?naka:onSecond(x,z)?second:null;
 if(w&&Math.abs(x-w.u)>wellClearance(w,w.sign*(z-w.v),r))return true;
 return !onB1(x-r,z-r)||!onB1(x+r,z-r)||!onB1(x-r,z+r)||!onB1(x+r,z+r)
}
export function actionAt(room,{x,z}){
 if(!room?.metro)return room?'out':null;
 const below=room.platform;
 if(Math.abs(x+13)<1.67)for(const g of gates){
  const distance=(z-g.step)*g.side*(below?1:-1);
  if(distance>=-.32&&distance<3.15)return below?'up':'down'
 }
 if(below)return null;
 if(x>=0&&Math.abs(Math.abs(z)-47.9)<2.32)return 'out';
 return null
}
export function transfer(action,{z}){
 const g=gates[z< -140?0:1],down=action==='down',s=down?g.side:-g.side;
 return [down?'nijuPlatform':'niju3',{x:-13,z:g.step+s*2.15,yaw:s>0?pi:0}]
}
export function crossing(room,from,x,z){
 if(room?.metro){
  if(Math.abs(x+13)<1.64)for(const g of gates){
   const side=(room.platform?-1:1)*g.side;
   if((z-from.z)*side>0&&(z-g.step)*side>-.48&&Math.abs(z-g.step)<.62)return room.platform?'up':'down'
  }
  if(room.platform)return null;
  if(x>exitX-.94&&x>from.x&&Math.abs(Math.abs(z)-47.9)<1.48)return 'out';
 }else if(room){
  if(room.id==='hoshinoya'&&z>10.95&&z>from.z&&Math.abs(x)<1.4)return 'out';
 }else{
  if(from.z>=276&&z<276&&Math.abs(x+207.78)<1.18)return 'niju3';
  if(from.x>=-192.25&&x< -192.25&&Math.abs(z-374.1)<1.19)return 'niju1'
 }
 return null
}
