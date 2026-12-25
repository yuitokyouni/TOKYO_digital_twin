// Plaza lips stay fixed. Each lower threshold is calculated once along the
// street flight and used by the street, B1, collision and the indoor plan.
// Numbering / branch evidence and limitations: scripts/audit/north-network.md
const rise=3.8;
function well(n,x,z,axis,sign,width,length,top,label){
 const key='stationM'+n,yaw=axis==='x'?sign*Math.PI/2:sign===1?Math.PI:0;
 const foot=length-1.52,run=(foot-.61-1.04)/2;
 const flights=[.61,foot-run].map((a,j)=>({a,b:a+run,start:j*rise/2}));
 const at=d=>axis==='x'?[x+sign*d,z]:[x,z+sign*d];
 const seam=length-.49;
 const [tx,tz]=at(seam);
 const street={x:tx,z:tz,yaw,width:width-.7,to:'stationNorthB1',arrive:[...at(seam+.6),yaw],inset:.57,key,label:'M'+n+'　東京駅 地下北通路へ'};
 const hall={x:tx,z:tz,yaw:yaw===Math.PI?0:yaw+Math.PI,width:street.width,to:key,label:'M'+n+'　'+label+'へ'};
 const span=(a,b,half=width/2)=>{
  const [u,v]=at(a),[s,t]=at(b);
  return axis==='x'?[Math.min(u,s),Math.max(u,s),z-half,z+half]:
    [x-half,x+half,Math.min(v,t),Math.max(v,t)]
 };
 return {n,x,z,axis,sign,width,length,top,key,yaw,flights,at,foot,seam,span,street,hall,label}
}
export const northExits=[
 well(8,29.4,-139.8,'z',1,3.45,9.75,.005,'北口バスのりば'),
 well(9,-6.53,-163.5,'z',1,3.28,9.93,.005,'新丸ビル前'),
 well(10,24.45,-191.8,'z',1,3.56,9.34,.152,'丸の内オアゾ前'),
 well(11,55.6,-144,'x',-1,3.5,11.46,.005,'北口バスのりば')
];
export function exitHeight(w,d){
 for(const {a,b,start} of w.flights){
  if(d<=a)return w.top-start;
  if(d<b)return w.top-start-rise*.5*(d-a)/(b-a)
 }
 return w.top-rise
}
export function northExitFloor(x,z){
 for(const w of northExits){
  const across=w.axis==='x',d=((across?x:z)-(across?w.x:w.z))*w.sign;
  if(d>=0&&d<=w.length&&Math.abs(across?z-w.z:x-w.x)<=w.width/2)return exitHeight(w,d)
 }
 return null
}
