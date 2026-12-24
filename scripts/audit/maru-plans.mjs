// Diagram-only comparison. No copies of the guide images are shipped.
// Pixel tie points are manual reads on the supplied 1666x1380 and
// 1652x1400 canvases (origin upper left). They are not survey marks.
// Fit only the three corresponding corners; reserve the fourth and shared
// facilities for diagnostics. Cutbacks vary by storey.
import {fitSimilarity} from '../../client/sim/survey.js';
import {maruFrame,outline} from '../../client/sim/maruFrame.js';
import {rear,maruStreet} from '../../client/sim/maruLinks.js';
import {pathToFileURL} from 'node:url';
const planes=[
 {name:'1F',corners:[[253,314],[1285,284],[224,1245],[1285,1193]],
  lift:[596,705],back:[604,914],store:[795,501],west:[549,307],front:[550,1237],south:[246,508]},
 {name:'2F',corners:[[262,325],[1303,293],[243,1250],[1303,1123]],
  lift:[614,725],back:[611,919],store:[833,500]}
];
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
export function comparePlans(){
 const floors=planes.map(({name,corners,...references})=>{
  const [a,b,c,probe]=corners.map(([u,v],i)=>{
   const [x,z]=outline[[7,0,6,3][i]];
   return {u,v,x,z}
  });
  const fit=fitSimilarity([a,b,c]);
  const points=Object.fromEntries(Object.entries(references).map(([id,uv])=>[id,fit.forward(...uv)]));
  return {name,scale:fit.scale,rmsM:fit.rms,cornerHoldoutM:fit.check(probe).error,points}
 });
 const [one,two]=floors.map(f=>f.points);
 const shared=Object.fromEntries(['lift','back','store'].map(k=>[k,distance(one[k],two[k])]));
 const doors=Object.fromEntries(maruStreet.filter(p=>p.leaf).map(p=>{
  const [x,z]=p.leaf;
  return [p.joint,distance({x,z},one[p.joint])]
 }));
 const escalator=maruFrame.frames.get('maru').project(rear.k,(rear.a+rear.b)/2);
 return {status:'review',evidence:'diagram only',floors,betweenPlansM:shared,planToModelLeafM:doors,
  planToRearMidpointM:[distance(one.back,escalator),distance(two.back,escalator)]}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(comparePlans(),null,2))
