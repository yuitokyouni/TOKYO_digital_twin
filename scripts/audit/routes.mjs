// Check points along the walking route in the actual assembled city, including
// street furniture. The auto door is assumed open. No live cars or pedestrians.
import {brickWalk} from '../../client/world/brickLayout.js';
export function checkRoutes(blocks,{inside,outside,onRoad}){
 const tracks={
  brick:brickWalk,
  mufg:[[11.18,250],[10.76,294],[10.5,333],[10.3,379.5]],
  tokiaSouth:[[10.3,379.5],[79,379.9],[123,380.1],[134,379.5]],
  tokiaEast:[[134,379.5],[140,376],[140,350],[140,300]],
  mcWestern:[[-204.319,102.298],[-203.599,65.008]],
  mcEastern:[[-113.7,66.706],[-114.42,103.996]],
  nykWestern:[[-203.1,54.543],[-202.62,11.733]],
  nykNorthern:[[-195.394,4.32],[-119.854,5.13]],
  nykEastern:[[-112.74,13.526],[-113.19,55.496]],
  parkEast:[[-10.051,263.46],[-10.981,300.54]],
  hotoria:[[-388,-491],[-250,-494]],
  jaSouth:[[-365,-704],[-249,-720.94]],
  stream:[[-375.6,-547.67],[-376.15,-542.65],[-377.52,-537.61],[-378.34,-532.58],[-377.76,-527.59],[-376.16,-522.63],[-374.83,-517.67],[-374.84,-512.66],[-376.33,-507.62],[-378.51,-502.55],[-379.9,-497.5],[-380.06,-492.49],[-379.75,-487.5],[-379.94,-482.49],[-380.86,-477.45],[-382.23,-472.41],[-382.75,-467.39],[-381.83,-462.41],[-380.16,-457.46],[-379.1,-452.48],[-379.47,-447.47],[-380.79,-442.43],[-381.77,-437.39]],
  parkDoor:[[-244,-546],[-243,-503]],
  oneDoor:[[-242,-684],[-239,-594]],
  oneGarden:[[-428,-638],[-387,-638]],
  oneSouth:[[-382,-585],[-299,-588]],
  oneConnection:[[-314,-578],[-312,-601.5]],
  financial:[[-114,-792],[-103,-700]],
  finEast:[[-19.4,-805],[-4.592,-688.4]],
  finWest:[[-216.8,-805],[-205.649,-685.1]],
  finSouth:[[-99,-666.1],[-2.5,-678.355]],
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
    if((["sankei","yomiuri","maru2","naka","police","brick","garden","kaikan","financial","finEast","finWest","finSouth","parkDoor","hotoria","jaSouth","stream","oneDoor","oneGarden","oneSouth","oneConnection","mcWestern","mcEastern","nykWestern","nykNorthern","nykEastern","parkEast","mufg","tokiaSouth","tokiaEast"].includes(name)&&onRoad(x,z))||fixed||inside(x,z,r)||outside(x,z,r))throw Error(name+' blocked '+JSON.stringify({x,z,fixed}))
   }
  }
  console.log(name,n,'samples clear')
 }
}
