// Metres relative to the station-facing threshold. Galleria runs north (-z).
// Shared endpoints drive the openings, visible flights, landings and walker.
import {storeBounds,storeFlights} from './maruzenLayout.js';
import {run,depth,beltSpeed} from './keiyoLayout.js';
import {northTies} from '../sim/northPlan.js';
import {oazoDoor} from './oazoExteriorLayout.js';
export const idFor=n=>n?'oazo'+n:'oazoB1';
export const floorFor={oazoB1:0,oazo1:1,oazo2:2,oazo3:3,oazo4:4};
const {abs,PI}=Math;
const gallery=[[-10,-45,-1.5,-15],[-1.5,-42,10,-38]];
export const oazoStationZ=northTies.oazo[1]-oazoDoor.z;
export const publicBounds=[
 [[-4.5,0,4.5,oazoStationZ+.6],[-10,-34,10,0]],
 [[-10,-46,10,0],[-7.22,-58.435,7.22,-46]],
 gallery,gallery,gallery
];
const list=[
 {n:0,x:-6,z:-9.4,dir:-1},
 {n:1,x:-7.65,z:-28,dir:-1},
 {n:2,x:-3.65,z:-37.6,dir:1},
 {n:3,x:-7.65,z:-28,dir:-1},...storeFlights
];
export const banks=list.map(({n,x,z,dir,axis='z'})=>{
 const across=axis==='x',dx=across?dir:0,dz=across?0:dir;
 const x1=x+dx*run,z1=z+dz*run,mx=(x+x1)/2,mz=(z+z1)/2;
 const w=across?run/2:1.8,d=across?1.8:run/2;
 const rect=[mx-w,mz-d,mx+w,mz+d];
 const lanes=[-1,1].map(s=>({s,x:mx-.9*s*dz,z:mz+.9*s*dx,travel:-s}));
 return {n,x,z,x1,z1,mx,mz,dx,dz,rect,lanes,
  along:(a,b)=>(a-x)*dx+(b-z)*dz,
  across:(a,b)=>(b-z)*dx-(a-x)*dz}
});
const labels=['丸の内オアゾ　地下連絡口 B1','丸の内オアゾ　アトリウム 1F','丸善　丸の内本店 2F','丸善　丸の内本店 3F','丸善　丸の内本店 4F'];
const starts=[[0,7.2,0],[0,-4,.1],[14,-40,PI/2],[14,-40,PI/2],[14,-40,PI/2]];
const publicLinks=[
 [{x:0,z:oazoStationZ,width:8.1,yaw:PI,to:'stationNorthB1',arrive:[northTies.oazo[0],northTies.oazo[1]+1.1,PI],label:'東京駅　北側地下連絡通路へ'},
  {oazoRail:true,x:0,z:-33.5,width:5.8,yaw:0,to:'tokyoOte',arrive:[118,-252,0],label:'オアゾ 地下店舗街・大手町駅へ'}],
 [{x:0,z:-.5,width:7.02,yaw:PI,to:'oazoDoor',label:'東京駅 丸の内北口方面へ'}]
];
export const inside=([a,b,c,d],x,z)=>x>=a&&x<=c&&z>=b&&z<=d;
export function oazoLevel(n){
 const bounds=[...publicBounds[n],...storeBounds[n]||[]],wells=banks.filter(b=>n===b.n||n===b.n+1);
 const links=[...publicLinks[n]||[]];
 for(const b of wells){
  const up=b.n===n,k=up?1:-1,dest=n+k,yaw=Math.atan2(k*b.dx,-k*b.dz);
  for(const l of b.lanes)links.push({x:l.x,z:l.z,width:1.56,yaw,oazo:true,to:idFor(dest),label:labels[dest],arrive:[l.x+k*b.dx*.04,l.z+k*b.dz*.04,yaw]})
 }
 function free(x,z){
  if(!bounds.some(r=>inside(r,x,z)))return false;
  for(const b of wells){
   const v=b.along(x,z),t=b.n===n?v:run-v,u=abs(b.across(x,z));
   if(t<-.92||t>run+.11||u>1.88)continue;
   if(t>run/2+.59||u>1.65||u<.15)return false
  }
  return true
 }
 const contains=(x,z,r=0)=>free(x,z)&&(!r||free(x-r,z-r)&&free(x-r,z+r)&&free(x+r,z-r)&&free(x+r,z+r));
 function floor(x,z){
  for(const b of wells){
   const t=b.along(x,z);
   if(t>=0&&t<=run&&abs(b.across(x,z))<1.8)return (b.n-n+t/run)*depth
  }
  return 0
 }
 function belt(x,z){
  for(const b of wells){
   const t=b.along(x,z),u=b.across(x,z);
   if(t<-.6||t>run+.6||abs(u)>1.7||abs(u)<.1)continue;
   const speed=-Math.sign(u)*beltSpeed;
   return [b.dx*speed,b.dz*speed]
  }
 }
 return {n,label:labels[n],start:starts[n],anchor:oazoDoor,bounds,links,wells,contains,floor,belt}
}
export const oazoViews={
 oazoHall:['oazo1',-2.3,-11,.22,.216],maruzenGate:['oazo1',.74,-30,PI/2,.229],
 oazoBridge:['oazo3',1,-39.25,PI,-.35],oazoSquare:['oazo1',.86,-38,.015,.095],
 oazoLink:['oazoB1',0,8,0],oazoLift:['oazoB1',-6.9,-5.2,0,.18],
 oazoNorth:['stationNorthB1',100.5,-137,0],
 maruzenEntry:['oazo1',4,-31.56,1.6978,.15],maruzenMain:['oazo1',11.12,-31.41,1.595,-.03],
 maruzenBooks:['oazo1',23.79,-24.76,1.37,-.13],maruzenEhons:['oazo2',39.9,-41.01,1.57,-.07],
 maruzenLounge:['oazo3',45,-9,1.57,-.11],maruzenGallery:['oazo4',11,-2.64,1.57,-.11]
};
