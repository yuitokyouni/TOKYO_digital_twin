// Same x axis as the Marunouchi free passage. Platforms at B4 are the ruler.
// JR diagram: https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png
// https://wadattsu261.com/content/tokyo-keiyohome-no1-2-3-4-info/
// Relative order from diagrams; spans, clearances, number and direction of
// individual belts within a bank are estimates for this walkthrough.
import {jr} from './southFrame.js';
const {abs,PI}=Math;
// Section of the station (mirai-report.com, 東京駅 概説・その2, from the
// construction record): the gate concourse, a machine-room level, the paid
// concourse and the platforms. The flights from the gate level cross the
// machine-room level, so they rise two storeys; every flight slopes the same
// way, the low end towards the Imperial Palace (west, -x). JR's floor names
// (B2 gates, B3 concourse, B4 platforms) are kept for the signs and links.
export const islands=[-9.6,9.6],run=9.6,depth=4.8,shift=28.4,platformOrigin=89.6;
export const stationOffsets={
 brickWay:[0,0],keiyoB3:[jr.x+shift,-2*depth],keiyoB4:[jr.x+shift+platformOrigin,-3*depth]
};
export const flights=[];
function bank(lower,x,z,dir,belts){
 const upper=lower===4?3:2,dx=lower===4?platformOrigin:shift;
 const rise=lower===4?depth:2*depth,length=lower===4?run:2*run;
 const lanes=[{center:z,width:2.36,belt:0}];
 for(const side of belts)lanes.push({center:z+side*1.98,width:1.6,belt:lower===4?1:side*dir});
 const edges=lanes.flatMap(l=>[l.center-l.width/2,l.center+l.width/2]);
 const left=Math.min(...edges),right=Math.max(...edges);
 const side=(start,sign)=>({start,sign,mid:start+sign*length/2,end:start+sign*length});
 const bottom=side(x,dir),top=side(x+dx+dir*length,-dir);
 flights.push({lower,upper,z,lanes,left,right,bottom,top,rise,run:length})
}
// Four two-storey banks between the paid B2 hall and B3, 40 m apart, all
// descending westward. Positions along the hall are estimates from the section.
// A walk reported from the 3・4 platform (December 2026) agrees: from the
// gate you pass the top of a flight and board westwards.
for(const x of [-16,24,64,104])bank(3,x,0,1,[-1,1]);
// Five single-storey banks per island, also descending westward.
for(const z of islands)for(const [x,belt] of [[-80,1],[-40,-1],[0,1],[40,-1],[80,0]])
 bank(4,x,z,1,belt?[Math.sign(z)*belt]:[]);
