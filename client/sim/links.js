// Link coordinates are local to each scene. Facing is the direction of travel
// when LEAVING the scene. Merely passing alongside stairs must not transport you.
const {PI,sin,cos,abs}=Math,H=PI/2;
export const streetLinks=[
 {x:122.05,z:98.88,yaw:H,width:2.56,to:'southDome',key:'stationDoor',label:'東京駅 丸の内南口へ'},
 {x:103,z:359.6,yaw:0,width:3.5,to:'keiyoGate',arrive:[-14,-18,PI],key:'tokia7',label:'京葉線 地下連絡通路へ'},
 {x:66,z:131.2,yaw:PI,width:5.3,to:'kitte',key:'kitteEntry',label:'KITTE 丸の内へ'},
 {x:-90.25,z:80,yaw:H,width:5.35,to:'maru',arrive:[7,-9,PI],key:'maruWest',label:'仲通りからマルキューブへ'},
 {x:-80,z:104.5,yaw:0,width:4.7,to:'maru',arrive:[-10.95,-8.45,H],key:'maruSouth',label:'丸の内2ndからマルキューブへ'},
 {x:-94.2,z:76.5,yaw:0,width:3.8,to:'maruB1',arrive:[141,-233,PI],key:'maruDown',label:'丸チカ B1 へ'},
 {x:-67,z:108,yaw:0,width:3.5,to:'maruB1',arrive:[149,-227,0],key:'maruStairs',label:'丸チカ B1 へ'},
 {x:111,z:438,yaw:0,width:4.4,to:'forumB1',key:'forumSteps',label:'地下広場から京葉線へ'}
];
// B5 connects the west end of the building to the east wall of the
// Hibiya-dori concourse. Both scenes share the same lower landing.
export const b5={
 building:{x:-169,z:19},metro:{x:2.73,z:100},width:3.5,
 foot:-164,head:-157
};
export const b5Exit={...b5.building,yaw:-H,width:b5.width,to:'niju3',
 arrive:[b5.metro.x-1.28,b5.metro.z,-H],label:'B5　二重橋前駅・日比谷駅へ'};
export const b5Entry={...b5.metro,yaw:H,width:b5.width,to:'brickWay',
 arrive:[b5.building.x+1.6,b5.building.z,H],label:'B5　丸の内二重橋ビルへ'};
export const passageLinks=[
 b5Entry,
 {x:2.73,z:-52.6,yaw:H,width:3.31,to:'yasudaB2',arrive:[-66,0,H],label:'明治安田生命ビル・京葉線方面へ'},
 {x:164,z:-234.95,yaw:0,width:3.42,to:'maru',arrive:[9,7.08,0],label:'1F ビームス ハウス横へ'},
 {x:164,z:-225.05,yaw:PI,width:3.42,to:'maruB2',arrive:[0,-6.93,PI],label:'B2 階段ホールへ'},
 {x:153,z:-225.05,yaw:PI,width:1.68,to:'maru',arrive:[14.88,33.3,-H],label:'階段で1F 東京駅側へ'},
 {x:155.45,z:-225.05,yaw:PI,width:3.12,to:'maru',arrive:[14.88,36,-H],label:'エスカレーターで1F 東京駅側へ'},
 {x:154,z:-234.95,yaw:0,width:4.9,to:'tokyoB1',arrive:[-38,0,H],label:'東京駅・丸ノ内線へ'},
 {x:141,z:-234.95,yaw:0,width:3.55,to:'maruDown',label:'丸の内仲通りへ'},
 {x:149,z:-225.05,yaw:PI,width:3.45,to:'maruStairs',label:'丸の内2ndへ'}
];
export function streetReturn(id){
 const gate=streetLinks.find(p=>p.key===id);
 return gate&&{id,x:gate.x-1.55*sin(gate.yaw),z:gate.z+1.55*cos(gate.yaw),yaw:gate.yaw}
}
export function nearbyLink(links,actor,next=null){
 for(const p of links){
  const dx=actor.x-p.x,dz=actor.z-p.z,u=sin(p.yaw),v=-cos(p.yaw);
  const depth=dx*u+dz*v;
  if(depth<-(next ? .4 : 2.1)||depth>(next?0:.45)||abs(dx*v-dz*u)>p.width*.5)continue;
  if(!next||((next.x-p.x)*u+(next.z-p.z)*v>0))return p
 }
}
