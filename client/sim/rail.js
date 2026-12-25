// Metres in the same horizontal frame as the outdoor PLATEAU layer.
// Heights are relative to JR B1. Fare equipment and public limits are estimates.
export {railGates} from '../data/rail.js';
import {railLoops,railGates} from '../data/rail.js';
const {sin,cos,PI,abs,min,max}=Math,H=PI/2;
const ramp=(u,a,b)=>min(1,max(0,(u-a)/(b-a)));
export function railFloor(x,z){
 if(z>-365 && x>90)return -.5*ramp(z,-168,-180)-6.96*ramp(z,-349,-362);
 if(z< -402&&x> -90)return -7.46+3.11*ramp(z,-403,-408.5)+5.54*ramp(z,-518,-527)+.46*ramp(z,-527,-530)-5.58*ramp(x,-7,-16);
 if(x< -195&&z> -370)return -4.028;
 if(x< -103)return -7.46-1.004*ramp(x,-103,-181)+1.42*ramp(x,-181,-184)+1.56*ramp(x,-192,-197)+1.456*ramp(x,-202,-207);
 return -7.46-2.87*(ramp(x,30.4,25.4)-ramp(x,13.6,8.7))
}
export const railPaths=[
 [[105,-138.2],[118,-138.2],[128,-133],[131,-136]],
 [[118,-138.2],[123,-147],[132,-165],[136,-174],[141.7,-187],[143.4,-199],[158.5,-231],[163,-244],[171.9,-272],[178.8,-296],[187.4,-331],[190,-343],[193.6,-347],[196.7,-365],[196.7,-374]],
 [[196.7,-371],[191,-373.8],[189,-376.7],[184,-376.7],[179.7,-376.7],[179.5,-380],[174,-388.6],[117,-390.9],[80,-392.8],[33,-393.5],[32.9,-388.4],[25,-388.4],[7,-389.1],[0,-389.1],[-66,-390],[-86,-390],[-98,-379.6],[-129,-377.5],[-176,-377.5],[-181,-376],[-213,-376]],
 [[0,-389.1],[0,-404],[0,-412],[1.5,-500],[.15,-527],[-.65,-544],[-.65,-551],[2.5,-552],[2.5,-564],[-2.45,-568],[-2.45,-573],[-16,-573],[-52.3,-572.2],[-52.3,-580]],
 [[-213,-361],[-213,-387]],
 [[-213,-361],[-214.7,-339],[-215.45,-318],[-214.4,-269],[-213.9,-253],[-214.7,-232],[-214.7,-187],[-210,-178],[-209,-159],[-209,-123]]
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
 for(const [a,b,yaw,w,id] of railGates){
  const dx=x-a,dz=z-b,d=dx*sin(yaw)+dz*cos(yaw);
  if(d<1.04+r&&d>(id==='C11'||id==='I09'?-15:-5)&&abs(dx*cos(yaw)-dz*sin(yaw))<w*.5+r+.22)return false
 }
 return !r||(inside(x-r,z-r)&&inside(x+r,z-r)&&inside(x-r,z+r)&&inside(x+r,z+r))
}
export function railName(x,z){
 if(x> -216.3&&x< -205&&z> -355.5&&z< -346)return '大手町駅 I09　ドトール 都営大手町店前';
 if(z> -170&&x>80)return '東京駅 B1　丸の内地下北口';
 if(z> -346&&x>80)return '東京駅 B1　大手町連絡通路';
 if(z> -365&&x>130)return '東京駅 B1 ↔ 大手町駅 B2　階段';
 if(z< -568&&x< -7)return x> -16?'大手町駅　半蔵門線への階段':'大手町駅 Z08　サンケイ前交差点方面改札';
 if(z< -526)return '大手町駅 M18　大手町二丁目方面改札';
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
 tokyoJRNorth:view(126.8,-133.6,PI-.47),tokyoToOte:view(136,-174,.4),
 oteStairs:view(193.4,-346,.17,-.29),oteEast:view(196.7,-368.4,-.08),
 oteCentral:view(77,-393.9,2.48),oteWest:view(-67,-391.5,PI),
 oteMarunouchi:view(-.92,-551.6,H),oteHanzomon:view(-56,-580,H),
 oteChiyoda:view(-213,-381,.03),oteMita:view(-211.7,-356.55,-H),
 oteDoutor:view(-215.92,-353.47,H),oteMitaExit:view(-216.35,-356.5,1.90),
 oteMitaMaru:view(-212.9,-238,-H),oteMitaD1:view(-206.5,-159,-H)
};
