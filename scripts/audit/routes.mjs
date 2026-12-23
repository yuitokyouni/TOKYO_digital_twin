// Check points along the walking route in the actual assembled city, including
// street furniture. The auto door is assumed open. No live cars or pedestrians.
import {brickWalk} from '../../client/world/brickLayout.js';
export function checkRoutes(blocks,{inside,outside,onRoad}){
 const tracks={
  brick:brickWalk,
  maruDoor:[[-4.7,56],[-7.2,56],[-8.75,56]],
  niju3:[[-210,282.1],[-207.78,277.9],[-207.78,275.98]],
  niju1:[[-187.5,374.1],[-190.4,374.1],[-192.26,374.1]],
  garden:[[-46,339.1],[-46,357.1]],
  naka:[[-114.76,131],[-114.76,231]],
  maru2:[[-100.5,160],[-100.5,183.51],[-100.5,208]],
  police:[[-224.9,750],[-223,741],[-223,737.7],[-222,737.7],[-204.25,738.1],[-187,738.5]],
  lift:[[-161.8,270.365],[-166.94,270.365],[-167.4,272.86],[-176.97,272.86],[-167.4,272.86],[-167.4,282.1]],
  liftOuterW:[[-176.855,272.86],[-176.855,274.19]],
  liftInnerW:[[-174.765,272.86],[-174.765,274.19]],
  liftInnerE:[[-171.535,272.86],[-171.535,274.19]],
  liftOuterE:[[-169.445,272.86],[-169.445,274.19]],
  sankei:[[-1,-622],[-8,-622],[-16,-624],[-24,-621],[-33.65,-622.1],[-32,-618]],
  yomiuri:[[-163,-586.35],[-142,-586.35],[-142,-583.8],[-142,-587],[-140.7,-590.3]],
  office:[[-126,285],[-126,293.5],[-131.18,294.07]],
  kaikan:[[-213,464.17],[-214,465],[-215,480],[-216,497],[-216,511],[-215,513.5],[-210,513],[-198.55,513],[-198.55,512.45]],
  forum:[[110,411],[96,421],[95,437.5],[101,447],[100,488],[94,492],[82,502],[79,539],[72,555],[68,586],[62,600],[60,632]],
  passage:[[-161.8,249],[-161.8,377]],
  cross:[[-213,282.1],[-115,282.1]]
 };
 const r=.278;
 for(const [name,path] of Object.entries(tracks)){
  let n=0;
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i],end=Math.ceil(Math.hypot(a-c,b-d)*10);
   for(let j=0;j<=end;j++){
    const x=a+(c-a)*j/end,z=b+(d-b)*j/end;n++;
    const fixed=blocks.find(p=>Math.abs(x-p.x)<p.w+r&&Math.abs(z-p.z)<p.d+r);
    if((["sankei","yomiuri","maru2","naka","police","brick","garden","kaikan"].includes(name)&&onRoad(x,z))||fixed||inside(x,z,r)||outside(x,z,r))throw Error(name+' blocked '+JSON.stringify({x,z,fixed}))
   }
  }
  console.log(name,n,'samples clear')
 }
}
