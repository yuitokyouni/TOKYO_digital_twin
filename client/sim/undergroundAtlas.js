import {chika} from './maruFrame.js';
import {maruLinks,onNaka} from './maruLinks.js';
// Registration of model coordinates to the PLATEAU street grid, east +x,
// south +z. Only the tie points are constrained; spans are NOT measured.
// See scripts/audit/underground.md for the evidence and the regression checks.
import {b5,streetLinks,passageLinks} from './links.js';
import {metroExits} from '../world/nijubashi.js';
import {art,jr,toSouth} from '../world/southFrame.js';
import {yasudaWing,fromYasuda} from '../world/yasudaLink.js';

const {x:elevenX,z:elevenZ}=streetLinks.find(v=>v.key==='tokia7');
const {x:forumX,z:forumZ}=streetLinks.find(v=>v.key==='forumSteps');
const c10=passageLinks.find(v=>v.to==='yasudaB2');
const xWest=-218,zWest=325;
export const mapped=id=>['brickWay','keiyoGate','tokyoSouth','yasudaB2','niju1','niju3','forumB1','tokyoB1'].includes(id);
const fit=points=>n=>{
 let i=1;
 while(i<points.length-1&&n>points[i][0])i++;
 const [[a,u],[b,v]]=[points[i-1],points[i]];
 return u+(n-a)*(v-u)/(b-a)
};
const westX=fit([[-20,-238],[0,xWest],[8,-210],[18,-194],[132,-100],[141,-94.2],[149,-67],[154,-52],[175,-24],[222.8,4.8]]);
const streetExit=sign=>metroExits.find(p=>p.id===(sign<0?'niju3':'niju1'));
const westZ=fit([[-400,-117],[-288,4],[-246,32],[-234.95,76.5],[-230,90],[-225.05,108],[c10.z,zWest+c10.z],[-47.9,streetExit(-1).z],[47.9,streetExit(1).z],[100,425],[352,682]]);
const stationX=fit([[-40,westX(154)],[-11.45,westX(222.8)],[0,29],[33.75,78],[53,108]]);
const stationZ=fit([[-26,-11],[-18,westZ(-288)],[0,westZ(-234.95)],[14.5,89]]);
const sx=fit([[b5.building.x,xWest+b5.metro.x],[-157,-191],[-151.5,-178],[-126,-124],[-103,-96],
 [-90,-84],[-56,-48],[-34,-27],[-18,-6],[art.x,0],[jr.west,93],[jr.x+jr.axis,elevenX],[47,123],[63,155]]);
const sy=fit([[art.z+.7,stationZ(14.5)],[-109.5,99],[-76.5,160],[-69.9,172],[yasudaWing.z,zWest+c10.z],
 [-39,279],[-32,288],[-28,293],[-20,317],[-14,337],[-7,366],[-3,387],[0,393],[3,399],
 [7,405],[14,416],[b5.building.z,zWest+b5.metro.z],[26,443],[42,478]]);
