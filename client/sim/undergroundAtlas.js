import {mita,mitaDZ} from './mitaSeam.js';
import {hibRender,hibMove} from './hibiyaFrame.js';
import {northPaths,northTies} from './northPlan.js';
import {hib,y18,flights,hibB2,hibSpurs} from './hibiya.js';
import {floorFor,oazoStationZ} from '../world/oazoLayout.js';
import {oazoDoor} from '../world/oazoExteriorLayout.js';
import {chika} from './maruFrame.js';
import {maruLinks,onNaka,onSecond} from './maruLinks.js';
// Registration of model coordinates to the PLATEAU street grid, east +x,
// south +z. Only the tie points are constrained; spans are NOT measured.
// See scripts/audit/underground.md for the evidence and the regression checks.
import {b5,streetLinks,passageLinks} from './links.js';
import {metroExits} from '../world/nijubashi.js';
import {stationOffsets,shops,gatePoint,transferDoor,northEnd,passage} from '../world/keiyoLayout.js';
import {southEnd} from '../world/keiyoTransfer.js';
import {art,jr,toSouth} from '../world/southFrame.js';
import {yasudaWing,fromYasuda} from '../world/yasudaLink.js';
import {kitteGrid} from '../world/kitteFloors.js';
import {kitteStation as kLink,shinGyoko} from '../world/interiorConnections.js';

const {x:elevenX,z:elevenZ}=streetLinks.find(v=>v.key==='tokia7');
const {x:forumX,z:forumZ}=streetLinks.find(v=>v.key==='forumSteps');
const c10=passageLinks.find(v=>v.to==='yasudaB2');
const xWest=-218,zWest=325;
export const mapped=id=>['oteB1','tokyoOte','brickWay','keiyoGate','keiyoB3','keiyoB4','tokyoSouth','yasudaB2','niju1','niju3','forumB1','tokyoB1','kitteB1','shinmaruB1','stationNorthB1'].includes(id);
// The village rooms already use street-grid metres: their map transform is the identity.
export const facilityMapped=id=>Object.hasOwn(floorFor,id)||['kitte','shinmaru','stationNorth','stationCentral','stationConcourse','southDome','jrSouth','village1','villageB1','village3','granstaB1'].includes(id);
export function facilityGrid(id,x,z){
 if(Object.hasOwn(floorFor,id)){
  // Finish the small eastward bend before the south doorway. Both sides
  // of the shared threshold then preserve heading and lateral offset.
  const t=Math.max(0,Math.min(1,z/(oazoStationZ-7)));
  return [oazoDoor.x+x+(100.5-oazoDoor.x)*t,oazoDoor.z+z]
 }
 if(id==='kitte'||id==='kitteB1')return kitteGrid(x,z);
 if(id==='stationNorth')return [123.38+(x+10.62)*(148.3-123.38)/(9.22+10.62),-116.88+z];
 if(id==='stationCentral')return [128.25+(x+8.75)*(148.3-128.25)/(9.4+8.75),-36.26+z];
 if(id==='southDome')return [134+x,98.88+z];
 if(id==='jrSouth'){
  // Ease the last landing into the compressed east-west scale of B2.
  // The whole opening must match, including the flank by the pharmacy.
  const distance=southEnd.z-z;
  const u=144+x;
  if(distance>=transferDoor.flare)return [u,98.88+z];
  const v=sx(jr.x+transferDoor.x+(x-southEnd.x));
  const t=Math.min(1,(transferDoor.flare-distance)/(transferDoor.flare-1));
  return [u+(v-u)*t*t*(3-2*t),98.88+z]
 }
 return [x,z]
}
const fit=points=>n=>{
 let i=1;
 while(i<points.length-1&&n>points[i][0])i++;
 const [[a,u],[b,v]]=[points[i-1],points[i]];
 return u+(n-a)*(v-u)/(b-a)
};
const westX=fit([[-20,-238],[0,xWest],[8,-210],[18,-194],[132,-100],[141,-94.2],[149,-67],[154,-52],[175,-24],[222.8,4.8]]);
const streetExit=sign=>metroExits.find(p=>p.id===(sign<0?'niju3':'niju1'));
const westZ=fit([[-400,-117],[-288,4],[-246,32],[-234.95,76.5],[-230,90],[-225.05,108],[c10.z,zWest+c10.z],[-47.9,streetExit(-1).z],[47.9,streetExit(1).z],[b5.metro.z,425]]);
const stationX=fit([[-40,westX(154)],[-11.45,westX(222.8)],[0,29],[4,36.2],[7,39.2],[10,42.2],[33.75,78],[53,108]]);
const stationZ=fit([[-26,-10.7],[-25.4,-10.1],[-19.7,-4.4],[-18,westZ(-288)],[0,westZ(-234.95)],[14.5,89]]);
const sx=fit([[b5.building.x,xWest+b5.metro.x],[-157,-191],[-151.5,-178],[-126,-124],[-103,-96],
 [-90,-84],[-56,-48],[-34,-27],[-18,-6],[art.x,0],[jr.west,93],[jr.x+jr.axis,elevenX],[47,123],[63,155],
 // East of the original station diagram, compress the extended platforms
 // and public passages as one unit on the overview.
 [jr.x+shops.back,300],[271,339]]);
