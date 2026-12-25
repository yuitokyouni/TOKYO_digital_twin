// Metres in the walking model. d increases from the sidewalk towards B1.
// Reuse the same two flights and landings in both scene frames. The count
// and pitch fit the available run, they are not surveyed stair dimensions.
export const wellHeight=7.55/2;
function well(x,z,sign,u,end,width,length,count,top,middle,bottom){
 const halfRun=(length-top-middle-bottom)/2;
 const flights=[top,top+halfRun+middle].map((start,i)=>({
  start,end:start+halfRun,h:i*wellHeight/2,n:count/2,tread:2*halfRun/count,rise:wellHeight/count
 }));
 return {x,z,sign,u,v:end-sign*length,width,length,flights}
}
export const streetWells=[
 well(-94.2,67,1,141,-234.95,3.92,9.5,24,.55,.84,1.15),
 well(-67,108,-1,145.25,-225.05,3.55,7.95,22,.48,.82,1.15)
];
// Eye path follows the mean tread height without bobbing at every nosing.
export function wellDrop(w,d){
 for(const f of w.flights){
  if(d<=f.start)return f.h;
  if(d<f.end)return f.h+(d-f.start)*f.rise/f.tread
 }
 return wellHeight
}