const hallZ=fit([[-19.6,elevenZ],[-8,378],[-3,387],[3,399],[13.6,415]]);
const wingX=fit([[yasudaWing.x+yasudaWing.link.x,xWest+c10.x],[-112,-123],[-93,sx(-93)]]);
const forumAlong=fit([[-5.6,415],[0,423],[10.6,forumZ]]);
// A single function for the ground sheet, the indoor floor mask, and the arrow.
// Crossing a bookmark boundary never snaps a point onto a schematic centreline.
export function grid(id,x,z){
 if(id==='niju1'||id==='niju3'){
  // The two C10 doorways and B5 are on the same wall.
  const u=westX(x);
  if(onNaka(x,z)||x>=126&&Math.abs(z+230)<=6.01){
   if(x>=131){
    const p=chika(x,z);
    return [p.x,p.z]
   }
   const t=(x-126)/5,q=chika(131,z);
   return [u+(q.x-westX(131))*t,westZ(z)+(q.z-westZ(z))*t]
  }
  const branch=x>3.25&&Math.abs(Math.abs(z)-47.9)<2.2;
  return [branch?u+(x-3.25)/4.75*(streetExit(z).x-westX(8)):u,westZ(z)]
 }
 if(id==='tokyoB1')return [stationX(x),stationZ(z)];
 if(id==='forumB1')return [elevenX+2*x+(forumX-elevenX)*Math.max(0,z)/10.6,forumAlong(z)];
 const p=id==='yasudaB2'?fromYasuda({x,z}):toSouth(id,{x,z});
 x=p.x;z=p.z;
 if(z< -32&&x> -23){
  // The shortened 3D Art Road follows the grid. In plan it curves towards JR.
  const t=Math.min(1,(-z-32)/77.5);
  const a=t*t*(3-2*t);
  return [sx(x)*(1-a)+(78+(x-art.x)*6.3)*a,sy(z)]
 }
 return [x< -93&&z< -3?wingX(x):sx(x),x>=jr.west?hallZ(z):sy(z)]
}
export function mapPosition(place,point,yaw){
 if(!mapped(place?.id))return null;
 const [x,z]=grid(place.id,point.x,point.z);
 // A compressed corridor can be oblique in plan. Transform the gaze
 // vector along with its origin, including on the true-north street sheet.
 const dx=.15*Math.sin(yaw),dz=-.15*Math.cos(yaw);
 const [i,j]=grid(place.id,point.x+dx,point.z+dz);
 const [k,l]=grid(place.id,point.x-dx,point.z-dz);
 return {x,z,yaw:Math.atan2(i-k,l-j)}
}

// Model centre-lines. Vertices use the SAME room metres as the walker.
// Retain both sides of a junction, even where two landings are very close.
const south=(level,...points)=>['brickWay',level,points];
const west=(level,...points)=>['niju3',level,points];
export const paths=[
 south(2,[32,0],[-90,0],[-90,-7]),south(2,[-90,0],[-90,7]),
 south(1,[-90,-7],[-90,-20],[-90,-32]),south(2,[-90,-32],[-90,-43.3],[-158,-43.3]),
 south(1,[-90,-20],[-56,-20],[-56,-28],[-30.5,-28]),
 south(2,[-30.5,-28],[art.x,-28]),south(2,[art.x,0],[art.x,-73]),
 south(1,[art.x,-73],[art.x,art.z+.7]),south(1,[art.x,-109.5],[art.x+6.96,-109.5]),
 south(2,[32,0],[47,0]),south(3,[47,0],[62.6,0]),south(2,[37,13.6],[37,-12]),south(1,[37,-12],[37,-19.6]),
 south(1,[-90,7],[-90,26],[-106.5,26]),south(2,[-106.5,26],[-119.5,26]),
 south(1,[-119.5,26],[-151.5,26],[-151.5,41]),south(1,[-151.5,26],[-151.5,19],[-160.5,19]),
 south(2,[-160.5,19],[b5.building.x,19]),
 west(0,[0,-398],[0,350]),west(0,[0,b5.metro.z],[b5.metro.x,b5.metro.z]),
 west(0,[0,c10.z],[c10.x,c10.z]),west(0,[0,-47.9],[8,-47.9]),west(0,[0,47.9],[8,47.9]),
 west(1,[0,-288],[222.8,-288]),west(1,[0,336],[149,336]),
 west(1,[0,-225],[14,-225],[14,-235],[0,-235]),west(1,[14,-230],[171,-230]),
 west(1,[154,-230],[154,-234.95]),
 ...maruLinks('maruB1').map(p=>west(1,[p.x,-230],[p.x,p.z])),
 west(3,[0,-246],[-13,-246],[-13,-216]),west(3,[0,-43],[-13,-43],[-13,-61]),
 ['tokyoB1',1,[[-40,0],[33.75,0],[46,0]]],['tokyoB1',1,[[33.75,0],[33.75,14.5]]],
 ['tokyoB1',1,[[-11.45,-18],[0,-18],[0,0]]],
 ['forumB1',1,[[0,-5.6],[0,0],[0,10.6]]]
];
export function* samples([id,level,points]){
 let [x,z]=points[0];yield [x,z];
 for(const [u,v] of points.slice(1)){
  const n=Math.ceil(Math.hypot(x-u,z-v));
  for(let i=1;i<=n;i++)yield [x+(u-x)*i/n,z+(v-z)*i/n];
  x=u;z=v
 }
}
