import {interior} from './interiors.js';
import {kitteB1,kitteB1Contains} from './kitteB1.js';
import {flight,kitte1Floor} from './kitteFlight.js';
import {angle,kitteGate,kittePoint} from './kitteLayout.js';

// Approximate local compression tied to the PLATEAU station-facing bend.
// B1 door is offset to the right of the 1F station entry in the operator plan.
// One transform applies to plans, actual camera pose and both stair views.
export const kitteGrid=(x,z)=>kittePoint(2.8*x,-1.67+3.2*(z-11.6));
const H=Math.PI/2,PI=Math.PI;
const stairLinks=(to,yaw)=>flight.lanes.map(z=>({
 x:flight.portal,z,yaw,width:1.13,to,
 arrive:[flight.portal+(yaw>0?.5:-.5),z,yaw],
 label:to==='kitte'?'KITTE　1Fへ':'KITTE　B1Fへ'
}));
const station=[4.3,11.6], [sx,sz]=kitteGrid(...station);
export const kitteRooms={
 kitte:{
  label:'KITTE 丸の内　1F',anchor:{...kitteGate},start:[0,8.3,0],
  contains:(x,z,r=0)=>Math.abs(x)+r<=13.75&&Math.abs(z)+r<=11.75,
  floor:kitte1Floor,
  build:(scene,block)=>interior(scene,block,'kitte'),
  links:[
   {x:0,z:10.9,yaw:PI,width:4.52,reach:3,to:'kitteEntry',label:'KITTE 駅前広場入口へ'},
   ...stairLinks('kitteB1',H)
  ]
 },
 kitteB1:{
  label:'KITTE 丸の内　B1F',anchor:{x:sx,z:sz,yaw:-angle},start:[4.3,10.3,0],
  contains:kitteB1Contains,build:kitteB1,floor:()=>0,
  links:[
   {x:station[0],z:station[1],yaw:PI,width:4.10,to:'tokyoSouth',arrive:[8.4,42,-H],label:'東京駅 丸の内地下南口・丸ノ内線へ'},
   ...stairLinks('kitte',-H)
  ]
 }
};
