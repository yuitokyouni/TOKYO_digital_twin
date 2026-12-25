// New Marunouchi Building public circulation only. +x east, +z south.
// Evidence: conference facility official diagram (west top, east bottom):
// https://www.marunouchi-h-c.jp/_res/pdf/s3/access/floormap_j.pdf
// The source map is schematic. Alignment and all sizes are estimates in the
// existing PLATEAU-derived street frame, not measured indoor survey data.
const H=Math.PI/2;
export const shinCenterZ=-119.5+8.96*1.94;
export const shinEastX=-10.3,shinWestX=-85.6;
export const shinGroundY=.15,shinB1Y=-4.65;
export const shinWestGate={x:-86,z:shinCenterZ,yaw:H,width:6.5,key:'shinmaruWest',to:'shinmaru',arrive:[-83.2,shinCenterZ,H],label:'新丸ビル 1F 仲通り口へ',inset:1.55};
export const shinEastGate={x:-10,z:shinCenterZ,yaw:-H,width:6.5,key:'shinmaruEast',to:'shinmaru',arrive:[-12.5,shinCenterZ,-H],label:'新丸ビル 1F 東京駅側へ',inset:1.55};
// Retail/internal room extent, excluding all office security areas and shops.
// The east and west entries form a through arcade. The middle branch reaches
// a shopping hall. On the supplied 1F plan, west is at the top; the north
// retail branch is at the Naka-dori end. Dimensions follow the existing grid.
export const shinGallery={west:-73.8,east:-68.3,end:-153.9};
export const upperFlight=[-49.85,-38.05,-94.5,-89.7];
export const shin1Rects=[
 [-85.92,-9.98,shinCenterZ-3.75,shinCenterZ+3.75],
 [-85.92,-76,-108.1,-96.1],
 [shinGallery.west,shinGallery.east,shinGallery.end,shinCenterZ-3.75],
 [shinGallery.east,-63.9,shinGallery.end,-145.1],
 [shinGallery.east,-64.3,-125.72,-122.56],
 [-51.5,-35,shinCenterZ+3.75,-88.25],
 [-35,-16.4,-108.1,-88.25],
 [-16.4,-9.98,-108.1,shinCenterZ+3.75],
 [-19.5,-10.1,-143,-105.5]
];
// South link is to Gyoko Underground Gallery; east link to the JR north gate
// public concourse. The north and west connectors terminate at the modeled
// extent, until the real adjacent spaces can be surveyed.
export const shinStationGate={x:-10.05,z:-88,yaw:H,width:4,to:'stationNorthB1',arrive:[-9.4,-88,H],label:'JR東京駅 丸の内北口 地下通路'};
// Leave room for the walker radius and one step beyond the plane. The
// estimated station passage and M9 branch belong to stationNorthB1.
export const shinStationEnd=shinStationGate.x+.42;
export const shinPassageHalf=2.25;
export const shinB1Rects=[
 [-84.5,-25,-98,-89],[-78,-69,-165,-89],[-84.5,-69,-125,-116],
 [-28,-18.2,-151,-72],[-29,-10.5,-105,-82.7],
 [-26,shinStationEnd,shinStationGate.z-shinPassageHalf,shinStationGate.z+shinPassageHalf],
 [-25.5,-20.5,-75.1,1.14],[-35.8,-25,-96.8,-88.25]
];
export const shinEsc={bottom:-35.1,top:-21.9,mid:-28.5,z0:-94.5,z1:-89.7,lanes:[-93.24,-90.96],half:1.0};
export const shinWell=[shinEsc.bottom,shinEsc.top,shinEsc.z0,shinEsc.z1];
const within=(r,x,z)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
const open=(rs,x,z)=>rs.some(r=>within(r,x,z));
const inLane=z=>shinEsc.lanes.some(k=>Math.abs(z-k)<=shinEsc.half);
const inWell=(x,z)=>within(shinWell,x,z);
export const shinContains=(id,x,z,r=0)=>[-r,r].every(dx=>[-r,r].every(dz=>{
 const u=x+dx,v=z+dz,e=shinEsc;
 if(id===1&&(within(upperFlight,u,v)||u>shinGallery.east&&u< -64.2&&v> -125.72&&v< -122.56))return false;
 if(inWell(u,v))return inLane(v)&&(id===1?u>=e.mid-.5:u<=e.mid+.5);
 if(id===1&&Math.abs(Math.abs(v-shinCenterZ)-3.52)<.26&&Array.from({length:7},(_,i)=>-74.2+i*6.3).some(a=>Math.abs(u-a)<.27))return false;
 return open(id===1?shin1Rects:shinB1Rects,u,v)
}));
export const shinFloor=(id,x,z)=>inWell(x,z)&&inLane(z)?shinB1Y+(shinGroundY-shinB1Y)*Math.max(0,Math.min(1,(x-shinEsc.bottom)/(shinEsc.top-shinEsc.bottom))):id===1?shinGroundY:shinB1Y;
// Both scene geometries use the same 3D flight. The floor switch is halfway
// along the moving path; height, orientation and the far landing are retained.
const laneLinks=(id)=>shinEsc.lanes.map((z,i)=>({
 x:shinEsc.mid,z,yaw:id===1?-H:H,width:1.8,to:id===1?'shinmaruB1':'shinmaru',
 arrive:[shinEsc.mid+(id===1?-.09:.09),z,id===1?-H:H],label:id===1?'B1へ下る':'1Fへ上る',kind:'escalator'
}));
export const shin1Links=[
 {x:shinEastX,z:shinCenterZ,yaw:H,width:6.5,to:'shinmaruEast',label:'東京駅側 出入口'},
 {x:shinWestX,z:shinCenterZ,yaw:-H,width:6.5,to:'shinmaruWest',label:'丸の内仲通り 出入口'},
 ...laneLinks(1)
];
export const shinB1Links=[
 shinStationGate,
 {x:-23,z:.543,yaw:Math.PI,width:4,to:'niju3',arrive:[176.66,-292.8,Math.PI],label:'行幸地下通路・丸ビルへ'},
 ...laneLinks(0)
];
// Generate the exact exposed edges of the orthogonal union. The wall builder,
// walkable area and floor tiles all share these rects (no caps on a junction).
export function shinCells(rects,exclusions=[]){
 const xs=[...new Set([...rects,...exclusions].flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b);
 const zs=[...new Set([...rects,...exclusions].flatMap(r=>r.slice(2,4)))].sort((a,b)=>a-b);
 const live=(i,j)=>i>=0&&j>=0&&i<xs.length-1&&j<zs.length-1&&open(rects,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)&&!open(exclusions,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2);
 const cells=[],edges=[];
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
  if(!live(i,j))continue;
  const a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1];cells.push([a,b,c,d]);
  if(!live(i-1,j))edges.push({x:a,z:(c+d)/2,w:d-c,yaw:H});
  if(!live(i+1,j))edges.push({x:b,z:(c+d)/2,w:d-c,yaw:-H});
  if(!live(i,j-1))edges.push({x:(a+b)/2,z:c,w:b-a,yaw:0});
  if(!live(i,j+1))edges.push({x:(a+b)/2,z:d,w:b-a,yaw:Math.PI});
 }
 return {cells,edges}
}
