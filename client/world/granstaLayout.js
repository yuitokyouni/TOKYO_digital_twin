// Gransta Tokyo B1, the paid concourse under the 1F passages, in street-grid
// metres (the same frame as stationConcourse and stationNorthB1; the south
// passage room jrSouth is the same frame shifted by southGrid). Halls, gate
// lines and the two escalator wells are model estimates from the Tokyo
// Station City map of 2026-08-01 and the owner's photos; see
// scripts/audit/gransta-b1.md. Nothing here is a survey.
export const north=-116.88,central=-36.26;
export const yB1=-5.6,rise=5.6,overlap=.45,laneHalf=.52,laneOff=.73,beltSpeed=.61,ceiling=3.45;
export const southGrid={x:144,z:98.88};
export const toSouth=(x,z)=>[x-southGrid.x,z-southGrid.z];
export const fromSouth=(x,z)=>[x+southGrid.x,z+southGrid.z];
// Halls [x0,x1,z0,z1]. The deli zone and the Silver Bell lie east of the
// Marunouchi Underground Central Gate; Square Zero sits under the central
// passage; the north-west hall is the paid side of the Marunouchi
// Underground North Gate, joined by a passage under the 1F spine.
export const halls={
 gate:[107.3,124,69,84],
 deli:[124,184,67,86],
 bell:[184,205,66,88],
 link:[192,198,-26,66],
 square:[158,205,-46,-26],squareWest:[150,158,-46,-40],
 nwLink:[150,157,-112,-46],
 nwHall:[147.6,158,-122,-112]
};
export const rects=Object.values(halls);
export const names={gate:'丸の内地下中央口',deli:'デリゾーン',bell:'銀の鈴エリア',link:'スイーツ通路',square:'スクエア ゼロ',squareWest:'スクエア ゼロ',nwLink:'北連絡通路',nwHall:'丸の内地下北口'};
export const hallAt=(x,z)=>Object.keys(halls).find(k=>{const [a,b,c,d]=halls[k];return x>=a&&x<=b&&z>=c&&z<=d});
// Gate lines: open gates have a manual link; closed ones are scenery.
// B1 fare gates are scenery with a through lane on the axis, like the JR
// gates of the Marunouchi Underground Central Gate in tokyoMetro.js: the
// north gate is walked through on the axis (aisle = half width of the lane
// left between the machine rows). The central gate's machines stand in
// tokyoB1's scene; granstaB1 begins at its east wall.
export const gateAisle=1.45;
export const gates={
 northGate:{x:148.4,z:north,half:4.6,facing:-1,open:true,name:'丸の内地下北口',en:'Marunouchi Underground North Gate'},
 yaesu:{x:204.4,z:77,half:5.5,facing:1,open:false,name:'八重洲地下中央口',en:'Yaesu Underground Central Gate'},
 ic:{x:158.6,z:-36,half:3.6,facing:-1,open:false,name:'グランスタ地下北口（ICカード専用）',en:'Gransta Underground North Gate (IC only)'}
};
// Escalator wells: the top comb (1F) at the west end, the bottom comb (B1)
// at the east end; the north lane descends, the south lane rises. Each room
// walks its own half; the seam is the middle of the run.
function well(top,bottom,c,room){
 return {top,bottom,c,room,seam:(top+bottom)/2,laneDown:c-laneOff,laneUp:c+laneOff}
}
export const wells={
 central:well(175,184.7,central,'stationConcourse'),
 // Clear of the south passage's pillar pair at local x 25 and 46 (z -20.35).
 south:well(174,183.7,southGrid.z-18.6,'jrSouth')
};
export const southWellLocal=well(wells.south.top-southGrid.x,wells.south.bottom-southGrid.x,-18.6,'granstaB1');
export const laneOf=(w,z)=>Math.abs(z-w.laneDown)<laneHalf?'down':Math.abs(z-w.laneUp)<laneHalf?'up':null;
export const floorAt=(w,x,high=0)=>high-rise*Math.max(0,Math.min(1,(x-w.top)/(w.bottom-w.top)));
// null outside the well zone; otherwise whether the room on the given side
// (upper = 1F room, lower = B1 room) may stand there. Balustrades, the
// centre divider and the far half of the flight are solid.
export function wellWalkable(w,x,z,side){
 const dz=Math.abs(z-w.c);
 if(dz>=1.5||x<w.top-.9||x>w.bottom+.9)return null;
 if(dz<.21||dz>1.25)return false;
 if(!laneOf(w,z))return false;
 return side==='upper'?x<=w.seam+overlap:x>=w.seam-overlap
}
export function wellBelt(w,x,z){
 if(x<w.top-.4||x>w.bottom+.4)return null;
 const lane=laneOf(w,z);
 return lane==='down'?[beltSpeed,0]:lane==='up'?[-beltSpeed,0]:null
}
export const wellFloor=(w,x,z,high=0)=>laneOf(w,z)&&x>w.top&&x<w.bottom?floorAt(w,x,high):null;
// The Silver Bell meeting point (bell hall, estimate).
export const bell={x:199.5,z:82.3};