const sy=fit([[art.z+.7,stationZ(14.5)],[-109.5,99],[-76.5,160],[-69.9,172],[yasudaWing.z,zWest+c10.z],
 [-39,279],[-32,288],[-28,293],[-20,317],[-14,337],[-7,366],[-3,387],[0,393],[3,399],
 [7,405],[14,416],[b5.building.z,zWest+b5.metro.z],[26,443],[42,478]]);
const hallZ=fit([[-19.6,elevenZ],[-8,378],[-3,387],[3,399],[13.6,415]]);
const wingX=fit([[yasudaWing.x+yasudaWing.link.x,xWest+c10.x],[-112,-123],[-93,sx(-93)]]);
const forumAlong=fit([[-5.6,415],[0,423],[10.6,forumZ]]);
// A single function for the ground sheet, the indoor floor mask, and the arrow.
// Crossing a bookmark boundary never snaps a point onto a schematic centreline.
export function grid(id,x,z){
 if(id==='oteB1')return [x,z];
 if(facilityMapped(id)||['tokyoOte','kitteB1','shinmaruB1','stationNorthB1'].includes(id))return facilityGrid(id,x,z);
 if(id==='niju1'||id==='niju3'){
  // B5 and the west entrance of Y18 anchor the Hibiya-dori axis.
  // Preserve floor, mesh and pedestrian offsets on the Hibiya section.
  // The piecewise Marubiru transformation is only for the north branches.
  if(z>=b5.metro.z){
   // Blend out the north map's B5 anchor before the shared west end of
   // the Y18 concourse. Y18 keeps metric scale through both gate banks.
   const t=Math.min(1,(z-b5.metro.z)/(330-b5.metro.z));
   const [u,v]=hibRender(x,z);
   return [xWest+u-4*t,westZ(b5.metro.z)+v-b5.metro.z-23*t]
  }
  // The two C10 doorways and B5 are on the same wall.
  // Tie both sides of the I09 threshold to the southern end of floor 725.
  if(z< -300){
   // Keep both map axes metric and parallel around the I09 joint.
   // Ease out the estimated west-corridor adjustment before the doorway.
   const t=Math.min(1,(-300-z)/90);
   return [westX(x)+(mita.x-xWest)*t,westZ(z)*(1-t)+(z+mitaDZ)*t]
  }
  const u=westX(x);
  if(z< -288&&z>=shinGyoko.end&&Math.abs(x-shinGyoko.x)<=2.16)
   return [u,4+(z+288)*(4-.543)/6.4];
  if(x>=162&&x<=179.66&&z< -236&&z>=-281.6){
   // Ease from the independently registered basement wall into the gallery.
   const k=Math.min(1,(-236-z)/8),start=chika(Math.min(168,x),-236);
   return [start.x+(u-start.x)*k,start.z+(westZ(z)-start.z)*k]
  }
  if(onNaka(x,z)||onSecond(x,z)||x>=126&&Math.abs(z+230)<=6.01){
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
 // A stair and the same stair on the adjoining floor must project to
 // exactly the same point, even beyond the Marunouchi entrance.
 if(id==='keiyoB3'||id==='keiyoB4')x+=stationOffsets[id][0];
 const p=id==='yasudaB2'?fromYasuda({x,z}):toSouth(id,{x,z});
 x=p.x;z=p.z;
 if(z< -32&&x> -23){
  // The shortened 3D Art Road follows the grid. In plan it curves towards JR.
  const t=Math.min(1,(-z-32)/77.5);
  const a=t*t*(3-2*t);
  const old=sx(x)*(1-a)+(78+(x-art.x)*6.3)*a;
  // At the KITTE intersection the previous wide lateral exaggeration
  // would put the mall entrance on the wrong side of its actual lot.
  // Compress only this neighbourhood and register the two sides of the
  // new threshold to the same PLATEAU tie point; retain the main centreline.
  const localZ=z-art.z,d=x-art.x;
  const q=Math.max(0,1-Math.abs(localZ-kLink.z)/10),w=q*q*(3-2*q);
  const center=sx(art.x)*(1-a)+78*a;
  const kZ=art.z+kLink.z,kT=Math.min(1,(-kZ-32)/77.5),kA=kT*kT*(3-2*kT);
  const kCenter=sx(art.x)*(1-kA)+78*kA;
  const kdx=(kLink.world[0]-kCenter)/kLink.x,kdz=(kLink.world[1]-sy(kZ))/kLink.x;
  return [old*(1-w)+(center+d*kdx)*w,sy(z)+d*kdz*w]
 }
 return [x< -93&&z< -3?wingX(x):sx(x),x>=jr.west?hallZ(z):sy(z)]
}
export function mapPosition(place,point,yaw){
 if(!mapped(place?.id)&&!facilityMapped(place?.id))return null;
 const [x,z]=grid(place.id,point.x,point.z);
 // The Hibiya camera already faces in physical metres.
 const bent=(place.id==='niju1'||place.id==='niju3')&&point.z>=279;
 if(bent&&point.z>=330)return {x,z,yaw};
 // A compressed corridor can be oblique in plan. Transform the gaze
 // vector along with its origin, including on the true-north street sheet.
 const dx=.15*Math.sin(yaw),dz=-.15*Math.cos(yaw);
 const probe=s=>grid(place.id,...(bent?hibMove(point.x,point.z,s*dx,s*dz):[point.x+s*dx,point.z+s*dz]));
 const [i,j]=probe(1),[k,l]=probe(-1);
 return {x,z,yaw:Math.atan2(i-k,l-j)}
}

// Model centre-lines. Vertices use the SAME room metres as the walker.
// Retain both sides of a junction, even where two landings are very close.
const south=(level,...points)=>['brickWay',level,points];
// Use the centre passage through the diagonal ticket line, not its cabinets.
const yaesuLane=v=>{
 const [x,z]=gatePoint(0,v);
 return [jr.x+x,z]
};
const outsideYaesu=yaesuLane(2);
const west=(level,...points)=>['niju3',level,points];
// Change the line colour at the same stair height as the floor readout.
const crossingHeight=f=>f.start+(hibB2-f.y)*(f.step??.32)/((f.rise??.16)*f.s);
const [hibiyaDown,chiyodaDown,chiyodaUp]=[1,2,3].map(i=>crossingHeight(flights[i]));
export const paths=[
 south(2,[32,0],[-90,0],[-90,-7]),south(2,[-90,0],[-90,7]),
 south(1,[-90,-7],[-90,-20],[-90,-32]),south(2,[-90,-32],[-90,-43.3],[-158,-43.3]),
 south(1,[-90,-20],[-56,-20],[-56,-28],[-30.5,-28]),
 south(2,[-30.5,-28],[art.x,-28]),south(2,[art.x,0],[art.x,-73]),
 south(1,[art.x,art.z+kLink.z],[art.x+kLink.x,art.z+kLink.z]),
 south(1,[art.x,-73],[art.x,art.z+.7]),south(1,[art.x,-109.5],[art.x+6.96,-109.5]),
 south(2,[32,0],[47,0]),
 south(3,[47,0],[jr.x,0],[jr.x,4.2],[jr.x+transferDoor.x,4.2],[jr.x+transferDoor.x,transferDoor.z]),
 south(3,[jr.x+transferDoor.x,4.2],yaesuLane(-2),yaesuLane(0)),
 south(2,[37,-passage],[jr.x+northEnd-.5,-passage]),
 south(2,[37,passage],[jr.x+187,passage],[jr.x+187,0]),
 south(2,yaesuLane(0),outsideYaesu,[outsideYaesu[0],passage]),
 south(2,[37,13.6],[37,-12]),south(1,[37,-12],[37,-19.6]),
 south(1,[-90,7],[-90,26],[-106.5,26]),south(2,[-106.5,26],[-119.5,26]),
 south(1,[-119.5,26],[-151.5,26],[-151.5,41]),south(1,[-151.5,26],[-151.5,19],[-160.5,19]),
 south(2,[-160.5,19],[b5.building.x,19]),
 west(0,[0,mita.southZ],[0,-390],[0,-300],[0,hib.forum]),west(0,[0,b5.metro.z],[b5.metro.x,b5.metro.z]),
 west(0,[0,c10.z],[c10.x,c10.z]),west(0,[0,-47.9],[8,-47.9]),west(0,[0,47.9],[8,47.9]),
 west(1,[0,-288],[222.8,-288]),
 west(1,[-9.4,hib.forum],[0,hib.forum],[9.4,y18.west]),
 west(1,[0,y18.lane],[140,y18.lane],[140,340],[210,340],[210,y18.lower],[299,y18.lower]),
 west(1,[y18.office,y18.lane],[y18.office,344.5]),
 ...[y18.central,y18.jr].map(x=>west(1,[x+6,y18.lower],[x+6,y18.east],[x+.55,y18.east])),
 west(1,[0,hib.forum],[0,hib.park],[0,hib.turn]),west(1,[0,hib.park],[-6.5,hib.park]),
 west(1,[0,hib.turn],[hib.elbow,hib.turn],[hib.elbow,hibiyaDown]),
 west(2,[hib.elbow,hibiyaDown],[hib.elbow,hib.h08],[5.7,hib.h08]),
 west(1,[0,hib.turn],[-1.2,451],[0,456],[0,458],[0,459.25],[0,462],[0,463],[0,chiyodaDown]),west(2,[0,chiyodaDown],[0,chiyodaUp]),
 west(1,[0,chiyodaUp],[0,495],[-3.5,495],[-3.5,hib.c09],[-3.5,525.5]),
 west(1,[-3.5,hib.c09],[-6,hib.c09]),
 ...hibSpurs.map(({level,points})=>west(level,...points)),
 west(1,[0,-225],[14,-225],[14,-235],[0,-235]),west(1,[14,-230],[171,-230]),
 west(1,[shinGyoko.x,-288],[shinGyoko.x,shinGyoko.z]),
 west(1,[165,-230],[165,-248],[shinGyoko.x,-248],[shinGyoko.x,-288]),
 west(1,[154,-230],[154,-234.95]),
 ...maruLinks('maruB1').map(p=>west(1,[p.x,-230],[p.x,p.z])),
 west(3,[0,-246],[-13,-246],[-13,-216]),west(3,[0,-43],[-13,-43],[-13,-61]),
 ['tokyoB1',1,[[-40,0],[33.75,0],[46,0]]],['tokyoB1',1,[[33.75,0],[33.75,14.5]]],
 ['tokyoB1',1,[[-11.45,-18],[0,-18],[0,0]]],
 ['kitteB1',1,[[4.3,11.6],[4.3,9.9],[13.9,9.9],[13.9,8.15],[13.4,8.15]]],
 ['shinmaruB1',1,[[-23,.543],[-23,-88],northTies.shin]],
 ...northPaths.map(points=>['stationNorthB1',1,points]),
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