export const decks={};
for(const n of [2,3,4]){
 const wells=flights.filter(b=>n===b.lower||n===b.upper).map(b=>{
  const up=n===b.lower;
  return {...b,...(up?b.bottom:b.top),up}
 });
 const links=wells.flatMap(w=>w.lanes.map(l=>{
  const dest=w.up?n-1:n+1;
  const next=w.up?w.top:w.bottom,yaw=w.sign*PI/2;
  const to=dest===2?'keiyoGate':'keiyoB'+dest;
  const landing=next.mid+w.sign*.09;
  const label=dest===2?(landing<50?'京葉地下丸の内口':'京葉地下八重洲口')+' B2':
   dest===3?'京葉線　中間階 B3':(w.z<0?'3・4':'1・2')+'番線 B4';
  return {x:w.mid,z:l.center,yaw,to,label,width:l.width-.16,arrive:[landing,l.center,yaw],keiyo:true,reach:.45}
 }));
 function incline(x,z){
  for(const w of wells){
   const t=(x-w.start)*w.sign;
   if(z>w.left&&z<w.right&&t>=0&&t<=w.run)return (w.up?1:-1)*t*w.rise/w.run
  }
  return 0
 }
 // Mirror the steel dividers on both sides of the halfway level change.
 // The back of a flight cannot be entered from the floor above/below.
 function free(x,z){
  for(const w of wells){
   const t=(x-w.start)*w.sign;
   if(t<-.87||t>w.run+.14||z<w.left-.11||z>w.right+.11)continue;
   if(t>w.run/2+.54||!w.lanes.some(l=>abs(z-l.center)<l.width/2-.16))return false
  }
  return true
 }
 decks[n]={wells,links,incline,free}
}
export const northEnd=62,paidWidth=8,sideWidth=14,passage=11;
// The pharmacy, shutter and ticket recess terminate the paid hall. The
// gate cuts across its SE corner. u runs along the line, v points outside.
export const shops={x:168,end:3.25,back:181,jamb:.12};
const half=(paidWidth-shops.end)/2;
export const yaesu={x:shops.x-half,z:shops.end+half,span:half*Math.SQRT2,pitch:1.39};
export const gatePoint=(u,v=0)=>[yaesu.x+(v-u)*Math.SQRT1_2,yaesu.z+(v+u)*Math.SQRT1_2];
// B2 paid transfer to the south passage. The portal is east of the end
// of the public north aisle. Its position and width are model estimates.
// The last stair and the west wall stay put. The east wall fans out
// to meet the pharmacy, without a transverse wall across the landing.
// Keep the coordinate reference on the stair axis on both floors. The
// link covers the wider side and the two footprints clip its west edge.
export const transferDoor={x:160,z:-8,half:4.8,flare:11};
const east=shops.x-shops.jamb-transferDoor.x;
export const transferWidth=east*2-.25;
export function landingEast(distance){
 const {half,flare}=transferDoor;
 return half+(east-half)*Math.max(0,Math.min(1,1-distance/flare))
}
const inTransfer=(x,z)=>z<=transferDoor.z&&z>=transferDoor.z-1&&
 x>=transferDoor.x-transferDoor.half&&x<=transferDoor.x+landingEast(transferDoor.z-z);
export function concourse(x,z){
 // Reject the red jamb before building the destination scene, even
 // for a diagonal step from the easternmost edge of the opening.
 if(x>=shops.x-shops.jamb&&x<shops.x&&z>=transferDoor.z&&z<transferDoor.z+.2)return false;
 if(x>=shops.x&&x<=shops.back&&z<=shops.end)return false;
 if(x>=-19&&x<=194&&abs(z)<=8)return true;
 if(inTransfer(x,z))return true;
 if(x>=-11.75&&x<=194&&z>=8&&z<=sideWidth)return true;
 if(x>=-11.75&&x<=northEnd&&z<=-8&&z>=-sideWidth)return true;
 return abs(x+14)<2.25&&z> -20.5&&z<14.5
}
export function gateZone(x,z){
 if(inTransfer(x,z))return '京葉線　改札内 B2　連絡通路';
 if(x< -11.75&&z< -8)return z<=-14.8?'11　東京ビル方面　B1':'11　東京ビル TOKIA方面';
 if(x< -11.75&&z>=8)return '4　国際フォーラム方面';
 if(z<=-8)return '改札外　丸の内三丁目方面';
 if(z>=paidWidth&&x<yaesu.x)return '改札外　八重洲・国際フォーラム方面';
 if(x>shops.back||x+z>yaesu.x+yaesu.z)return '京葉地下八重洲口　B2';
 return x>jr.gate?'京葉線　改札内 B2':'京葉地下丸の内口　B2'
}

// Signed horizontal speed. Transfer at the same seam as a walking player.
// Belt direction is defined from below, so the sign never swaps mid-ride.
export const beltSpeed=.61;
export function beltAt(id,x,z){
 const n=id==='brickWay'?2:id==='keiyoB3'?3:id==='keiyoB4'?4:null;
 if(!n)return 0;
 if(n===2)x-=jr.x;
 for(const w of decks[n].wells){
  const t=(x-w.start)*w.sign;
  if(t<-.54||t>w.run/2+.4)continue;
  for(const l of w.lanes){
   if(l.belt&&abs(z-l.center)<l.width/2-.15)return w.bottom.sign*l.belt*beltSpeed
  }
 }
 return 0
}
