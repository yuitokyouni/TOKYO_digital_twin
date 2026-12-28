// Geometry inferred from the road polygons. There is no surveyed mast layer.
// x,z in metres, u,v from the junction along the arm, (-v,u) to its left.
import {links,onPaving,onRoad,inside,onMedian} from './realLayout.js';
const {abs,hypot,min,floor,atan2}=Math;
export function crossableArm(node,dz){
 const {x,z,next}=node;
 if(next.length<3)return false;
 // Hibiya-dori: an east-side T is a road junction, not necessarily a
 // pedestrian crossing of the divided avenue. Preserve the spur and any
 // through junction. Check the median at the T, not 14 m from its centre
 // where paint is normally placed (that can miss a real median opening).
 if(abs(dz)>.98&&x> -245&&x< -209&&next.length===3&&
    next.some(([to])=>to.x>x+5)&&next.filter(([to,len])=>abs(to.z-z)/len>.98).length===2){
  for(let d=2;d<=11;d+=.25)
   if(onMedian(x-d,z)&&onMedian(x-d,z-2)&&onMedian(x-d,z+2))return false
 }
 return true
}

export function roadSection({a,b,len}){
 const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len,cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
 let radius=1;
 while(radius<15&&onRoad(cx-radius*dz,cz+radius*dx)&&onRoad(cx+radius*dz,cz-radius*dx))radius+=.5;
 return {dx,dz,cx,cz,radius,shinBlock:abs(cx+102)<.5&&abs(cz+118.5)<.5}
}

// The station approaches are offset junctions. Several graph edges are
// shorter than a road width. Register the links to the actual kerbs instead
// of measuring back from each of those internal nodes. Widths are estimates.
// North: https://midorigf5minomino.hatenablog.com/entry/73bcfd6d3859c532d6d8abd57985b65c
// https://townphoto.net/tokyo/tokyoeki1.html
// South / KITTE: https://news.mynavi.jp/article/20190917-894980/
// https://machi-ga.com/13_tokyo/chiyoda-tokyost.html
// [arm, centre x/z, direction away from junction, half span, stripe length]
const stationArms=[
 ['northWest',-7.4,-182.25,-1,-.016,6.15,5.8],
 ['northNorth',11,-197.1,.023,-1,9.22,5.8],
 ['northEast',30,-163.8,1,.017,11.56,5.8],
 ['northSouth',10.8,-148,-.017,1,10.97,5.8],
 ['southNorth',6.48,91.6,-.045,-1,11.53,5.8],
 ['southEast',33.7,111.9,1,.023,11.7,5.8],
 ['kitteBus',73.37,91.21,0,-1,8.93,4.96],
 ['kitteGate',105.7,121.9,1,1,12.45,9.5],
 // Two openings through the median along the west of the construction
 // site. One continuous crossing at each opening, with opposing signals.
 // The first aligns with the north end of PLATEAU 2023 stair 2236391.
 ['wadakuraD3',-219.21,-169.54,0,-1,13.3,4.12],
 ['wadakuraBridge',-218.83,-74,0,-1,13.12,4.58]
];
function stationCrossings(){
 return stationArms.map(([arm,x,z,dx,dz,radius,width])=>{
  const len=hypot(dx,dz),u=dx/len,v=dz/len,stripes=[];
  for(let j=-floor(radius/.88);j<=floor(radius/.88);j++){
   const px=x+v*.88*j,pz=z-u*.88*j;
   // Whole bars only, including both long edges at angled kerbs.
   const fits=[-.225,.225].every(s=>[-width/2,0,width/2].every(t=>{
    const a=px+u*t+v*s,b=pz+v*t-u*s;
    return onRoad(a,b)&&!onMedian(a,b)&&!onPaving(a,b)
   }));
   if(fits)stripes.push([px,pz])
  }
  return {arm,x,z,u,v,radius,width,stripes,ang:atan2(u,v)}
 })
}

