// PLATEAU room 164 up to the C6a threshold. Beyond it the second rise,
// diagonal lobby and limits of the retail frontage are estimates (docs/yoimachi.md).
const {PI,SQRT1_2:r}=Math;
export const yoiBase=-4.028,yoiRise=3;
export const yoiGate=[-246.2,-545.9],yoiAngle=-3*PI/4;
export const lobbyWidth=4.4/r,escalatorEdge=3.45,escalatorStart=3.4,shopEnd=11.8;
// Along the B1 diagonal, s increases southwest and d to the right (northwest).
export const lobbyPoint=(s,d)=>[yoiGate[0]-(s+d)*r,yoiGate[1]+(s-d)*r];
export const yoiOutline=[
 [-232.8,-566.1],[-251.5,-566.1],[-251.5,-560.7],[-249.13,-560.7],
 [-250.6,-559.5],[-250.6,-550.3],
 lobbyPoint(escalatorStart,lobbyWidth),lobbyPoint(escalatorStart,escalatorEdge),
 lobbyPoint(shopEnd,escalatorEdge),lobbyPoint(shopEnd,0),
 yoiGate,[-246.2,-559.5],[-247.07,-560.7],[-232.8,-560.7]
];
const ramp=t=>Math.min(1,Math.max(0,t/5.2));
export function yoiFloor(x,z){
 return yoiBase+yoiRise*(ramp(-239.35-x)+ramp(z+557.6))
}
const approach=[[-230.5,-563.4],[-235,-563.4],[-236.7,-561.85],
 [-239.35,-561.85],[-244.55,-561.85],[-248.1,-561.85],[-248.1,-559.73]];
const landing=[[-249.35,-550.8],[-248.1,-550.4],lobbyPoint(0,2.78),lobbyPoint(1.85,2.78)];
export const yoiPaths=[
 [...approach,[-249.35,-558.32],[-249.35,-557.6],[-249.35,-552.4],...landing,
  lobbyPoint(3.2,1.65),lobbyPoint(6.3,1.65),lobbyPoint(10.7,1.65)],
 [approach[0],[-235,-563.4],[-237.5,-565.2],[-245.8,-565.2],approach[5],
  approach[6],[-247.45,-558.32],[-247.45,-552.4],[-247.45,-550.1],
  landing[2],landing[3],lobbyPoint(1.85,4.15),lobbyPoint(2.78,4.15)]
];
export const yoiViews={
 oteC6a:['tokyoOte',-233.18,-563.4,-PI/2,.1],
 oteParkB1:['tokyoOte',-248.23,-564.52,-PI-.042,.047],
 oteYoimachi:['tokyoOte',-248.1,-550.4,yoiAngle-.08,.01],
 oteTullys:['tokyoOte',...lobbyPoint(5.35,2.96),3*PI/4+.26,.01]
};
export function yoiName(x,z){
 if(x>=-232.8||x< -258||z< -566.1||z> -537.55)return null;
 if(z< -560.7)return x<=-245?'大手町駅　C6a 大手町パークビルディング入口':'大手町駅　C5・C6a・C6b 方面';
 if(z< -552.4)return 'C6a　大手町パークビルディング B1 へ';
 const s=(yoiGate[0]-x+z-yoiGate[1])*r;
 if(s<0)return '大手町パークビルディング B1　地下連絡口';
 if(s<3.4)return 'よいまち B1　1F 行きエスカレーター前';
 return 'よいまち B1　タリーズコーヒー 大手町パークビルディング店前'
}
