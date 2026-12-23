// Local metres. x is east (towards Tokyo Station), z south. The original
// 1 and 3 landings keep their coordinates so saved walks remain usable.
export const halfWidth=3.25,turnAt=45.8,exitX=8;
export const gates=[{z:-246,step:-216,side:1,ja:'東京駅方面改札',en:'Tokyo Station Gate'},
 {z:-43,step:-61,side:-1,ja:'皇居・二重橋方面改札',en:'Imperial Palace Gate'}];
export const forks=[{n:'5a',z:-225},{n:'5b',z:-235}];
const pi=Math.PI;
export const stairsRise=2.88;
export const b1Floor=(x,z)=>z>-220?0:Math.min(1,Math.max(0,(x-4.6)/5.4))*stairsRise;
export const endId=z=>z<0?'niju3':'niju1';
export const undergroundViews={
 nijuHall:['二重橋前駅　改札外',.55,-193,pi],
 nijuGate:['東京駅方面改札',1.65,-245.125,-pi/2],
 nijuSouthGate:['皇居・二重橋方面改札',1.65,-42.125,-pi/2],
 niju5:['5a・5b　丸ビル方面',-1.55,-225,pi/2],
 mcB1:['三菱商事ビル　B1',14,-230,pi/2],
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
 if(x>=-halfWidth&&x<=halfWidth&&z>=-265&&z<=50)return true;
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
export function roomLimit(metro,x,z,r,platform=false){
 if(!metro)return Math.abs(x)>13.75-r||Math.abs(z)>11.75-r;
 if(platform)return x< -18+r||x> -8-r||z< -247+r||z> -32-r;
 return !onB1(x-r,z-r)||!onB1(x+r,z+r)||!onB1(x-r,z+r)||!onB1(x+r,z+r)
}
export function actionAt(room,{x,z}){
 if(room?.id==='maru'&&x< -9.7&&Math.abs(z+.3)<1.4)return 'downMaru';
 if(!room?.metro)return room?'out':null;
 const below=room.platform;
 if(Math.abs(x+13)<1.67)for(const g of gates){
  const distance=(z-g.step)*g.side*(below?1:-1);
  if(distance>=-.32&&distance<3.15)return below?'up':'down'
 }
 if(below)return null;
 if(x>=0&&Math.abs(Math.abs(z)-47.9)<2.32)return 'out';
 if(x>166.6&&Math.abs(z+230)<1.98)return 'upMaru';
 return null
}
export function transfer(action,{z}){
 if(action==='upMaru')return ['maru',{x:-10.62,z:-.3,yaw:pi/2}];
 if(action==='downMaru')return ['niju3',{x:167.7,z:-230,yaw:-pi/2}];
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
  if(x>169.6&&x>from.x&&Math.abs(z+230)<1.73)return 'upMaru'
 }else if(room){
  if(room.id==='maru'&&z>10.85&&z>from.z&&Math.abs(x)<2.4)return 'out';
  if(room.id==='maru'&&x< -12.14&&x<from.x&&Math.abs(z+.3)<1.19)return 'downMaru'
 }else{
  if(from.x>=-8.72&&x< -8.72&&Math.abs(z-56)<3.5)return 'maru';
  if(from.z>=276&&z<276&&Math.abs(x+207.78)<1.18)return 'niju3';
  if(from.x>=-192.25&&x< -192.25&&Math.abs(z-374.1)<1.19)return 'niju1'
 }
 return null
}