export function crossings(){
 const list=stationCrossings();
 for(const link of links){
  const {a,b,len}=link;
  if(len<36)continue;
  const {dx,dz,cx,cz,radius,shinBlock}=roadSection(link);
  if(radius<3.4||cx< -465||cz< -880)continue;
  for(const [node,dir] of [[a,1],[b,-1]]){
   if(!crossableArm(node,dz)||shinBlock&&node.z< -180)continue;
   const u=dir*dx,v=dir*dz;
   // Do not draw another pair of half-crossings 14 m down the street.
   if(abs(v)>.98&&abs(node.x+220)<9&&
      (abs(node.z+169.8)<.4||abs(node.z+74)<.4))continue;
   // Both northern Hibiya links start well back from Eitai-dori. Register
   // the two half crossings to a common kerb line near the corner.
   const north=v<-.98&&abs(node.z+408.2)<.4&&abs(node.x+224)<8;
   // At Kishimoto the diagonal guidance tiles meet the near end of
   // 3rd Street, just east of the kerb radius. Keep both landings on paving.
   const kishimoto=u>.98&&hypot(node.x+219.2,node.z-239.2)<.1;
   const t=north?(-405-node.z)/v:kishimoto?10.3:min(14,len*.26);
   const x=node.x+u*t,z=node.z+v*t;
   if(list.some(c=>hypot(c.x-x,c.z-z)<11))continue;
   const stripes=[],n=floor((radius-.52)/.88);
   for(let j=-n;j<=n;j++){
    const px=x+v*.88*j,pz=z-u*.88*j;
    if([-1.8,0,1.8].every(t=>onRoad(px+u*t,pz+v*t)&&!onMedian(px+u*t,pz+v*t)))stripes.push([px,pz])
   }
   if(stripes.length<5)continue;
   list.push({x,z,u,v,radius,stripes,ang:atan2(u,v),north})
  }
 }
 return list
}

// Includes the pedestrian waiting area on both pavements.
export function blocksCrossing(x,z,c){
 const dx=x-c.x,dz=z-c.z;
 return abs(dx*c.u+dz*c.v)<(c.width?c.width/2+1:2.82)&&abs(dz*c.u-dx*c.v)<c.radius+4
}
const paving=(x,z)=>onPaving(x,z)&&!onRoad(x,z)&&!onMedian(x,z)&&!inside(x,z);
export function safeFoot(x,z){
 for(const dx of [-.38,0,.38])for(const dz of [-.38,0,.38])if(!paving(x+dx,z+dz))return false;
 return true
}
function site(c,all,placed,blocks){
 const {x,z,u,v,radius}=c;
 // Start in the approach lane. Stop on the FIRST road edge. Never jump
 // across a separator to look for paving on another carriageway.
 // At KITTE the corner vestibule opens directly onto the near side.
 const offsets=c.arm==='kitteGate'?[1.42,2.5]:[-1.42,1.42,-2.5,2.5];
 for(const t of c.width?offsets.map(d=>d+Math.sign(d)*c.width/2):[-3.35,-4.25,-5.15,-6.1,3.65,4.7]){
  const ax=x+t*u,az=z+t*v;
  // For a full-width crossing the pole line starts on the median. Start
  // each survey in the near carriageway, still stopping at its first curb.
  let d=c.arm==='wadakuraD3'||c.arm==='wadakuraBridge'?radius*.5:0;
  while(d<radius+2.7&&onRoad(ax-d*v,az+d*u)&&!onMedian(ax-d*v,az+d*u))d+=.18;
  if(abs(d-radius)>2.55||!onPaving(ax-d*v,az+d*u))continue;
  const ox=ax-(d+.79)*v,oz=az+(d+.79)*u,tx=ox+v*4.15,tz=oz-u*4.15;
  if(!safeFoot(ox,oz)||!paving(ox-1.16*v,oz+1.16*u))continue;
  if(![-.87,0,.87].every(s=>onRoad(tx+s*v,tz-s*u)&&!onMedian(tx+s*v,tz-s*u)))continue;
  if(all.some(other=>blocksCrossing(ox,oz,other)))continue;
  if(placed.some(p=>hypot(ox-p.ox,oz-p.oz)<5||hypot(tx-p.tx,tz-p.tz)<3))continue;
  // Actual collision envelopes include hand-placed trees, entrances,
  // street lamps and the shrubs that shift after the initial curb pass.
  if(blocks.some(b=>abs(b.x-ox)<b.w+.68&&abs(b.z-oz)<b.d+.68))continue;
  return {...c,ox,oz,tx,tz}
 }
}
export function signalSites(all,blocks=[]){
 const placed=[];
 for(const c of all){
  const s=site(c,all,placed,blocks);
  if(s)placed.push(s);
  if(c.arm==='wadakuraD3'||c.arm==='wadakuraBridge'){
   const reverse=site({...c,u:0,v:1,ang:0},all,placed,blocks);
   if(reverse)placed.push(reverse)
  }
 }
 return placed
}
